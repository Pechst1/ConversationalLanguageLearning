# Working on L'Atelier

Read this first, then `docs/ops/lanes.md` for your lane, then the document your lane names.

## What we are building

One daily French session, «Le jour» (`/jour`): a funny, warm, well-drawn story in episodes, with exercises that
belong to the story and to what this learner needs. It must be the most effective way to learn French and still be
something people want to open every day. In time it opens to everybody.

**Le jour is the app.** The older surfaces (the generated serial «Feuilleton», the daily journey, sessions, library,
missions, radio, Carte, the older 3D quarter at `/quartier`) are kept running until they are switched off. Do not extend them, do not
polish them, and do not copy their look or patterns. A bug there is worth fixing only when it breaks Le jour,
loses data or costs money.

## Decisions that are made

Change one only when the owner says so.

- **Learning:** what is learnt must be true and visible. Right answers are 80 to 85 % at the first try. Only the
  first try moves a word. Remembering takes effort; tapping words is the help, not the way.
- **Length:** about 15 minutes a day. Grammar is short and mostly tapped or swiped. Words come as cards to swipe;
  five a day are written or said instead, and only that nails a word (right on three separate days).
- **Variety:** no exercise that can be solved by trying every answer, no long row of the same kind.
- **Pace:** nothing expires, nothing counts down, nobody is hounded. Five episodes, then two free days.
- **Two places:** the main story and the themes are kept apart. Each has its own start, order and bookmark, and neither needs or gives
  away the other. One memory, one level and one purse for both (`docs/story/themen.md`).
- **The quarter** (owner, 1 January 2027): a second start page of Le jour, behind the switch `jourQuartier` until the owner has tried it. One's
  own figure, a flat, shops and encounters belong to the app for good, and it may be worth a visit after the lesson. The next lesson
  stays one tap away and never waits for it; it asks for nothing, never touches an episode and gives nothing of the story away
  (`docs/story/le-jour.md`, «The quarter»).
- **Gold** pays for evidence, never for activity, and is never for sale. A door costs 100 leaves. The main story is never behind gold.
  In the long run gold buys personal things and nothing one learns from (owner, 1 January 2027); until he orders that, balances, prices and access stay.
- **Story:** the plot is written by hand; only the answers to the learner's own sentences are live. The canon is
  `docs/story/staffel-1.md`. Never dated, no season of the year.
- **People:** nobody is ever angry at the learner. Nothing says whether Camille or the learner is a man or a woman;
  only the voice of the learner's own lines follows how they are addressed (a man's for «masculine», else a woman's).
  Odile is a voice and a photograph until episode 18, never pitied and never a joke she did not make.
- **Speaking:** nobody's pronunciation is scored, no recording is kept, and everything can also be typed or tapped.
- **AI:** the learner is told when an AI answers.
- **Colours:** red = do this, blue = story, yellow = reward, ink = done, green = right.
- **Language:** German says «du». French typography: ’ and « ». Every text exists in French, German and English.

## How work is organised

- The owner talks in one chat, the **Leitstelle** (pinned; `/leitstelle` starts a new one). It gives out the work and brings back the
  results. Any other chat builds one thing, reports it in its last message, and is archived once that is merged.
- One chat, one task, one branch, one pull request. Start from the newest `main`; use the branch your session gives you.
- Be done in one to three days. Something bigger is cut into parts that are each worth merging.
- The title of the pull request starts with the lane: `Geschichte:`, `Spiel:`, `Fundament:`, `Prüfer:`, `Reparatur:` or `Leitstelle:`.
- Change only files of your own lane. If you need something from another one, write it in the pull request or tell the
  owner; do not do it on the side.
- Shared places (list in `docs/ops/lanes.md`) belong to one open pull request at a time. Look at the open ones first.
- Do not start new work while your last pull request waits for the owner.
- The project folder itself stays on `main` and nobody works in it: every chat that changes a file does so in its own
  worktree. A chat that starts on an old copy reads old rules.
- Finished work that learners notice rides in the weekly train (`docs/ops/lanes.md`). Only what is broken for learners now goes alone.

### Who merges

| Change | Who |
| --- | --- |
| The learner sees, hears or feels it: story, pictures, voices, screens, exercises, texts | the owner, after trying it |
| Level, gold, prices, limits, models, prompts, sign-in, privacy, anything that deletes data or switches off a surface | the owner |
| Purely technical, with the same behaviour as before | the agent, when all checks are green **and** a second, fresh agent has reviewed the change and found nothing open |

When in doubt it is the owner's. A merge to `main` deploys by itself once its checks are green.

### Never

- Write to the production database, or change production settings, without the owner's word for that change.
- Skip, loosen or quarantine a test to get green.
- Delete a table, a branch or a file of learners' data without the owner's word.
- Move or delete painted art before the owner's second yes.
- Put names, addresses, keys, or a security or privacy gap that is still open into this repository, an issue or a pull
  request: **they are public.** Tell the owner in the chat instead.

## Checks

A cloud session builds its environment by itself; if not: `bash scripts/loop/setup_env.sh`, then
`source ~/.venvs/atelier/bin/activate`. By hand: `pip install -c constraints.txt -e '.[dev]'`, so that the pinned versions apply. To
upgrade a package change its line in `constraints.txt`, install again and run the suite. The backend tests run on an
in-memory SQLite engine (`tests/conftest.py`).

| When | What |
| --- | --- |
| While working | `python scripts/check.py` (what the change touches, about a minute) |
| Anything in Le jour | from `web-frontend/`: `node --test "components/jour/*.test.js"`, `npx tsc --noEmit -p .`, `node scripts/jour-saison.mjs --check`; from the root: `python3 scripts/jour_drills.py --check` |
| An API or a schema changed | `npm run types:generate` in `web-frontend/` |
| A screen changed | play it in a browser at 390×844 **and** 375×667 and look at the pictures; `npm run walk:jour` plays whole days |
| Before a pull request is marked ready | `python -m pytest -n 4 tests` and `npm test` in full (about 25 minutes) |

Work on a draft pull request: it plays the quick checks. Mark it ready once, when it is done.

Some tests guard rules rather than features: a character's name lives only in the cast registry, the learner's language is
read only through `chrome_language`, the repository root has a fixed list of files. Follow the rule; do not add an exception.

## Talking to the owner

In German, with «du», short, in plain words, without code. Say what is different for a learner, what was checked and what was
not. Bring one question at a time, with a recommendation. Say plainly when something failed or was left out.
