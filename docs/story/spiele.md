# The games: the third place

*Built on 27 December 2026 at the owner's request, for the owner to try; three more on 29 December. Code: `web-frontend/components/jour/salle/`,
`app/services/jour/jeux.py`, `web-frontend/styles/salle.css`.*

**In one sentence.** Six games that go on for as long as one is good at them, each for one thing French asks of people, and each
beginning with what this learner got wrong. Where the quarter is the start page, each has a place in it and all six stand under «Mehr».

| Game | What it trains | The hand | Whose |
| --- | --- | --- | --- |
| **Napoléon sur le canal** | the form that belongs in the sentence | steer to one of the gates; after a right answer, swipe up to race | Napoléon, the duck |
| **La chasse aux coquilles** | seeing a mistake, in printed sentences and in one's own | strike the wrong word out, or stamp «Bon à tirer», before the roller has it | Romy |
| **Les valises perdues** | the words one has to learn, with spelling and gender | draw or tap the word on a ring of letters, then the lock: un or une | Marin |
| **Lila sur les toits** | the forms of the verb: présent, passé composé, imparfait, futur, conditionnel, subjonctif, impératif, plus-que-parfait | turn three drums until the sentence fits the sign, then jump before the roof ends | Lila |
| **Service compris** | understanding by ear, where a small word decides | tap what goes on the tray, carry the tray to the right table without a wobble | the whole Mistral |
| **Le trou de mémoire** | whole sentences out of one's own head, said or typed | whisper the line in the moment he takes a breath | Gus |

## What they are played with

`GET /jour/games` reads, and writes nothing: the sentences and words whose last answer was wrong, fresh sentences of the
weakest rules, shaky words, and corrections from the learner's own conversations (from the day after, never a disputed
one). Whoever has hardly begun gets the season's words and the easiest rules on top. Without a connection the notebook
on the phone does the same.

At the press only mistakes are printed that can be seen without knowing what was meant. «J’écoute Lila parce que je suis
malade» is good French, whatever was asked for: such rules (`SENS` in `matiere.ts`) are for the canal, where the
translation decides.

## The three that bring their own material

**Lila sur les toits** (`formes.ts`, `verbes.json`, 34 verbs). The sign changes one thing at a time: the time, the person, «ne … pas», what
stands before («il faut que …»). At least one drum always has to move, and the forms on it are the mistakes people really
make. A sentence that is good French in another tense is no mistake: she says so, and asks for the one on the sign. A form nobody
has met here is shown on a card first, on another verb. A1 begins with présent, passé composé and futur proche; the others
open as it goes well, and those of the rules that are due come first. Every form was compared with Verbiste
(`tests/test_jour_formes.py`).

**Service compris** (`commandes.ts`, `bons.json`, 108 orders in 50 families). An order is heard, never shown, and always has a brother
that sounds nearly the same and means something else: avec and sans, encore and plus, pour lui and pour elle, deux and douze. On the
counter lies exactly what somebody brings who has heard the brother. It can be said again as often as one likes. After a
mistake the sentence is heard slowly and can be read, with the small word marked. Without sound it is shown for a moment instead.

**Le trou de mémoire** (`repliques.ts`, `pieces.json`, 7 parts of 10 lines). The learner sees what Gus means to say, in their own language, and
gives him the French. Every good way that was thought of is accepted; for the others there is «Das geht doch auch», which
counts neither way and asks no AI. He says exactly what he was given, the house laughs, and he meant it like that. What went
wrong comes again after three others, when it has to be remembered. Every third line is one of the learner's own: a shell, a
rule that is due, or a sentence they once wrote with a mistake in it. Where it gets hard the first letters are shown. The word
tiles are a help and count neither way. Speech becomes text by the same ear as in the day's round (`POST /jour/games/listen`),
the text can be put right before it is whispered, nothing is said about how it sounded, and no recording is kept. It is booked
against the day (`MAX_USD_PER_DAY_OF_GAMES`, five cents); after that, or where the ear is switched off, one types.

## What keeps one coming back

- **The clock** gives back the time a right answer took: three quarters of it at first, all of it from the seventh in a row,
  more after that (`RENDU` in `partie.ts`). Whoever keeps being right plays on without an end; with one in five wrong it is
  about three minutes, with one in ten six and more (simulated). Waiting wins nothing. It stands still while a rule is
  explained. A mistake costs the row, never time or points.
- **The slate at the Mistral.** Seven people of the café in each game; whoever is passed says one line and leaves
  something of theirs on the shelf: 21 things, each with its French name and Marin's tag. In the three newer games they say
  their line and leave nothing: whether the shelf stays is open. What was reached stays.
  Between them stand the neighbours, for whoever has said yes (below).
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
4. Only the first try counts, and trying every answer never pays. A word Marin helped with counts neither way, nor does a
   sentence that was put together from tiles.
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

Whether a round counts for the review plan, voices for the lines of the slate and of the evening, whether
the shelf stays, and recorded voices for the 108 orders: until then the studio's one voice says them all. The ear
sometimes writes down the right form where a wrong one was said that sounds nearly the same (tried on 29 December with a made
voice: «trois cheval» became «trois chevaux», «mon clé» stayed); who types is read exactly.
