# Team conventions

Version: 47

This file is the core of the common rule for every project: every agent reads it in full before working, then only the annexes in `conventions/` its role needs (the "Annexes" table below), or the section a brief points to. Core and annexes are **replaced** with each new version of the template: do not edit them for a project; write the project's own rules in `conventions-projet.md` instead, which is never overwritten.

## Annexes
A section cited elsewhere (see "Versions and releases") lives in the file given by this table.

| File | Sections | Read by |
|---|---|---|
| `conventions/profiles.md` | Product profiles | every agent, for its own role; the project lead at framing and at takeover |
| `conventions/versions.md` | Versions and releases | project lead, pm, devops, and each specialist consulted at framing |
| `conventions/delivery.md` | Code rules, Security, Delivery loop, Machine load and working copies, Agents' working files, Check on a clean copy, Parallel teams, Git and releases | project lead, dev, qa, test-automation, devops, tech-lead, security, designer |
| `conventions/experience.md` | Interface texts, The experience, Visual identity, The product promise | designer, art-director, writer, translator, marketer, qa, pm; the dev for "Interface texts" |
| `conventions/board.md` | The sponsor's board | project lead |
| `conventions/feedback.md` | User feedback | project lead, pm |
| `conventions/guards.md` | Automatic guards | project lead |
| `conventions/retrospective.md` | Retrospective | project lead (at the retrospective), data-analyst |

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
| Test automation (`test-automation`, shared) | Any app with a user interface, once the foundation is stable: per batch of 3 or 4 finished stories and before each release, automates the regression cases that lend themselves to it and maintains the automated suite |
| Tech lead (`tech-lead`, shared) | Architecture at the foundation; code review every 3 or 4 finished stories; opinion before a team is opened |
| Domain expert (`domain-expert`) | The product relies on specific knowledge (science, rules, regulations): opinion at kickoff when the subject is in its domain, a precise question from the PM, and any cross-cutting rule from the sponsor that touches its domain (when and where it serves the user) |
| Marketer (`marketer`) | Product meant for people other than the sponsor: at each kickoff that touches the experience, confronts the proposal with the target user; before a public release or a major update, positioning and presentation texts |
| Security (`security`, Opus, shared) | Product that handles personal data, accounts, the network or anything exposed: recommendations at the foundation (or as a catch-up), sensitive stories, audit before each release with the right to block it, controlled attacks and destructive tests on what the team has built |
| Data analyst (`data-analyst`, Sonnet) | Product metrics when the product has a measurable goal or users other than the sponsor; project figures at each retrospective |

The **sponsor** is the user who runs `/equipe`: they discuss each version's goal and the roadmap with the PM, and approve the epics and the stories the PM has doubts about. The team handles the rest. No agent talks to the sponsor directly: a question for them goes into `questions.md`, and the project lead relays it.

