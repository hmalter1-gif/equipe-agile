"""Keeps the team files in one call: a story's status, backlog, board, journal, check, commit.

Usage:
  python -I update_story.py <project folder> [US-xxx [status]] [--journal "text"] [--message "text"] [--no-commit]

- US-xxx and a status: writes the status on the story file's "Status:" line and in the Status
  column of every backlog row whose story column holds that story.
- US-xxx alone: copies into the backlog the status the agent already wrote in the story file.
- No story: only touches the board (useful after a question is asked or answered).
- Always: recomputes the "state" of the current version's features that are not shipped, from
  their stories' statuses, sets the update time to the real time, appends the journal line if
  --journal is given, runs the board check (check_board.py), then commits only the files it
  keeps (story, backlog, board, journal) and says what is left to commit in .equipe/ (never pushes).
Exit code: the check's (0 up to date, 1 gap, 2 missing file); 3 if the story is not found.
"""
import argparse
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_board as cb  # noqa: E402


def line_ending(text: str) -> str:
    """The file's most frequent line ending, so the file is not rewritten whole."""
    return "\r\n" if text.count("\r\n") * 2 > text.count("\n") else "\n"


def short(status: str) -> str:
    """'Done (2026-12-12, shipped in...) ; was QA passed' -> 'Done'."""
    return re.split(r"\s+[(;]|\s+-\s", status, maxsplit=1)[0].strip()


def story_file(eq: Path, sid: str):
    for folder in ("us", "stories"):
        f = eq / folder / f"{sid}.md"
        if f.exists():
            return f
    return None


def write_story_status(f: Path, status: str, day: str) -> bool:
    text = f.read_text(encoding="utf-8")
    m = re.search(r"^((?:Status|Statut)\s*:\s*)(.+)$", text, re.M)
    if not m:
        return False
    if short(re.sub(r"[*_`]", "", m.group(2))).lower() == status.lower():
        return False
    f.write_bytes((text[: m.start(2)] + f"{status} ({day})" + text[m.end(2):]).encode("utf-8"))
    return True


def write_backlog(backlog: Path, sid: str, status: str) -> int:
    raw = backlog.read_bytes().decode("utf-8")
    nl = line_ending(raw)
    lines = raw.split(nl)
    col_id = col_st = None
    changed = 0
    for i, l in enumerate(lines):
        if not l.lstrip().startswith("|"):
            col_id = col_st = None
            continue
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        if cb.SEPARATOR.match(nxt) and "-" in nxt:
            names = [c.lower() for c in cb.cells(l)]
            col_id = next((k for k, n in enumerate(names) if n in ("us", "story", "stories", "user story")), None)
            col_st = next((k for k, n in enumerate(names) if n in ("status", "statut")), None)
            continue
        if cb.SEPARATOR.match(l) or col_id is None or col_st is None:
            continue
        cs = cb.cells(l)
        if col_id < len(cs) and col_st < len(cs):
            m = cb.ONLY_ID.match(cs[col_id])
            if m and m.group(1) == sid and cs[col_st] != status:
                cs[col_st] = status
                lines[i] = "| " + " | ".join(cs) + " |"
                changed += 1
    if changed:
        backlog.write_bytes(nl.join(lines).encode("utf-8"))
    return changed


def recompute_board(eq: Path, now: str) -> list:
    path = eq / "tableau.json"
    board = json.loads(path.read_text(encoding="utf-8"))
    name = cb.key(board, "current_version", "version_en_cours", default="")
    changes = []
    for v in cb.key(board, "versions", default=[]):
        if cb.key(v, "name", "nom") != name:
            continue
        for f in cb.key(v, "features", "fonctionnalites", default=[]):
            state_key = "state" if "state" in f or "features" in v else "etat"
            written = f.get(state_key, "")
            if cb.STATES.get(written, written) == "livree":
                continue
            ids = cb.key(f, "stories", "us", default=[]) or []
            st = [s for s in (cb.story_status(eq, x) for x in ids) if not cb.ABANDONED.match(s)]
            if not st:
                continue
            if all(cb.DONE.match(x) for x in st):
                wanted = "faite"
            elif any(cb.DONE.match(x) or cb.STARTED.match(x) for x in st):
                wanted = "en_dev"
            else:
                wanted = "a_faire"
            if state_key == "state" or written in cb.STATES:
                wanted = cb.NAMES[wanted]
            if written != wanted:
                f[state_key] = wanted
                changes.append(f'"{cb.key(f, "title", "titre", default="?")}": {written or "(empty)"} -> {wanted}')
    update_key = "maj" if "maj" in board else "updated"
    board[update_key] = now
    path.write_bytes((json.dumps(board, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    return changes


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("project")
    p.add_argument("story", nargs="?")
    p.add_argument("status", nargs="?")
    p.add_argument("--journal")
    p.add_argument("--message")
    p.add_argument("--no-commit", action="store_true")
    a = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    root = Path(a.project)
    eq = root / ".equipe"
    if not (eq / "tableau.json").exists() or not (eq / "backlog.md").exists():
        print("tableau.json or backlog.md not found in .equipe/.")
        return 2
    t = datetime.datetime.now()
    day, now = t.strftime("%Y-%m-%d"), t.strftime("%Y-%m-%d %H:%M")

    status = ""
    kept = [eq / "backlog.md", eq / "tableau.json"]
    if a.story:
        f = story_file(eq, a.story)
        if f is None:
            print(f"{a.story}: no file in .equipe/us/ or .equipe/stories/.")
            return 3
        kept.append(f)
        if a.status:
            if write_story_status(f, a.status, day):
                print(f"{a.story}: story file -> {a.status}")
            status = a.status
        else:
            status = short(cb.story_status(eq, a.story))
        n = write_backlog(eq / "backlog.md", a.story, status)
        print(f"{a.story}: backlog -> {status} ({n} row(s) changed)")

    for c in recompute_board(eq, now):
        print(f"board: {c}")

    if a.journal:
        j = eq / "journal.md"
        raw = j.read_bytes().decode("utf-8") if j.exists() else ""
        nl = line_ending(raw) if raw else "\n"
        j.write_bytes((raw.rstrip("\r\n") + nl + f"- {day} - project lead - {a.journal}" + nl).encode("utf-8"))
        kept.append(j)

    sys.argv = ["check_board.py", str(root)]
    code = cb.main()

    if not a.no_commit:
        git = ["git", "-C", str(root)]
        files = [f.relative_to(root).as_posix() for f in kept]
        subprocess.run(git + ["add", "--"] + files, check=False)
        if subprocess.run(git + ["diff", "--cached", "--quiet", "--"] + files).returncode:
            msg = a.message or (f"{a.story} {status}" if a.story else "board up to date")
            r = subprocess.run(git + ["commit", "-q", "-m", f"team: {msg}", "--"] + files,
                               capture_output=True, text=True, encoding="utf-8")
            print("commit: " + ("done" if r.returncode == 0 else (r.stderr.strip().splitlines() or ["failed"])[-1]))
        else:
            print("commit: nothing to commit")
        left = subprocess.run(git + ["status", "--porcelain", "-uall", "--", ".equipe"],
                              capture_output=True, text=True, encoding="utf-8").stdout.splitlines()
        if left:
            print(f"not committed in .equipe/: {len(left)} file(s)")
    return code


if __name__ == "__main__":
    sys.exit(main())
