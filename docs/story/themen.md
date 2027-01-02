# Story and themes: two places

*Decided by the owner on 23 December 2026: the main story and the themes are kept apart. Built so far: part 1 of
section 4, the two places and the cabinet with the two journeys that exist. Where this file and `la-maison.md` or sections 7 and 8 of
`staffel-1.md` disagree, this file is right.*

**In one sentence.** The story is a path everybody walks in the same order; the themes are a cabinet from which one takes
what one likes; neither ever needs the other.

## 1. What is separate

| | «Geschichte» | «Themen» |
| --- | --- | --- |
| Where | the house by the canal; behind «Alle Folgen» the path of all episodes | the cabinet: eight compartments, twelve places each |
| Order | 30 episodes, one after the other | any journey, any time, also without having played a single episode |
| Pace | one episode a day; after five of them two free days | one chapter a day, whenever one likes, also on the free days |
| Price | always free | 100 leaves a journey |
| What stays | decisions and endings, visible in the house | keepsakes, in the cabinet and nowhere else |
| What it says about the other | nothing: no gold, no price, no journey is offered there | nothing: no episode is offered, nothing of the plot is told or taken for granted |
| Its own | place where one stopped, «begin again», free days | place where one stopped in every journey, «once more, one level deeper» |

At the foot of the screen there are two entries, «Geschichte» and «Themen». The app opens where one was last. Each place has
one red button. Where the quarter is the start page (`jourQuartier`, owner, 1 January 2027) the foot is «Viertel», today's episode and «Mehr»
instead; the journeys start at the station and under «Mehr». They stay two places all the same: nothing in this table changes.

**What stays common:** one memory for words and rules, one level, one purse (gold is earned in both and spent only in the
themes), one notebook with «Where you stand», and the same people. «Getting ready» comes once a day, with whatever is
played first; the second thing played that day has a short round of its own words only.

Two rules for writers follow from this:

1. A journey never mentions the sale of the house, Odile, Lucien, the fire or anything decided in an episode. An episode never
   takes for granted that a journey was played.
2. People may be met first in either place. Each journey introduces its host in one line.

## 2. The themes

Eight people, twelve journeys each, seven chapters a journey. The list with all 96 titles is a proposal, not an order.

| Theme | Host | First journey |
| --- | --- | --- |
| Essen und Trinken | Marin | Bretagne: «Qui a volé le far ?» (five chapters exist, B1) |
| Frankreich früher | Gus | «Les mensonges de Gus» (five chapters exist, B1) |
| Ämter und Arbeit | M. Marchand | a war of registered letters about a piano |
| Nachrichten und Welt | Romy | a night in the newsroom |
| Kunst, Kino, Bücher | Lila | two pictures, one of them lies |
| Wohnen und Menschen | Camille | new in Paris |
| Musik, Nacht, Umgangssprache | Margaux | a song nobody put into the jukebox |
| Meer, Natur, Unterwegs | Hervé, *still to be confirmed by the owner* | the tide |

- Gus's theme is no longer called «Geschichte» (`sujet` in `portes.ts`): the word now names the other place.
- Odile belongs to the story alone. Until now her theme would have opened after episode 18, which would tie the two together
  again. Hervé, Marin's father, is a fisherman of eleven words a day, so the learner has to do the talking. He is not drawn yet.
- Douarnenez is where the season goes in week 4. No journey is set there before that; Marin's far only comes from there.
- Romy's true story of the day moves to her compartment.

**A journey** has seven chapters of about ten minutes: five tell a small mystery of their own, the sixth is a free
conversation, the seventh is a scene never seen before, without any help. It exists in three depths (A2, B1, B2).

**The keepsake** is a thing out of the journey. It is given for the seventh chapter only, which can be tried as often as one
likes. On its back stands the best sentence the learner wrote there. It is never for sale and never lost. All twelve of a
person give one large keepsake on top of the cabinet.

**An empty place is shown as empty.** Only a journey that is written has a parcel, a price and a button. No «coming soon».

**A journey told above the learner's level is marked, not hidden** (*decided by the owner on 26 December 2026*, until Marin's and Gus's
journeys exist in A2, part 4): its parcel says from which level on it is told, nothing offers it by itself, and whoever wants it anyway
reads before paying that there is no easier version yet.

**Later, when several people play:** a street in which friends see three keepsakes in one another's window. By invitation
only, gestures instead of chat, no ranking. They see nothing of the story, so that nobody gives anything away. A sentence
is visible only if its writer releases it.

## 3. What tied the two together

Part 1 has undone all of it but the last two rows. How it is built is in `le-jour.md`, «The story and the themes».

| Before part 1 | Where | Afterwards |
| --- | --- | --- |
| An opened door is on next, and the season waits until one switches back | `suit`, `programme` in `carnet.ts` | two programmes, one for each place |
| On free days an open door starts by itself | `programme` | the story says it is resting and offers a review of what was learned (since 28 December 2026) and «go on anyway» |
| One day played, of either kind, and both wait for tomorrow | `waiting` in `programme` | each waits for itself |
| There is one bookmark: whoever begins the other thing starts the first one over | `at` in `Etat` | one for each |
| Beginning a door again counts as beginning everything again, so another phone with newer episodes can lose them when the two are joined | `tour` in `rejouer`, `fondre` | one counter for each |
| The end of every episode shows the price of the next door | `Fin` in `Jour.tsx` | the leaves earned, without a price |
| Both kinds of finds stand on the shelf in the learner's flat | `souvenirs` in `Accueil.tsx` | the flat keeps those of the story |
| The house carries prices, doors and evenings played | `Maison.tsx`, `Seuil.tsx` | they move to the cabinet |
| Two things on one day mean two full rounds of exercises | `open_round` in `practice.py` | the second one is short |
| A door is part of the app, and only in B1 | `script/index.ts` | journeys come from the server like the season, in A2 too |
| In Gus's second evening M. Marchand's sadness is about Odile: a hint in his answer, her name in the facts of the live talk | `script/gus.ts` (902), `marchand-902` in `talks.json` | he was sad about something of his own; Geschichte changes the lines and the voices |

Phones keep what they have: fields are added to `Etat`, none is renamed; a door that is open stays open and what was played
stays played; day numbers stay (901 and on, ten for each journey, so seven chapters fit).

## 4. Parts, each worth merging by itself

| | What a learner notices | Lane |
| --- | --- | --- |
| 1 | Two places with a programme and a bookmark each; the cabinet with the two journeys that exist | Spiel & Lernen |
| 2 | The app opens here; the old surfaces leave the navigation. Built: the settings are behind the cog at the top left, and the older pages behind «Die bisherigen Seiten» in the settings | Spiel & Lernen, with Fundament |
| 3 | Chapters six and seven, and the keepsake with one's own sentence | Geschichte writes, Spiel & Lernen builds |
| 4 | Journeys come from the server, Marin's and Gus's also in A2 | both |
| 5 | One new journey for each of the other six people | Geschichte |
| 6 | The street | when several people play |

The level through Le jour alone (`docs/ops/lanes.md`) comes next: the scene without help in part 3 can then use it.

### Part 1 is done when

- somebody can play chapter 2 of Marin's journey, then an episode, stop in both, and go on in both where they stopped;
- opening or beginning a journey again changes nothing in the story, on one phone and on two that are joined afterwards;
- after five episodes nothing of the themes starts by itself;
- somebody without a single episode can play a journey from beginning to end;
- the old state of a phone and of an account is read without losing a day, a door or a decision (tests with real old states);
- both places were played at 390×844 and 375×667.
