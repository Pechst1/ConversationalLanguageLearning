# «Pourquoi Odile est partie»: five days as a test

A separate, playable page. It asks one question: does the owner want day six? If not, the idea is dropped
and `web-frontend/public/enquete/` can be deleted; nothing in the app refers to it.

## What is different from the daily session

- **One goal a day**, and it can be missed. Each day won is one more minute with M. Marchand on Wednesday.
- **French is the tool.** What the player says decides what they learn. Clues go on a board and get linked.
- **Practice serves tomorrow.** Five sentences, all usable in the next conversation; solved ones are in the
  player's pocket there.
- **Nothing else on screen**: no scores, streaks, gold or menus.

The story starts from the season as the owner left it on 16 December (Camille is Marchand's grandson, the
31 March date is a secret shared with Margaux) and replaces the gap days and T6 for this test only.

## The files (`web-frontend/public/enquete/`)

| File | What it is |
| --- | --- |
| `story.js` | Everything that happens: lines, clues, conversations, endings. Written by hand. |
| `player.js` | How each kind of step looks and behaves. |
| `judge.js` | What a typed sentence means: Claude where the page may ask it, word patterns elsewhere. It picks from written meanings and never adds plot. |
| `img/`, `audio/` | Pictures from `scripts/art/enquete_art.py`, voices from `scripts/art/enquete_voices.py`. |

After changing a spoken line, run `python scripts/art/enquete_voices.py` (needs `OPENAI_API_KEY`), then
`node --test web-frontend/scripts/enquete.test.mjs`. `web-frontend/scripts/enquete-said.json` holds sentences learners type and what they
mean; add every misunderstood one there.

## Before this goes to main

The folder is about 10 MB and everything in `public/` is copied into the iOS app. It has no login and keeps the
game in the browser (or with the published page), not in the learner's account.
