"""Check that the sponsor's board (.equipe/tableau.json) follows the backlog.

Usage: python -I check_board.py <project folder>
Exit code 0 if everything matches, 1 if there is a gap (list printed), 2 if a file is missing.

Shape check: each question, test, feedback item and task has the keys the board shows
(question: num, text, default; test: title, how, when; feedback: text, outcome;
task of a version: title, for, state, how),
otherwise the board drops it without a word.

Checks on the life of versions:
- the board's current version is the one on the backlog's "Current version" line,
  and is not marked planned;
- every version with its retro in retro.md is marked shipped.

Checks, for the current version:
- every story in the story table of the version's section in backlog.md (except abandoned
  ones) is filed under exactly one feature of tableau.json;
- every story filed under a feature is in that backlog table;
- each feature's state matches its stories' statuses.
An increment not split yet (no story table in its section) has nothing to file: skipped.

From v40 of the model: journal.md and backlog.md are 30,000 characters at most.
Reads English keys (current_version, features, stories, state) and the French keys of
older projects (version_en_cours, fonctionnalites, us, etat), and statuses in both languages.
"""
import json
import re
import sys
from pathlib import Path

STORY = re.compile(r"US-\d+[a-z]?")
DONE = re.compile(r"^(done|terminée|terminee|recette ok|qa passed)\b", re.I)
STARTED = re.compile(r"^(en dev|in dev|à recetter|a recetter|ready for qa|recette ko|qa failed)", re.I)
ABANDONED = re.compile(r"^(abandonn|écart|ecart|abandoned|dropped|discarded)", re.I)
# internal form: the French values; English ones are mapped onto them
STATES = {"todo": "a_faire", "in_dev": "en_dev", "finished": "faite", "shipped": "livree", "done": "livree"}
NAMES = {"a_faire": "todo", "en_dev": "in_dev", "faite": "finished", "livree": "shipped"}


def starts_with(text, name):
    """True if the text starts with this version name, even one of several words ("Public release")."""
    return re.match(r"[\s-]+".join(map(re.escape, re.split(r"[\s-]+", name))) + r"(?![\w]|[.-]\w)", text, re.I) is not None


def key(d, *names, default=None):
    for n in names:
        if n in d:
            return d[n]
    return default


def story_status(eq: Path, sid: str) -> str:
    for folder in ("us", "stories"):
        f = eq / folder / f"{sid}.md"
        if f.exists():
            m = re.search(r"^(?:Status|Statut)\s*:\s*(.+)$", f.read_text(encoding="utf-8"), re.M)
            return re.sub(r"[*_`]", "", m.group(1)).strip() if m else ""
    return ""


def version_section(backlog: str, name: str) -> str:
    for block in re.split(r"\n(?=## )", backlog):
        m = re.match(r"## (?!EPIC-)(.+)", block)
        if m and starts_with(m.group(1), name):
            return block
    return ""


ONLY_ID = re.compile(r"^\**\s*(US-\d+[a-z]?)\s*\**$")
SEPARATOR = re.compile(r"^\s*\|[\s:|-]+\|?\s*$")


def cells(line: str) -> list:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def stories_in_table(block: str) -> list:
    """Stories of the table rows, read from the "US"/"Story" column only (not stories cited in other columns)."""
    ids = []
    column = None
    lines = block.splitlines()
    for i, line in enumerate(lines):
        if not line.lstrip().startswith("|"):
            column = None
            continue
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        if SEPARATOR.match(nxt) and "-" in nxt:
            names = [c.lower() for c in cells(line)]
            column = next((k for k, n in enumerate(names) if n in ("us", "story", "stories", "user story")), None)
            continue
        if SEPARATOR.match(line):
            continue
        cs = cells(line)
        if column is not None and column < len(cs):
            m = ONLY_ID.match(cs[column])
        else:
            m = next((ONLY_ID.match(c) for c in cs if ONLY_ID.match(c)), None)
        if m and m.group(1) not in ids:
            ids.append(m.group(1))
    return ids


SHAPES = {
    "questions": ("this question", ("text", "texte"), ("num", "text", "default")),
    "tests": ("this test", ("title", "titre"), ("title", "how", "when")),
    "feedback": ("this item", ("text", "texte"), ("text", "outcome")),
}


