# La maison: one house, one light at a time

> Since 23 December 2026 the story and the themes are two places: `docs/story/themen.md`. The doors described here become journeys in
> the cabinet, and the house belongs to the story alone. What is said below about gold, games and sources still holds.
> Since 1 January 2027 a walkable quarter around the house is being tried as start page (`docs/story/le-jour.md`, «The quarter»); the
> house described here stays the start page wherever it is off.

Concept, 22 December 2026. The owner asked for one coherent, beautiful, funny app with depth, exercises that belong to a
story or a theme (food, culture, history …), and themes that are earned and worth having.

## The idea in one sentence

**A house by the canal in Paris; behind every door lives somebody with a story; your French switches the lights on.**

Home is the house in the evening, cut open like a doll's house. The café is lit, the other rooms are dark and
somebody moves in them. Whoever plays a day earns gold leaf; gold leaf opens a door; behind it are five evenings with
one person and their subject. A room that has been played stays lit. The lit house *is* the progress.

## Why gold, and what it is for

- L'or exists and is counted by the server (`app/core/gold.py`), with the rules the owner decided on 31 October: it pays for
  French that was known or produced, never for minutes, opening the app or self-rated cards. It was invisible, and
  nothing could be done with it.
- **A door costs 100 leaves, about four good days.** Two or three doors are on offer, so there is always a choice.
- Never a loss: no hearts, no countdown, no ranking, nothing to pay with real money. A missed day costs nothing; the
  light in the café simply waits.

## What a door gives, for good

1. **A story**: five evenings, a riddle, a joke that comes back, a decision that matters.
2. **Something true**: real history, real recipes, real songs, with the source.
3. **Something for life**: one thing you can now do in France (order for a table, write to a landlord, tell a story in the past).
4. **A regular's place**: the person keeps a small weekly game that only exists there.
5. **A keepsake in your flat** on the first floor, engraved with the best sentence the learner wrote in that story.

## The doors

| Room | Who | Subject | The story (five evenings) | Its own game | The French it needs | For life |
| --- | --- | --- | --- | --- | --- | --- |
| Ground floor, le Mistral | Margaux | the café, the house | «Pourquoi Odile est partie» (the prologue, free) | asking the right question | past tense | ordering, small talk |
| Top right | Marin | **food** | «Qui a volé le far ?»: the Sunday cake disappears, everybody has an alibi and an appetite | *La recette*: hear the steps, fill the pot | du/de la/en, quantities, imperative | shop, cook, order for a table; a recipe that works |
| 4th right | Gus | **history** | «Les mensonges de Gus»: his family was everywhere in French history. Half of it is true | *Vrai ou Gus ?*: swipe truth from lies | passé composé against imparfait, dates | tell a story in the past |
| 4th left | M. Marchand | **letters, offices** | «Avec accusé de réception»: a war of registered letters about a piano | *Le ton juste*: the same sentence, politer or sharper | conditional, vous, subjunctive | letters to landlords and offices |
| 2nd right | Romy | **news, Québec** | «Édition spéciale»: one night in the newsroom, one source who lies | *La une*: fit the headline | passive, reported speech | read a paper, talk about it |
| Top left | Lila | **art** | «Le faux»: one of two pictures is a forgery, and the children in her class know which | *L’œil*: hear a description, find the picture | adjectives, relative clauses, comparison | describe, have an opinion |
| 2nd left | Camille | **living in Paris** | still to be written; Camille's own story, after the prologue | — | — | find a flat, get on with neighbours |
| Behind the bar | Margaux | **songs, the night** | «Après la fermeture»: the jukebox plays one song nobody put in | *Le juke-box*: the missing rhyme | spoken French, elision, imperfect | understand fast French |
| Attic | everybody | **La Première** | once a month: a scene nobody has seen, without help | — | everything | the honest number |

Each story exists in three depths (A2, B1, B2). The same door can be opened again one floor deeper.

## A day: seven or eight minutes, three acts

1. **La scène** (2 min): something happens, and it stops at the wrong moment.
2. **Le coup de main** (2–3 min): whoever needs you hands you what is needed: a deck of cards to turn and swipe (about 14, 90
   seconds) with five words to write or say in between, then one rule in four quick moves.
   Dressed as the subject: Marin's cards are recipe cards, Gus's are portraits.
3. **À toi** (2–3 min): one real conversation with a goal, aloud or written. What is said decides how it goes on.

Then the lights: the gold counts up, the door comes closer, the last line is a reason to come back tomorrow.

The rule of the day is always the one the subject needs. Nobody practises «du, de la» for its own sake: there is a cake
to be reconstructed.

## The week and the month

- **Sunday, «Le dîner»**: everybody at one table. The week's words turn up in what they say; ten minutes, no exercises.
- **Once a month, «La Première»**: an unseen scene at the learner's level, without help. The number is compared with the last one.

## What becomes of the rest of the app

| Today | In the house |
| --- | --- |
| Le Lexique | the card box on Margaux's counter: the same deck, for whoever wants more |
| La Forge / grammar | inside the stories; the full map stays in the notebook |
| Romy's journal, Radio | Romy's room and Margaux's jukebox |
| Bibliothèque | a shelf in your flat |
| Missions | «for life» at the end of each story |
| Seasons, 3D quarter | off Home; the sets and the cast live on in the rooms |

## What is built (22 December 2026)

- **The house is the start page of «Le jour»** (`Maison.tsx`, `Accueil.tsx`): six floors, whoever is on tonight is lit and
  says something, the closed rooms are dark with somebody moving in them, rooms without a story have their shutters down.
  The third floor is Odile's, the first is the learner's own flat, where the finds of the evenings stand on the shelf.
- **Two doors open**: Gus (history, days 901–905) and Marin (food, days 911–915), B1 only. A door can be opened
  whenever the gold reaches; the story one has just opened is on next, one evening a day, and the prologue waits where
  it was (`programme` in `carnet.ts`).
- **The gold is counted and spent on the server** (`app/services/jour/maison.py`): a rule used rightly pays 1 to 3 leaves,
  once a day and rule; an own sentence somebody understood in a talk pays 5, or 2 with help or when it is very short.
  A word that is nailed (written or said right on three days) pays 1, once. Taking over an offered sentence pays nothing. Nothing is ever taken away except the 100 leaves of a door.
  Without a server the notebook on the phone keeps a purse of its own (`cahier.ts`).
- **The two games**: *Vrai ou Gus ?* and *La recette* (`Jeux.tsx`). Each evening of Gus's game names its source on
  the last card; the recipe is one that can be cooked.

An evening behind a door is about ten minutes, longer than the seven or eight aimed at above.

## Order of work

1. ~~Cards to swipe, a short rule, the prologue on B1.~~
2. ~~The house as the way in; gold becomes visible; doors open.~~
3. ~~The first two doors: Marin (food) and Gus (history), so that the first choice is a real one.~~
4. Letters, news, art, living in Paris, songs. Sunday dinner. La Première.
5. The stories of the doors on A2 and B2.
