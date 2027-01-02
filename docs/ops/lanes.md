# The lanes

Work is split by result, not by front end and back end: nearly every improvement of «Le jour» needs both. The rules for
everybody are in `CLAUDE.md`. Three lanes build, on order; three run by the clock; the Leitstelle keeps them in step.

## Whose files are whose

| Lane | Owns | Reads first |
| --- | --- | --- |
| **Geschichte** | `web-frontend/components/jour/script/`, `components/jour/decors/`, `components/cast/vivant/`, `studio.tsx`, `portrait.tsx`, `objets.tsx`, `app/data/jour/`, `web-frontend/public/jour/`, `scripts/art/jour_*`, `docs/story/` | `docs/story/staffel-1.md`, `docs/story/le-jour.md`, `docs/story/folgenwerkstatt.md` |
| **Spiel & Lernen** | everything else in `web-frontend/components/jour/`, `styles/jour.css`, `styles/jour-quartier.css`, `web-frontend/public/quartier-jour/`, `components/atelier-v2/home/`, `app/services/jour/`, `app/api/v1/endpoints/jour.py`, `app/data/grammar_templates/`, the level (`cefr_progress`, `level_*`, `can_do`, `placement`), the review plan and gold | `docs/story/le-jour.md`, `docs/story/themen.md`, `docs/story/la-maison.md` |
| **Fundament** | the rest of `app/`, `alembic/`, `render.yaml`, `.github/`, `scripts/`, `tests/` of old surfaces, and the old surfaces themselves, to switch them off and remove them | `docs/ops/backend-audit-2026-12-23.md` |
| **Prüfer** | reports, `web-frontend/e2e/`, issues. Never changes the app | `docs/ops/live-walk.md`, `docs/ops/walk-rubric.md` |
| **Reparatur** | no files of its own: small fixes in every lane's files, for findings only | `docs/ops/reparatur.md` |
| **Wächter** | nothing. Reads the server, the costs and the reports, and tells the owner | its own instruction |
| **Leitstelle** | `CLAUDE.md`, this file, `docs/ops/`, the order of work. Builds nothing | everything above |

A new kind of game is Spiel & Lernen's; which episode plays it, and with what, is Geschichte's.

## Where the owner talks

In one chat: the **Leitstelle**, pinned at the top. He says there what he wants, in his own words, and does not need to know which lane it
belongs to.

| What he says | Where it happens |
| --- | --- |
| A question, an idea, a concept | in the Leitstelle |
| Look something up, check something | a subagent of the Leitstelle; the answer comes back there |
| Build something | a chat of its own, started by the Leitstelle, named «Lane: task». It stands beneath it in the sidebar |
| Look every day, repair small things | the cloud routines; the Leitstelle reads their reports |

At most three building chats are open, one for each of Geschichte, Spiel & Lernen and Fundament. He may talk to one directly, for example while he
tries what it built; what is decided there is reported to the Leitstelle. A chat whose work is merged is archived with his yes: what is still open goes
into the table «Now», files that lie only in its worktree are kept, its branch stays. How the Leitstelle works, and how a new one takes over: `.claude/skills/leitstelle/SKILL.md`.

## Who runs when

| Lane | When (Berlin) | Stops by itself when |
| --- | --- | --- |
| Wächter | every morning | — |
| Prüfer | Tuesday and Friday night, and before a weekly train when asked | ten or more findings about Le jour are open: then it only checks what was fixed |
| Reparatur | every morning, at most three findings | last week's repairs are not merged yet |
| Geschichte | one week of five episodes at a time | the owner has not said yes to the brief, or not played the silent version |
| Spiel & Lernen, Fundament | on order, one task each | their last pull request waits for the owner |

**A clock is for looking and for small repairs, an order is for building.** What runs by the clock lives in the cloud and needs
nobody's computer. A piece inside a task is a subagent: at most four at
once, and never two that write the same files.

