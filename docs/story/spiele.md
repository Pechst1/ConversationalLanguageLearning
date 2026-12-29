# The games: the third place

*Built on 27 December 2026 at the owner's request, for the owner to try. Code: `web-frontend/components/jour/salle/`,
`app/services/jour/jeux.py`, `web-frontend/styles/salle.css`.*

**In one sentence.** Three games of about two minutes, played with exactly what this learner got wrong.

| Game | What it trains | The hand | Whose |
| --- | --- | --- | --- |
| **Napoléon sur le canal** | the form that belongs in the sentence | steer to one of the gates; after a right answer, swipe up to race | Napoléon, the duck |
| **La chasse aux coquilles** | seeing a mistake, in printed sentences and in one's own | strike the wrong word out, or stamp «Bon à tirer», before the roller has it | Romy |
| **Les valises perdues** | the words one has to learn, with spelling and gender | draw or tap the word on a ring of letters, then the lock: un or une | Marin |

## What they are played with

`GET /jour/games` reads, and writes nothing: the sentences and words whose last answer was wrong, fresh sentences of the
weakest rules, shaky words, and corrections from the learner's own conversations (from the day after, never a disputed
one). Whoever has hardly begun gets the season's words and the easiest rules on top. Without a connection the notebook
on the phone does the same.

At the press only mistakes are printed that can be seen without knowing what was meant. «J’écoute Lila parce que je suis
malade» is good French, whatever was asked for: such rules (`SENS` in `matiere.ts`) are for the canal, where the
translation decides.

## What keeps one coming back

- **The clock** gives time for every right answer, a little less each time, so a round always ends. It stands still while
  a rule is explained. A mistake costs the row, never time or points.
- **The slate at the Mistral.** Seven people of the café in each game; whoever is passed says one line and leaves
  something of theirs on the shelf: 21 things, each with its French name and Marin's tag. What was reached stays.
  Between them stand the neighbours, for whoever has said yes (below).
- **Shells and pearls.** «Une coquille» is a shell and a misprint. Every mistake becomes a shell; right at the first try on
  three separate days it holds a pearl, for good. A mistake from the day's exercises counts too, as soon as it is met here.

## Rules

1. Nothing in a game moves a word, a rule, the level or gold. It is practice, not evidence.
2. Nothing tells the plot, and nobody on the slate is Odile or Lucien.
3. Nobody is angry or sad about a mistake. Nothing is lost, nothing expires, nobody is called back.
4. Only the first try counts, and trying every answer never pays. A word Marin helped with counts neither way.
5. Everything can also be tapped or done from the keyboard; with reduced motion nothing shakes or flies.

## The neighbours

The owner's wish of 29 December 2026: learners see each other a little. `app/services/jour/voisins.py` and
`web-frontend/components/jour/voisinage.ts`; the lines are in `app/data/jour/voisins.json`, all written by hand.

- **In and out.** Voluntary, under a name of one's own. Asked once, after the second episode; later from the ranking, where
  one also leaves again. Only who lives here sees the others. Leaving deletes everything the others could see.
- **The slate.** Neighbours stand on it with their best rounds and a yellow dot. They leave nothing on the shelf, and unlike
  the café they may come past again.
- **The evening.** At the end of a day somebody tells at most one thing: who has passed whom, a pearl, a long conversation,
  somebody new, or how many missed the same sentence. With nothing good to tell, nobody says anything.
- **«Je le raconte ?»** Something embarrassing, so far only a «tu» to somebody one says «vous» to, is first asked about. Both
  answers look the same. After a no nobody hears of it, not even without a name.
- **Never told:** who was away, slow or wrong, a level, a place in the story, or a sentence somebody wrote.
- **A new line** goes into `voisins.json` in French, German and English, keeps the laws of the figure book, never says whether
  a neighbour is a man or a woman, and needs no new app.
- **Before the app is open to everybody** it needs more than one house, and a way to report a name.

## What the owner decided differently here

The clock and the ranking are the owner's wish of 27 December 2026 and hold for the games only. In the story and the
themes nothing counts down and nobody is ranked.

## Open

Whether a round counts for the review plan, and voices for the lines of the slate and of the evening.
