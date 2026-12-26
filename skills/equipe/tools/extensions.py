"""Extensions loaded in a project's threads: cut what is not used, turn back on what is needed.

Usage:
  python -I extensions.py <project folder> status
  python -I extensions.py <project folder> cut <name> [<name>...]
  python -I extensions.py <project folder> enable <name> [<name>...]
  python -I extensions.py <project folder> lend <agent> <name> [<name>...]
  python -I extensions.py <project folder> return <agent>

Why (a real project): after each compaction, a thread reloads its whole base before any work,
about 480 KB, a quarter of it tools the project never uses (connectors, plugins, artifacts).
Cutting per project leaves the rest of the machine as it is: other threads still load everything.

A <name> is one of:
- `artifacts`: the app's artifacts server (`disableArtifact`);
- an MCP server from the user configuration (`~/.claude.json`): disabled for this project
  (`disabledMcpServers`) and its tools denied;
- a plugin: disabled for this project (`enabledPlugins`) and the tools of each of its servers denied;
- a claude.ai connector, by its id (`mcp__ccd_connectors__session_connectors_status` gives it)
  or as `mcp__<server>`: its tools are denied.

The deny rule uses the bare server name (`mcp__<server>`), which removes its tools from the context.
Everything is written to `<project>/.claude/settings.local.json` (never committed: the tool adds it
to `.gitignore` if missing), except `disabledMcpServers`, which lives in `~/.claude.json`.
Cutting or turning on a whole server only applies when a session starts (SKILL, "Thread restart").

`lend` gives an agent an extension for one task: it writes to `<project>/.claude/agents/` a definition of
the agent with the extra tool, which Claude Code picks up within seconds, and enables the extension if it
is cut. `return` removes the one and cuts the other again.
"""
import json
import os
import sys
import time
from pathlib import Path

HOME = Path(os.environ.get("USERPROFILE") or Path.home())
CLAUDE_JSON = Path(os.environ.get("EQUIPE_CLAUDE_JSON", HOME / ".claude.json"))
PLUGINS = Path(os.environ.get("EQUIPE_PLUGINS", HOME / ".claude" / "plugins"))
AGENTS = Path(os.environ.get("EQUIPE_AGENTS", Path(__file__).resolve().parents[3] / "agents"))
IGNORE_LINE = "/.claude/settings.local.json"
# never cut: the team plugin itself
PROTECTED = {"equipe-agile"}


def read(p, default):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def write(p, d):
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, p)


def project_key(cj, project):
    """The project key in ~/.claude.json: the existing one, else the forward-slash path."""
    target = os.path.normcase(os.path.normpath(str(project)))
    for k in cj.get("projects", {}):
        if os.path.normcase(os.path.normpath(k)) == target:
            return k
    return str(project).replace("\\", "/")


def known_plugins():
    """{plugin name: [its MCP servers]} for installed or synced plugins."""
    found = {}
    for mcp in PLUGINS.glob("**/.mcp.json"):
        root = mcp.parent
        manifest = root / ".claude-plugin" / "plugin.json"
        if not manifest.exists():
            continue
        name = read(manifest, {}).get("name") or root.name
        d = read(mcp, {})
        found.setdefault(name, set()).update((d.get("mcpServers", d) or {}).keys())
    return {k: sorted(v) for k, v in found.items()}


def plugin_keys(name, settings):
    """Existing `enabledPlugins` keys for this plugin, else `<name>@synced`."""
    known = set(settings.get("enabledPlugins", {}))
    user = read(HOME / ".claude" / "settings.json", {}).get("enabledPlugins", {})
    keys = [k for k in known | set(user) if k.split("@")[0] == name]
    return keys or [f"{name}@synced"]