def shape_gaps(board: dict) -> list:
    """Entries the board would drop: it only reads the template's shape."""
    gaps = []
    for lst, (what, needed, keys) in SHAPES.items():
        for i, x in enumerate(board.get(lst) or [], 1):
            if not isinstance(x, dict) or not any(isinstance(x.get(k), str) for k in needed):
                seen = ", ".join(x) if isinstance(x, dict) else type(x).__name__
                gaps.append(f"{lst} #{i}: the board cannot read {what} (keys seen: {seen}; "
                            f"expected: {', '.join(keys)}, see the template's tableau.json).")
    for v in key(board, "versions", default=[]):
        for i, x in enumerate(key(v, "tasks", "taches", default=[]) or [], 1):
            where = f"task #{i} of {key(v, 'name', 'nom', default='?')}"
            if not isinstance(x, dict) or not isinstance(key(x, "title", "titre"), str):
                gaps.append(f"{where}: the board cannot read it (expected keys: title, for, state, how).")
                continue
            who, state = key(x, "for", "pour", default=""), key(x, "state", "etat", default="")
            if who not in ("team", "sponsor", "equipe"):
                gaps.append(f"{where}: \"for\" is {who or '(empty)'}, expected team or sponsor.")
            if state not in ("todo", "in_progress", "done", "a_faire", "en_cours", "faite"):
                gaps.append(f"{where}: \"state\" is {state or '(empty)'}, expected todo, in_progress or done.")
            if who == "sponsor" and not key(x, "how", "comment"):
                gaps.append(f"{where}: a task for the sponsor gives its steps in \"how\".")
            if STORY.search(key(x, "title", "titre")):
                gaps.append(f"{where}: its title names a story; a step of a story is a sub-task, in its file.")
    return gaps


TEMPLATE = Path(__file__).resolve().parent.parent / "modele" / "tableau.json"


def strings(x) -> set:
    if isinstance(x, dict):
        return set().union(*(strings(v) for v in x.values())) if x else set()
    if isinstance(x, list):
        return set().union(*(strings(v) for v in x)) if x else set()
    return {x} if isinstance(x, str) else set()


def template_texts(board: dict) -> list:
    """Sample sentences of the template left as they are in the project board."""
    try:
        samples = {t for t in strings(json.loads(TEMPLATE.read_text(encoding="utf-8"))) if len(t) >= 15}
    except (OSError, ValueError):
        return []
    return sorted(strings(board) & samples)


CAPS = {"journal.md": (30_000, 40), "backlog.md": (30_000, 40),
        "conventions-projet.md": (5_000, 45)}  # characters, model version where the rule was born


