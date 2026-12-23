"""Extensions loaded in a project's threads: cut what is not used, turn back on what is needed.

Usage:
  python -I extensions.py <project folder> status
  python -I extensions.py <project folder> cut <name> [<name>...]
  python -I extensions.py <project folder> enable <name> [<name>...]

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
A change only applies when a session starts: restart the thread afterwards (SKILL, "Thread restart").
"""
import json
import os
import sys
from pathlib import Path

HOME = Path(os.environ.get("USERPROFILE") or Path.home())
CLAUDE_JSON = Path(os.environ.get("EQUIPE_CLAUDE_JSON", HOME / ".claude.json"))
PLUGINS = Path(os.environ.get("EQUIPE_PLUGINS", HOME / ".claude" / "plugins"))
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
    return lines or ["nothing cut"]


def main(argv):
    if len(argv) < 3 or argv[2] not in ("status", "cut", "enable"):
        print(__doc__)
        return 2
    project, action, names = argv[1], argv[2], argv[3:]
    if action == "status":
        print("\n".join(status(project)))
        return 0
    if not names:
        print("Give at least one name.")
        return 2
    done, unhandled = apply(project, action, names)
    print(f"{'Cut' if action == 'cut' else 'Enabled'}: {', '.join(done) or 'nothing'}")
    if unhandled:
        print(f"Not handled (protected, or neither artifacts, a user server, a plugin nor a connector): {', '.join(unhandled)}")
    print("Applies at the next session start: restart the thread.")
    return 1 if unhandled else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