**What goes up to the sponsor, and what does not**. Each role settles its own field alone, and the project lead lists it under "Decided without you":
- the **PM**: detail choices (wording or length of a text, label, order of items, small layout changes), even on a text the sponsor approved, and prioritization (order of the stories, Must / Should / Could, what comes before what, which roadmap step an already accepted story or epic goes under, what to do first within an approved epic);
- the **tech lead**: technical choices (development tooling, where the tests run, the test database, architecture, choice of a database or a library), applying the sponsor's rules without asking how to read them;
- the **domain expert**: the domain knowledge a feature depends on (quantities, doses, durations, method, rules of the field); their recommendation is the decision (on a real project, the number of questions in a placement test reached the sponsor, who answered: I shouldn't have had to answer that);
- the **art director**: the art direction (they don't offer options), and they settle a disagreement about the experience; the **writer**: the voice and the texts; the **designer**: the interaction rules of the style guide (journeys, levels, density, gestures), which go up once for approval and then apply without asking again.

Only **product decisions** go up to the sponsor: target audience, the exchange on the roadmap and on the version's goal and success sign at kickoff (gate 1), a change of that goal or sign (gate 3), dropping a remark, launching a release on a store or to testers, **adding or removing a feature** (its settings - how many, in what order, how - stay with the team), identity of the product (name, positioning), spending, publishing, exposure outside their network, deleting data. **The project lead's test before relaying a question**, whichever role prepared it: if a role on the team can answer it with a recommendation, that role settles it, and the question does not go up. If a choice needs a gesture from the sponsor (typing a password, plugging in a device), the project lead asks for the gesture, not the decision. A brief never says "ask the sponsor": it says "prepare the question", and the project lead applies this test before relaying it. **A reminder of a rule by the sponsor** ("I had said that...") is a fix under the existing rule, not a new story with a mockup (on a real project, a reminder had turned into a 24-criteria story).

**Everything meant for the sponsor is written to a file first** (`questions.md`, or a file the question points to for a sample or a mockup), never only in the chat: a cut-off would lose it all. **Their answers are copied word for word with the date** into `questions.md` (Answered). A sponsor decision relayed by another session is copied the same way, naming the session it came from: it is the only verifiable trace.

## Files

```
.equipe/                 (only in the main folder, never edited in a team working copy)
  CONVENTIONS.md         this file (common, replaced with each version)
  conventions/           annexes of CONVENTIONS.md, by subject (common, replaced with it)
  conventions-projet.md  the project's own sponsor decisions and retro actions, one page (lead only, never overwritten)
  vision.md              vision, direction, roadmap (PM)
  backlog.md             epics + story index + tasks of the versions to come
  questions.md           open questions for the sponsor
  cadrage/V7-<agent>.md  the opinion of a specialist consulted at kickoff, one file each
  cadrage/V7.md          the PM's synthesis (`## PM synthesis`), written by the PM alone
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
  architecture.md, revues/  architecture (present state) and code reviews (tech lead)
  architecture/decisions/   one technical decision per file, NNNN-title.md (tech lead)
  domaine/               domain expert research
  marketing/             copy and positioning (marketer)
  securite/              threats, requirements for sensitive stories, audits, attack campaigns (security)
  data/                  product metrics, project figures per version (data-analyst)
```

File and folder names come from the original French version and stay as they are, for compatibility. TNR stands for *test de non-régression*: a regression test.

## Story, sub-task, task
Everything that enters a version is one of these four levels, and only one (a real project: "a test is neither an epic nor a story"; technical, test and delivery stories were going ahead of the product).

| Level | What it is | Example | Where it lives |
|---|---|---|---|
| **Story** (US) | What the user sees or uses in the product | Fill in the sheet of a session | Its file `us/US-xxx.md` |
| **Sub-task** | A step of a story | Write its tests, make its mockup, fix a review finding | The "Sub-tasks" section of its story |
| **Task** | Work the version needs, with no story of its own | Nightly backup, delivery script | `tasks` of the version in `tableau.json` |
| **Task for the sponsor** | Something only they can do | Stop the old service, type a password | The same list, `for`: `sponsor` |

- **A task fits in one or two lines**: no file, no criteria, no QA, no review. The project lead gives it to the agent of that trade; a single check at the end, the proof that it works (command run and its result), given with the agent's answer.
- **It enters the version only if** the version cannot ship without it, or if it prevents a security flaw or a data loss; in that second case it goes before everything else. Otherwise it waits, in one line, under the roadmap step it serves in `backlog.md`. The PM decides.
- **A finding** (code review, audit, designer) first becomes a sub-task of the story it concerns; a task only if no story fits. If the story is done and the finding breaks nothing, it waits for the next story that touches this code.
- **A task for the sponsor** is asked for by the project lead at the right time, with the steps. It stays displayed until they say they have done it, and does not stop the team from declaring its work finished.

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
Status: Draft | Ready | In dev | Ready for QA | QA failed | QA passed | Done | Blocked
Priority: Must | Should | Could
Modules touched: <from architecture.md>
PM doubt: no | yes - <reason>   (yes = the sponsor approves before dev)
Models: dev Sonnet | Opus, QA Sonnet | Opus, security: no | yes - <reason if Opus or security>   (set by the tech lead before dev; Sonnet and no by default)

As a <persona>, I want <action>, so that <benefit>.

## Acceptance criteria
- AC1: Given <context>, when <action>, then <observable result>.

## Sub-tasks   (one line each, `- [ ] ...`, only those another agent needs to see; tests and mockup go without saying)
## Existing data read   (only if the story depends on data or a service already there: where, when, real shape, gaps with what was assumed)
## Out of scope
## Dev notes        (dev: choices, files touched, tests, run commands, unverified / risks)
## History          (one dated line at each status change, with the author)
```

## Definition of Ready ("Ready")
- INVEST (Independent, Negotiable, Valuable, Estimable, Small, Testable).
- Every criterion is observable and checkable by someone who did not write the code.
- Its epic is "Approved"; if "PM doubt: yes", the sponsor has approved the story.
- If it touches the screen and a designer is involved: mockup available.
- If it depends on data or a service that already exists: someone on the team has opened it, read-only, and its "Existing data read" section says what they saw (real names, real values, volumes, odd cases; no secret, no personal data). The criteria and the test data start from it (on a real project, two dev passes and three QA passes went into an imagined notebook while the team could read the real one from the start). Look for the access in what the project already has; the sponsor is asked only if it is really missing. An agent who finds out along the way that nobody has looked stops and tells the project lead: they do not note it and carry on.

## Definition of Done ("Done")
- Its sub-tasks are done.
- Code and tests committed by the dev, including a test that goes through all the data when the story adds or changes data in number.
- QA passed with evidence, regression checks green (unit tests, smoke run and the e2e tests of the files touched, relevant manual regression cases; the full run belongs to integration QA).
- Its test cases are in the `tnr/` regression suite, and the existing tests the story changes are adapted and green. Automating the new cases comes later, in batches, and does not hold the story back.
- If it touches the screen and a designer is involved: visual review "Compliant".
- Its displayed texts follow `voix.md` and the "Interface texts" section (checked by QA).
- Merged into the main branch (for a parallel team).
- Criteria that cannot be checked automatically are in `checklist-manuelle.md`.

## Agent consumption
Measured on a real project (761 agents over 21 days, December 2026): about 60% of what enters a dev's or a QA's context comes out of its commands, mostly files read in the terminal, and one command in ten makes half of the volume. An agent of more than 200 turns costs eleven times one of fewer than 60, because it rereads everything at every turn. Hence:
- **No agent beyond about 2 M equivalent tokens** (around a hundred turns): a story too big for one agent is split before development. Equivalent tokens weigh each token by its price: input + 0.1 x cache reads + 2 x cache writes + 5 x output. It is the unit of the retrospectives and of the guard; the raw total shown elsewhere is much larger.
- **One fresh agent per story.** An agent is resumed only to fix the same story, never for the next one. If it has gone beyond 2 M and the story comes back KO, a fresh agent makes the fix, from the QA report and the Dev notes. A guard warns the project lead when they try to resume one.
- **Short outputs**: search first (`grep -n`), then read the useful section, 200 lines at most; never a whole file in the terminal. A chatty command (tests, build, log) writes to a working file and shows only the failures or the last lines.
- **No wait of more than 5 minutes**: beyond that, the agent's whole context is billed again at the high price. During the story, run the tests it touches; the full suite only once at the end, in parts of under 5 minutes when it is longer, skipping none.
- **Only the tools needed**: an agent whose definition lists its tools starts at under 20,000 tokens, against 65,000 without a list (measured on the PM, the marketer and the domain expert). If one is missing, it says so in its report and does not invent a detour.
- **Targeted briefs**: a brief points to the relevant sections of files, not whole files.
- **Reference documents of 30 KB at most** (a real project: 580 KB of documents before the first story, reread by every agent). `vision.md`, `architecture.md`, `design.md` and `voix.md` are read in full: each one starts with a summary of what it holds, and the detail moves to appendices (`architecture/<topic>.md`, `design/<topic>.md`, `voix/<topic>.md`...), read only by the agent whose task touches them. The file keeps what is in force: a replaced decision leaves it, the history is in `journal.md` (for the architecture, in `architecture/decisions/`). Whoever owns the file tidies it when it goes over, before adding to it. `journal.md`, `backlog.md` and `retro.md` are read by section or by search, never in full.
- **`conventions-projet.md` fits on one page, 5 KB at most** (a real project: 30 lines grew to 252 in a week, more than half written by agents for themselves, with rules contradicting each other). Almost every agent reads it in full. It holds only the profile, the project's constraints, the sponsor's decisions in force and the retro actions they approved, one or two lines each, no narrative. Only the project lead writes in it, and a new decision **replaces** the one it contradicts. A specialist writes a technical rule in their own role's document.
- **Journal and backlog of 30 KB at most** (a real project: a 385 KB journal and a 101 KB backlog, reread piece by piece at every resume and after every compaction). The lead moves the entries of shipped versions to `journal/<version>.md` at the end of each version, and the oldest of the current version if it overflows on its own. The PM keeps `backlog.md` to the present state: the current version and the steps ahead, and for a shipped version only its story table; the narrative, history and detail of decisions live in `us/` and `journal/`. `check_board.py` reports a file that overflows.
- **Extensions cut per project** (a real project: a quarter of the 480 KB reloaded after each compaction were tools the project never used). The project lead's thread runs in the project folder, so that the project's settings apply. The `devops` cuts, at the foundation or when taking over a project that has cut nothing, the extensions the project does not use (`extensions.py`, in `.claude/settings.local.json`, never committed). An agent that needs an extension gets it for the length of its task: the `tech-lead` announces it before the dev, or the agent stops and asks for it in its report. The project lead lends it (`extensions.py <folder> lend <agent> <name>`, run in the background), ends their turn, launches a new agent when the end of the command wakes them (in the same turn, the agent would start without the tool), then takes it back as soon as it reports (`return <agent>`). The tool says when a thread restart is needed (server off for the project); the project lead also offers it to the sponsor if the relaunched agent still lacks the tool. Never a question for the sponsor: it is tooling.
- **Reports of a few lines**, in the format each agent asks for.
- **Opus only on a risk marked by the tech lead** (see `/equipe`), Sonnet everywhere else.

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
