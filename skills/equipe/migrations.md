# Migrations of the /equipe model

Instructions specific to each version of the model, newest first. The project lead reads this file only when migrating a project (step 4 of "The migration" in `SKILL.md`): apply those of the versions after the project's version, up to and including the model's.

## v47

At kickoff, each specialist writes their opinion in their own file `cadrage/<version>-<agent>.md`, and `cadrage/<version>.md` holds only the PM's synthesis. Applies from the next kickoff; past kickoffs do not move. A rule in `conventions-projet.md` that says the same can go.

## v46

Four levels instead of one: story, sub-task, task, task for the sponsor; there are no technical stories any more (conventions, "Story, sub-task, task"). Have the `pm` reread the stories not yet started, current version and steps to come: a test, tooling, a review fix or a delivery becomes a sub-task of the story concerned, or a task; something only the sponsor can do becomes a task for them. Remove these stories from the backlog table and from the features, and set their file to "Abandoned - became a task". Add `tasks` to the current version of `tableau.json` (`taches`, with `titre`, `pour`, `etat`, `comment`, if the file uses the French keys). Stories started or done do not move. A rule in `conventions-projet.md` that says the same can go.

## v45

`conventions-projet.md` fits on one page and only the project lead writes in it (conventions, "Agent consumption"). Rewrite it: one or two lines per constraint, sponsor decision in force or approved retro action; remove what a later decision contradicts; move a technical rule that is still useful to its role's document and remove the others (git keeps the old text). When in doubt about a sponsor decision, keep it.

## v44

Taking over an existing project starts from the existing product opened for real, one page corrected by the sponsor and a minimal first version (step "Taking over a project"). Nothing to do on a project already run by the team.

## v43

A story that depends on data or a service already there is "Ready" only once it has been read (conventions, "Definition of Ready"). For the current version's stories that are "Ready", "In dev" or "QA failed" and depend on some, have the existing data read and "Existing data read" filled in before the next dev or QA pass. Finished stories do not change.

## v42

The thread is never cleared without the sponsor's yes any more, and a tool is lent for the length of a task. The project lead offers a restart when the guard reports it (SKILL, "Thread restart"); if `conventions-projet.md` or `reprise.md` plans an automatic restart, remove it. All agents start with a short tool list: if one needs something else, lend it (conventions, "Extensions cut per project").

## v41

Fewer tokens per agent, and two retro actions from a real project. The dev adapts and replays the existing tests their story changes, end-to-end included. Test automation comes per batch of 3 or 4 finished stories and before each release: give it a batch of the finished stories it has not seen yet. `architecture.md` keeps only the present state: at the `tech-lead`'s next pass, it moves the decisions still useful to `architecture/decisions/`, without rebuilding the whole history. The output and waiting rules (conventions, "Agent consumption") apply by themselves. If `conventions-projet.md` contradicts one of them, the project keeps it only if it says why. At launch the project lead switches its own thread to Fable when the app allows it (SKILL, "Models").

## v40

Three rules against a thread that consumes without producing (a real project). When the guard reports that the thread has compacted too often, the project lead offers the sponsor a restart and waits for their yes (SKILL, "Thread restart"). A technical finding is measured against the stakes (conventions, "Versions and releases"): have the `pm` review the technical stories of the current version not yet started, and file under the step they serve those that do not serve its goal. `journal.md` and `backlog.md` are 30 KB at most (conventions, "Agent consumption"): move the entries of shipped versions to `journal/<version>.md`, and have the `pm` bring the backlog back to the present state. Finally, the thread moves to the project folder (SKILL, "The folder") and the `devops` cuts the extensions the project does not need, if not done yet (conventions, "Agent consumption"). In the desktop app, after a restart the sponsor's first message resumes the project by itself (guard): nothing to do in the project.

## v39

