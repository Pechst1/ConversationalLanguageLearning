# Le jour: the daily session on a stage

`/jour` plays one day of a five-day story, «Pourquoi Odile est partie», with the jointed cast
(`components/cast/vivant`) on a drawn stage. A day is meant for about 15 minutes: the scene, «Getting ready» (the learner's own words and
rules, about 30 short exercises), the conversation with the learner's own sentence, and «Where you stand».

## The rules it is built on

1. **One path, one button.** The way in shows who is waiting, five dots and «Los geht’s».
2. **The characters are the screen.** They stand on a stage and act; the question sits in a panel below.
3. **A character needs every answer.** Each question takes a few seconds and the scene reacts to it.
4. **Remembering must take effort.** A word is picked once, then completed in a sentence, then written from
   memory or by ear. Words to tap are the help, not the way. The aim is 80 to 85 % right at the first try.
5. **The coming scene is the reason to practise.** The exercises are asked by somebody in the story, just
   before the learner needs them. Up to four missed story questions come back once, at the end of the day.
6. **Hand-written.** No sentence in the story is generated while playing.

## Where things are

| What | File |
| --- | --- |
| The five days | `web-frontend/components/jour/script/day1.ts` … `day5.ts` |
| Word meanings (tap a word) | `web-frontend/components/jour/script/glossary.json` |
| The director: steps, answers, retries | `web-frontend/components/jour/regie.ts` |
| What counts as right | `web-frontend/components/jour/engine.ts` |
| What a day teaches | `learn` in `script/dayN.ts`: six words with the line they come from, one or two rules |
| The exercises: order, difficulty, what comes back | `web-frontend/components/jour/pratique.ts`, screens in `Exercices.tsx` |
| Words and rules from the server | `app/services/jour/`, `app/api/v1/endpoints/jour.py`, read by `serveur.ts` |
| The same without a server | `cahier.ts` (a notebook on the phone) with `script/drills.json` |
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

## Changing a line

1. Edit it in `script/dayN.ts`.
2. `node web-frontend/scripts/jour-lines.mjs` lists the lines; `python3 scripts/art/jour_voices.py`
   records the ones without a voice.
3. `node --test web-frontend/components/jour/jour.test.js` names any line without a voice, any word
   without a meaning and any question that cannot be answered.

`node web-frontend/scripts/jour-page.mjs <folder>` builds the session as a page of its own, without a login.

## On Home

`leJour` in `web-frontend/launch-flags.json` is on: while the story runs, the session is the one red
button of Home (`Porte.tsx`, `useJour.ts`), with the five days as dots and, once something was
practised, what is nailed and what is shaky. The edition of the day waits behind one quiet button; when
the five days are played it takes Home back. `localStorage['atelier.leJour']` = `on` or `off` decides for
one device. The 3D quarter has no door on Home (`quartierOnHome`); `/quartier` itself stays open.

`npm run walk:jour` (from `web-frontend/`) plays the days through Home against a real API. The older
walks turn the session off for themselves (`editionFirst` in `e2e/lib/session.mjs`).

## What it does not do yet

- In the app, a learner's own sentence is read by written patterns (`hears` in the script); a language
  model reads it only on the separate page. When no pattern fits, the character asks again once and
  then the scene goes on.
- Where somebody is in the story is kept on the device. Words, rules, streak and level are on the server.
- There are five days. After the fifth, the days can be played again.
