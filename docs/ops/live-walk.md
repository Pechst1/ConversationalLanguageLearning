# The live walk

Every night a cloud routine plays «Le jour» as one learner: the real app, the production API, the real
model, a test account, one real day. It judges what `npm run walk:jour` cannot, because that walk reaches no
model and knows every answer beforehand: whether the characters answer what the learner wrote, whether the
exercises fit, whether the day is worth coming back for.

It plays **Le jour only**, both places, «Geschichte» and «Themen». The older surfaces (Feuilleton, the daily
journey, La Forge, Courrier, Cahier, Lexique, Quartier) are not opened, not scored and not re-tested.

The routine runs at 03:43 Berlin, with `ATELIER_WALK_EMAIL` and `ATELIER_WALK_PASSWORD` in its environment. It
finds and reports; it never changes the app.

## What one night plays

The buttons are named here in German; an account in English shows the English ones (`web-frontend/components/jour/mots.ts` has both).

| The house says | Play |
| --- | --- |
| an episode is on | that episode, to «Für heute geschafft!» |
| an episode was left in the middle | that one to its end, no other |
| «Zwei freie Tage» | nothing of the story, and not «Trotzdem weiterspielen». In the themes one chapter: of the journey that is on, else unwrap the first one the account's leaves pay for |
| everything written is told | the day without an episode, on two nights. Then, if there is still no new episode, from the beginning in the version (A2 or B1) not played last, with other decisions than last time (steps below) |
| «Morgen geht es weiter», though nothing was played this night | «Jetzt schon weiterspielen», and say so in the report: the day of Le jour begins at five in the morning, and last night's walk ended after that |

To begin again in the other version: «Alle Folgen» → «Von vorn spielen», and a second time after «Wirklich von vorn?». Episode 1
starts at once in the old version; leave it with «Schließen», choose A2 or B1 on the start page (the choice is only
there while an episode is on), then start.

Then, every night, **Romy's true story of the day** in her compartment of the themes («Nachrichten und Welt»,
about four minutes), unless it was already part of the day. One story day, one Romy, at most one chapter: no more,
every answer is written to the production database and the live ones are paid.

At the end, look once at «Wo du stehst» and the notebook («Heft»): do they say what was really done today?

## How to play

Be a curious adult whose first language is German, at the account's level. Do not look up answers in the script.

- **Exercises:** about one first try in six wrong, the way a learner is wrong (an ending, an article, a word
  that sounds alike), so that the help and the second try are seen. Once a night give a right answer in another
  form (no accent, a straight apostrophe, another correct word order): it must count.
- **Your own sentences** are the heart of the walk. Write real French with typical slips, never the sentence that is
  offered. There are few free steps: two in the episodes 1, 5 and 7, three in every other one, on a day without an
  episode and in a chapter of a journey (for a newer episode count `do: 'free'` in its script, without reading on). So do
  not wait for a step that asks for a refusal or a question: put them into the steps there are, whatever is asked, while
  still saying something to the point.
  - the first: a clear refusal with a reason nobody can expect («Non, ça, je ne le dis pas : mon perroquet répète tout.»);
  - the last: an answer with something concrete and unexpected, and a question back at its end («… Et toi, tu as peur de
    quoi ?», «Et vous, … ?» to somebody who says vous). Ask about their taste or their everyday life, not about the plot:
    they keep their secrets. Not earlier than the last step: before it the character has to ask a question of their own;
  - one in between: free, but it takes up something the character has just said.

  Make up new ones every night. If a character asks again because the sentence missed the task, answer that properly:
  that is a normal evening, not a finding. With a live answer (`live: true`) it is a finding when the refusal is passed
  over or taken for a yes, when the question back is ignored, or when the unexpected thing is. A written line cannot take
  up any of them: it only counts for the rule about half or more below.
- **Live or written:** `talks` in the answer of the control API says for each sentence whether the model answered
  (`live: true`) or the written line had to do (`live: false`). The entry
  often comes only with the next answer, so count when the conversation is over; a sentence that has none by then was
  not sent to the model. Romy's desk is not in `talks`; judge her marks and answers from the screen. A written line is allowed and the learner is not told; judge
  whether it still fits. Half or more of a night's sentences without a live answer is a finding.
- **Decisions:** note what was decided and what somebody quotes from earlier days, and check that it is true.
- **Speaking** cannot be tested here (no microphone): say so once with «Kann gerade nicht sprechen», then type and tap.
  Voices cannot be heard either; do not score them.

Known and not a finding: the journeys are told on B1 only and have five chapters; six compartments are empty; an
A1 learner hears the story at A2; playing does not move the level yet. `docs/story/le-jour.md`, «What it does not
do yet», has the current list.

## Scoring

The 22 questions of `docs/ops/walk-rubric.md`, one column for the night. What they mean in Le jour:

