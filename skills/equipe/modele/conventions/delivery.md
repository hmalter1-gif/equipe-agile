# Conventions - Delivery

Annex of `CONVENTIONS.md` (the core): common to every project, replaced with it at each template version.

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
- Dev → QA (+ cases added to the regression suite) → (Design review) → (Integration) → Done. Test automation comes afterwards, per batch of 3 or 4 finished stories and before each release.
- Order: the highest "Ready" story of the current version's pile (see "Versions and releases").
- Regression: nothing is rechecked wholesale by hand. The automated suite covers what is automated; only the relevant `Manual` cases are replayed by hand; `Sponsor only` cases go into the manual checklist.
- **QA chooses its cases, it does not test everything.** It starts from the risk: the brief says what changed and what can break, never "test everything". Data is covered in full by a dev's automated test, which QA checks exists and passes; QA tests the behavior by hand, with few cases: one per equivalence class, the limits, the state transitions, settings crossed in pairs. After a defect, the other data affected is found by a test, not by hand. Its report says which cases and why.
- QA failed or design changes needed → back to the dev: the same agent if it is still under 2 M equivalent tokens, otherwise a fresh agent that starts from the QA report (see "Agent consumption"). 3 round trips at most in total, otherwise "Blocked" + question, and move on to the next story.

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