def apply(project, action, names):
    project = Path(project).resolve()
    local = project / ".claude" / "settings.local.json"
    settings = read(local, {})
    cj = read(CLAUDE_JSON, {})
    cle = project_key(cj, project)
    entry = cj.setdefault("projects", {}).setdefault(cle, {})
    user_mcp = set(cj.get("mcpServers", {}))
    plugins = known_plugins()
    deny = settings.setdefault("permissions", {}).setdefault("deny", [])
    disabled = entry.setdefault("disabledMcpServers", [])
    cutting = action == "cut"
    done, unhandled = [], []

    def deny_server(server):
        rule = server if server.startswith("mcp__") else f"mcp__{server}"
        if cutting and rule not in deny:
            deny.append(rule)
        if not cutting and rule in deny:
            deny.remove(rule)

    for name in names:
        if cutting and name in PROTECTED:
            unhandled.append(f"{name} (protected, never cut)")
            continue
        if name == "artifacts":
            if cutting:
                settings["disableArtifact"] = True
            else:
                settings.pop("disableArtifact", None)
        elif name in user_mcp:
            if cutting and name not in disabled:
                disabled.append(name)
            if not cutting and name in disabled:
                disabled.remove(name)
            deny_server(name)
        elif name in plugins:
            ep = settings.setdefault("enabledPlugins", {})
            for k in plugin_keys(name, settings):
                if cutting:
                    ep[k] = False
                else:
                    ep.pop(k, None)
            for s in plugins[name]:
                deny_server(f"plugin_{name}_{s}")
        elif name.startswith("mcp__") or (len(name) == 36 and name.count("-") == 4):
            deny_server(name)
        else:
            unhandled.append(name)
            continue
        done.append(name)

    # tidy up: no empty keys left behind
    if not deny:
        settings["permissions"].pop("deny")
    if not settings.get("permissions"):
        settings.pop("permissions", None)
    if not settings.get("enabledPlugins", True):
        settings.pop("enabledPlugins")
    if not disabled:
        entry.pop("disabledMcpServers")

    write(local, settings)
    write(CLAUDE_JSON, cj)
    ignore(project)
    return done, unhandled


def ignore(project):
    if not (project / ".git").exists():
        return
    gi = project / ".gitignore"
    text = gi.read_text(encoding="utf-8") if gi.exists() else ""
    if "settings.local.json" in text:
        return
    gi.write_text(text + ("" if text.endswith("\n") or not text else "\n") + IGNORE_LINE + "\n",
                  encoding="utf-8")


def servers_of(name):
    """MCP servers behind a name, or [] if it cannot be lent."""
    if name in read(CLAUDE_JSON, {}).get("mcpServers", {}):
        return [name]
    if name.startswith("mcp__"):
        return [name[5:].removesuffix("__*")]
    if len(name) == 36 and name.count("-") == 4:
        return [name]
    return [f"plugin_{name}_{s}" for s in known_plugins().get(name, [])]


def is_cut(project, name):
    """(cut, server off: turning it back on needs a thread restart)"""
    settings = read(project / ".claude" / "settings.local.json", {})
    cj = read(CLAUDE_JSON, {})
    entry = cj.get("projects", {}).get(project_key(cj, project), {})
    off = name in entry.get("disabledMcpServers", []) or any(
        k.split("@")[0] == name and not v for k, v in settings.get("enabledPlugins", {}).items())
    deny = settings.get("permissions", {}).get("deny", [])
    return off or any(f"mcp__{s}" in deny for s in servers_of(name)), off


def agent_copy(project, agent, names):
    """Write the project's own definition of the agent, with the lent tools; without a loan, remove it."""
    copy = project / ".claude" / "agents" / f"{agent}.md"
    if not names:
        copy.unlink(missing_ok=True)
        return
    text = (AGENTS / f"{agent}.md").read_text(encoding="utf-8")
    head, rest = text.split("\n---", 1)
    lines = head.split("\n")
    for i, line in enumerate(lines):
        if line.startswith("tools:"):
            lines[i] += "".join(f", mcp__{s}__*" for n in names for s in servers_of(n))
    copy.parent.mkdir(parents=True, exist_ok=True)
    copy.write_text("\n".join(lines) + "\n---" + rest, encoding="utf-8")