`CONVENTIONS.md` becomes a core read by everyone (about 17 KB), and the rest moves to annexes by subject in `.equipe/conventions/` (on a real project, 62 KB were reread by every agent and after every compaction). No rule changes, only where they live: each agent reads the core, then its role's annexes (the core's "Annexes" table). Step 1 of the migration copies the `conventions/` folder along with the core. If `conventions-projet.md` cites a section of the conventions, nothing to do: the core's table says where it lives.

## v38

documents read in full are 30 KB at most, with a summary at the top and the detail in appendices (conventions, "Agent consumption"). Have each file that goes over tidied by its owner: `architecture.md` by the `tech-lead`, `design.md` by the `art-director` (the direction) then the `designer` (the style guide), `voix.md` by the `writer`, `vision.md` by the `pm`. Nothing is lost: what leaves goes to an appendix or, if replaced, stays in `journal.md`. A mockup in progress that already has three passes or more is decided at the next one (conventions, "The experience").

## v37

the experience has owners and the project lead orchestrates (conventions, "The experience" and "Roles"). If there are no interaction rules in `design.md` and the product has a user interface, the `designer` writes them from the real app and you present them to the sponsor for approval with the kickoff. If the current version is being scoped, even if a proposal has already been shown, have the kickoff redone in four steps (step 1): specialists' opinions in `.equipe/cadrage/<version>.md`, then the PM synthesis, then the proposal to the sponsor.

## v36

reread the "for this project" actions approved in the retrospectives of `retro.md` and write in `conventions-projet.md` those that are not there yet; stories not started yet each get a fresh agent; the upload command now checks the release notes in each language (have `devops` add it before the next release).

## v35

user feedback is no longer triaged during a version, it waits for the kickoff and is discussed with the sponsor (conventions, "User feedback"); nothing to rewrite.

## v34

the roadmap is living (conventions, "Versions and releases"). Have the `pm` write the **step back** for the current version if it does not exist (`## Step back before <version> (date)` in `vision.md`), even if the version is already scoped: they start from the ground covered, put back in the pile the remarks dropped for lack of a version (journal, feedback archives, retrospectives) and may propose another goal for the current version. Present it to the sponsor and let them discuss it with the PM before restarting dev.

## v33

a version is now a roadmap step defined by its goal, and a release to testers is no longer a version (conventions, "Versions and releases"). Have the `pm` add a **success sign** to the current version (in `vision.md`, `backlog.md` and `sign` in `tableau.json`) and have the sponsor approve it with your next set of questions; rename the backlog's `Current increment` line to `Current version` and remove the `Starting scope` and `Current scope` lines. A sub-version already created (V6.1, V6.2...) is not rewritten automatically: propose to the sponsor, in one question with your recommendation, to keep it until its end or to merge it back into its parent version (its packages become `releases`).

## v32

nothing to rewrite; at kickoff, the version takes everything that serves its goal (the size is no longer a cap) and a version born only to hold a remainder goes back to the backlog without a version (conventions, "The remainder waits without a version").

## v31

the feedback input of the panel is gone, feedback comes through the thread (conventions, "User feedback"); check that the last retrospective in `retro.md` has the headings of the fixed list (conventions, "Retrospective") and that `tableau.json` marks each shipped version `shipped`, because the automatic guards rely on them; otherwise nothing to rewrite (one version at a time, retrospective started automatically with a fixed list, the writer as a mandatory step, no agent changes the branch of the main folder, a reminder of a sponsor rule is a fix).

## v30

nothing to rewrite (the project lead keeps the files with `update_story.py` and pushes `.equipe/` once per report).

## v29

nothing to rewrite (each agent stops by PID what it started; a question already settled by a rule does not go up; a step the sponsor takes is recorded as done only once they say so).

## v28

if the product exists in more than one language or plans one, apply the `translator` catch-up; a translation story not yet started goes to it, no longer to the dev.

## v27

