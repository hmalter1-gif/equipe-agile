# Conventions - Product profiles

Annex of `CONVENTIONS.md` (the core): common to every project, replaced with it at each template version.

## Product profiles
The project's profile is written at the top of `conventions-projet.md` (`Profile: ...`), chosen by the project lead at kickoff or at takeover. It says how each role translates. It overrides the tools named in the agent definitions (browser, Playwright, deployment...). A project that fits no profile takes the closest one, and its differences go into `conventions-projet.md`.

**Application** (web, mobile, automation, script): default profile, roles apply as written.

*Android application: running QA on an emulator*
- **Tool**: the Android emulator from the user's settings (`~/.claude/equipe-agile/reglages.md`). Tested with **Robomori** (paid, scriptable from the command line, `use-robomori` skill): read the screen, tap, type, font size, TalkBack, screenshots, logs. An Android Studio emulator driven by `adb` does the job with more effort.
- **Image**: prefer a stable, proven Android image (Android 15 / API 35 was one in late 2026) over the newest default, which may boot-loop. First boot of a virtual device: several minutes; keep it running from one story to the next rather than restarting it. To check an older Android version, the team installs that image through the official SDK manager without asking.
- **Never a real phone**: the sponsor's real devices (listed in the settings) may show up in the device list. Always target the emulator by name, never "the first device".
- **QA**: plays on the emulator the items of the phone checklist that lend themselves to it (maximum font size, TalkBack checked through the accessibility labels read on screen, landscape, back gesture, foldable screen open and closed, installing the APK over the previous version). Left to the sponsor: the feel, actually listening to TalkBack, the real device (performance, sensors, real notifications).
- **Known pitfalls (with Robomori)**: restore the changed settings (font, TalkBack, animations) at the end of the pass; the animations value is a number (`1`), not `on`; a screenshot on a dual-screen foldable may start with a text warning before the image (strip it before reading the PNG).
- **The target audience's configuration**: integration QA plays at least one pass on an emulator set up like the target audience (phone language, region, installed voices): a product for an American audience is tested on a phone in English.
- **Machine load**: an emulator counts as a heavy agent. Only one emulator running at a time, and not during another agent's test run.

**Unity game**
- Dev: C# scripts and scenes, through the Unity connector (`mcp__UnityMCP__*` tools) when the editor is open. After each script change, check the console (compilation) before going on. All game settings in data (ScriptableObjects), not hard-coded.
- Tests: Unity Test Framework (Edit mode for logic, Play mode for behavior), run through the connector or from the command line. Test automation writes the end-to-end tests there in Play mode, instead of Playwright.
- QA: in Play mode, from the outside (screenshots, console, scene state). What is about feel (game feel, difficulty, fun) goes into the sponsor's manual checklist, as a guided play session.
- **A single team and no clean copy**: Unity handles several copies of the same project badly. QA judges the main folder at a recorded commit while nobody changes anything there (the project lead chains work instead of parallelizing).
- Domain expert: game designer (balancing, progression curves, reading the game bible or design document).
- Designer: user interface, on-screen readability, visual feedback; not the final sprites unless asked.
- Android build: QA can install it and play it on the emulator (rules of the Android application profile).
- DevOps: Unity `.gitignore` (Library, Temp, Logs, UserSettings), Git LFS for large files, build (Android by default) delivered to the sponsor; package check as for an application.

**Board game or paper product** (no code)
- The product is the **rules**, the **components** (cards, board, tokens, player aids) and the **print files**.
- Dev = **author**: writes the rules and the component content in versioned text or data files (one file per item or per deck), and produces the print files ("print and play" PDF) with a reproducible script.
- QA: reads the rules like a player discovering them; **simulates games on paper** (turn by turn, 2 players then the maximum); hunts for ambiguous cases, deadlocks, dominant strategies and contradictions between rules and components; checks the print files (margins, double-sided printing, readability). Regression suite `tnr/` = reference game situations.
- Test automation (only if useful): a **balancing simulator** that plays thousands of games at random or with simple strategies, and measures (first-player win rate, length, cards never played). Its results inform; they do not replace real games.
- **Real playtests**: for the sponsor, in the manual checklist, as a protocol (number of players, what to observe, questions to ask after the game).
- Designer: layout of cards and rules, readability, iconography, accessibility (color blindness, printed text size).
- Domain expert: board game design (mechanics, balancing, length).
- DevOps: versioning, generating the print files, release notes; no deployment. Professional printing or publishing stays with the sponsor.
- Tech lead: structure of the content files and of the print script; no code review in the software sense, but a content consistency review every 3 or 4 stories.
