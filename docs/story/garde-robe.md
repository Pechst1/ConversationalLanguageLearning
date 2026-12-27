# La garde-robe: what the story leaves on you

Decided by the owner on 26 December 2026: decisions and endings of the story unlock things to wear, and the rewards that
nobody could reach any more can be reached again. No games, no comparing, nothing for gold. The same day: pieces are
differently rare, by how hard they are to get and by luck, and one sees it; effort in the conversations counts, and how
one treats Monsieur Marchand, Lucien, Gus and Marin.

## The rules

1. **Every way has its piece.** Whatever is decided, there is one, and none is better than another: every option of one decision
   is equally rare, drawn with the same care. How a piece is won says «each choice has its own piece», never which choice.
2. **Never for sale.** What the story gives cannot be had for gold.
3. **For good.** A story begun again forgets its decisions, the wardrobe does not. Whoever decides otherwise the second time has both.
4. **Nobody is told what they missed.** The end of a day shows what is new and nothing else.

## What brings what

| Episode | Decided or reached | Piece |
|---|---|---|
| 1 | the secret is kept / told | a padlock pin / a speech-bubble pin |
| 2 | Monsieur Marchand is promised the answer / told honestly that nothing can be promised | a knotted handkerchief / a very straight tie |
| 3 | the page is given back / read | a bow tie / reading glasses |
| 5 | the ending: the 46 / the letter / two coffees | the cap of the 46 / a paper hat / a felt hat |
| 6 | Lucien may go on waiting for today / is told to stop | an hourglass / a sealed letter |
| 8 | the croissant is shared / given away | half-croissant earrings / a croissant pin |
| 10 | the portrait waits / Lila draws it | a small empty frame / Lucien's brush behind the ear |
| Gus's journey, first evening | a coffee for every lie / one lie a day | a cup on the head / moustache glasses |
| Marin's journey, second evening | he is comforted / told the truth about his cake | cake forks as earrings / a salt shaker |

The other decisions, and the endings of the journeys, bring nothing yet. A journey is opened with gold that was played for;
its pieces are not for sale either, only what is decided there brings them.

Being plain with somebody is worth as much as being gentle. Nobody is punished for not liking a character, and no score is
shown of how much one likes the learner.

## How rare

| | Frame | It moves | What it takes |
|---|---|---|---|
| Common | grey | not at all | a first day, a first answer, three days in a row, the decisions of episodes 1 and 2 |
| Rare | blue | a glint, once | a week in a row, ten days, ten answers, fifty words, the first week told, five conversations understood at once, the decisions of episodes 3, 6, 8 and 10 and of the journeys |
| Epic | violet | the glint comes back, the frame breathes | an ending of the first week, fifty answers, one long conversation |
| Legendary | gold | gold runs round the frame, sparks | thirty days in a row, a hundred answers, ten long conversations |

The word always stands beside the colour. Only what one has moves, and nothing moves for whoever asked their phone for less motion.

## Luck

Every day played, from the second on, is one draw: 13 % for a rare find (a lost button, an old métro ticket), 4 % for an epic
one (a heron's feather, a monocle), 1 % for the legendary one (the paper crown of the galette des rois). The draw belongs to the
learner and the day: loading again changes nothing. After seven days without a find the next day brings a rare one, and from
day 100 on every day brings one of what is still missing. Luck costs nothing and cannot be bought (`app/services/trouvailles.py`).

## Effort

Read from the conversations the rounds keep; no model is asked (`app/services/jour/causeries.py`).

- **Long** is a conversation whose answers have half as many different words again as this learner's last ten had (the middle
  one of them), at least nine words an answer. There is a usual once three conversations are over. Whoever always says a lot
  is not left out: from eighteen words an answer it is a long one in any case.
- **Mistakes never count against it**, and saying the same word again is not more.
- **Understood at once** means every answer of the conversation, without being asked again.
- A conversation counts once it is over. Where the written answer was played (no net, no model), nothing was kept, so it does
  not count.

## What a piece remembers

A piece for a character, and one for a long conversation, carries a sentence of the learner's own: «Du hast zu Marin gesagt: …».
It stands on the last card and in the wardrobe when the piece is touched, with its mistakes put right. It is read from the
conversation each time and stored nowhere else. Only answers to questions about the story and everyday things are taken
(`QUOTABLE`), never one about whom somebody misses or loves, what makes them sad or what embarrassed them. What the learner
brings up unasked cannot be told apart without a model.

## The rewards that were out of reach

Seven of the eleven older pieces counted only what was done on the older pages. They now count «Le jour» as well: days played,
answers in the learner's own words that somebody understood, and the first week of the story once it is told.

## Where it lives

- What is earned, and by what: `CATALOGUE` in `app/services/achievement.py`; `web-frontend/lib/avatar.ts` mirrors it, and
  `tests/test_avatar_contract.py` holds the two together.
- It is unlocked in the write that tells of the decision (`app/services/jour/etat.py`), and can never cost that write.
- How rare: `tier` in the catalogue; the frame and its movement: `components/avatar/Rarete.tsx`, `styles/rarete.css`.
- The drawing: `components/avatar/avatar-art.tsx`. The names and how a piece is won: `avatar-copy.ts`, in three languages.
- On the last card of a day and in the notebook: `components/jour/vestiaire.ts` and `Garderobe.tsx`.

A new piece: a row in the catalogue and in `REWARD_SLOTS`, its mirror in `lib/avatar.ts`, a drawing, its texts. No migration.
A new decision that brings something needs a piece for **every** option, all equally rare.