run `python -I ${CLAUDE_SKILL_DIR}/tools/check_board.py <project folder>` ("The sponsor's board" section of the conventions) and fix the gaps it reports; reread the `goal` of the current version against the sponsor's latest decisions.

## v26

new working copies and working files go in `../_equipe/<project>/` (conventions, "Agents' working files"); do not move a working copy a team is still using, it stays where it is until the team closes.

## v25

the `writer` (new agent) takes over `voix.md` and every text the user reads; the `art-director` keeps only the visual direction. If the project has a `voix.md`, call the `writer` to reread it with the newcomer test (conventions, "Interface texts") and list the existing texts that fail it; the `pm` turns them into a story.

## v24

ask the `pm` to source each sentence of "for whom", "the problem" and "what makes the product useful" in `vision.md` (the sponsor's words or the domain expert's notes), to mark the rest "PM hypothesis" and turn it into questions; then show the sponsor, in one sentence, the promise of the public texts already out ("The product promise" section of the conventions).

## v23

if `questions.md` waits for the sponsor's OK to install a free tool from its official source, remove the question, install it and note it in the journal.

## v22

nothing to rewrite (QA on Sonnet by default, QA copy kept between passes, dev checks the rendering, App feedback inbox checked before removing a copy).

## v21

if `journal.md` or `conventions-projet.md` makes tagging or pushing wait for a "go-ahead from the sponsor", remove that wait (DevOps decides alone); talk to the sponsor in the team's usual way, even if the product uses another form of address.

## v20

in `tableau.json`, recompute each feature's `state` from its stories' statuses (values `todo`, `in_dev`, `finished`, `shipped` only) and check that every story of the current increment sits under a feature; in `backlog.md`, rewrite the `Current increment` line as one sentence about the present, keep a single `Current scope` line (the others go to the journal) and check that the increment's table lists only its stories; reread the `goal` and titles of `tableau.json` against the "Writing" section.

## v19

if the product has a user interface or visible material and there is no `.equipe/voix.md`, call the `writer` as a catch-up (`voix.md`, from the app's real texts), then the `pm` files in the roadmap a story "Interface texts following `voix.md`" (not in the current increment: ship first). Don't touch the visual direction of an existing product without the sponsor asking.

## v18

create `.equipe/app-feedback.md` from the template if it does not exist.

## v17

nothing to rewrite ("Agent consumption" section of the conventions).

## v16

nothing to rewrite (a "Consumption" section is required in every retrospective).

## v15

in `.equipe/tableau.json`, add to each feature the list of its user stories (`stories`).

## v14

nothing to rewrite. The agents have English names (`qa`, `security`, `test-automation`, `data-analyst`, `domain-expert`, `marketer`); if the settings have no `Language` line, add it (ask the sponsor only if their language is unclear). Files already written with the French labels and keys keep them: keep using the form already in the project's files.

## v13

ask the `pm` to replace the "definition of finished" in `vision.md` with a **direction** (there is no longer a final version or a "Finished" version in the roadmap); then create `.equipe/tableau.json` from the real state of the project (roadmap from `vision.md` with the features of each version, **still open** questions only, sponsor tests **still relevant** only, reworded simply).

## v12

nothing to catch up (security guardrails: repository visibility before pushing `.equipe/`, confirmed attack target, staging without real secrets).

## v11

for an Android app, QA takes from the manual checklist what can be checked on an emulator (Android application profile) and removes it from the sponsor's list once played.

## v10

check whether the triggers of `security` and `data-analyst` are met and apply their catch-ups (security first if something is already exposed).

## v9

nothing to catch up (code rules and the "Unverified / risks" line in the Dev notes).

## v8

choose the product profile and write it at the top of `conventions-projet.md` if it is not there.

## v4 or v5

if there is no starting scope for the current increment, ask the `pm` to record the current scope as the reference; if the increment has already grown a lot compared with its initial split, present gate 3 ("Scope creep") to the sponsor at this launch.
