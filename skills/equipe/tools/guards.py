"""Automatic guards of the /equipe mode, run by Claude Code hooks.

Usage (in the plugin's hooks/hooks.json): python -I guards.py <prompt|bash|agent|stop>, with the hook's JSON on stdin.

- prompt (UserPromptSubmit): "/equipe <project> ..." links the session to the project.
- bash (PreToolUse Bash|PowerShell): links the session to the project when the project lead runs
  update_story.py or check_board.py; refuses a git checkout / git switch that would change the branch
  of the main folder of an /equipe project (agents and project lead).
- agent (PreToolUse Agent): in a linked project lead session, refuses a production agent while the
  retrospective of the last shipped version is missing, and an agent whose description cites a story
  of an upcoming version.
- stop (Stop): in a linked project lead session, keeps the lead from handing back while the board,
  the retrospective or the order of versions has a gap (including a version created while the current
  version is not shipped, with no request from the sponsor quoted in the journal); if it has already
  blocked once, lets it through and warns the sponsor.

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
V_BOARD, V_RETRO = 27, 31
FIXED_LIST_START = "2026-12-13"
PRODUCTION = {"dev", "qa", "designer", "writer", "translator", "test-automation",
              "art-director", "marketer", "domain-expert",
              # French names of older installs
              "recette", "redacteur", "traducteur", "automaticien",
              "directeur-artistique", "marketeur", "expert-domaine"}
HEADINGS = [("figures", "chiffres"), ("what worked", "ce qui a marché"), ("what got stuck", "ce qui a coincé"),
            ("questions", "questions"), ("actions", "actions"), ("consumption", "consommation")]
OUTPUT = []


def read_sessions() -> dict:
    try:
        return json.loads(SESSIONS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def link(session: str, folder: Path) -> bool:
    if not session or not (folder / ".equipe").is_dir():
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
    return Path(p) if p and (Path(p) / ".equipe").is_dir() else None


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


def separate_versions(project: Path) -> list:
    """A separate version (inserted before the version that followed the current one, or named as a
    sub-version of the current one) that appeared on the board while the current version is not shipped
    must come from a request from the sponsor quoted in the journal (a line with the version's name,
    the word "sponsor" and a quote mark)."""
    eq = project / ".equipe"
    board = json.loads((eq / "tableau.json").read_text(encoding="utf-8"))
    versions = cb.key(board, "versions", default=[])
    names = [cb.key(v, "name", "nom") for v in versions]
    status = {cb.key(v, "name", "nom"): cb.key(v, "status", "statut") for v in versions}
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
        # the version that followed the current one: a version inserted before it is "separate";
        # a version added further down the roadmap is the PM's normal work
        after = old[old.index(previous) + 1:] if previous in old else []
        following = next((n for n in after if n in names), None)
        new = [n for n in names if n not in old and
               ((following and names.index(n) < names.index(following)) or (previous and n.startswith(previous)))]
        if new and status.get(previous) not in ("shipped", "livree"):
            try:
                journal = (eq / "journal.md").read_text(encoding="utf-8")
            except OSError:
                journal = ""
            lines = [l for l in journal.splitlines()
                     if re.search(r"\bsponsor", l, re.I) and any(q in l for q in ('"', "\u201c", "\u00ab"))]
            for n in new:
                if not any(token(n).search(l) for l in lines):
                    gaps.append(f"Version {n} was created while {previous} is not shipped. A separate version is "
                                "created only at the sponsor's request: quote their request in the journal (a line "
                                f"with \"sponsor\", their words in quotes and the name {n}), or file this work "
                                "in the current or the next version (conventions, \"One version at a time\").")
    if not gaps:
        snapshots[k] = {"current": cb.key(board, "current_version", "version_en_cours", default=""), "names": names}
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
        gaps += separate_versions(project)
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
        link(e.get("session_id", ""), path_of(m.group(1), e.get("cwd", "")))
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