def lend(project, agent, names):
    """Lend extensions to an agent for one task; the cut ones are enabled."""
    project = Path(project).resolve()
    if not (AGENTS / f"{agent}.md").is_file():
        return f"Unknown agent: {agent}", 1
    bad = [n for n in names if not servers_of(n)]
    if bad or not names:
        return f"Cannot be lent (neither a server, a plugin nor a connector): {', '.join(bad) or 'no name given'}", 1
    registry = project / ".claude" / "loans.json"
    loans = read(registry, {"agents": {}, "to_cut": []})
    if agent not in loans["agents"] and (project / ".claude" / "agents" / f"{agent}.md").exists():
        return f"The project already has its own definition of {agent}: add the tool there by hand.", 1
    restart = False
    for n in names:
        cut, off = is_cut(project, n)
        restart |= off
        if cut:
            apply(project, "enable", [n])
            if n not in loans["to_cut"]:
                loans["to_cut"].append(n)
    loans["agents"][agent] = sorted(set(loans["agents"].get(agent, [])) | set(names))
    write(registry, loans)
    ignore_loans(project)
    agent_copy(project, agent, loans["agents"][agent])
    rest = ("Its server was off for this project: the loan only applies after a thread restart, with the sponsor's yes."
             if restart else f"The tool is only seen on the next turn: end your turn now. The end of this command, run in the background, wakes you; then launch a new agent `{agent}` (the project's, not `equipe-agile:{agent}`).")
    if not restart:
        time.sleep(6)  # time for the thread to see the changed file
    return f"Lent to {agent}: {', '.join(loans['agents'][agent])}\n{rest}\nAfter its report: return {agent}.", 0


def give_back(project, agent):
    """Take back an agent's loans and cut again what no other loan uses."""
    project = Path(project).resolve()
    registry = project / ".claude" / "loans.json"
    loans = read(registry, {"agents": {}, "to_cut": []})
    if agent not in loans["agents"]:
        return f"Nothing lent to {agent}.", 0
    loans["agents"].pop(agent)
    agent_copy(project, agent, [])
    still = {n for names in loans["agents"].values() for n in names}
    cut_again = [n for n in loans["to_cut"] if n not in still]
    if cut_again:
        apply(project, "cut", cut_again)
    loans["to_cut"] = [n for n in loans["to_cut"] if n in still]
    if loans["agents"]:
        write(registry, loans)
    else:
        registry.unlink(missing_ok=True)
    return f"Returned by {agent}. Cut again: {', '.join(cut_again) or 'nothing'}", 0


def ignore_loans(project):
    """Loans stay out of git (.git/info/exclude, never committed)."""
    if not (project / ".git").is_dir():
        return
    excluded = project / ".git" / "info" / "exclude"
    text = excluded.read_text(encoding="utf-8") if excluded.exists() else ""
    missing = [l for l in ("/.claude/loans.json", "/.claude/agents/") if l not in text.split("\n")]
    if missing:
        excluded.parent.mkdir(parents=True, exist_ok=True)
        excluded.write_text(text + ("" if text.endswith("\n") or not text else "\n") + "\n".join(missing) + "\n",
                         encoding="utf-8")


def status(project):
    project = Path(project).resolve()
    settings = read(project / ".claude" / "settings.local.json", {})
    cj = read(CLAUDE_JSON, {})
    entry = cj.get("projects", {}).get(project_key(cj, project), {})
    lines = []
    if settings.get("disableArtifact"):
        lines.append("artifacts: cut")
    for k, v in settings.get("enabledPlugins", {}).items():
        lines.append(f"plugin {k}: {'on' if v else 'cut'}")
    for s in entry.get("disabledMcpServers", []):
        lines.append(f"server {s}: cut for this project")
    for r in settings.get("permissions", {}).get("deny", []):
        if r.startswith("mcp__"):
            lines.append(f"tools denied: {r}")
    for a, n in read(project / ".claude" / "loans.json", {}).get("agents", {}).items():
        lines.append(f"lent to {a}: {', '.join(n)}")
    return lines or ["nothing cut"]


def main(argv):
    if len(argv) < 3 or argv[2] not in ("status", "cut", "enable", "lend", "return"):
        print(__doc__)
        return 2
    project, action, names = argv[1], argv[2], argv[3:]
    if action == "status":
        print("\n".join(status(project)))
        return 0
    if not names:
        print("Give at least one name.")
        return 2
    if action in ("lend", "return"):
        message, code = lend(project, names[0], names[1:]) if action == "lend" else give_back(project, names[0])
        print(message)
        return code
    done, unhandled = apply(project, action, names)
    print(f"{'Cut' if action == 'cut' else 'Enabled'}: {', '.join(done) or 'nothing'}")
    if unhandled:
        print(f"Not handled (protected, or neither artifacts, a user server, a plugin nor a connector): {', '.join(unhandled)}")
    print("Applies at the next session start: restart the thread.")
    return 1 if unhandled else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
