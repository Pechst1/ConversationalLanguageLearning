# The games: the third place

*Built on 27 December 2026 at the owner's request, for the owner to try. Code: `web-frontend/components/jour/salle/`,
`app/services/jour/jeux.py`, `web-frontend/styles/salle.css`.*

**In one sentence.** Three games that go on for as long as one is good at them, played with exactly what this learner got wrong.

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

- **The clock** gives back the time a right answer took: three quarters of it at first, all of it from the seventh in a row,
  more after that (`RENDU` in `partie.ts`). Whoever keeps being right plays on without an end; with one in five wrong it is
  about three minutes, with one in ten six and more (simulated). Waiting wins nothing. It stands still while a rule is
  explained. A mistake costs the row, never time or points.
- **The slate at the Mistral.** Seven people of the café in each game; whoever is passed says one line and leaves
  something of theirs on the shelf: 21 things, each with its French name and Marin's tag. No real person is on it. What
  was reached stays.
- **Shells and pearls.** «Une coquille» is a shell and a misprint. Every mistake becomes a shell; right at the first try on
  three separate days it holds a pearl, for good. A mistake from the day's exercises counts too, as soon as it is met here.
  They have a place of their own, «Deine Fehler»; on the shelf stand only the things one has won.
- **From the game into the day.** A word with a pearl is soon among the five the day asks to be written, before the others and
  once. Written right there it counts as always. Only a word the learner has got to know already is asked (`may_ask`).

## Rules

1. Nothing in a game moves a word, a rule, the level or gold. It is practice, not evidence. A pearl decides only which words
   the day asks first.
2. Nothing tells the plot, and nobody on the slate is Odile or Lucien.
3. Nobody is angry or sad about a mistake. Nothing is lost, nothing expires, nobody is called back.
4. Only the first try counts, and trying every answer never pays. A word Marin helped with counts neither way.
5. Everything can also be tapped or done from the keyboard; with reduced motion nothing shakes or flies.

## What the owner decided differently here

The clock and the ranking are the owner's wish of 27 December 2026 and hold for the games only. In the story and the
themes nothing counts down and nobody is ranked.

## Open

Whether a round counts for the review plan, whether friends may stand on the slate, and voices for the lines of the slate.
