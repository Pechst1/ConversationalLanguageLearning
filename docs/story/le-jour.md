# Le jour: the daily session on a stage

`/jour` plays one day of a five-day story, «Pourquoi Odile est partie», with the jointed cast
(`components/cast/vivant`) on a drawn stage. A day has 15–20 questions and is meant for about five minutes.

## The rules it is built on

1. **One path, one button.** The way in shows who is waiting, five dots and «Los geht’s».
2. **The characters are the screen.** They stand on a stage and act; the question sits in a panel below.
3. **A character needs every answer.** Each question takes a few seconds and the scene reacts to it.
4. **Tap first.** Typing is only ever the learner's own sentence, and tiles are offered there too.
5. **No separate study screens.** A tip appears only with a mistake. Up to four missed questions come
   back once, at the end of the day.
6. **Hand-written.** No sentence in the story is generated while playing.

## Where things are

| What | File |
| --- | --- |
| The five days | `web-frontend/components/jour/script/day1.ts` … `day5.ts` |
| Word meanings (tap a word) | `web-frontend/components/jour/script/glossary.json` |
| The director: steps, answers, retries | `web-frontend/components/jour/regie.ts` |
| What counts as right | `web-frontend/components/jour/engine.ts` |
| Sets and objects | `web-frontend/components/jour/decors/`, `objets.tsx` |
| Screens and exercises | `web-frontend/components/jour/Jour.tsx`, `Taches.tsx`, `Accueil.tsx` |
| Voices | `web-frontend/public/jour/audio/`, recorded by `scripts/art/jour_voices.py` |

## Changing a line

1. Edit it in `script/dayN.ts`.
2. `node web-frontend/scripts/jour-lines.mjs` lists the lines; `python3 scripts/art/jour_voices.py`
   records the ones without a voice.
3. `node --test web-frontend/components/jour/jour.test.js` names any line without a voice, any word
   without a meaning and any question that cannot be answered.

`node web-frontend/scripts/jour-page.mjs <folder>` builds the session as a page of its own, without a login.

## Switching it on

The page is always served to a signed-in learner. Its door on Home is off: `leJour` in
`web-frontend/launch-flags.json` turns it on for everybody, `localStorage['atelier.leJour'] = 'on'` for
one device.

## What it does not do yet

- In the app, a learner's own sentence is read by written patterns (`hears` in the script); a language
  model reads it only on the separate page. When no pattern fits, the character asks again once and
  then the scene goes on.
- Progress is kept on the device. It does not count towards the streak, the word list or the level.
- There are five days. After the fifth, the days can be played again.
