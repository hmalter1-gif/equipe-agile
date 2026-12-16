"""Automatic guards of the /equipe mode, run by Claude Code hooks.

Usage (in the plugin's hooks/hooks.json): python -I guards.py <prompt|bash|agent|stop>, with the hook's JSON on stdin.

- prompt (UserPromptSubmit): "/equipe <project> ..." links the session to the project; in a linked lead
  session, reminds at each message that feedback is noted and waits for the kickoff.
- bash (PreToolUse Bash|PowerShell): links the session to the project when the project lead runs
  update_story.py or check_board.py; refuses a git checkout / git switch that would change the branch
  of the main folder of an /equipe project (agents and project lead).
- agent (PreToolUse Agent): in a linked project lead session, refuses a production agent while the
  retrospective of the last shipped version is missing, and an agent whose description cites a story
  of an upcoming version.
- stop (Stop): in a linked project lead session, keeps the lead from handing back while the board,
  the retrospective or the order of versions has a gap (including a version created while the current
  version is not shipped, or born at kickoff right after the new current version to hold a remainder,
  with no request from the sponsor quoted in the journal); if it has already blocked once, lets it
  through and warns the sponsor. From v33, the messages point to the single pile (conventions,
  "Versions and releases"): what serves the goal goes into the current version, the rest under the
  roadmap step it serves. From v34, the roadmap is living: a version added right after the current one
  passes if `vision.md` records it ("Roadmap changes" or "Step back"); a sub-version of the current
  version never passes without a request from the sponsor. A production agent is refused in a version
  that follows a shipped one while `vision.md` has no "Step back before <version>".

Each rule applies only from the template version that created it (the "Version:" line of the
project's CONVENTIONS.md): a project changes rules at its kickoff, not in the middle of a version.
With no linked project, or on any error, the script lets everything through silently.
"""
import io
import json
import os
import re
import sys
from contextlib import redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_board as cb  # noqa: E402

SESSIONS = Path(os.environ.get("EQUIPE_SESSIONS") or Path.home() / ".claude" / "equipe-sessions.json")
SNAPSHOTS = Path(os.environ.get("EQUIPE_VERSIONS") or Path.home() / ".claude" / "equipe-versions.json")
V_BOARD, V_RETRO, V_REMAINDER, V_PILE, V_STEP_BACK = 27, 31, 32, 33, 34
FIXED_LIST_START = "2026-12-13"
PRODUCTION = {"dev", "qa", "designer", "writer", "translator", "test-automation",
              "art-director", "marketer", "domain-expert",
              # French names of older installs
              "recette", "redacteur", "traducteur", "automaticien",
              "directeur-artistique", "marketeur", "expert-domaine"}
HEADINGS = [("figures", "chiffres"), ("what worked", "ce qui a marché"), ("what got stuck", "ce qui a coincé"),
            ("questions", "questions"), ("actions", "actions"), ("consumption", "consommation")]
OUTPUT = []
FEEDBACK_REMINDER = (
    "/equipe reminder. If this message contains feedback on the product (defect, annoyance, idea, tester's remark): add "
    "it word for word to .equipe/app-feedback.md, answer \"noted\" in one line and carry on. No analysis, no proposal, "
    "no question, no agent, no story: it is discussed with the sponsor at the next kickoff. No item is urgent, unless "
    "the sponsor says so explicitly. Does not apply to a request or an answer from the sponsor, to their verdict on the "
    "package you asked them to test, or to a kickoff in progress."
)


