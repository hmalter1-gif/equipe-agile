# equipe-agile

*[Version française](README.fr.md)*

An "agile team" mode for [Claude Code](https://claude.com/claude-code). The team speaks your language: English by default, or the one you set (French, for instance).

You type `/equipe-agile:equipe <project> <request>`: your session becomes the **project lead**. It doesn't code: it puts a team of specialized agents to work, each in its own role, and only comes to you for what is really yours to decide (approving epics, product decisions, anything that leaves your network or costs money).

The starting idea: stop supervising Claude step by step, in front of the screen, waiting for it to finish so you can tell it what to do next.

*"Équipe" is French for "team": the project started in French, and the command and file names keep their original names.*

## The team

| Role | Agent | Model | When |
|---|---|---|---|
| Project lead | your session (`/equipe`) | Fable, then Opus | Always: coordinates, produces nothing |
| Product Manager | `pm` | Opus (Fable for kickoff) | Always: vision, direction, roadmap of the next versions, backlog, user stories |
| Developer | `dev` | Sonnet (Opus if the story is tricky) | Always: one story at a time, test first |
| QA | `qa` | Sonnet (Opus if a missed bug would slip through to you) | Always: checks from the outside, maintains the regression suite |
| DevOps and release | `devops` | Sonnet | Always: git, integration, release decision, deployment |
| Tech lead | `tech-lead` | Opus | Architecture, code reviews, choice of models per story |
| Art director | `art-director` | Fable | Start of a product with a user interface: decides its visual direction, so it doesn't look like an AI's default style; settles disagreements about the experience |
| Writer | `writer` | Fable | Product with texts the user reads: owns the voice and writes every text that explains the product, so a newcomer understands it at once |
| Translator | `translator` | Fable | Product in more than one language: adapts the writer's texts into each target language, always into its native language |
| Designer | `designer` | Fable to create, Sonnet to check | Product with a user interface: owns the experience (interaction rules, mockups, visual review) |
| Test automation | `test-automation` | Sonnet | Black-box end-to-end tests |
| Security | `security` | Opus | Personal data, network, exposure: audit before each release, with the right to block it |
| Data analyst | `data-analyst` | Sonnet | Product metrics, project figures at each retro |
| Domain expert | `domain-expert` | Sonnet | The product relies on specific knowledge |
| Marketer | `marketer` | Sonnet | Kickoffs that touch the experience, and before a public release |

The agents after DevOps are specialists: they are not options, the project lead calls each one as soon as the moment or the subject is theirs. After each release, the kickoff is prepared with them: the specialists of the subject give their opinion, the PM writes a synthesis, then the project lead brings you an argued proposal.

## Principles

- **The coordinator doesn't create.** The project lead assigns, checks and relays; it writes no code, no spec, no mockup.
- **Agile, for real.** Epics, INVEST user stories, Given / when / then criteria, Definition of Ready and Definition of Done, successive versions, and no final version: a direction guides the choices, and the product improves version after version.
- **A version is a goal, a release is a package.** A version is a roadmap step, defined by its goal and a success sign you can see. The PM keeps a single ordered pile: whatever comes up along the way takes its place in it, and only what breaks use jumps to the top. Releases to testers go out as often as needed, without creating a version. You confirm when its goal is reached.
- **The roadmap is living.** Only the current goal is fixed. After each version, the PM steps back over the whole project, revises the roadmap and proposes the next goal, and you discuss it together. No remark is dropped because it fits no version.
- **Independent QA.** It never receives the dev's opinion, judges on a clean copy of the commit, and proves every verdict.
- **Nothing to redo by hand.** QA maintains a regression suite; test automation automates what lends itself to it.
- **Evidence before claims.** An agent only writes "green" or "fixed" with the command's output in front of it, and the project lead checks in git.
- **The sponsor doesn't do the PM's job.** Detail choices and prioritization are settled by the PM; only product decisions come up to you, written out in full, numbered, with a default proposal.
- **Everything lives in files.** `.equipe/` in each project: vision, backlog, stories, reports, decision log. A cut-off (token limit) loses nothing.
- **Quality first, then savings.** Models are chosen per role and per story; the retro measures whether it holds up.
- **A template that improves.** Each retrospective can propose common rules; the conventions are versioned and each project migrates on its own.

It adapts to the kind of product: **application** (web, mobile, automation; Android QA on an emulator), **Unity game**, **board game** (the dev becomes the author of the rules, QA simulates games).

## Field report: a personal nutrition coach

The example project: a photo-based nutrition coach, a personal project of the author, taken over in team mode while a first system already existed (the "takeover" step).

In a little over a month (late October to late November 2026):
- **5 versions shipped**, from `v1.0.0` to `v3.0.0`, including a data migration;
- **57 user stories** written, 37 done;
- **70 QA passes**, including **20 rejections** stopped before production;
- **450 cases** in the regression suite;
- the first production release succeeded **on the first try**;
- the security agent in place before every release.

What the retro taught: the token limit is the real cost constraint, hence the choice of models per role and the tracking of cut-offs.

## Installation

The repository is both the plugin and its marketplace. In Claude Code:

```
/plugin marketplace add hmalter1-gif/equipe-agile
/plugin install equipe-agile@equipe-agile-marketplace
```

Then, in a project: `/equipe-agile:equipe <project or folder> <what you want>`, or `/equipe-agile:equipe <project> resume`.

On first launch, the project lead asks you a single question to fill in your settings (`~/.claude/equipe-agile/reglages.md`): your first name, your **language**, your projects folder, your terminal, your deployment target, the devices never to touch.

**Language.** The `Language` setting decides the language the team speaks to you in and writes the `.equipe/` files in (English if empty). Field labels and status values (`Status: Ready`...) keep their English form so that tools can read them; projects started with the French version keep their French labels.

**Recommended extras (install them separately, after reading them)**:
- [`security-audit`](https://github.com/cloudflare/security-audit-skill) by Cloudflare, for the security agent: copy the `skills/security-audit` folder of the official repository into `~/.claude/skills/` after reading it (or use the installer described in its README, pinning its version);
- `ui-ux-pro-max`, for the designer: take it only from its original repository, and read it before installing it (beware of lookalikes);
- [Robomori](https://robomori.com) (paid) and its `use-robomori` skill, to run Android QA on an emulator.

## The "Team" panel (optional)

<img src="docs/panel-in-progress.png" alt="The panel, In progress tab" width="49%"> <img src="docs/panel-roadmap.png" alt="The panel, Roadmap tab" width="49%">

A second plugin, `equipe-tableau`, shows progress next to the conversation, **without calling the model** (no tokens):
- **In progress**: the current version, its goal, its success sign and its releases, the agents at work, the user stories by status, and what is waiting for you (questions still open, tests to do yourself), in plain language.
- **Roadmap**: the shipped, current and upcoming versions, each with its features (✓ done, ⚙ in development, ○ to do).

It reads `.equipe/tableau.json`, which the project lead keeps up to date. Its labels follow the `Language` setting (English and French). What it reads, and only locally: the project's `.equipe/` files, the git tags, your settings file and the history of the current conversation (to find the thread's project). **It sends nothing anywhere, and writes to a single file: `.equipe/app-feedback.md`, when you add feedback from the panel.**

**User feedback**: while the team builds the next version, paste what you and your testers notice in the versions already shipped into the project lead's thread, one message per topic, with a screenshot if you have one. The project lead adds it to `.equipe/app-feedback.md`, answers "noted" and carries on: nothing starts. At the next kickoff, the `pm` analyses the inbox, proposes a place for each item, and you decide together. Nothing is urgent unless you say so. The panel shows the pending items, what each became, and a message to testers to copy at each release. Open the panel with the "▣ Team panel" button above the input box, or with `/roadmap`.

```
/plugin install equipe-tableau@equipe-agile-marketplace
```

Tested on the Claude Code desktop app. An installed plugin runs from a copy: after an update (`claude plugin update equipe-tableau@equipe-agile-marketplace`), restart the session.

## Cost

This mode uses a lot of tokens: several agents, QA passes, reviews. It is made for projects where you want a solid result without staying in front of the screen, not for a quick fix. The retrospective tracks cut-offs due to the token limit and proposes how to use less.

## Safe use

- The agents' rules (no `push --force`, consent before any exposure on the Internet, bounded attacks, no data deletion) are **instructions, not technical controls**. An agent that drifts, or that reads a booby-trapped web page, has no other safety net than your permissions.
- Don't run `/equipe` in a bypassed permissions mode. Keep a confirmation on `git push`, `ssh`, `gh repo` and your deployment commands ("ask" rules in your `settings.json`).
- The plugin installs a few automatic guards (Claude Code hooks, Python 3 required, no tokens spent): in an `/equipe` project, they refuse a branch switch in the main project folder, a production agent while the last shipped version has no retrospective or for a story of an upcoming version, and keep the project lead from handing back while the board lags behind the backlog or the retrospective is missing. At kickoff, they refuse the PM before the specialists have given their opinion, and keep the project lead from presenting a kickoff without opinions or PM synthesis. They also refuse once to resume an agent that has already used more than 2 M equivalent tokens, and list the emulators and project commands still open when an agent returns.
- To disable any automatic deployment, leave the deployment target at "none" in your settings.
- The security agent only attacks what you own: by default `localhost` or a throwaway staging environment, and any other target requires your written confirmation that you own it or are authorized.

## Feedback and support

It is shared to help the method improve: your feedback is welcome. Open an issue for a question, a bug, an idea for a rule, or a field report from your own project. I answer, and help you get started if needed.

## Credits and license

MIT license (see `LICENSE`). The agents' "test first", "systematic debugging" and "verify before claiming" methods are adapted from [obra/superpowers](https://github.com/obra/superpowers) (MIT license, Jesse Vincent).