**Two limits hold for everybody.** At most five things wait for the owner at one time; after that nobody opens anything
new, and the Leitstelle clears up. Two finished, recorded weeks of story lie ready ahead of the fastest learner; when there are
fewer, Geschichte goes first.

## The weekly train

What learners notice is collected and goes out together, once a week:

1. The Leitstelle merges the finished pull requests into one branch, `claude/zug-<date>`, solves the conflicts there and runs everything.
2. The owner gets one page: what is different, in the order to play it. He plays it and says yes or no to each part.
3. Merge when green. If the app itself changed: a new TestFlight build.
4. Old pull requests: whatever has waited for three weeks is closed or written down as a task. Its branch stays.

Not between 23:00 and 24:00 UTC: the Paris day and the UTC day differ then, and tests of the day fail for no reason. A change
to `render.yaml` deploys at once, without waiting for the checks on `main`. Something that is broken for learners now does not wait for the train.

## Shared places

Only one open pull request at a time may change each of these. Look at the open pull requests before you start; whoever comes
second waits, or merges `main` after the first one is in.

| Place | Rule |
| --- | --- |
| `alembic/versions/` | One new migration at a time; there is one head |
| `web-frontend/types/generated/api.ts`, `services/api.ts` | Never merge the generated file by hand: take `main` and generate it again |
| `app/data/jour/saison/`, `app/data/jour/voix/` | Written by scripts, only by Geschichte |
| `components/jour/types.ts`, `texte.ts`, `carnet.ts` | How an episode is written down and counted. Phones keep old episodes: only add, never rename |
| `render.yaml`, `app/config.py` | Name the changed setting in the pull request |

## Now

*31 December 2026. The Leitstelle keeps this table current.*

| Lane | Task | Waits for |
| --- | --- | --- |
| Geschichte | 1. Week 3, «Le feu du 14 mars»: recorded and green (#1396) · 2. Episode 1 for people without any French, a sample over two days: being built · 3. Week 4: the brief is written | 1. and 3.: the owner |
| Spiel & Lernen | 1. The way at the end of the day, a speed to choose, a reason after a mistake (#1393) · 2. Samples of scenes that move · 3. A sample of one way through the day, with the theme and the game in it | 1.: the owner. 2. and 3. are being built |
| Fundament | The iPhone build with #1394 goes to TestFlight · 1. Home without the old surfaces' requests: being built · then: 2. Remove code nothing uses | — |
| Reparatur | The open findings about Le jour, then the five below | #1393: it changes the same files |
| Prüfer | Twice a week since 31 December | — |

Held: another speech recogniser (#1355), until several have been compared; the old one ends on 26 February 2027.

Taken over from the old pull requests. The code of each still stands on `main` and Le jour reaches it; see the fault on Le jour before repairing it:

1. A call that failed once leaves a story of Romy's without its talk for good (from #1015).
2. Romy's desk drops right corrections: «que un → qu'un», «les tomates sont devenues» (from #1019).
3. The exercises make Margaux 40 to 50, the figure book says born in 1968; Lila, Gus and Romy differ too. One source: `figures.json` (from #1185).
4. «excusez» is a word card of its own beside «pardon» (from #1165).
5. «sur un an» counts as a place preposition and «L’Académie pense que» as a relative clause, also as evidence for the level (from #1017). Touches the level: the owner decides.

Ideas kept from there, not decided: a look back at the week (#983), more right answers accepted for written exercises (#985).

Built and not merged, on the owner's Mac only: five evenings about the cassoulet and Gus' wall of dates (`claude/geschichte-zeitleiste`; the owner tries them in
«Atelier Test»), and «Das Haus redet über dich» (`claude/spiel-geruecht`; before it is switched on it needs a trial with real scenes and a sentence in the privacy text).

Next, in this order: the owner's word on the three samples; week 4; the old serial off for two weeks by its switch and then removed; the privacy and cost work that must
be done before the app opens to everybody; weeks 5 and 6. What the samples of 31 December show (A1, one way through the day, moving scenes) goes into week 4 before it is written.