| Question | In Le jour |
| --- | --- |
| 4 reacts to what I wrote | the conversations with your own sentences, and Romy's desk |
| 5, 6 story, characters | also against `docs/story/staffel-1.md`: nobody is angry with the learner, nothing says whether Camille or the learner is a man or a woman, Odile is only a voice and a photograph, story and themes give nothing away about each other |
| 8 difficulty | the version told, and the exercises as they get harder and easier |
| 9, 10 feedback, right answers | every typed answer and every correction |
| 12, 13 goal, grammar | the rule of the day, practised and then needed in the scene |
| 14 earlier words come back | the cards from the learner's own review plan, and missed questions at the end of the day |
| 17 variety | no long row of the same kind, nothing that can be solved by trying every answer |
| 19 | n/a (needs the phone) |
| 20, 21 ending | the hook for tomorrow and «Wo du stehst» |
| 22 length | against the minutes on the button and the 15 minutes a day is meant to take. Count questions and lines, not the walk's own slow clock |

**A new series.** The scores of the old serial (until 25 December 2026) are another product: never put them beside
these. The first report has one column; later ones carry the last seven nights. The report does not touch
`docs/ops/walks/TREND.md`, which belongs to the old walks.

## Findings

- Only about Le jour, or something that breaks it. At most six new issues a night, the worst first; search the open
  `walk-finding` issues before, and comment «seen again» instead of filing twice.
- The title begins with the lane that owns the place (`docs/ops/lanes.md`): `Geschichte:`, `Spiel:` or `Fundament:`. Labels:
  `walk-finding`, `live-walk`, one `area:*`, one `sev:*`. No `queue:*`, `lane:*` or `size:*` label: those belong to the
  night shift, which is off.
- The body says where (day, version, place), what was on the screen word for word, what was expected, the
  screenshot, and ends with **Done when:** and the check a fix must pass.
- Re-test open findings about Le jour when the night reaches their place, once their fix is in the release: close with the
  screenshot, or say what is still wrong.
- Leave the issues about the older surfaces as they are: no comment, no closing.
- **The repository is public.** Never write the account's address, and never an open security or privacy gap: that goes only
  into the closing message to the owner.

## The report

`docs/ops/live-walks/<date>.md`, screenshots (only the ones the text needs) in `docs/ops/live-walks/<date>/`:

1. Release, day and version played, what was decided, what was played in the themes.
2. The score table (`| # | question | jour 27 Dec | …`), and why, for every 1, 2 and 5 and everything that moved.
3. Every sentence of one's own with the answer to it, and whether it was live; which one was the refusal and which had the
   question back. If one is missing, say at which step it could have been. This is what the owner reads first.
4. Findings by lane, new and seen again; re-tests.
5. What was merged for Le jour since the last report, and whether it is live (`/health` → `release`).
6. What could not be judged.

## The machine

```
 browser (375×812, Capacitor platform = ios)
   │  same origin
   ▼
 e2e/lib/live-proxy.mjs  ── static native bundle (out/)
   │  /api/*  (Origin dropped)
   ▼
 https://atelier-api-3njh.onrender.com
```

- Production allows only the app's own origin (`capacitor://localhost`) for CORS. The proxy
  keeps every request same-origin, so no production setting changes.
- The page runs with `window.CapacitorCustomPlatform = { name: 'ios' }`: sign-in uses the
  phone's token flow and plugins fall back to their web implementations (secure storage →
  localStorage). Without it the bundle tries next-auth, which needs a Next server.
- It signs in through the sign-in screen. The app then opens in Le jour, and the account knows how far the story is, so
  every night goes on where the last one stopped.

```
cd web-frontend
ATELIER_WALK_EMAIL=… ATELIER_WALK_PASSWORD=… npm run explore:live -- [--skip-build] [--out DIR]
```

The control API on `127.0.0.1:7778` takes `snap`, `click`, `type`, `key`, `goto`, `scroll`, `wait`, `note`, `stop` and, for Le jour:

- `on`: taps on while somebody is only talking, and stops at each question and each verdict. «Weiter» under a verdict
  is a `click`.
- `said`, in every answer: all lines spoken since the last one, with who said them. The scene goes on by itself while
  you think, so judge the story by these lines, not by the one still on the screen.
- `hold` `{"text":"Mais c’était"}`: press and keep the finger down.

Three traps:

- Every word of a spoken line is a button. Click answers with `"exact": true`, and the word cards too («Gewusst»):
  without it the card itself is hit and only turns over. Decisions and votes carry their translation in the same button:
  click those by `index`.
- «Fertig» stands twice when «Wo du stehst» is shown: the last one closes it.
- The numbers at the end count up from 0: `wait` two seconds before reading them.

Use the test account only, and keep it on the registration allowlist.
