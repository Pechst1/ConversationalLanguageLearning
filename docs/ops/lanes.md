# The lanes

Work is split by result, not by front end and back end: nearly every improvement of «Le jour» needs both. The rules for
everybody are in `CLAUDE.md`. At most three lanes build at the same time; the Prüfer runs beside them.

## Whose files are whose

| Lane | Owns | Reads first |
| --- | --- | --- |
| **Geschichte** | `web-frontend/components/jour/script/`, `components/jour/decors/`, `components/cast/vivant/`, `studio.tsx`, `portrait.tsx`, `objets.tsx`, `app/data/jour/`, `web-frontend/public/jour/`, `scripts/art/jour_*`, `docs/story/` | `docs/story/staffel-1.md`, `docs/story/le-jour.md` |
| **Spiel & Lernen** | everything else in `web-frontend/components/jour/`, `styles/jour.css`, `components/atelier-v2/home/`, `app/services/jour/`, `app/api/v1/endpoints/jour.py`, `app/data/grammar_templates/`, the level (`cefr_progress`, `level_*`, `can_do`, `placement`), the review plan and gold | `docs/story/le-jour.md`, `docs/story/themen.md`, `docs/story/la-maison.md` |
| **Fundament** | the rest of `app/`, `alembic/`, `render.yaml`, `.github/`, `scripts/`, `tests/` of old surfaces, and the old surfaces themselves, to switch them off and remove them | `docs/ops/backend-audit-2026-12-23.md` |
| **Prüfer** | reports in `docs/ops/`, `web-frontend/e2e/`, issues. Never changes the app | `docs/ops/walk-rubric.md` |
| **Leitstelle** | `CLAUDE.md`, this file, the order of work. Builds nothing | everything above |

A new kind of game is Spiel & Lernen's; which episode plays it, and with what, is Geschichte's.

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

| Lane | Task | Waits for |
| --- | --- | --- |
| Spiel & Lernen | 1. Story and themes become two places (`docs/story/themen.md`, part 1) · 2. A learner can move up a level through Le jour alone | — |
| Fundament | 1. Home without the old surfaces' requests · 2. Remove code nothing uses | — |
| Geschichte | 1. Week 3, «Le feu du 14 mars»: the text in A2 and B1 | the owner has played week 2; voices only after the text is approved |
| Prüfer | The nightly walk plays Le jour instead of the old serial | the owner has read the new instruction |

Next, in this order: the app opens in Le jour and the old surfaces leave the navigation (`docs/story/themen.md`, part 2); the old serial off for two weeks by its switch and then removed (only after the level no longer hangs on it);
the privacy and cost work that must be done before the app opens to everybody; week 4 with the map; an own beginning for A1.

The Leitstelle keeps this table current.
