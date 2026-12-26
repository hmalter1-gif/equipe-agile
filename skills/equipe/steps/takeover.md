# Migrating and taking over a project

Annex of the `/equipe` skill (project lead), to read when the project is behind the template or has a history without `.equipe/`. The rest of the rules is in the skill's `SKILL.md`, in the parent folder.

**Migration (existing project)**: only at a version's kickoff (before gate 1), never in the middle of a version: the team does not change rules along the way (on a real project: seven template versions in five days). The only exception is a note marked "immediate" in the template version (security, data loss). Compare the `Version:` line (or `Version :`) of the project's `CONVENTIONS.md` with the template's (no line = version 1). If the project is behind:
1. Replace `CONVENTIONS.md` and the `conventions/` folder (its annexes) with the template's.
2. Add the template files **missing** from the project (`conventions-projet.md`, `retro.md`, `equipes.md`...). Never overwrite an existing file other than `CONVENTIONS.md` and `conventions/`: vision, backlog, stories, journal, questions and reports stay intact.
3. Record the migration in `journal.md` and commit `.equipe/` (`team: conventions migration vN → vM`).
4. Look at what the new version brings to this project (e.g. a designer or a tech lead that did not exist before) and apply the **catch-ups** from the "Specialists: triggers and catch-ups" section of the SKILL. Then apply the instructions specific to each skipped version, in `migrations.md` next to the SKILL (after the project's version, up to the model's): read that file only during a migration.
5. Tell the sponsor in one line in your next message, without waiting.

**Taking over a project that already has a history** (existing project without `.equipe/`, or `/equipe` typed in a thread where the project has already been worked on): this is not a new project. Something already works and the sponsor wants part of it changed. Start from what really exists, not from what the thread says about it (on a real project: the notebook to replace was only opened after nine days, after dozens of documents and 47 stories for an app with a single user).
1. **Note what you know** in `.equipe/reprise.md` (this thread's conversation if it contains the project, memory, the project's documents):
   - **The project**: what it is, for whom, where the files are.
   - **The request**: what bothers the sponsor today and what they want changed, in their words.
   - **What exists**: what already works, how to run it, where the data is and through which access to read it.
   - **What is decided**, with the source ("the sponsor, thread of YYYY-MM-DD", "bible §3"), the sponsor's sentences copied word for word, and their preferences and constraints.
   - **What you don't know**: the gaps, not to be filled by guesswork.
   The agents don't see the thread: everything that matters must be in this file. Write **only what concerns this project**: no secret, no personal data unrelated to it (this file may end up in a repository).
2. **Have the existing product opened, read-only**, before any opinion and any story: `devops` reads the code, the real data and what is running; if the product has a screen, `qa` uses it the way the sponsor does. They complete "What exists", marking each point **seen** (with the date) or **not seen** (with the reason), and list the gaps with your notes. A missing access is asked of the sponsor now, not during dev. No other agent at this stage.
3. **Present one page to the sponsor**, in the chat, in plain words, and wait for their answer:
   - what works and stays, what they want changed, what will not be touched;
   - **the first version**: the smallest change that fixes what bothers them, built on what exists. Rebuilding the whole product is only proposed if what exists cannot carry that change, saying why;
   - **the size of the team**, according to the stakes (who uses it, what a failure costs): the roles called, and those left out. For a personal tool, `pm`, `dev`, `qa`, `devops`, and a specialist only if the first version cannot do without one;
   - if the team brings nothing to this project, say so and suggest staying in a normal thread.
   Their corrections go word for word into `reprise.md`, with the agreed size. That size overrides the triggers of the "Specialists" table and the foundation's list, until the sponsor changes it.
4. Write the **product profile** at the top of `conventions-projet.md`, with the project's own constraints. Commit `.equipe/` (`team: project takeover`) if the project is under git; otherwise `devops` puts it under git at the foundation, and this will be the first commit.
5. **Frame and split the first version only** (`kickoff.md`, without redoing the grilling): the `pm` starts from `reprise.md` and only asks the sponsor about the gaps that are product decisions. Gate 1 stays. Every other idea is one line in the roadmap: no story, no mockup, no opinion on it before the sponsor has used the first version.
6. Only once, after gate 1: if the thread already contained a long history of the project before `/equipe`, suggest the sponsor continue in a fresh thread with `/equipe <project> resume`, since everything is now in the files.