def read_sessions() -> dict:
    try:
        return json.loads(SESSIONS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def link(session: str, folder: Path) -> bool:
    if not session or not (folder / ".equipe" / "CONVENTIONS.md").is_file():
        return False
    s = read_sessions()
    path = str(folder.resolve())
    if s.get(session) != path:
        s[session] = path
        SESSIONS.parent.mkdir(parents=True, exist_ok=True)
        SESSIONS.write_text(json.dumps(s, ensure_ascii=False, indent=1), encoding="utf-8")
    return True


def project_of(entry: dict):
    if entry.get("agent_id"):
        return None
    p = read_sessions().get(entry.get("session_id", ""))
    return Path(p) if p and (Path(p) / ".equipe" / "CONVENTIONS.md").is_file() else None


def template_version(project: Path) -> int:
    try:
        m = re.search(r"^Version\s*:\s*(\d+)", (project / ".equipe" / "CONVENTIONS.md").read_text(encoding="utf-8"), re.M)
        return int(m.group(1)) if m else 1
    except OSError:
        return 0


def token(name: str) -> re.Pattern:
    return re.compile(rf"(?<![\w.]){re.escape(name)}(?![\w]|\.\d)", re.I)


def retro_state(project: Path):
    """(version, missing) for the last shipped version: missing = None if the retrospective is complete,
    "absent", or the list of missing headings."""
    eq = project / ".equipe"
    board = json.loads((eq / "tableau.json").read_text(encoding="utf-8"))
    shipped = [cb.key(v, "name", "nom") for v in cb.key(board, "versions", default=[])
               if cb.key(v, "status", "statut") in ("shipped", "livree")]
    if not shipped:
        return None, None
    name = shipped[-1]
    try:
        retro = (eq / "retro.md").read_text(encoding="utf-8")
    except OSError:
        return name, "absent"
    for block in re.split(r"\n(?=#{1,3} )", retro):
        title = block.split("\n", 1)[0]
        if re.match(r"#{1,3}\s*(r[ée]tro|retrospective)", title, re.I) and token(name).search(title):
            date = re.search(r"(\d{4}-\d{2}-\d{2})", title)
            if date and date.group(1) < FIXED_LIST_START:
                return name, None  # retrospective written before the fixed list
            low = block.lower()
            missing = [en for en, fr in HEADINGS if en not in low and fr not in low]
            return name, (missing or None)
    return name, "absent"


def backlog_sections(project: Path) -> dict:
    """Story -> name of the backlog version section whose table holds it."""
    backlog = (project / ".equipe" / "backlog.md").read_text(encoding="utf-8")
    where = {}
    for block in re.split(r"\n(?=## )", backlog):
        m = re.match(r"## (?!EPIC-)(\S+)", block)
        if m:
            for sid in cb.stories_in_table(block):
                where.setdefault(sid, m.group(1))
    return where


def quotes_sponsor(line: str, name: str) -> bool:
    """The line cites the sponsor and the version's name is in their words, inside quotes
    ("V6.4" or "6.4")."""
    if not re.search(r"\bsponsor", line, re.I):
        return False
    base = re.sub(r"^[Vv](?=\d)", "", name)
    pattern = re.compile(rf"(?<![\w.])(?:[Vv]\s?)?{re.escape(base)}(?![\w]|\.\d)", re.I)
    quotes = [a or b or c for a, b, c in re.findall("\u00ab([^\u00bb]*)\u00bb|\"([^\"]*)\"|\u201c([^\u201d]*)\u201d", line)]
    return any(pattern.search(q) for q in quotes)


def vision_sections(project: Path, pattern: str) -> list:
    """Blocks of `vision.md` whose title (## or ###) matches the pattern."""
    try:
        vision = (project / ".equipe" / "vision.md").read_text(encoding="utf-8")
    except OSError:
        return []
    return [b for b in re.split(r"\n(?=#{2,3} )", vision)
            if re.match(rf"#{{2,3}}\s*.*(?:{pattern})", b.split("\n", 1)[0], re.I)]


def recorded(project: Path, name: str) -> bool:
    """The version is named in a roadmap change or a step back of `vision.md` (v34)."""
    return any(token(name).search(b) for b in vision_sections(
        project, r"roadmap changes|step back|remaniements?|recul d['\u2019]ensemble"))


def cuts(name: str, ref: str) -> bool:
    """The version cuts `ref`: a sub-version (V6.3.1) or a numbered sibling (V6.4 next to V6.3)."""
    if not ref:
        return False
    return name.startswith(ref) or ("." in ref and name.startswith(ref.rsplit(".", 1)[0] + "."))


def step_back_done(project: Path, version: str) -> bool:
    return any(token(version).search(b.split("\n", 1)[0])
               for b in vision_sections(project, r"step back|recul d['\u2019]ensemble"))


RECORD_IT = (" A new roadmap step that does not cut the current version passes if you record it in "
             "\"Roadmap changes\" of vision.md (date, what changes, why).")


FILE_IT = ("file this work in the pile: in the current version if it serves its goal, otherwise under the "
           "roadmap step it serves (conventions, \"Versions and releases\").")


def separate_versions(project: Path, v: int = V_RETRO) -> list:
    """A separate version must come from a request from the sponsor quoted in the journal (a line with the
    word "sponsor" and their words in quotes, the version's name inside the quotes). Separate: a version
    that appeared while the current version is not shipped, inserted before the version that followed the
    current one or named as a sub-version of it; and (v32) a version that appeared right after the new
    current version, before the next step of the roadmap, to hold a remainder at kickoff."""
    eq = project / ".equipe"
    board = json.loads((eq / "tableau.json").read_text(encoding="utf-8"))
    versions = cb.key(board, "versions", default=[])
    names = [cb.key(v_, "name", "nom") for v_ in versions]
    status = {cb.key(v_, "name", "nom"): cb.key(v_, "status", "statut") for v_ in versions}
    current = cb.key(board, "current_version", "version_en_cours", default="")
    try:
        snapshots = json.loads(SNAPSHOTS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        snapshots = {}
    k = str(project.resolve())
    snapshot = snapshots.get(k)
    gaps = []
    if snapshot:
        previous = snapshot.get("current", "")
        old = snapshot.get("names", [])

        def before_the_next(start: str) -> list:
            # new versions inserted between `start` and the version that already followed it;
            # a version added further down the roadmap is the PM's normal work
            if start not in old or start not in names:
                return []
            following = next((n for n in old[old.index(start) + 1:] if n in names), None)
            end = names.index(following) if following else len(names)
            return [n for n in names[names.index(start) + 1:end] if n not in old]

        try:
            journal = (eq / "journal.md").read_text(encoding="utf-8")
        except OSError:
            journal = ""
        lines = journal.splitlines()
        seen = set()
        if status.get(previous) not in ("shipped", "livree"):
            new = before_the_next(previous) + [n for n in names if n not in old and previous
                                               and n.startswith(previous)]
            for n in dict.fromkeys(new):
                seen.add(n)
                if v >= V_STEP_BACK and not cuts(n, previous) and recorded(project, n):
                    continue
                hint = RECORD_IT if v >= V_STEP_BACK and not cuts(n, previous) else ""
                if not any(quotes_sponsor(l, n) for l in lines):
                    gaps.append(f"Version {n} was created while {previous} is not shipped. A separate version is "
                                "created only at the sponsor's request: quote their request in the journal (a line "
                                f"with \"sponsor\" and their words in quotes, with the name {n} inside the quotes), "
                                "or " + (FILE_IT + hint if v >= V_PILE else "file this work in the current version or the "
                                "backlog (conventions, \"One version at a time\")."))
        if v >= V_REMAINDER and current != previous:
            for n in before_the_next(current):
                if v >= V_STEP_BACK and not cuts(n, current) and recorded(project, n):
                    continue
                hint = RECORD_IT if v >= V_STEP_BACK and not cuts(n, current) else ""
                if n not in seen and not any(quotes_sponsor(l, n) for l in lines):
                    if v >= V_PILE:
                        gaps.append(f"Version {n} appeared right after {current}, at kickoff. A remainder does not "
                                    "create a version. Quote the sponsor's request in the journal (a line with "
                                    f"\"sponsor\" and their words in quotes, with the name {n} inside the quotes), "
                                    "or " + FILE_IT + hint)
                        continue
                    gaps.append(f"Version {n} appeared right after {current}, at kickoff. A remainder does not create "
                                "a version: what serves the objective goes into the current version, the rest waits "
                                "in the backlog without a version. Or quote the sponsor's request in the journal (a "
                                f"line with \"sponsor\" and their words in quotes, with the name {n} inside the "
                                "quotes) (conventions, \"The remainder waits without a version\").")
    if not gaps:
        snapshots[k] = {"current": current, "names": names}
        SNAPSHOTS.parent.mkdir(parents=True, exist_ok=True)
        SNAPSHOTS.write_text(json.dumps(snapshots, ensure_ascii=False, indent=1), encoding="utf-8")
    return gaps


def stop_gaps(project: Path) -> list:
    v = template_version(project)
    gaps = []
    if v >= V_BOARD:
        buffer = io.StringIO()
        sys.argv = ["check_board.py", str(project)]
        with redirect_stdout(buffer):
            code = cb.main()
        if code == 1:
            gaps.append(buffer.getvalue().strip())
    if v >= V_RETRO:
        gaps += separate_versions(project, v)
        name, missing = retro_state(project)
        if missing == "absent":
            gaps.append(f"Version {name} is shipped and its retrospective is not in retro.md: run it now "
                        "(conventions, \"Retrospective\"), before any work on the next version.")
        elif missing:
            gaps.append(f"The retrospective of {name} lacks some headings: {', '.join(missing)} missing "
                        "(fixed list of the conventions, \"Retrospective\").")
    return gaps


def deny(reason: str) -> None:
    OUTPUT.append({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny",
                                          "permissionDecisionReason": reason}})


def path_of(d: str, cwd: str) -> Path:
    d = d.strip("\"'")
    d = re.sub(r"^/([a-zA-Z])/", r"\1:/", d)
    if d.startswith("~"):
        return Path.home() / d[1:].lstrip("/\\")
    return Path(d) if Path(d).is_absolute() else Path(cwd or ".") / d


def without_texts(cmd: str) -> str:
    """The command without heredoc bodies or string contents: only what runs."""
    cmd = re.sub(r"<<-?\s*['\"]?(\w+)['\"]?.*?\n.*?\n\1\b", "", cmd, flags=re.S)
    cmd = re.sub(r"@['\"]\n.*?\n['\"]@", "", cmd, flags=re.S)
    return re.sub(r"\"(?:[^\"\\]|\\.)*\"|'[^'\n]*'", lambda m: m.group(0) if re.fullmatch(r"[\"'][\w:./\\~ -]*[\"']", m.group(0)) else "''", cmd)


def git_folder(cmd: str, cwd: str, start: int):
    before = cmd[:start]
    m = re.search(r"\bgit\s+-C\s+(\"[^\"]+\"|'[^']+'|\S+)", cmd[start:])
    if m:
        return path_of(m.group(1), cwd)
    cds = re.findall(r"(?:^|[;&|\n(]\s*)(?:cd|Set-Location|sl)\s+(?:-LiteralPath\s+|-Path\s+)?(\"[^\"]+\"|'[^']+'|[^\s;&|]+)", before)
    if cds:
        return path_of(cds[-1], cwd)
    return Path(cwd) if cwd else None


def main_team_folder(d: Path) -> bool:
    """True if d is in the main folder (not a working copy) of an /equipe project."""
    try:
        for p in [d, *d.parents]:
            if (p / ".git").exists():
                return (p / ".git").is_dir() and (p / ".equipe").is_dir()
    except OSError:
        pass
    return False


def guard_bash(e: dict) -> None:
    cmd = (e.get("tool_input") or {}).get("command", "")
    m = re.search(r"(?:update_story|check_board|tenir_us|verifier_tableau)\.py[\"']?\s+(\"[^\"]+\"|'[^']+'|\S+)", cmd)
    if m and not e.get("agent_id"):
        # "cd <project> && ... update_story.py .": the dot is read from the last cd, not from the thread's folder
        here = git_folder(cmd[:m.start()], e.get("cwd", ""), m.start())
        link(e.get("session_id", ""), path_of(m.group(1), str(here or "")))
    cmd = without_texts(cmd)
    for g in re.finditer(r"(?:^|[;&|\n(]\s*)git(?:\s+-C\s+(?:\"[^\"]+\"|'[^']+'|\S+))?\s+(checkout|switch)\b([^;&|\n]*)", cmd):
        args = g.group(2).strip()
        if re.search(r"(^|\s)--(\s|$)", args) or args in ("main", "master"):
            continue
        d = git_folder(cmd, e.get("cwd", ""), g.start())
        if d and main_team_folder(d):
            deny(f"git {g.group(1)} {args} would change the branch of the project's main folder ({d}), where "
                 "others commit. Work in your working copy: ../_equipe/<project>/wt-<topic> "
                 "(conventions, \"Machine load and working copies\").")
            return


def guard_agent(e: dict) -> None:
    project = project_of(e)
    if not project or template_version(project) < V_RETRO:
        return
    ti = e.get("tool_input") or {}
    if (ti.get("subagent_type") or "").split(":")[-1] not in PRODUCTION:
        return
    name, missing = retro_state(project)
    if missing == "absent":
        deny(f"Version {name} is shipped without a retrospective: no production agent before the retrospective "
             "(conventions, \"One version at a time\"). Run the retrospective first.")
        return
    board = json.loads((project / ".equipe" / "tableau.json").read_text(encoding="utf-8"))
    current = cb.key(board, "current_version", "version_en_cours", default="")
    if template_version(project) >= V_STEP_BACK and name and current and current != name \
            and not step_back_done(project, current):
        deny(f"Version {current} follows a shipped version and vision.md has no step back for it: first have the pm "
             f"write \"## Step back before {current} (date)\" (roadmap before, roadmap after, why), then present it "
             "to the sponsor (conventions, \"Versions and releases\").")
        return
    upcoming = {cb.key(v, "name", "nom") for v in cb.key(board, "versions", default=[])
                if cb.key(v, "status", "statut") in ("upcoming", "todo", "a_venir")}
    where = backlog_sections(project)
    for sid in cb.STORY.findall(ti.get("description", "")):
        if where.get(sid) in upcoming and where.get(sid) != current:
            deny(f"{sid} is in version {where[sid]}, not in the current version {current} "
                 "(conventions, \"One version at a time\"). File it elsewhere or finish the current version first.")
            return


def guard_stop(e: dict) -> None:
    project = project_of(e)
    if not project:
        return
    gaps = stop_gaps(project)
    if not gaps:
        return
    text = "\n".join(f"- {x}" for x in gaps)
    if e.get("stop_hook_active"):
        OUTPUT.append({"systemMessage": f"/equipe guards ({project.name}), gaps still open:\n{text}"})
    else:
        OUTPUT.append({"decision": "block",
                       "reason": f"/equipe guards ({project.name}): before handing back, fix:\n{text}"})


def link_from_prompt(e: dict) -> None:
    m = re.match(r"\s*/(?:equipe-agile:)?equipe\s+(\"[^\"]+\"|\S+)", e.get("prompt", ""))
    if not m:
        return
    name = m.group(1).strip("\"")
    if Path(name).is_absolute():
        link(e.get("session_id", ""), Path(name))
        return
    cwd = Path(e.get("cwd") or ".")
    for candidate in (cwd / name, cwd.parent / name):
        if link(e.get("session_id", ""), candidate):
            return


def main() -> int:
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    try:
        e = json.loads(sys.stdin.buffer.read().decode("utf-8") or "{}")
        if mode == "prompt":
            link_from_prompt(e)
            if project_of(e):
                OUTPUT.append({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit",
                                                      "additionalContext": FEEDBACK_REMINDER}})
        elif mode == "bash":
            guard_bash(e)
        elif mode == "agent":
            guard_agent(e)
        elif mode == "stop":
            guard_stop(e)
    except Exception:  # a broken guard never blocks the work
        return 0
    if OUTPUT:
        sys.stdout.write(json.dumps(OUTPUT[0], ensure_ascii=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
