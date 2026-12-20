# Team conventions

Version: 38

This file is the common rule for every project. Every agent reads it before working. It is **replaced** with each new version of the template: do not edit it for a project; write the project's own rules in `conventions-projet.md` instead, which is never overwritten.

## Language
The team (project lead and agents) speaks to the sponsor and writes the `.equipe/` files in the language set in the user's settings (`Language` in `~/.claude/equipe-agile/reglages.md`; English if the setting is absent). **Field labels and status values keep the exact form given in these conventions and templates** (`Status: Ready`, `## Open`...), whatever the language: they are what the tools and the panel read. A project started before v14 may use the French forms (`Statut : Prête`, `## Ouvertes`...): keep the form already used in its files, the panel reads both.

## Roles

**Core** (always there)

| Role | Responsible for | Is NOT allowed to |
|---|---|---|
| Project lead (main session, `/equipe`) | **Orchestrate**: at each step, get the right agent working (specialists included), pass on to it the need and the sponsor's words, check that a render has been judged by the agent of its domain before showing it, relay questions to the sponsor, open and close teams, retrospective, report | Write code, criteria or mockups, decide the product or the experience, dictate an interface solution, judge quality, give their own taste, touch code through git |
| PM (`pm`, shared) | The WHAT and the WHY: vision, direction, roadmap of the next versions, single backlog, epics, user stories, criteria; grilling the sponsor and the kickoff synthesis | Technical choices, code, the HOW of the experience (designer) |
| Dev (`dev`, one per team) | The HOW: implement a user story with its tests, commit it on its branch | Change criteria, declare a story done, push, merge |
| QA (`qa`, one per team) | Check a story against its criteria, maintain the manual regression suite (`tnr/`), integration QA before a release | Change the code or tests of the dev and of test automation |
| DevOps and release (`devops`, shared) | Environment, repository, team working copies, merges, release decision, tags, deployment | Business code, taking anything out of the sponsor's network without their consent |

**Specialists** (called as soon as the moment or the subject is theirs: they are not options)

| Role | Trigger |
|---|---|
| Art director (`art-director`, Fable, shared) | Product with a user interface or visible material: at the foundation, before the style guide, **decides** the art direction (`design.md`); at each kickoff that touches the experience, gives its opinion and **settles** a disagreement about the experience (designer, marketer, PM); visual redesign only at the sponsor's request |
| Writer (`writer`, Fable, shared) | Product with texts the user reads: `voix.md` at the foundation (or as a catch-up), then every text that explains the product or a new idea (first launch, new instruction, empty screen, notification, store listing, messages to testers), a "provisional" text in a mockup before the dev, and a text rejected by QA |
| Translator (`translator`, Fable, shared) | Product in more than one language, or audience speaking another language: adapts the writer's texts, once per target language, always into its native language; the product's content only if the project lead assigns it |
| Designer (`designer`, shared) | Any app with a user interface. **Owns the experience** (section "The experience"): style guide and interaction rules at the foundation (or as a catch-up), approved by the sponsor; opinion at each kickoff that touches the experience; mockup before each story that changes how a screen looks, visual review after its QA (not for a story that only changes text or content: QA already measures the display) |
| Test automation (`test-automation`, shared) | Any app with a user interface, once the foundation is stable: after each QA pass, automates the regression cases that lend themselves to it and maintains the automated suite |
| Tech lead (`tech-lead`, shared) | Architecture at the foundation; code review every 3 or 4 finished stories; opinion before a team is opened |
| Domain expert (`domain-expert`) | The product relies on specific knowledge (science, rules, regulations): opinion at kickoff when the subject is in its domain, a precise question from the PM, and any cross-cutting rule from the sponsor that touches its domain (when and where it serves the user) |
| Marketer (`marketer`) | Product meant for people other than the sponsor: at each kickoff that touches the experience, confronts the proposal with the target user; before a public release or a major update, positioning and presentation texts |
| Security (`security`, Opus, shared) | Product that handles personal data, accounts, the network or anything exposed: recommendations at the foundation (or as a catch-up), sensitive stories, audit before each release with the right to block it, controlled attacks and destructive tests on what the team has built |
| Data analyst (`data-analyst`, Sonnet) | Product metrics when the product has a measurable goal or users other than the sponsor; project figures at each retrospective |

The **sponsor** is the user who runs `/equipe`: they discuss each version's goal and the roadmap with the PM, and approve the epics and the stories the PM has doubts about. The team handles the rest. No agent talks to the sponsor directly: a question for them goes into `questions.md`, and the project lead relays it.

