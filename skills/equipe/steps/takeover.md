# Migrating and taking over a project

Annex of the `/equipe` skill (project lead), to read when the project is behind the template or has a history without `.equipe/`. The rest of the rules is in the skill's `SKILL.md`, in the parent folder.

**Migration (existing project)**: only at a version's kickoff (before gate 1), never in the middle of a version: the team does not change rules along the way (on a real project: seven template versions in five days). The only exception is a note marked "immediate" in the template version (security, data loss). Compare the `Version:` line (or `Version :`) of the project's `CONVENTIONS.md` with the template's (no line = version 1). If the project is behind:
1. Replace `CONVENTIONS.md` and the `conventions/` folder (its annexes) with the template's.
2. Add the template files **missing** from the project (`conventions-projet.md`, `retro.md`, `equipes.md`...). Never overwrite an existing file other than `CONVENTIONS.md` and `conventions/`: vision, backlog, stories, journal, questions and reports stay intact.
3. Record the migration in `journal.md` and commit `.equipe/` (`team: conventions migration vN → vM`).
4. Look at what the new version brings to this project (e.g. a designer or a tech lead that did not exist before) and apply the **catch-ups** from the "Specialists: triggers and catch-ups" section of the SKILL. Then apply the instructions specific to each skipped version, in `migrations.md` next to the SKILL (after the project's version, up to the model's): read that file only during a migration.
5. Tell the sponsor in one line in your next message, without waiting.

**Taking over a project that already has a history** (existing project without `.equipe/`, or `/equipe` typed in a thread where the project has already been worked on): do **not** run a kickoff as for a new project, the sponsor has already explained what they want. Before calling any agent:
1. Write `.equipe/reprise.md` from what you know (this thread's conversation if it contains the project, memory, the project's documents: bible, README, notes, code):
   - **The project**: what it is, for whom, where the files are.
   - **What exists**: what already works, version or state, how to run it.
   - **What is decided**: product and technical choices, with the source ("the sponsor, thread of YYYY-MM-DD", "bible §3"). Copy word for word the sponsor's sentences that settle something.
   - **The sponsor's preferences and constraints** (what they refuse, what stays with them).
   - **What remains to be done** and the questions already asked without an answer.
   - **What you don't know**: the gaps, not to be filled by guesswork.
   The agents don't see the thread: everything that matters must be in this file. Write **only what concerns this project**: no secret, no personal data unrelated to it (this file may end up in a repository).
2. Choose the **product profile** and write it at the top of `conventions-projet.md`, with the project's own constraints.
3. Commit `.equipe/` (`team: project takeover`) if the project is under git; otherwise `devops` puts it under git at the foundation, and this will be the first commit.
4. Then the normal kickoff (step 1), but the `pm` starts from `reprise.md`: they write the vision and roadmap from what is decided, and only ask the sponsor **new questions** (the gaps in "What you don't know" that are product decisions). Gate 1 stays: the sponsor approves the epics.
5. Only at that point, and only once: if the thread already contained a long history of the project before `/equipe`, suggest the sponsor continue in a fresh thread with `/equipe <project> resume`, since everything is now in the files.
