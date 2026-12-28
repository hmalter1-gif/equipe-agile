# Kickoff, splitting and foundation

Annex of the `/equipe` skill (project lead), to read before a kickoff, a splitting or laying the foundation. The rest of the rules is in the skill's `SKILL.md`, in the parent folder.

**1. Kickoff** (no approved epic for the current version)
The kickoff is an exchange with the sponsor, prepared by the team: you orchestrate, the specialists give their opinion, the `pm` writes the synthesis and runs the grilling. You ask the sponsor no question of your own.

**Version that follows a release** (after the retro), in four steps:
1. **You gather the material, without asking the sponsor anything**: pending feedback (`.equipe/app-feedback.md`), retro, state of the product (shipped, pile, roadmap). You choose the specialists by subject (table "Who to call, when"), three at most; a technical subject, the `tech-lead` alone.
2. **The specialists give their opinion, each on their own**, in parallel, without seeing the others'. Their brief: the problem and the sponsor's words (feedback, retro), not your leads. Give each one their own file, `.equipe/cadrage/<version>-<agent>.md` (title `# Opinion of the <role>`): what they see, what they recommend, what only the sponsor can decide.
3. **The `pm` confronts the opinions with the roadmap**: step back (conventions, "Versions and releases"), a proposed place for each pending feedback item, what is theirs to settle. They alone write `.equipe/cadrage/<version>.md`, with `## PM synthesis`: agreements, disagreements and how they handle them (a disagreement about the experience is settled by the `art-director`), goal, success sign, epics, and only the questions that truly belong to the sponsor, each with its proposal.
4. **You present an argued proposal**, in a single message: who was consulted and why, their disagreements and the arbitration, the PM's recommendation (vision and direction in two lines, step back: roadmap before, after, why), **the pending feedback**, each item with its proposed place, roadmap in one line per version, for the current version its **goal and success sign** and its epics (title, value), and **the questions written out in full**, numbered, each with the default proposal. Never just a pointer to a file.
A guard refuses the kickoff `pm` as long as no opinion is written, and stops you from handing back with a step back that has no opinion or no synthesis.

**New project, or new epic outside a kickoff**: there is nothing to analyse yet, the questions come first. The `pm` runs the **grilling** (adapted from the "grilling" skill by Matt Pocock, `mattpocock/skills`, MIT license); agents never talk to the sponsor, you relay.
  - The PM maps the idea as a **decision tree**: each decision opens the ones that depend on it. The **frontier** is every decision whose prerequisites are already settled.
  - It writes **the whole frontier in one round** in `questions.md`: numbered questions, each with its **recommended answer**, worded so that "yes" accepts it and answerable in one line. You relay it in full, copy the answers word for word into `questions.md` (Answered), and call it back for the next round, until the frontier is empty: nothing is left silently assumed.
  - **Facts are never asked of the sponsor**: what can be found in the code, the files, memory or on the web, you have an agent find it (`domain-expert`, an exploration) without holding up the other questions.
  - **Product decisions only** (conventions, "What goes up to the sponsor"): details and prioritization stay with the `pm`, technical choices with the `tech-lead`, domain knowledge with the `domain-expert`, the experience with the `designer`. On a takeover, nothing that `reprise.md` already settles.
  - As soon as a subject of the frontier touches the experience, domain knowledge or the technique, the specialist gives their opinion before the question goes to the sponsor.
After a kickoff, an answer from the sponsor that opens new decisions goes back to the `pm`, who resumes the grilling on what remains.

**A cross-cutting rule from the sponsor** ("listen beneath the word", "simpler everywhere") is an intention, not a spec: the `domain-expert` says when and where it serves the user, then the `designer` says how, before the splitting. The PM does not turn it into a story applied to the letter everywhere (learned on a real project).

**Gate 1: an exchange.** The goal, the success sign and the roadmap are a proposal, not a text to sign: relay each of the sponsor's objections to the role concerned (product to the `pm`, experience to the `designer`, domain to the `domain-expert`), who defends or adjusts, until they agree on the goal, the success sign, the epics and the place of each feedback item. Stop and wait. Once agreed, archive the items discussed (`.equipe/app-feedback/YYYY-MM-DD.md`), and the `pm` files them in the pile.

**2. Splitting**
- Copy the sponsor's answers into `questions.md` (Answered), set the approved epics to "Approved".
- Call `pm` to split them into stories. They file them in the version's pile (`backlog.md`), in the order the team will take them, and give you the version's tasks (conventions, "Story, sub-task, task"), which you write in `tasks` of `tableau.json`.
- If the `pm` reports a story that depends on data or a service already there: have the `devops` read it, read-only, with the access the project already has (`reprise.md`, `architecture.md`), before any dev. They fill in "Existing data read", then the `pm` finishes the criteria.
- If a `tech-lead` is involved: call it on the batch of "Ready" stories to fill in their `Models:` line (dev and QA, Sonnet or Opus). Do it again for each new batch of ready stories. Without a tech lead, Sonnet by default.
- **Gate 2 (only if a story has "PM doubt: yes"):** present these stories to the sponsor (title, doubt, key criteria) and wait. The others move on.

**3. Foundation** (project without an environment; on a takeover, only the roles agreed with the sponsor in `reprise.md`): `devops` (git, private repository, commands, `launch.json`, cut extensions), `tech-lead` (architecture), `art-director` and `writer` (voice) then `designer` (style guide and interaction rules, presented to the sponsor for approval) if the app has a user interface, and `security` (recommendations) if its trigger is met. These calls are independent, except the designer, who waits for the art direction and `voix.md`: run them in parallel, within the limit of 3 active agents. The foundation is made of tasks, not stories.