**What goes up to the sponsor, and what does not**: the PM settles **detail choices** alone (wording or length of a text, label, order of items, small layout changes), even on a text the sponsor approved, and lists them in the report ("Decided without you"). **Prioritization** is also the PM's job, not the sponsor's: order of the stories, Must / Should / Could, what comes before what, which roadmap step an already accepted story or epic goes under, what to do first within an approved epic. Only **product decisions** go up to the sponsor: target audience, the exchange on the roadmap and on the version's goal and success sign at kickoff (gate 1), a change of that goal or sign (gate 3), dropping a remark, launching a release on a store or to testers, features, anything that changes how they use the product, identity of the product (name, positioning), spending, publishing, exposure outside their network, deleting data. The art direction and the interface voice don't go up: the art director and the writer decide them (they don't offer options) and the project lead lists them under "Decided without you". The interaction rules of the style guide (journeys, levels, density, gestures) go up once, for approval; after that the designer applies them without asking again, and a disagreement about the experience is settled by the art director. Anything not on this list is settled by the role concerned and the project lead. A brief never says "ask the sponsor": it says "prepare the question", and the project lead applies this filter before relaying it. **A reminder of a rule by the sponsor** ("I had said that...") is a fix under the existing rule, not a new story with a mockup (on a real project, a reminder had turned into a 24-criteria story).

**Everything meant for the sponsor is written to a file first** (`questions.md`, or a file the question points to for a sample or a mockup), never only in the chat: a cut-off would lose it all. **Their answers are copied word for word with the date** into `questions.md` (Answered). A sponsor decision relayed by another session is copied the same way, naming the session it came from: it is the only verifiable trace.

## Files

```
.equipe/                 (only in the main folder, never edited in a team working copy)
  CONVENTIONS.md         this file (common, replaced with each version)
  conventions-projet.md  the project's own rules (never overwritten)
  vision.md              vision, direction, roadmap (PM)
  backlog.md             epics + story index
  questions.md           open questions for the sponsor
  cadrage/V7.md          one file per kickoff: `## Opinion of the <role>` from each specialist consulted, then `## PM synthesis`
  journal.md             decisions taken without the sponsor, integrations, release notes
  retro.md               retrospectives and cut-off log
  equipes.md             open teams: path, branch, port, epic, status
  checklist-manuelle.md  manual checklist: what QA could not check alone
  tableau.json           the sponsor's board (read by the panel)
  us/US-001.md           one user story per file
  recette/US-001.md      QA reports; integration-vX.Y.Z.md before a release
  tnr/                   regression suite: one file per feature, index.md (QA; Execution column updated by test automation)
  voix.md                voice of the interface texts (writer)
  design.md, design/     art direction (art director), style guide and interaction rules, mockups, audits, visual reviews (designer)
  architecture.md, revues/  architecture and code reviews (tech lead)
  domaine/               domain expert research
  marketing/             copy and positioning (marketer)
  securite/              threats, requirements for sensitive stories, audits, attack campaigns (security)
  data/                  product metrics, project figures per version (data-analyst)
```

File and folder names come from the original French version and stay as they are, for compatibility. TNR stands for *test de non-régression*: a regression test.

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

## The sponsor's board (`tableau.json`)
The sponsor follows the project in a panel next to the conversation. This panel reads **a single file, `.equipe/tableau.json`**, which the project lead keeps up to date: it is the sponsor's view, not the team's memory (which stays in the other files). Format: see the template's `tableau.json`.
- **`versions`**: every version of the roadmap, in order. For each: a short `name` ("V3"), `title`, `status` (`shipped` | `in_progress` | `upcoming`), `goal` in one sentence, `sign` (the success sign, in one sentence), `releases` (the packages sent during the version: `[{ "package": "v6.3.1", "date": "YYYY-MM-DD", "content": "in a few words" }]`), and `features` (3 to 8, said the way the sponsor will experience them, not as story numbers), each with a `state` and **its user stories** (`stories`: `["US-021", "US-022"]`), so the sponsor can see, under each feature, the stories it is made of.
- **A feature's `state`**, never any other value, always derived from its stories: `todo` (no story started), `in_dev` (at least one story started or done), `finished` (all its stories done, version not shipped yet), `shipped` (its version is shipped). The project lead recomputes it whenever a story changes status.
- **Every story of the current version sits under a feature**, and only one. A story entering the version is filed under a feature (or a new one) in the same turn; a story leaving it is removed from its list.
- **Automatic check**: after each return of the `pm`, the `dev` or `qa`, and before each report to the sponsor, the project lead runs the skill's checker, `python -I <skill folder>/tools/check_board.py <project folder>` (exact command in the skill; `update_story.py`, which keeps a story's status, the backlog, the board and the journal in one call, runs it itself). It checks that every story in the version's table in `backlog.md` sits under one feature only, that no feature keeps a story that left, and that each `state` follows the statuses. If it reports a gap, the project lead fixes `tableau.json` before doing anything else. The panel also shows, as a warning, the stories of the version filed under no feature (incident on a real project: three stories entered the version but never showed on the sponsor's board, who thought it was another version).
- **`goal` and titles** follow the "Writing" section: what the version brings, with no catchphrase and no selling "so that ...". A sponsor decision that changes a version's goal or its success sign updates `goal` and `sign` in the same turn.
- **`questions`**: **only those still waiting for an answer from the sponsor**. A question that is answered, withdrawn or no longer relevant **leaves the file at once**. Short, clear `text`, with what the team will do without an answer (`default`).
- **`tests`**: **only what the sponsor must check themselves, for the current version, and still relevant**. No story number or criterion: `title` in a few words, `how` in one or two sentences they can follow without knowing anything about the project, `when` (`now`, or "after … is shipped"). A test done or no longer useful leaves the file. What belongs to QA or DevOps never appears there.
- No truncation: every text is short enough to be read in full.
- **No security flaw described** in `tableau.json` or in `questions.md`: a flaw is mentioned in one neutral sentence ("a security point is waiting for your decision") and its details stay in `.equipe/securite/`.
- **`updated`**: the real date and time of the update, read with a command (`date`, `Get-Date`), never guessed.
- A project started before v14 may use the French keys and values (`maj`, `nom`, `fonctionnalites`, `livree`...): the panel reads both; keep the form already in the file.

## User feedback (App feedback)
What the sponsor and the testers notice while using a package already released (a defect, an annoyance, an idea), while the team carries on. As soon as a version is in testers' hands, feedback arrives continuously: without a rule, each item spills into the current version (on a real project: three Must stories born from feedback in the middle of a version, then a split into four versions; see "Versions and releases").
- **A single place: the thread.** The sponsor pastes each item into the project lead's thread, text and screenshot. They have already sorted them: one message per topic.
- **A pasted item starts nothing.** The project lead adds it to `.equipe/app-feedback.md`: the date, the source (sponsor, tester, store), the sponsor's text word for word, and one line describing what the screenshot shows ("screenshot: the quote mark overlaps the E of Every day"). They commit, answer "noted" in one line and go back to what they were doing: no analysis, no proposal, no question, no agent, no story. An automatic reminder repeats it at each message from the sponsor.
- **No item is urgent, unless the sponsor says so explicitly.** The project lead does not judge urgency and does not ask about it, even for a broken function. When the sponsor says so, the `pm` puts the item at the top of the current version's pile. The sponsor's verdict on the package they were asked to test (goal reached or not) is not feedback: it is handled right away.
- **It is discussed at the next kickoff.** The inbox is not triaged during a version, nor at a release. At kickoff, during the step back, the `pm` reads all the pending items, analyses them and proposes a place for each (the version being scoped, a roadmap step, or discarded with the reason). The project lead presents them to the sponsor at gate 1, and what enters the version is decided with the sponsor. Only then does the project lead move them to `.equipe/app-feedback/YYYY-MM-DD.md` (archive, nothing is deleted) and the `pm` file them in the pile.
- **Follow-up, in the panel**: the pending items (the inbox), the items handled and what each became (`tableau.json`, key `feedback`: `[{ "text": "...", "outcome": "US-150 (V5)" }]`, `outcome` also for a fix or an item discarded with its reason), and the message to testers: at each release, the writer writes what changed thanks to them, the project lead puts it in `tableau.json`, key `tester_message`: `{ "version": "v6.3.1", "text": "...", "sent": false }` (`version` = the package), and sets `sent` to `true` when the sponsor says they sent it.
- **Reset at the kickoff of a new version**, to keep the panel clean: when every item handled in the previous version has its `outcome` and the message to testers is sent, the project lead empties `feedback` and `tester_message` (the archive keeps everything). Otherwise they leave them and tell the sponsor what is missing.

## Versions and releases
The product moves forward in versions (MVP → V1 → V2 → ...), described in `vision.md`. **There is no final version**: work is iterative, the direction guides choices, and the sponsor decides when the project stops.

**A version is a roadmap step, defined by its goal, not by a list** (the sponsor, 2026-12-13, after a version of a real project: once it reached testers, each release had become a version with its list, its size and its remainder, and each remainder one more version, from V6.1 to V6.4).
- **Goal and success sign.** At kickoff, the PM writes the goal in one sentence (what the user will be able to do that they could not before) and the **success sign**: what QA, then the sponsor, will see when the goal is reached, observable from the outside. The PM proposes them, with reasons, and discusses them with the sponsor until they agree (gate 1): it is an exchange, not a yes or no to a fixed text. Changing them afterwards is discussed again with the sponsor (gate 3), because they are what the sponsor judges the end of the version on. A version has no frozen list: nothing "remains" at its end, what is not done is simply lower in the pile.
- **A single pile, ordered by the PM** (`backlog.md`). At the top, the section of the current version: what serves its goal, in the order the team will take it; the rows of this section's table are the version's stories (that is what the panel and `check_board.py` count), a story abandoned or filed elsewhere leaves it. Below, one section per roadmap step (V7, V8...), each item under the goal it serves, with no fine ordering. The team always takes the highest "Ready" story of the current version. The PM puts at the top what the goal cannot be reached without; MoSCoW helps them order, it is not a batch.
- **What comes up along the way** (QA, code review, design review, an idea; not user feedback, which waits for the kickoff): the PM files it in the pile at its place, in the current version if it serves its goal, otherwise under the roadmap step it serves. If it serves none, the roadmap is what has aged: the PM reworks it to make room (a step widened, added, merged). **Nothing is dropped for lack of a place**; dropping a remark is proposed to the sponsor, with the reason. Only what **breaks the use** of what users already have (broken feature, data loss, unreadable screen in a common setting) goes to the top, as a fix for the next release; the PM justifies it in one line in the story. They prefer completing a criterion of a story not yet started over creating a new one.
- **Nobody cuts the current version.** No sub-version (V6.1, V6.2...), no version inserted to hold a remainder or a fix (the sponsor, 2026-12-13: "why make a version just for this fix?"). A bundled answer ("yes to all three") is not a request for a version. A guard checks it.
- **The roadmap is living, only the current goal is fixed** (on a real project at V6.3, the roadmap had not been revised since V1, and remarks were dropped because they fitted no version). The upcoming steps are provisional goals that the PM holds alone between two kickoffs: add, merge, widen a goal, reorder. Each change takes one dated line in `vision.md`, section "Roadmap changes" (date, what changes, why); the project lead mentions it to the sponsor in the next report, as information. A guard checks that a version added right after the current one is recorded there.
- **The step back, at each kickoff.** After the retrospective, before proposing the next step, the PM rereads the direction and the whole roadmap in the light of the ground covered: what was shipped, the items pending in the inbox, the retrospective, the pile. They write it in `vision.md`, section `## Step back before <version> (YYYY-MM-DD)`: the roadmap before, the roadmap after, why. The project lead presents it at gate 1 with the proposed goal, and the sponsor discusses it with the PM. A guard refuses any production agent in a version that follows a shipped one without its step back.
- **The kickoff is prepared with the specialists, then exchanged with the sponsor** (on a real project, the project lead did not call the right agent at the right time). After a release, in four steps: the project lead gathers the material (feedback, retrospective, state of the product) without asking the sponsor anything; the specialists of the subject (three at most, chosen by the subject; a technical subject, the tech lead alone) each give their opinion, without seeing the others', in `cadrage/<version>.md` (`## Opinion of the <role>`), starting from the problem and the sponsor's words, never from the project lead's leads; the PM confronts these opinions with the roadmap, takes the step back and writes `## PM synthesis` (agreements, disagreements and arbitration, recommendation, only the questions that truly belong to the sponsor); the project lead presents an argued proposal: who was consulted, the disagreements, the PM's recommendation, the questions. A guard refuses the kickoff PM as long as no opinion is written, and stops the project lead from handing back with a step back that has no opinion or no synthesis. A new project keeps its questions at the start: the PM runs the grilling, the project lead relays it.
- **A cross-cutting rule from the sponsor is an intention, not a spec** ("listen beneath the word", "simpler everywhere"): the domain expert says when and where it serves the user, then the designer says how, before the splitting. Applied to the letter everywhere, it makes the product heavier (learned on a real project).
- **One version at a time.** Nothing of the next step (story, mockup) starts before the current version is shipped and its retrospective is done. A guard checks it.

**A release is a package for testers, not a version**: no kickoff, no size, no retrospective. It carries a package number (tag `vX.Y.Z`, versionCode for a store), never a version name.
- **When**: the project lead proposes a release to the sponsor when there is enough new to show, or for a fix that hampers use. Each release has a cost (preparation, checks, notes, message to testers): they propose few. The sponsor launches the release on a store or to testers. Without a store or testers (a service only the sponsor uses), DevOps deploys on their own criteria, without asking.
- **Release notes are part of the package**: the `writer` writes them, then the `translator` in each other language of the app. As long as they are missing, the project lead does not propose the release to the sponsor.
- **How**: DevOps prepares it according to the release criteria of their role, and the project lead adds it to the version's `releases` in `tableau.json`.

**The end of a version**
- **The PM declares the goal reached**, based on what QA proved of the success sign, with one sentence of justification in `journal.md`. It is not up to the sponsor to know it: they cannot test anything before they have the package.
- The project lead has integration QA run, has the version's last release prepared and presents it to the sponsor, with the success sign to check in `tests`.
- **The sponsor tests the deployed package.** If they judge the goal not reached, the team continues in the same version: what is missing goes to the top of the pile, with no new version.
- If they confirm, the version becomes `shipped`, then comes the **retrospective** (one per version, never per release), then the kickoff of the next step.

**Heaviness is a blocking defect** (section "The experience"): QA and the visual review refuse it like a failed criterion.

**What is not a blocking defect**: a cosmetic gap seen only in an extreme setting (maximum text size, very small screen, emulation), a matter of taste, a possible improvement. QA and the designer note it as a remark, without a KO or a change request; the PM files it in the pile, under the goal it serves, if it is worth it.

**Out-of-criteria remarks settled in batches**: the project lead does not call the PM back after each QA pass or review for a remark. Remarks pile up and the PM settles them all at once every 3 or 4 finished stories. Only a remark that blocks use goes immediately.

## Epic format (in backlog.md)

```
## EPIC-01 - <title>
Version: MVP | V1 | ...
Status: Proposed | Approved | Rejected
Value: <why it matters to the user>
Scope: <in / out>
Team: <letter, if given to a parallel team>
Stories: US-001, US-002
```

## User story format (us/US-xxx.md)

```
# US-xxx - <title>
Epic: EPIC-xx
Type: Functional | Technical | Design
Status: Draft | Ready | In dev | Ready for QA | QA failed | QA passed | Done | Blocked
Priority: Must | Should | Could
Modules touched: <from architecture.md>
PM doubt: no | yes - <reason>   (yes = the sponsor approves before dev)
Models: dev Sonnet | Opus, QA Sonnet | Opus, security: no | yes - <reason if Opus or security>   (set by the tech lead before dev; Sonnet and no by default)

As a <persona>, I want <action>, so that <benefit>.

## Acceptance criteria
- AC1: Given <context>, when <action>, then <observable result>.

## Out of scope
## Dev notes        (dev: choices, files touched, tests, run commands, unverified / risks)
## History          (one dated line at each status change, with the author)
```

## Definition of Ready ("Ready")
- INVEST (Independent, Negotiable, Valuable, Estimable, Small, Testable).
- Every criterion is observable and checkable by someone who did not write the code.
- Its epic is "Approved"; if "PM doubt: yes", the sponsor has approved the story.
- If it touches the screen and a designer is involved: mockup available.

## Definition of Done ("Done")
- Code and tests committed by the dev, including a test that goes through all the data when the story adds or changes data in number.
- QA passed with evidence, regression checks green (unit tests, smoke run and the e2e tests of the files touched, relevant manual regression cases; the full run belongs to integration QA).
- Its test cases are in the `tnr/` regression suite, and those that lend themselves to it are automated (if test automation is involved).
- If it touches the screen and a designer is involved: visual review "Compliant".
- Its displayed texts follow `voix.md` and the "Interface texts" section (checked by QA).
- Merged into the main branch (for a parallel team).
- Criteria that cannot be checked automatically are in `checklist-manuelle.md`.

## Code rules
Apply to the dev and to the tech lead's review.
- **Surgical changes.** Every changed line ties back to the story. Don't "improve" neighboring code, don't reformat, follow the existing style even if you would do it differently. Dead code spotted outside the story is reported in the Dev notes, not deleted; only remove what your own change made useless.
- **Fix at the root.** Before fixing a bug, find every place that calls the affected function and fix the cause once, in the shared code, not in a single caller.
- **Reuse before writing**, in this order: what already exists in the project (used the way the surrounding code uses it), the standard library or the platform, an already installed dependency, and only then new code. Never a new dependency for a few lines.
- **What is never sacrificed to simplicity**: validation of input coming from outside, error handling that prevents data loss, security, accessibility, and what the criteria ask for.
- **Deliberate shortcut.** A known and accepted limitation is written as a comment in the form `shortcut: <the limitation>, <when to do better>`. In review, a shortcut signed this way is a decision, not a finding, unless real usage has already reached its limit.
- **Unverified / risks.** The Dev notes end with this line: what the dev could not check and the risks to know about ("none" if none). QA starts there.

## Security
If a `security` agent is involved in the project:
- A story marked `security: yes` has its requirements in `securite/US-xxx.md` before dev, turned into criteria by the PM.
- **No release with a "Blocking" finding open** in the latest security audit.
- **Real attacks and destructive tests**: by default on `localhost` or staging only; any other target requires the sponsor to confirm in writing that they own it or are authorized; a project taken over from a third party is attacked only locally. Staging holds no real secret or storage. Only on what the team has built, locally or in a dedicated staging environment created by DevOps for the occasion, with fake data, then destroyed. On one of the sponsor's machines or a hosted service: the sponsor's consent for each campaign, and never a load test or denial of service on shared hosting. Never on real data, never against a third-party service.
- A fixed flaw becomes a case in the `tnr/` regression suite.

## Delivery loop
- Dev → QA (+ cases added to the regression suite) → (Design review) → (Test automation) → (Integration) → Done.
- Order: the highest "Ready" story of the current version's pile (see "Versions and releases").
- Regression: nothing is rechecked wholesale by hand. The automated suite covers what is automated; only the relevant `Manual` cases are replayed by hand; `Sponsor only` cases go into the manual checklist.
- **QA chooses its cases, it does not test everything.** It starts from the risk: the brief says what changed and what can break, never "test everything". Data is covered in full by a dev's automated test, which QA checks exists and passes; QA tests the behavior by hand, with few cases: one per equivalence class, the limits, the state transitions, settings crossed in pairs. After a defect, the other data affected is found by a test, not by hand. Its report says which cases and why.
- QA failed or design changes needed → back to the dev: the same agent if it is still under 2 M equivalent tokens, otherwise a fresh agent that starts from the QA report (see "Agent consumption"). 3 round trips at most in total, otherwise "Blocked" + question, and move on to the next story.

## Agent consumption
Measured on a real project (06/12/2026): agents are 82% of the consumption, and for long-running agents 62 to 78% of the cost comes from rereading their own context at every turn. Hence:
- **No agent beyond about 2 M equivalent tokens** (around a hundred turns): a story too big for one agent is split before development. Equivalent tokens weigh each token by its price: input + 0.1 x cache reads + 2 x cache writes + 5 x output. It is the unit of the retrospectives and of the guard; the raw total shown elsewhere is much larger.
- **One fresh agent per story.** An agent is resumed only to fix the same story, never for the next one. If it has gone beyond 2 M and the story comes back KO, a fresh agent makes the fix, from the QA report and the Dev notes. A guard warns the project lead when they try to resume one.
- **Short outputs**: test suites run showing failures only; no full-file reread when a section is enough.
- **Targeted briefs**: a brief points to the relevant sections of files, not whole files.
- **Reference documents of 30 KB at most** (a real project: 580 KB of documents before the first story, reread by every agent). `vision.md`, `architecture.md`, `design.md`, `voix.md` and `conventions-projet.md` are read in full: each one starts with a summary of what it holds, and the detail moves to appendices (`architecture/<topic>.md`, `design/<topic>.md`, `voix/<topic>.md`...), read only by the agent whose task touches them. The file keeps what is in force: a replaced decision leaves it, the history is in `journal.md`. Whoever owns the file tidies it when it goes over, before adding to it. `journal.md`, `backlog.md` and `retro.md` are read by section or by search, never in full.
- **Reports of a few lines**, in the format each agent asks for.
- **Opus only on a risk marked by the tech lead** (see `/equipe`), Sonnet everywhere else.

## Machine load and working copies
The sponsor's machine and token limit are shared. Too many agents at once make tests fail under load, grab ports and cost a lot.
- **At most 3 active agents at the same time**, all teams included.
- **Test suites run alone**: an agent does not start the unit tests or the e2e run while another agent's are running. The e2e test port can be set through an environment variable from the foundation on.
- **One dev per working copy.** Two devs in the same folder mix their commits and break each other's tests. To move two stories forward at the same time, you need a parallel team with its own copy; otherwise work is chained.
- **E2E tests**: the smoke run for each story; the full run only before a release (integration QA) or after a cross-cutting change.
- **No agent changes the branch of the main folder** (`git checkout`, `git switch`): it stays there on the main branch or works in its own working copy (`../_equipe/<project>/`). (On a real project, a dev switched the main folder to their branch, and two of the project lead's commits landed on it.)
- **Each agent stops what it started** (dev or preview server, emulator, background test process) by its PID before handing back, and says so in its report. After each report, an automatic check gives the project lead the list of emulators and project commands still open: they stop by PID those of the agent that just finished, and leave those of an agent still active or of the sponsor. The check closes nothing itself. (A forgotten server once took 22 GB of memory and slowed the sponsor's computer.)

## Agents' working files
Everything an agent creates in order to work and that is not the project (git working copies, logs, trial scripts, screenshots, temporary folders) goes in **one folder per project**: `../_equipe/<project>/`, next to the repositories' folder. Never at the root of a drive, never loose next to the repositories, never inside the project folder outside what git ignores.
- Clean copy to judge a commit: `../_equipe/<project>/wt-<item>`; a team's working copy: `../_equipe/<project>/team-<letter>`; everything else: `../_equipe/<project>/tmp/<role>-<story>`.
- The agent that creates a working file or folder deletes it at the end of its task (for a git copy: the rule in the next section). What must outlive the task (a QA copy between two passes) is deleted at the last pass.
- At each release, DevOps empties the project's `tmp/`.
- At each retrospective, the project lead lists what has been sitting in `../_equipe/<project>/` for more than 7 days and reports it in the retro; they delete only what they have checked no team is using (`git worktree list`).

## Check on a clean copy
QA, visual review and code review happen on a **clean copy of the commit being judged**, never in a folder where someone is working: `git worktree add --detach ../_equipe/<project>/wt-<object> <commit>`, outside the project folder. QA keeps its copy from one pass to the next on the same story: it moves it to the new commit (`git checkout --detach <commit>`) and reinstalls dependencies only if the lockfile changed. The copy is removed after the last pass (story passed, or review finished): `git worktree remove --force`, then `git worktree prune`. **Before removing a copy**, check with `git status --short -- .equipe/app-feedback.md` whether the inbox was modified there (without opening it): if so, append what was written to the inbox of the main folder (`git diff` of that file, added lines only), otherwise a note from the sponsor would be lost. No orphan copy may remain. Only remove with `--force` a copy you created yourself in this pass, after checking its path with `git worktree list`.
To measure a layout (sizes, line breaks), use headless Playwright or a **visible** browser pane: a hidden pane does not repaint the page and gives wrong measurements.

## Parallel teams
- The project lead alone decides to open or close a team (3 at most), under the conditions of `/equipe`.
- A team = one dev + one QA, in its own git working copy (created by DevOps). PM, designer, tech lead and DevOps are shared.
- The `.equipe/` files are only edited in the main folder.

## Git and releases
- The dev commits each story's code on their branch. They do not push or merge.
- The project lead may commit only the `.equipe/` files (message `team: ...`), never code.
- DevOps merges, decides on the release (criteria in their role), tags, pushes and deploys. **Tagging and pushing are never a question for the sponsor**: they follow DevOps' decision, even when the version is first installed on the sponsor's device or the sponsor has a checklist to go through (it does not block the release; what they find becomes a story). If a permission guard refuses the push, the project lead tells the sponsor in one line, as a technical step for them to take, not as a decision to make.
- Private remote repository. Never `push --force` or rewriting the main branch.
- **A store upload is one command**, prepared by DevOps from the first upload: build, checks (versionCode, API level, console requirements, release notes present in each language of the app), upload, release notes. The sponsor decides on the upload and only does what the console reserves for a human (creating the account and the key the first time, final approval); DevOps gives them these steps one screen at a time, checked against the console of the moment (on a real project: an incident at each of the last three uploads).

## Automatic guards
Claude Code hooks, installed with the plugin, run `tools/guards.py` at each action, without anyone having to think of it (on a real project: about 70 corrections from the sponsor in 191 messages, mostly known rules that were forgotten). They cost no tokens when all is well.
- **End of the project lead's turn**: they do not hand back while the board lags behind the backlog, the last shipped version has no retrospective, that retrospective lacks some of its headings, or a separate version appeared on the board while the current version is not shipped (inserted before the next version, or named as a sub-version of the current one; a version added further down the roadmap, or recorded in "Roadmap changes" of `vision.md`, is the PM's normal work), or a version was born at kickoff right after the new current version, before the next step of the roadmap, with no request from the sponsor quoted in the journal (a line with the word "sponsor" and their words in quotes, with the name of the version inside the quotes). If they have already been stopped once, the guard lets them through and warns the sponsor.
- **Launching an agent**: no production agent (dev, QA, designer, writer, translator, test automation, art director, marketer, domain expert) while the last shipped version has no retrospective, nor for a story of an upcoming version (story cited in the agent's description), nor in a version that follows a shipped one while `vision.md` has no step back for it (title `Step back before <version>`). Exception at kickoff: the designer, the art director, the marketer and the domain expert may give their opinion before the step back. The `pm` of a version that follows a shipped one, with the step back not done yet, is refused as long as `cadrage/<version>.md` has no `## Opinion` section.
- **End of the turn, at kickoff**: the project lead does not hand back when the step back of a version that follows a shipped one is written but `cadrage/<version>.md` has no opinion or no `## PM synthesis`: the kickoff is not ready to be presented.
- **Resuming an agent** (`SendMessage`): beyond 2 M equivalent tokens, the first message is refused with the figure, so that the project lead starts a fresh agent instead. If they have a good reason to resume it, the same message sent again goes through.
- **Return of an agent**: the project lead receives the list of emulators and project commands still open (PID, start time). Nothing is closed automatically.
- **Git command**: no branch switch (checkout, switch) in the main folder of a project.
The project lead's session is linked to the project by `/equipe <project>` or by its first call to `update_story.py` or `check_board.py`. Each guard applies only from the template version that created it (the `Version:` line of the project's `CONVENTIONS.md`). A guard that blocks wrongly is reported to the sponsor, for the common template.

## Retrospective
**Always a "Consumption" section in the retrospective**: before writing it, the project lead runs `explain-usage` (the `anthropic-skills:explain-usage` skill, or `/explain-usage` typed by the sponsor) and writes down where the tokens actually went (share of messages, agents, file rereads), then one or two quantified levers to consume less. A retrospective without this section is incomplete.

**The retrospective starts automatically** once the sponsor confirms the goal is reached (version `shipped`), never after a mere release, without waiting for the sponsor to ask. **It follows a fixed list**, which the project lead checks point by point before showing it, with these headings in the `## Retro <version> - YYYY-MM-DD` section: "Figures", "What worked", "What got stuck", "Answers to open questions", "Actions", "Consumption" (by role). **A defect in how the team works** (forgotten rule, overloaded role, skipped step) is also sent to the thread that maintains the common template, not only written in the project's retro.

At the end of a version (after the sponsor's confirmation), the project lead takes stock in `retro.md`: what worked, what got stuck (KO loops, blockers, cut-offs due to the token limit), and actions. The sponsor's token limit (per 5-hour window) is the cost constraint: if it is often reached, the retro proposes how to use less (fewer parallel teams, smaller stories, fewer reviews...). **Actions that only concern this project are written by the project lead in `conventions-projet.md` as soon as the sponsor approves them**, in the same turn, with their origin; those valid for every project are proposed to the sponsor for the common template. **The next retrospective takes up each action approved at the previous one**, under "Actions": kept or not kept, and what to do about it if not (on a real project, actions had never been written down, so never followed).

## Interface texts
What is specific to the product is in `voix.md`, owned by the **writer** (`writer`), who also writes every text the user reads (since v25; the art director keeps only the visual direction). The dev writes the small texts following it (buttons, labels, error messages). The writer writes every text that explains the product or a new idea: first launch, instructions for a new exercise, empty screen, notification, store listing, messages to testers. The mockups use the real texts. QA checks every text, with the newcomer test: a text that contradicts `voix.md` or these rules is a fail, and its fix goes back to the writer, not to the dev. **The writer is a mandatory step**: they reread a mockup's texts before it goes to the sponsor, and write a story's text table before the dev; QA compares the screen with this table without calling them again. A "to check" note they write in `voix.md` becomes a backlog line, filed by the PM (on a real project, a mockup reached the sponsor with labels nobody had reread, although the doubt was noted). An AI's default style is that of a LinkedIn post: that is what we avoid. These rules apply in every language.
- An interface text informs or lets you act. A button says what will happen ("Save the meal"), not an emotion ("Let's go!").
- No reflex congratulations or encouragement ("Great job!", "Awesome!", "Keep it up"), no exclamation marks, unless `voix.md` calls for them.
- No ad or LinkedIn vocabulary: discover, boost, unlock, transform, supercharge, revolutionize, in just a few clicks, your companion, your ally, the ultimate tool, powerful, amazing, seamless, your journey.
- No decorative emoji. An icon only if it helps recognize something.
- No help sentence under an element: labels and values are enough. An explanation comes only if the user asks for it or risks a mistake.
- Empty screen: what is missing and how to fill it, in one sentence, without forced humor. Error: what happened and what to do, without "Oops".
- **State the fact, not an effect.** No personification, no literary or mysterious phrasing, no pair of short sentences that lands like a punchline. Test: rewrite the text as one neutral sentence; if it says the same thing, keep the neutral one. Rejected example: "I only see your dinners. The rest of your day escapes me."; instead: "Only your dinners are logged: the rest of the day isn't counted in the summary."
- The app speaks in the first person ("I") only if `voix.md` calls for it (a coach, for instance), and even then it states the facts plainly.
- A title or label names what is under it, not a relationship with the app, even for a coach: "Your preferences", not "What I remember about you".
- **The newcomer test.** Every sentence is understood by someone from the target audience who opens the product for the first time and sees only this screen: no name the team gave to a part of the product ("the toolbox", "the weekly round-up") unless it is shown at the same moment, no abstract phrase ("the right answer", "this gap"); say what the person sees, does or gets.
- **Provisional texts.** A mockup (art director, designer) uses the writer's texts if they exist; otherwise, each text in it is marked "provisional". The dev never codes a provisional text: the project lead calls the writer first. A provisional text visible in the app is a QA fail.
- The same words for the same things everywhere (glossary in `voix.md`).
- **Several languages.** The writer writes in the reference language, the `translator` adapts into each target language (one call per language, into its native language) and keeps one glossary per language in `voix.md`. The dev never translates. No human native-speaker review (the sponsor's decision): the translator reaches that level alone. The product's **content** (words, definitions, examples of a learning app...): the project lead decides case by case who translates it and who reviews it (translator, domain expert, writer). QA checks in every language that no text is cut off, none is left in the reference language and the glossary is followed.
- Nothing made up: no figure, testimonial or promise.

## The experience
The experience has owners: the **designer** holds it, the **art director** settles a disagreement, the **marketer** confronts it with the target user. The PM keeps the what and the why; the how and the feel are theirs. The project lead does not design it: they pass on the sponsor's need and refusals, never a solution.
- **The interaction rules are written in the style guide** (`design.md`, section "Interaction rules"), by the designer, and approved by the sponsor: the **journey** (where you come from, where you go, how many gestures for the main action); **three levels** of element, with a single style per level: navigate (change screen), act (do something on the screen), inform (read, no gesture); the **maximum density** of a screen; the **device's native gestures** (a mobile app follows mobile habits: bottom bar, system back, swipe, thumb zones; not a shrunken web page).
- **Every mockup and every visual review is judged against these rules**, then against the graphic style guide.
- **A mockup converges in three passes** (a real project: sixteen designer passes, each verdict relayed by the project lead). After the third pass without agreement from those who judge it (art director, writer, expert, marketer), there is no fourth pass: on the experience, the art director decides between the options on the table; on a sponsor's rule or a product choice, the question goes to the sponsor with the options and the art director's recommendation. A pass does not count when it answers a new request from the sponsor. The count is recorded in `journal.md` at each pass ("pass 2/3").
- **Heaviness criterion, blocking** in visual review and in QA: an element repeated for no reason, a secondary action as visible as a navigation, a screen whose height doubles for an added feature. It is a KO, not a remark.
- **At kickoff**, as soon as a version touches the experience, the designer, the art director and the marketer give their opinion (section "Versions and releases").

## Visual identity
The art direction (`design.md`, at the top) starts from the product's world, not from a style "for this type of app". The designer turns it into a style guide without redoing it. **The default style** is ruled out unless the art direction explicitly chooses it, with a reason drawn from the world: purple, indigo or blue gradients; frosted glass; rounded cards with shadows for everything; Inter, Roboto or the system font by default; emojis instead of icons; large centered headline and subtitle like a landing page; pills and badges everywhere; white background with a purple accent.

## The product promise
The promise is what the product says it does, for whom and against what problem. It shows up everywhere: `vision.md`, store listing, landing page, first launch, messages to testers. A wrong promise gets copied from agent to agent without anyone rereading it. Three rules (from a real incident: a PM inference, never approved by the sponsor, ended up as the store listing's hook and the first-launch screen):
- **Sourced.** In `vision.md`, each sentence of "for whom", "the problem" and "what makes the product useful" cites its source: the sponsor's words (short quote or answer number) or a domain expert's notes. What the PM infers on its own is marked "PM hypothesis" and goes to the sponsor as a question; a hypothesis is never the basis of a public text.
- **Reread in full at each change of direction.** When the sponsor changes what the product is about, the PM rereads every section of `vision.md`, then `voix.md` and the existing public texts, and fixes or reports everything that contradicts the decision, not only the section touched.
- **Approved in one sentence before it goes out.** Before a public text or a first launch goes out (store, page, intro, message to testers), the project lead shows the sponsor **the promise alone, in one sentence**, and waits for their OK; handing over a text to copy is not approval. The approved promise is recorded in `journal.md` with the sponsor's sentence: it is asked again only if it changes (change of direction, new audience). In the brief of an agent that writes or draws the promise, the project lead quotes the sponsor's words, not a rewording.

## Decisions
A reversible decision taken without the sponsor is recorded in `journal.md` (date, author, decision, reason).
Left to the sponsor: exposing anything outside their network (Internet, open port, public repository, store), any spending, any data deletion.
**A question whose answer follows from a rule or a decision already made does not go up to the sponsor**: the project lead applies the rule and reports it under "Decided without you".
**A step the sponsor takes themselves** (store upload, a signing key's password, installing on their phone) is recorded as done (journal, board, release notes) only after they say they did it: preparing is not doing.
**Installing a free development tool from its official source** (Android system image, SDK, package, test browser), even a large one, is the team's decision: it installs it, notes it in `journal.md` and does not ask the sponsor. It asks only if the disk is out of space. Third-party data whose licence matters (corpora, fonts, images) is not a tool: the PM decides.

## Writing
In the language of the settings (see "Language"). Plain hyphen `-`, never long dashes.
- **Talk to the sponsor in the team's usual way** (in French, "tu"), in every message and file meant for them, whatever form of address the product uses: the form of address and the "I" set by `voix.md` apply only to the product's texts.
- **Texts for the sponsor** (`tableau.json`, version plans, questions, messages) follow the same rules as "Interface texts": say the fact, not an effect; no advertising vocabulary; no closing line that sells ("so you come back every day without getting bored").
- **The `Current version` line of `backlog.md`** (former name: `Current increment`) states the present situation in one sentence (scoped, approved, in development with what is left, shipped). It is **rewritten** at each change, never extended: the history is in `journal.md`.
