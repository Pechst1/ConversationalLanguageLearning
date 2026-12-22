# Le jour: the daily session on a stage

`/jour` is the one daily session: first a five-day story, «Pourquoi Odile est partie», then training days, and
every day one true story from Romy's paper for whoever wants more. The jointed cast (`components/cast/vivant`) plays it on a drawn stage. A day is meant for about 15 minutes: the scene, «Getting ready» (the learner's own words and
rules, about 30 short exercises), the conversation with the learner's own sentence, and «Where you stand».

## The rules it is built on

1. **One path, one button.** The way in shows who is waiting, five dots and «Los geht’s».
2. **The characters are the screen.** They stand on a stage and act; the question sits in a panel below.
3. **A character needs every answer.** Each question takes a few seconds and the scene reacts to it.
4. **Remembering must take effort.** A word is picked once, then completed in a sentence, then written from
   memory or by ear. Words to tap are the help, not the way. The aim is 80 to 85 % right at the first try.
5. **The coming scene is the reason to practise.** The exercises are asked by somebody in the story, just
   before the learner needs them. Up to four missed story questions come back once, at the end of the day.
6. **The plot is hand-written; the answers are live.** What happens, every decision and every ending is
   written. What a character says to the learner's own sentence is made up on the spot, inside a written scene.
7. **One real decision a day.** Somebody comes back to it on a later day, and the last two lead to one of three endings.

## Where things are

| What | File |
| --- | --- |
| The five days | `web-frontend/components/jour/script/day1.ts` … `day5.ts` |
| The days after the story | `web-frontend/components/jour/script/ordinaire.ts` |
| Romy's true story of the day | `web-frontend/components/jour/nouvelle.ts`, her own lines in `script/presse.ts`, the paper in `Papier.tsx` |
| Word meanings (tap a word) | `web-frontend/components/jour/script/words.json` |
| The director: steps, answers, retries | `web-frontend/components/jour/regie.ts` |
| What counts as right | `web-frontend/components/jour/engine.ts` |
| What a day teaches | `learn` in `script/dayN.ts`: six words with the line they come from, one or two rules |
| The exercises: order, difficulty, what comes back | `web-frontend/components/jour/pratique.ts`, screens in `Exercices.tsx` |
| Words and rules from the server | `app/services/jour/`, `app/api/v1/endpoints/jour.py`, read by `serveur.ts` |
| The same without a server | `cahier.ts` (a notebook on the phone) with `script/drills.json` |
| The live conversations: scenes, characters, facts, what may never be said | `app/data/jour/talks.json` |
| Asking the model, checking its answer, memory, cost | `app/services/jour/talk.py`; the same for the separate page in `juge.ts` |
| Reading a typed answer | `jugement.ts` on the phone, `app/services/jour/items.py` on the server |
| «Where you stand» | `Stand.tsx`, numbers from `app/services/jour/standing.py` |
| Sets and objects | `web-frontend/components/jour/decors/`, `objets.tsx` |
| Screens and exercises | `web-frontend/components/jour/Jour.tsx`, `Taches.tsx`, `Accueil.tsx` |
| Voices | `web-frontend/public/jour/audio/`, recorded by `scripts/art/jour_voices.py` |

## The exercises

`POST /jour/practice` opens the round of a day: words that are due in the learner's own review plan first, then the
story's words of the day, today's rule and one older rule, and once a week a surprise check of words that count
as nailed. Only the first try at an answer moves a word in the review plan.

`Cran` in `pratique.ts` is the difficulty, a stair from 0 to 4. Four right first tries in a row go one step up, a
miss goes one down, and the stair is kept from day to day. It also decides whether the story's own gaps, dictations
and sentences are typed.

The phone shows right or wrong at once; the server then reads the same answer itself. `tests/fixtures/jour_grading.json`
holds the cases both must read alike, so a change to one side goes into both. Answers wait on the phone while there
is no connection.

`python3 scripts/jour_drills.py` writes the rule sentences for the notebook from the app's sentence bank.

## Decisions and endings

`choice` steps are kept by name on the device (`Etat.chosen`), and `when` steps play what follows from them.

| Day | Decision | Comes back |
| --- | --- | --- |
| 1 | `secret`: keep Margaux's secret or tell Gus and Marin | days 2, 3 and 4 |
| 2 | `promesse`: promise M. Marchand to come on Friday, or not | days 4 and 5 |
| 3 | `page`: give the page back unread, or read it | days 4 and 5 |
| 4 | `verite`: tell him everything, or only Odile's yes | decides the choices of day 5 |
| 5 | `fin`: what he does now | the endings «Le 46», «La lettre», «Deux cafés» |

`free` steps with `keep` store the learner's sentence (`Etat.dit`); an `echo` step has somebody quote it
days later. The endings found are kept through a new start; the finished page offers the day from which
another one can be reached (`autre` in `JourApp.tsx`).

