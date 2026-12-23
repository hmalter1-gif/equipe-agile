# Parallel teams

Annex of the `/equipe` skill (project lead), to read before opening or closing a parallel team. The rest of the rules is in the skill's `SKILL.md`, in the parent folder.

**5. Parallel teams: you decide, alone**
- **Open** a team when all these conditions are met:
  - at least two approved, independent epics, confirmed by `tech-lead` (`Parallelizable`);
  - at least 2 "Ready" stories for the new team;
  - the foundation is stable and a release has already succeeded;
  - fewer than 3 teams open;
  - the retro has not decided to reduce parallelism because of cut-offs (see `conventions-projet.md`).
- To open it: `devops` creates the working copy and registers it in `equipes.md`; you record the epic given to it in `backlog.md` and the decision in `journal.md`.
- **Make the teams work at the same time**: launch the agents of the different teams in a single message, in the background, and move each team on as soon as its agent is done. The shared agents (PM, designer, tech lead, DevOps) serve the teams in turn.
- **Close** a team when its epic is finished and there is no other independent epic to give it: `devops` does the final merge and removes the working copy.
- You don't need to ask the sponsor: you inform them in the report.