def too_big(eq: Path) -> list:
    """Files over their cap (conventions, "Agent consumption")."""
    try:
        m = re.search(r"^Version\s*:\s*(\d+)", (eq / "CONVENTIONS.md").read_text(encoding="utf-8"), re.M)
    except OSError:
        return []
    if not m:
        return []
    what = {"journal.md": "move the entries of shipped versions (or the oldest) to journal/<version>.md",
            "backlog.md": "keep the present state: for a shipped version, only its story table; the narrative and "
                          "history go (the detail is in us/ and journal/)",
            "conventions-projet.md": "keep the sponsor's decisions in force and the approved retro actions, one or two "
                                     "lines each; technical rules go to their role's document"}
    gaps = []
    for name, fix in what.items():
        cap, since = CAPS[name]
        if int(m.group(1)) < since:
            continue
        try:
            n = len((eq / name).read_text(encoding="utf-8"))
        except OSError:
            continue
        if n > cap:
            gaps.append(f"{name} is {n // 1000} KB (cap {cap // 1000} KB): {fix}.")
    return gaps


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    eq = Path(sys.argv[1]) / ".equipe"
    try:
        board = json.loads((eq / "tableau.json").read_text(encoding="utf-8"))
        backlog = (eq / "backlog.md").read_text(encoding="utf-8")
    except (OSError, ValueError) as e:
        print(f"Cannot read: {e}")
        return 2

    shape = shape_gaps(board)
    if shape:
        print(f"tableau.json badly written ({len(shape)} entry(ies) invisible to the sponsor):")
        for g in shape:
            print(f"- {g}")
        return 1

    big = too_big(eq)
    if big:
        print("Files read at every resume have grown too big (conventions, \"Agent consumption\"):")
        for g in big:
            print(f"- {g}")
        return 1

    unfilled = template_texts(board)
    if unfilled and re.search(r"\bUS-\d", backlog):
        print("tableau.json never filled: it still holds the template's samples while the backlog has stories "
              "(fill it with the roadmap, the current version and its features):")
        for s in unfilled:
            print(f'- "{s}"')
        return 1

    name = key(board, "current_version", "version_en_cours", default="")
    versions = key(board, "versions", default=[])
    v = next((x for x in versions if key(x, "name", "nom") == name), None)
    if v is None:
        print(f'tableau.json: the current version "{name}" is not in versions.')
        return 1

    # the board follows the life of versions: backlog and retros are the reference
    life = []
    m = re.search(r"^(?:Current version|Version en cours)\s*:\s*[*_`\s]*(([^\s*_`:]+).*)", backlog, re.M)
    if m and not starts_with(m.group(1), name):
        life.append(f'the current version is "{name}", the backlog says "{m.group(2)}".')
    status = {key(x, "name", "nom"): key(x, "status", "statut", default="") for x in versions}
    if status.get(name) in ("planned", "upcoming", "a_venir"):
        life.append(f'the current version "{name}" is still marked planned.')
    retro = eq / "retro.md"
    if retro.exists():
        for r in re.findall(r"^## (?:Retro|Retrospective|Rétro)\s+(.+)",
                            retro.read_text(encoding="utf-8"), re.M):
            r = max((n for n in status if n and starts_with(r, n)), key=len, default=None)
            if r and status[r] not in ("shipped", "livree"):
                life.append(f'"{r}" has its retro in retro.md but is not marked shipped.')
    if life:
        print(f"tableau.json behind the life of versions ({len(life)} gap(s)):")
        for g in life:
            print(f"- {g}")
        return 1
    # the panel shows feature states in the file's own language
    english = "features" in v or "current_version" in board

    block = version_section(backlog, name)
    if not block:
        print(f'backlog.md: no "## {name}" section.')
        return 1
    table_ids = stories_in_table(block)
    # no story table: the increment is not split yet, nothing to file
    split = bool(table_ids)
    statuses = {}
    expected = []
    for sid in table_ids:
        statuses[sid] = story_status(eq, sid)
        if not ABANDONED.match(statuses[sid]):
            expected.append(sid)

    gaps = []
    filed = {}
    for f in key(v, "features", "fonctionnalites", default=[]):
        title = key(f, "title", "titre", default="?")
        ids = key(f, "stories", "us", default=[]) or []
        for sid in ids:
            filed.setdefault(sid, []).append(title)
            statuses.setdefault(sid, story_status(eq, sid))
        written = key(f, "state", "etat", default="")
        state = STATES.get(written, written)
        if state != "livree" and ids:
            st = [statuses[s] for s in ids if not ABANDONED.match(statuses[s])]
            if st and all(DONE.match(x) for x in st):
                wanted = "faite"
            elif any(DONE.match(x) or STARTED.match(x) for x in st):
                wanted = "en_dev"
            else:
                wanted = "a_faire"
            if state != wanted:
                shown = NAMES[wanted] if english else wanted
                gaps.append(f'"{title}": state {written or "(empty)"}, expected {shown} from its stories.')

    for sid in expected:
        if sid not in filed:
            gaps.append(f"{sid} is in increment {name} (backlog) but under no feature.")
        elif len(filed[sid]) > 1:
            gaps.append(f"{sid} is filed under several features: {', '.join(filed[sid])}.")
    for sid, titles in filed.items():
        if split and sid not in expected and not ABANDONED.match(statuses.get(sid, "")):
            gaps.append(f'{sid} is under "{titles[0]}" but not in the {name} table of the backlog.')

    if gaps:
        print(f"tableau.json is behind the backlog ({len(gaps)} gap(s)):")
        for g in gaps:
            print(f"- {g}")
        return 1
    print(f"tableau.json is up to date for {name}: {len(expected)} stories, all filed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