## The live conversations

A `free` step with `talk: [key, turn]` is one turn of a scene in `talks.json`. The learner writes anything;
`POST /jour/practice/{id}/talk` sends the scene, its facts, the decisions made, the conversation so far and
what the learner told the same person on earlier days to the app's default model, and gets back an answer of
at most 18 words, a translation, and a correction if one is needed.

`checked()` drops any answer that is too long, not French, says «tu» for «vous», gives away what the scene keeps
(`never`) or asks a question where the written one follows. Then, and when there is no connection, no budget
left or no answer within nine seconds, the written answer (`hears`, `other`) is played: the scene never waits.
Each turn says what comes next (`next`): `react` (a written question follows), `follow` (the character asks
back and offers a sentence to say) or `judge` (the written line follows; the model only decides whether the
answer fits). A sentence that misses the point is asked for once more, then the scene goes on.

An answer costs about 0.02 cents and takes one to three seconds; `STORY_LIVE_MODEL` sets another model. A learner
has 40 a day, inside the app's daily budget. Its voice is made on request
(`GET /jour/practice/{id}/voice/{clip}`), only for lines that were said in that round.

`lead` in `talks.json` must be the written line that follows; `jour.test.js` checks it, and that every turn has a scene.

## Romy's true story

The news is the Revue's «Au comptoir» (`app/services/revue/`), not a second newsroom: the same dossiers, checks,
corrections and memory, played on the stage instead of on the paper's own screens. `REVUE_CADENCE=daily` in
`render.yaml` gives a learner one story a day and never one they have played, out of the last seven days'. `kiosque()` asks the desk what today's story
is (`GET /revue/week?stage=true`: only stories the regulars argue about, whatever rubric the paper would deal); `nouvelleDe()` turns one session into steps: read it, vote, hear three regulars, find the one who
said something false and put it right, write one's own sentence, look again at what Romy marked, answer back, and
see it printed. A story left in the middle goes on where it was.

- It has nothing to do with the plot, and it is not a day: the start page offers it while tomorrow is awaited
  (`EXTRA`, day 0). On a training day it is the last part.
- The level decides how the learner writes: put together (A1), a sentence to finish with four words or more (A2),
  one or two sentences (B1 and up).
- After an attempt at her marks the learner may let Romy put it right. The answer sent unchanged is no attempt.
- Up to four words of the story join the words of the day before the practice opens; if the desk takes longer than
  four seconds, the day starts without them.
- Romy's fixed lines are recorded. What her desk writes is spoken by the server
  (`POST /revue/sessions/{id}/voix/line?stage=true`, only lines of that session, each made once for everybody).
- A day without a new story the regulars argue about (serious news, or a round the checks refused four times): one of
  the last two weeks the learner has not played, else a story of the season (`_spares` in `encounter.py`).
- No story at all, or a desk that does not answer: a training day simply ends without it, and her story alone says so.

## After the fifth day

`jourDe(n)` gives seven training days in turn (`ORDINAIRES`): a short joke of the house, about 30 exercises on the
learner's own words and the next rule, then the news. The exercises come from the review plan, so they are new
every day even when a scene comes round again. The story stays in the notebook, with the endings found.

## Changing a line

1. Edit it in `script/dayN.ts`, `ordinaire.ts` or `presse.ts`.
2. `node web-frontend/scripts/jour-lines.mjs` lists the lines; `python3 scripts/art/jour_voices.py`
   records the ones without a voice.
3. `node --test web-frontend/components/jour/jour.test.js` names any line without a voice, any word
   without a meaning and any question that cannot be answered.

`node web-frontend/scripts/jour-page.mjs <folder>` builds the session as a page of its own, without a login. Its news are three
stories of the season (`poche.ts`), always at A2, and only simple slips are found in what is written there.

## On Home

`leJour` in `web-frontend/launch-flags.json` is on: the session is the one red button of Home (`Porte.tsx`,
`useJour.ts`), with the five days as dots, later the days of the week, and, once something was practised, what is
nailed and what is shaky. While tomorrow is awaited the door leads to Romy's story. The edition of the day waits
behind one quiet button. `localStorage['atelier.leJour']` = `on` or `off` decides for
one device. The 3D quarter has no door on Home (`quartierOnHome`); `/quartier` itself stays open.

`npm run walk:jour` (from `web-frontend/`) plays six days through Home against a real API, with the news once on its own and once inside day 6. The older
walks turn the session off for themselves (`editionFirst` in `e2e/lib/session.mjs`). `--end bus`, `lettre` or `cafes`
picks the decisions. A walk reaches no model, so it plays the written answers.

## What it does not do yet

- Where somebody is in the story, and what they decided, is kept on the device. Words, rules, streak and level are on the server.
- There is one story. After it the days are practice and news; the next story has to be written.
