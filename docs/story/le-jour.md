# Le jour: the daily session on a stage

`/jour` is the one daily session: a story in episodes, one a day, five a week, with two free days after each week, and
every day one true story from Romy's paper for whoever wants more. The jointed cast (`components/cast/vivant`) plays it on a drawn stage. A day is meant for about 15 minutes: the scene, «Getting ready» (the learner's own words and
rules, 30 to 75 short exercises depending on the speed they chose), the conversation with the learner's own sentence, and «Where you stand».

The episodes belong to a season of thirty; the plan is in `docs/story/staffel-1.md`. Weeks 1 («Pourquoi Odile est partie»),
2 («Troisième étage») and 3 («Le feu du 14 mars») are written and recorded, each in A2 and B1. Week 1 is also told at A1 (below):
episode 1 is in the app, 2 to 5 are written and wait for their voices (`ATTENTE` in `livre.ts`, below). Week 1 is part of the app; from episode 6 on the phone
fetches text and voices from the server, so a new week needs no new version of the app.

## The rules it is built on

1. **Two places, one button in each.** The story and the themes (`themen.md`); each shows who is waiting, its dots and «Los geht’s».
2. **The characters are the screen.** They stand on a stage and act; the question sits in a panel below.
3. **A character needs every answer.** Each question takes a few seconds and the scene reacts to it.
4. **Remembering must take effort.** A word is picked once, then completed in a sentence, then written from
   memory or by ear. Words to tap are the help, not the way. The aim is 80 to 85 % right at the first try.
5. **The coming scene is the reason to practise.** The exercises are asked by somebody in the story, just
   before the learner needs them. Up to four missed story questions come back once, at the end of the day.
6. **The plot is hand-written; the answers are live.** What happens, every decision and every ending is
   written. What a character says to the learner's own sentence is made up on the spot, inside a written scene.
7. **One real decision a day.** Somebody comes back to it on a later day, and the last two lead to one of three endings.
8. **Where there is a bet, the French answers it.** Episodes 1 to 15 have one each; from week 4 on two or three in a week are enough
   (owner, 31 December 2026). The learner bets on what happens (`bet`), never on what a word means. Getting
   ready comes before the bet, only the scene lies between bet and answer, and the answer is a line the learner has to understand
   (`hear`) or complete (`write`). Nobody says «right»: the scene goes on. No card and no earlier line may give it away.

## Where things are

| What | File |
| --- | --- |
| The episodes | `web-frontend/components/jour/script/day1.ts` … `day15.ts` (A2), `day1b.ts` … `day15b.ts` (B1), `day1a.ts` … `day5a.ts` (A1); in order in `livre.ts`: `SUITE` is in the season, `ATTENTE` waits for its voices |
| Who the people are, and what is true about them | `app/data/jour/figures.json`; tables and the writer's checklist in `docs/story/figuren.md`; checked by `script/figures.test.js` |
| Which day is which number | `carnet.ts`: episodes 1, 2, 3 …; days without one from 501; journeys from 901 |
| What is on, and where one stopped | `carnet.ts`: `programme()` and `at` for the story, `voyage()` and `la` for the journeys; two phones are joined place by place in `fondre()` |
| Fetching an episode | `saison.ts`, kept on the phone by `reserve.ts`; plain JSON written by `scripts/jour-saison.mjs`, read back by `texte.ts` |
| The episodes and voices the server hands out | `app/data/jour/saison/`, `app/data/jour/voix/`, `app/services/jour/saison.py` |
| How far one is, in the account | `compte.ts` on the phone, `app/services/jour/etat.py` and the table `jour_states` on the server |
| The morning reminder | `app/services/jour/rappel.py` |
| Whether somebody may write in the morning: asked once on each phone, after a day that was played, and only while the server has Apple's keys | `components/jour/reveil.ts`, `Matin` in `components/jour/Aide.tsx` |
| Lucien's portrait game | `Jeux.tsx` (`recette` with `toile`), pictures in `portrait.tsx`; his objects in `studio.tsx` |
| The days after the story | `web-frontend/components/jour/script/ordinaire.ts` |
| The way in for somebody new, and the questions for the level | `Arrivee.tsx`, texts and questions in `script/entree.ts`, wording in `motsEntree.ts`; `app/services/jour/entree.py` sets the level |
| The page that explains the app, and «How was this episode?» | `Aide.tsx`; what was shown once is `vu` in `carnet.ts` |
| The place of the story | `web-frontend/components/jour/Accueil.tsx` with the house in `Maison.tsx`; all episodes and the notebook in `Heft.tsx` |
| The place of the themes | `Themes.tsx` with the cabinet in `Armoire.tsx`, the sheet of a compartment in `Voyage.tsx`; compartments and journeys in `portes.ts` (a journey is called `porte` in the code) |
| The two entries at the foot | `Lieux.tsx` |
| The quarter as start page | `web-frontend/components/jour/quartier/`, chosen in `JourApp.tsx`; see «The quarter» |
| The chapters of the journeys | `web-frontend/components/jour/script/gus.ts` (days 901–905), `script/marin.ts` (911–915) |
| Their games | `Jeux.tsx`: `vrai` (true or Gus), `recette` (listen and cook) |
| Gold: what pays, what a journey costs, which are unwrapped | `app/services/jour/maison.py` over the app's ledger; without a server `cahier.ts` |
| Romy's true story of the day | `web-frontend/components/jour/nouvelle.ts`, her own lines in `script/presse.ts`, the paper in `Papier.tsx` |
| Word meanings (tap a word) | `web-frontend/components/jour/script/words.json`; for the fetched episodes `words-saison.json` |
| The director: steps, answers, retries | `web-frontend/components/jour/regie.ts` |
| What counts as right | `web-frontend/components/jour/engine.ts`; `justes` adds «est-ce que» and the missing hyphen to every built sentence, everything else («Non, …» where one disagrees, a second word for a hole) is an `alt` of the step |
| What a day teaches | `learn` in `script/dayN.ts`: six words with the line they come from, one or two rules |
| The exercises: order, difficulty, what comes back | `web-frontend/components/jour/pratique.ts`, screens in `Exercices.tsx` |
| An episode's own sentences for its rule | `web-frontend/components/jour/lecon.ts` |
| When the rule of an episode comes back | `app/services/jour/rythme.py` |
| When a word is nailed | `app/services/jour/preuve.py` on the server, `cahier.ts` without one |
| Words and rules from the server | `app/services/jour/`, `app/api/v1/endpoints/jour.py`, read by `serveur.ts` |
| The same without a server | `cahier.ts` (a notebook on the phone) with `script/drills.json` |
| The live conversations: scenes, characters, facts, what may never be said | `app/data/jour/talks.json` |
| Asking the model, checking its answer, memory, cost | `app/services/jour/talk.py`; the same for the separate page in `juge.ts` |
| Reading a typed answer | `jugement.ts` on the phone, `app/services/jour/items.py` on the server |
| «Where you stand» | `Stand.tsx`, numbers from `app/services/jour/standing.py` |
| The end of a day, and the line to the next level | first page `Fin` in `Jour.tsx`, second page and line `Ligne.tsx`; where the learner is on it `app/services/jour/ligne.py` |
| What a right answer looks, sounds and feels like | `Verdict` in `Jour.tsx`, `sounds.ts` (with the vibration), when in `regie.ts` |
| Sets and objects | `web-frontend/components/jour/decors/`, `objets.tsx` |
| Screens and exercises | `web-frontend/components/jour/Jour.tsx`, `Taches.tsx`, `Accueil.tsx` |
| The silent film of episode 7 | `film/`: where it stands in the day `montage.ts`, its stops `Tournage.tsx`, what a sentence shows `recit.ts`, the pictures `plans.tsx`; looks in `styles/film.css` |
| The scenes that move | `mouvement/`: the ride `trajet.ts`, the way `chemin.ts`, the places `marche.ts`, whoever walks `Marcheur.tsx`; what is said in them `proben.ts` (A2) and `paliers.ts` (A1, B1, B2), sentences in one's own words `entend.ts`, where they stand `montage.ts`; looks at the end of `styles/jour.css` |
| The keyboard of the house | `Clavier.tsx`, what its keys do in `frappe.ts`, looks in `styles/clavier.css`; whether it is on in `lib/clavier.ts` |
| Speaking: the button, «now you say it» | `Parler.tsx`; the recording in `micro.ts`, what was understood in `oral.ts` |
| Speaking: from a recording to text | `app/services/jour/ear.py` |
| Voices | `web-frontend/public/jour/audio/`, from episode 6 on `app/data/jour/voix/`; recorded by `scripts/art/jour_voices.py` |

## The exercises

`POST /jour/practice` opens the round of a day: words that are due in the learner's own review plan first, then the
story's words of the day, the rule from the time before, today's rule and some older ones, and once a week a surprise
check of words that count as nailed. Only the first try at an answer moves a word in the review plan. A word is due from the beginning of the learner's
own day on which its time comes, whatever the hour (`day_end` in `preuve.py`; owner, 26 December 2026).

Today's rule, on a fast day each of the two new ones, is explained before it is asked. For the rules in
`lib/rule-montage.ts` it builds itself the first time, in four or five taps on one sentence; afterwards, and for every other
rule, it is a card (`Regle` in `Exercices.tsx`), and the card has the way back to the moving one. What has been seen is kept
on the phone. `grammarPilot` in `launch-flags.json` switches it off.

One rule, the passé composé with avoir, is **acted out** as a sample (`numeros.ts`, `Numero.tsx`; owner, 26 December 2026): Gus
plays every sentence on the stage, each finished sentence is said aloud, and a second part answers «which one when»: five
verbs go to «avoir» or «être». A wrong side gives a hint and a second try; an exception (courir, être) jumps across by itself.
It ends on one card (`Resume`): the rule in a line, a sentence to hear, and what goes with avoir and with être.

A rule says **where it belongs** (`Famille.tsx`; owner, 26 December 2026): «the first of five forms of the past». One field for
each form stands above the rule and again at its end, where today's field fills. `app/data/jour/familles.json` puts every rule of
A1 to B1 into one form of one of 20 topics; the server counts them (`app/services/jour/familles.py`): a form is half full once one
of its rules was met, and full only when all of them are held. A rule from below the learner's level that was never met here is
pale: known, not learned here. B2 and C1 have no topics, because there are no exercises yet that could fill them.
On a fast day the second new rule counts the first one as met.

**One rule an episode, and it comes back** (owner, 28 December 2026). The first of an episode's `rules` is the one its scene
turns on. From A2 on it is practised that day whatever level it belongs to, whatever is under it and however many rules the week has begun,
unless the learner holds it. Then it has a rhythm of its own (`app/services/jour/rythme.py`), read from the rounds that were
played; nothing is stored for it:

| When | Sentences | How |
| --- | --- | --- |
| The day of the episode | 5 | two to judge, a gap, one to put together, the last one put together or written. About six places in the scene come on top, from week 3 on |
| The next day played | 3 | the round begins with it, before today's rule; the last one is written |
| The end of its week (the fifth episode) | 2 | mixed with the other rules of the week: one sentence of each, then the second |
| A week after, two weeks after | 2 each | the last one is written, once a sentence was put together right with the rule |

It is counted from the last day the episode practised its rule: an episode that took two days starts it on the second, and one that
is played again starts it anew. A miss brings a rule back the next time. A rule that is held is out of it, and so is one that was not
answered. Whoever was away is asked once for everything that was missed. These rules take the places of those that would only be
looked at again: one at «Quiet», three at «Normal», four at «Fast». Where they do not fit, the rules of the week go first on its last
day and the others wait for the next one, so at «Quiet» the end of the week is one older rule and not three. No more than one, two or
three sentences are written, on top of the opening one. A rule from a journey has no rhythm (`saison.place` tells which episode a round
belongs to), and whoever plays a journey before the fifth episode that day has no mix. Simulated with 85 % right answers:
12 to 20 sentences in three weeks for every rule at «Normal», 10 to 16 at «Quiet», where before half the rules of the first ten
episodes came once, twice or never. From the fourth day on a day has 10 to 14 sentences at «Normal» instead of 8.

**The review on the free days** (owner, 28 December 2026: should there be lessons without the story?). On each of the two days on which the story
rests there is one, for whoever wants it: a short scene, a round, a talk, no news (`enRevue()`). The round has nothing new in it
(`review` in `open_round`): the rules of the week behind, those that went wrong the last time first, three sentences each; where there is room, a rule
the level still waits for, then the one longest untouched; three to five rules, by the speed. With them the words that are due or
shaky, the ones asked out of the blue, and the learner's own mistaken sentence if it is due. It counts for the row of days, it does not move the story, and a review left
in the middle never stands in the way of the next episode. Between episodes there is no such day: there the old things come inside every day.

An episode may bring **its own sentences** for its rule (`learn.lecon`, written with `exo` in `lecon.ts`): five, each with the way it is
asked, and a card with an example from the story. The server reads them from the episode, and they count like the bank's. Then the
rule is there for everybody, held or not. And «Getting ready» can be **in pieces over the day** (`part` on `prep`): `mots` is the
cards and the rule from the time before, `regle` today's rule, `reste` the older ones. Without a `reste` they follow today's rule.

Up to 14, 25 or 45 words, by the speed the learner chose, are cards to turn and swipe. **Five more are asked for in French**, ten at «Fast», written or said (`ask` on the card; about a
minute for five): into their own sentence where the word stands there as it is learned, else alone. They lie in groups of
at most three between the cards, and one that went wrong comes back as a card. What was said stands in the field and can be
put right before it counts. On the day of the check its five words take their place. First come the words that got a pearl in the
games, once each (`spiele.md`), then those that need the fewest more days.

- **Understood** is a word that was known on two reviews or more and should still be known now (`is_word_known`). The level counts this.
- **Nailed** is an understood word that was written or said right on **three separate days** (`app/services/jour/preuve.py`; owner,
  26 December 2026). A swiped card, a word picked among others or one only heard never counts. After a miss one more day is needed.
- A word is asked for from its second review on, two days after it was last seen or when it is due, and only while it is
  probably still there; whichever needs the fewest more days comes first. Nothing new is stored: each review says how it was answered.
- Simulated, five days a week from nothing: the first word is nailed in the second week, about 34 after six weeks, 74 after
  three months; at «Fast» 76 and 154. With the five taken out of the deck instead of put on top, a level would take about twice as long.

`Cran` in `pratique.ts` is the difficulty, a stair from 0 to 4. Four right first tries in a row go one step up, a
miss goes one down, and the stair is kept from day to day. It also decides whether the story's own gaps, dictations
and sentences are typed.

The phone shows right or wrong at once; the server then reads the same answer itself. `tests/fixtures/jour_grading.json`
holds the cases both must read alike, so a change to one side goes into both. Answers wait on the phone while there
is no connection.

**Not five times «tu»** (`app/services/jour/varie.py`): of the sentences the bank offers, each place goes to the one least like those before it: another
person, another answer, another beginning. Before, two rounds in five had the same person three times or more; now it is one in seven, and there the
rule itself has only one («il y a», «on»).

**When it goes wrong** both sentences stand below each other, the right one and the learner's own, with the words marked that differ,
and one line says why: the short rule of the grammar plan (`why` on the sentence), or for a missing elision its own (`because`). The line is
only there when the slip is one of the rule: «le tarte» in a sentence about avoir is marked and not explained with avoir. A tip of the
story follows the same rule (`concerne` in `reprise.ts`). Of several right sentences the closest is shown.

**The time or the place may stand at either end**: «Au Mistral, il n'y a pas de limonade» is as right as the other way round. The server adds that order to the accepted
answers (`app/services/jour/ordre.py`), only where it is surely right: not «Au cinéma, elle va», and nothing across two clauses. One sentence
of the bank in seven has one.

`python3 scripts/jour_drills.py` writes the rule sentences for the notebook from the app's sentence bank.

## Something new every five to seven episodes

The owner's wish of 30 December 2026: the days get better little by little, in what they can do, how they look and how much one wants to know what
comes next, and after five to seven episodes at the latest something turns up that nobody saw coming. It is an exercise like the others: the same rule and
the same words, a first try that counts, never a break from learning. It comes out of the scene, is not announced, and may come back later, but not the next day.

| Episode | What is new | State |
| --- | --- | --- |
| 7 | Lucien's portrait: hear it, find it | plays |
| 7 | The silent film shows what the learner writes | built, off (`jourFilm`) |
| 12 | *L'alibi*: which sentence cannot be true | written, waits for the voices of week 3 |
| 18 | *Les étiquettes*: write the words that fell off | planned (`staffel-1.md`, section 6) |
| 21 | The light on the stairs goes out in the middle of a sentence: by ear alone, and one has to answer | idea, follows the plot as it is |
| 24 | *Porte à porte*: the right reason for each door | planned |
| 28 | *Le discours*: one's own sentences, in order | planned |

## Decisions and endings

`choice` steps are kept by name on the device (`Etat.chosen`), and `when` steps play what follows from them.

| Day | Decision | Comes back |
| --- | --- | --- |
| 1 | `secret`: keep Margaux's secret or tell Gus and Marin | days 2, 3 and 4 |
| 2 | `promesse`: promise M. Marchand to come on Friday, or not | days 4 and 5 |
| 3 | `page`: give the page back unread, or read it | days 4 and 5 |
| 4 | `verite`: tell him everything, or only Odile's yes | decides the choices of day 5 |
| 5 | `fin`: what he does now | the endings «Le 46», «La lettre», «Deux cafés» |
| 11 | `figurine`: your little figure at your window, or in the Mistral | day 12 |
| 12 | `enquete`: Romy asks Margaux herself, or waits | day 14 |
| 13 | `feu`: you tell Camille, or Margaux does and you stay next to her | the same evening, day 15; later 21 and 29 |
| 14 | `carte`: keep Roux's card, or give it back | day 15; later 23 and 29 |
| 15 | `colis`: Lila opens the last parcel, or keeps it until Odile is found | week 4 |

The bets (`jour.test.js` checks the order, on every way through the day):

| Day | The question | The line that answers it (A2) |
| --- | --- | --- |
| 1 | `m`: who is M.? | day 2 |
| 2 | `reponse`: did Odile say yes? | day 4, the crossed-out word |
| 3 | `voleur`: who ends up with the page tonight? | «Règle numéro deux : on prend toujours deux choses, et on en rend une.» |
| 4 | `canape`: why does M. Marchand sleep at Camille's? | «Il ne veut plus passer devant sa porte.» |
| 5 | `signature`: will he sign? | «Aujourd’hui, je ne signe rien.» |
| 6 | `aubry`: who was Lucien to Odile? | day 7 |
| 7 | `revue`: did Lucien ever see her again? | «Elle passait sur ce pont tous les matins.» |
| 8 | `elle`: who has his hands? | day 9 |
| 9 | `nuit`: what do Lila and Lucien say to each other tonight? | «Mais je ne peux pas sonner.» or «Et personne ne parle.» |
| 10 | `papi`: when does Lila first call him Grandpa? | «Grand-père, tu as du bleu sur le nez !» |
| 11 | `droite`: what is Camille hiding behind the right-hand door? | «C’est notre maison. En tout petit.» |
| 12 | `photo`: who took the photo? | «C’est Odile qui l’a prise. En pantoufles !» |
| 13 | `colere`: what makes Camille angriest? | «Trois ans, Margaux. Un café tous les matins, et pas un mot.» |
| 14 | `roux`: what does the charming man want from you? | «Les gens vous aiment. Parlez-leur pour moi, je vous paie bien !» |
| 15 | `retour`: how often has Odile been back? | «Elle revient pour ton anniversaire. Chaque année, à six heures.» |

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

## Speaking

Three places ask for the voice, on every day:

- **Choosing a line** (`say`): the lines stay to be tapped, and a microphone stands under them. `choisir()` takes the
  line that was said, or none.
- **One's own sentence** (`free`): the microphone comes first, writing and ready-made words are one tap away. What was
  understood is shown in the text field and can be changed before it is sent.
  A slip in a sentence that was understood is the learner's own to mend (`reprise.ts`): the character answers what was
  meant, then the place is underlined with a hint and **without the solution**. After one try both versions stand side
  by side, only the changed words marked, and the right one is said aloud (one of the three below). It counts neither as
  a second sentence nor as a wrong answer. A hint that contains the answer is thrown away by the server, and so is one
  that says «Sie» to the learner (the usual «Prüfen Sie» is turned into «Prüfe»); where nearly
  everything would have to change, the better sentence is shown at once.
  What became of it is filed with the sentence (`mended`), and the sentence comes back another day (below).
- **Saying it after somebody** (`dis`): never written in a script. The director puts it after a sentence the learner has
  just put together correctly, up to three times in the scenes and three among the exercises. `compris()` shows
  the words that came across; the others can be tapped and heard. Two tries at most, and it never moves a word in the review plan.

Nobody's pronunciation is scored. The words are compared as text, and leniently: a silent ending, a number in digits
or a name spelled differently is no mistake. «Can't speak right now» turns all three off for the rest of the day, and
so do a server that does not listen and a day's limit that is reached. Without a microphone, or without its permission, everything can be typed and tapped.

`POST /jour/practice/{id}/listen` takes the recording and the lines on the screen, and returns text. The recording is
not kept. The lines help with names; text that is only an echo of them, or the subtitles a recogniser invents in
silence, counts as nothing heard. A round has 3 cents for this (about ten minutes of speech), inside the app's daily
budget. `ATELIER_SPOKEN_REPLY_ENABLED` turns it off everywhere: the round then says `aloud: false`.

At the end the day says how many sentences were said aloud and, separately, how many were written.

## One's own sentence comes back

At the end of «Getting ready», on some days, a sentence of the learner's own from a conversation stands there with its
mistake in it: whom it was said to, the place underlined, the hint if there is one, and no answer (`app/services/jour/retour.py`,
`Retrouve` in `Exercices.tsx`). After one try both versions stand side by side. No model is asked.

- **When**: two days after it was said, at most two weeks. Mended alone, once more a week later; else after two days; four times in all.
  At most one a day, in the place of four cards, and none on a first day or in the second round of a day.
- **Which**: the one already on its way, then the latest that was not mended on the evening itself.
- **Never**: an answer that was helped; a correction in which a third of the sentence changed (then the app was guessing); accents; a dropped
  «ne»; a mistake nobody could hear in a sentence that was spoken; a correction somebody has reported; and anything outside
  `QUOTABLE` (`causeries.py`), the list of answers that are not about whom somebody misses or what makes them sad.
- **Of several mistakes** one is left in, the one the reason names. Where it names none or several, no hint is shown.
- It counts for nothing: no word, no rule, no level, no gold, and a miss is no wrong answer.

For this the round keeps, with every answer of a conversation, `why`, `hint`, `helped`, `spoken` and `mended` beside `said` and `better`.
The round of the day it comes back in holds it as `retour`; the answers to it are the only memory of when it is due again.

## The keyboard of the house

Everything typed in French during a day, a journey or the exam is written on the app's own keyboard instead of the
phone's. It is **on** in a build (`clavier` in `web-frontend/launch-flags.json`) since 29 December 2026, on the owner's word for the
first testers; typing on it has not been measured against the phone's yet. A learner goes back to the phone's under Réglages ›
Darstellung › Tastatur, for this device and at once (`localStorage['atelier.clavier']` = `on` or `off`).

- **It helps with typing, never with knowing.** No suggestions, no correction, and it is never told the answer. Between two
  keys (never in the middle of one) the letter that is likelier in French at large wins: `voisins.json`, `viser()`.
- **The accent is drawn the way it leans**: e ↗ é, ↖ è, ↑ ê; c ↓ ç. A consonant pulled up writes l’ d’ j’ n’, q writes qu’.
  è é à have keys of their own, where a German keyboard has ü ö ä. English speakers get the same on QWERTY.
- Sliding on the space bar moves the caret, a swipe to the left on ⌫ takes a word. The space before ? ! : ; comes by itself, and
  so does the capital at the start of a sentence.
- **Red** is the one button (Check, Say it). **Blue** is what the question listens with or speaks with: hear it again, or the
  microphone. Without the keyboard these stay where they were.
- The field is a real one with `inputmode="none"`: caret, selection, paste and a keyboard on a cable belong to the system. What
  is written in one's own language, and every sign-in, keeps the phone's keyboard.

`Saisie` (`Exercices.tsx`) and `Libre` (`Taches.tsx`) are the two places that use it. `clavier.test.js` checks that every answer
the script and the exercises expect can be written with its keys.

## Scenes that move

Three kinds of step in which something really moves and French decides how: `trajet` (a ride past things that are named, described
or stopped at), `chemin` (a way that is followed, then told) and `marche` (people who are sent to their places). They stand in
episodes 2, 3 and 5 and are **on** (`jourMouvement` in `web-frontend/launch-flags.json`); `localStorage['atelier.jourMouvement']` = `off` takes them out on one device.
Everything that is said in them is recorded, also what the learner puts together from pieces, right or wrong (`mouvement/voix.ts`; the files are the episode's own, 42, 43 and 45 for A1).
A sentence in somebody's own words is shown and not heard. Each has four levels (A1, A2, B1, B2), and the tests ask for all of them. Ideas for every episode: `docs/story/bewegte-momente.md`.

- **What is said is what happens**, right or wrong, and every wrong answer has its own. The first try counts; after the second mistake somebody shows it.
- Nothing runs out: the street comes round again, and from every corner there is a way on.
- Transform and opacity only. Under reduced motion the same scene goes on piece by piece and can be solved in the same way.
- In any other scene `marche: true` on a shot lets its people walk to their places; `par` says from which side somebody comes in.

`node web-frontend/scripts/mouvement-page.mjs <folder>` builds the three as a page of its own, without a login.

## The silent film

In episode 7, right after the bet whether Lucien ever saw her again, a silent film plays what the learner writes. It
is **off** in a build (`jourFilm` in `web-frontend/launch-flags.json`) until the owner has decided; `localStorage['atelier.jourFilm']`
= `on` or `off` decides for one device.

- **The sentence comes first, the picture after.** The film stops, the learner writes, and it shows exactly that. Where the
  story went another way Lucien objects and the sentence is changed. Who has no sentence can ask to be shown.
- It stops twice: at the bet, written out as a sentence, and at his hand on the window. At A1 the sentence is laid from tiles.
- `recit.ts` reads the sentence on the phone, by the words and forms it knows. No model is asked.
- **What would tell it a second time goes out**: the dictation, and at A2 the search for the window. `montage.ts` does this on
  the phone; the episode and its voices stay as they are, so an app without the film plays it whole.
- A typed sentence is kept with the day's own sentences, a laid one is not. Nothing in the film counts as a wrong answer.
- If the film cannot be loaded, the story goes on without it.

`node web-frontend/scripts/film-page.mjs <folder> folge` builds episode 7 with the film as a page of its own, without a login;
without `folge` only the film.

## The quarter

A second start page: one's own figure lives in the house by the canal and walks through the quarter (owner, 1 January 2027). It
is **on** in every build since 2 January 2027 (owner; `jourQuartier` in `web-frontend/launch-flags.json`). One device switches with
`/jour?quartier=on` or `off`, or in `/settings`, where only an admin sees the row; both write `localStorage['atelier.jourQuartier']`.
The first time it is shown, usually after episode 1, it shows one around in five short steps (`quartier/Rundgang.tsx`, kept as `visite` in `vu`); it can be skipped,
and taken again under «So funktioniert’s». To try it on a server of its own with made-up learners, in every state of the day: `node scripts/quartier-preview.mjs` in
`web-frontend/` (with `--wlan` also for a phone in the same Wi-Fi).

- **It is a place, not another path.** What is next, how far one is, how long it takes: everything comes from the same props as
  `Accueil` has them (`etat.ts` only puts them into words). Nothing is stored but, on the device, the switch, a mark against crashes and whether the hint about leading was seen; nothing here moves plan, level or gold.
- **The lesson never waits for the town.** The bar at the foot (Quarter, today, More) is there at once and needs no WebGL. The
  town is loaded behind it (`Promenade.tsx`, the only file that reaches `three`), over a painted picture of the same view.
- **When something fails, `Accueil` stands there**: no WebGL 2, a file that does not load, the graphics lost twice. An app that
  died twice within a day while the town was on the screen leaves it out by itself (`garde.ts`); switched off and on again by hand it starts afresh.
- **An episode, a game and every other full page take the town down completely.** One comes back to where one left: in front of the
  house, at the place of the game, at the station, in the flat. In the background and under a sheet nothing is drawn.
- **Everything is reached without walking**: by the signs in «Quarter», and under «More» the six games, the journeys, the flat, one's
  figure, the notebook, the progress and all that the foot of the old page has.
- **Who is out in the streets** (`gensDe`): only people the learner has met, in places of their own for morning, noon and evening.
  Odile never, nor anybody who could be taken for her. What they say gives nothing away and asks for nothing.
- **When the day is done** the red button goes: a note says so, and withdraws. The windows that are lit are the episodes played.
- The shops, the furniture and the cat are there to look at. Nothing can be bought and nothing is owned yet.

| What | File |
| --- | --- |
| The bar, the sheets, what comes back where | `Quartier.tsx`, `etat.ts`, `textes.ts`, `ort.ts` |
| Finger, keys, wheel: tap to walk, hold to steer, swipe to look | `steuer.ts` |
| How fine it is drawn, by what the phone can do | `guete.ts` |
| Walking, camera, people, flat | `vie/` (`welt.ts` holds it together; places in `orte.ts`) |
| The houses, the ground, one's own figure from the wardrobe | `ville/` |
| Drawing, light, and the building blocks | `socle/` |
| The painted pictures while it loads, the residents, the posters | `web-frontend/public/quartier-jour/`; residents and posters are made from the drawings of the app by `web-frontend/scripts/quartier-gens.mjs`, to be run again when one of them changes |

The older 3D quarter (`/quartier`) has nothing to do with it and stays as it is.

## The way in

Nobody has to know anything about the app, the house or the people (owner, 28 December 2026: «nichts vorausgesetzt»). Whoever has
played nothing gets `Arrivee.tsx` before the first episode; it takes about three minutes, can be skipped, and can be seen again.

1. **The house.** One has just moved in. Then Margaux, Gus, Marin and Lila, each with a line they have already recorded and two
   sentences about them in the learner's language, then Odile and Monsieur Marchand: the riddle of the season. Nothing a later
   episode reveals stands there. A new regular in `VISAGES` needs a line that is already in pack 41, 1 or 21 (`entree.test.js`).
2. **How it works.** One word to touch, and what a day is made of. That an AI answers is said here, before the first sentence.
3. **Where to begin.** At sign-up a learner has said in one line how much French they know, which is a guess. So they get two to nine
   tapped questions: three groups of four, each what a level can do; three right carry one up, two wrong one down. It begins with what
   they said of themselves. «I don't know» is always an answer, nothing is marked while it runs, and no model is asked. Whoever begins from zero is asked nothing.
4. **How it sounds.** The same moment in the three ways the story is told. What was found is chosen already, and another one can be taken.

`POST /jour/level` writes the level where sign-up writes it (`proficiency_level` and the floor of the estimate). It is a
starting point: no band is closed by it, and once a placement or an exam has been taken it changes nothing (`settled()`).

- In the first five episodes everybody of the house has their name beside the first thing they say. The others are introduced by the story.
- Back from the first episode, the page «So funktioniert’s» opens by itself, once: what is where, and that what was learned comes back by itself.
- After episodes 1 and 3 one tap says whether it was too easy, right or too hard. It moves the story and the exercises one step
  (`ajuster()`), and the start page says what has changed. At the ends of the scale the exercises get easier, or it is only noted.
- The event `jour_level` keeps every answer (`from`, `to`, `how`, how many were right, which episode): how often the first guess was wrong is a question for the pilot.

## The story and the themes

Two places at the foot of the screen (`docs/story/themen.md` has the whole idea); it opens where one was last on this phone.
Neither says anything about the other.

- **The story** (`programme()`): the next episode, one a day; after five of them two days of rest, on which nothing starts by
  itself, the red button offers a short review (below) and «go on anyway» is a quiet link; when everything written is told, the days without an episode. No gold, no price.
- **The themes** (`voyage()`): the journey chosen last, else the next one that is unwrapped and not told; one chapter a day,
  whichever journey it is, on any day and without a single episode played.
- **Above the learner's level** (`tropHaut()` in `portes.ts`): the two journeys exist at B1 only. Below B1 their parcel says «ab B1»
  in place of the price, the red button never offers them (it offers Romy's story of today, else there is none), and the sheet says
  that there is no easier version before it offers «Trotzdem auspacken» on a quiet button. Whoever has the story told at B1 by choice sees
  them as usual, and what is unwrapped stays as it is. A journey that gets an easier version says so in `niveau`.
- **Bookmarks**: `at` is the story's, `la` has one for each journey, each with the time it was put there. Of two phones the
  one that was in a place last knows the page.
- **Beginning again**: `tour` counts for the story, `repris` keeps for each journey when it was begun again. Neither touches the
  other. An older app counted both in `tour`; `fondre()` tells them apart, and `propre()` moves an old bookmark to its journey.
- **Getting ready** comes in full once a day: the second round of a day has the words of its own story, an episode’s own rule, and nothing else (`open_round`).

## What the settings change here

While Le jour leads, `/settings` shows only what the story reads, and gathers the rest under «The earlier pages».
`tests/test_settings_language.py` fails when the page sends a setting nothing in the app reads.

| Setting | What it does here |
| --- | --- |
| Your own language | Everything that is not French. Saved with the rest; choosing it takes back nothing not saved yet |
| Current level | Up or down, `begin_at` (`app/services/jour/entree.py`); after an exam or a placement the story keeps to what those said |
| Answer out loud (`voice_input_enabled`) | Off: the round says `aloud: false`, and nobody is asked to speak |
| Speaking speed (`tts_speed`) | `setTempo` in `voice.ts`: everybody's voice, never the learner's own recording |
| Sounds (this device) | Off: no small tones (`sounds.ts`); the voices stay |
| How the story addresses you | Whose voice the learner's lines are heard in |
| Daily reminder | The morning message; connecting the device also keeps its time zone |

## How fast somebody goes

The speed (`users.daily_pace`) sets the size of «Getting ready» (`app/services/jour/tempo.py`). The story, the conversation
and the exam are the same at every speed. It is chosen on the start page and under the way to the next level (`Tempo.tsx`,
`POST /jour/speed`), where each speed says what it means for this learner (`app/services/jour/allure.py`): minutes a day, words a
week, when the next level comes, how many words are written. The settings page still has it too.

| Speed | Cards to turn, at most | Words written or said | New words beside the story's, at most | Rules | Sentences written by hand | New rules a week |
| --- | --- | --- | --- | --- | --- | --- |
| Quiet (`ruhig`) | 14 | 5 | 2 | up to 3 | 1 | 3 |
| Normal (`normal`) | 25 | 5 | 10 | up to 5 | up to 2 | 5 |
| Fast (`schnell`) | 45 | 10 | 20 | up to 6, two of them new | up to 3 | 8 |

- The rules of the episodes come on top of the new rules a week, and so do the sentences written when they come back.
- The two larger decks were 35 and 60 until 28 December 2026; ten cards pay for the sentences of the rules that come back. Simulated
  over eight weeks at «Normal», as many words are met and understood with 25 cards as with 35: the deck was seldom full. That was
  measured with the brake described next, which held every speed at two or three new words a day; since then the decks are full.
- **Ten words written at «Fast»** (December 2026). With five, whoever learned four times as many words nailed as few as everybody else: 72
  in twelve simulated weeks, as at «Quiet». With ten it is 154, and five cards fewer keep «Getting ready» under ten minutes.
- **New words a day** are the dose of the speed (`PACES`), less what was met today already, and less by degrees while reviews go
  wrong (`room_for_new`). A word seen for the first time and not known is no review that went wrong. Until December 2026 it was counted
  as one, and so everybody who met words looked like somebody who forgets: in twelve simulated weeks «Schnell» met 178 words and
  «Normal» 180. Now it is 789, 429 and 164 at «Ruhig», with as many right answers as before.
- In the two larger decks everything that is due comes first. After a pause there are reviews and the story's words, nothing else new.
- The written sentences follow the speed because a rule is held only after two of them, a week apart: with one a day, three
  or four rules a week would be held at any speed.
- A round that is already dealt stays as it is; a new speed counts from the next day on.
- The minutes on the start button count a full deck at the learner's speed (`ready_seconds` in `GET /jour/standing`).

- A rule used rightly pays 1 to 3 leaves, each rule once a day at its best. A sentence of one's own in a talk pays 5,
  half with the words on the table or under four words. An offered sentence, a card or an evening as such pay nothing.
- **A word that is nailed pays 1 leaf**, once and for good (`pay_word`; milestone `word_nailed`, outside the cap of the day). It is the
  reward of the faster speeds, because it pays for what was written on three days and not for the choice: twelve simulated weeks bring
  398, 495 and 657 leaves, where it was 323, 430 and 457.
- A journey costs 100 leaves (`PRICE`), is paid once and stays open. `POST /jour/doors/{door}` locks the learner's balance, so
  two taps never pay twice. With `ATELIER_GOLD_MODE` off, journeys are free.
- `vrai`: cards to believe or not. A wrong guess is explained and does not count against anybody; the source stands
  under the last card. `recette`: a step is heard, the right thing goes into the bowl.
- A new journey needs: its entry in `PORTES` with every key it stores under `cles`, its place in `RAYONS`, five chapters in
  `script/`, its five talks in `talks.json` (from them the server knows what it may sell), voices. `portes.test.js` and
  `jour.test.js` name what is missing.

## The first words (A1)

Somebody at A1 gets the same story with a flow of its own (`doux` on the day). Choices, bets and clues are the ones of A2, so
going up a level loses nothing. `A1_ECRITS` in `carnet.ts` says how many episodes a learner can open; the later ones are told at A2 with a hand
to hold on to (`enDouceur()`): the meaning stands under every line (`aide`), nothing is typed, and no words are new but the episode's own. The start page says so. A bookmark carries the version the episode was really told in.

- **Words before the scene.** «Getting ready» comes in two parts: `part: 'mots'` right after the hello, with a small
  picture on each card (`vignettes.tsx`), and `part: 'regle'` just before the learner talks to somebody.
- **Little French.** Lines of nine words at most, sentences of six, less than two thirds of the different words of A2.
- **The meaning is there, then goes.** It stands under a line as long as a word in it has not been met. A tap brings it back.
- **Nothing is typed.** Sentences are put together from their words, the learner's own one too.
- **Only the episode's own words are new.** The new words the learner's speed would add wait for another day (`doucement()` in `pratique.ts`).
- The voices are packs 41 to 45, one for each episode, spoken at the slow pace of band `A1`. 42 to 45 are not recorded yet; 42, 43 and 45 so far hold the scenes that move.

What is asked for changes from day to day, so that the week is not five times the same:

| Episode | Words | Rules | Own sentences |
| --- | --- | --- | --- |
| 1 | la maison, le carnet, la page, l’heure, fermé | être, question words, ne … pas | say hello and order something |
| 2 | toujours, la fenêtre, la clé, le canard, la porte | how often, question words, être | ask him to wait, say what is beautiful or good |
| 3 | la nuit, la boîte, pleurer, le lait, le sucre | du / de la, quantities, ne … pas | tell Margaux something about yourself, order something else |
| 4 | le feu, la rue, la peur, dormir, la tasse | parce que / mais, ne … pas, question words | ask for five minutes, give a reason |
| 5 | signer, le stylo, attendre, la question, la lettre | the past in fixed phrases, ne … pas, parce que / mais | Odile's answer, whether it is too late |

## Romy's true story

The news is the Revue's «Au comptoir» (`app/services/revue/`), not a second newsroom: the same dossiers, checks,
corrections and memory, played on the stage instead of on the paper's own screens. `REVUE_CADENCE=daily` in
`render.yaml` gives a learner one story a day and never one they have played, out of the last seven days'. `kiosque()` asks the desk what today's story
is (`GET /revue/week?stage=true`: only stories the regulars argue about, whatever rubric the paper would deal); `nouvelleDe()` turns one session into steps: read it, vote, hear three regulars, find the one who
said something false and put it right, write one's own sentence, look again at what Romy marked, answer back, and
see it printed. A story left in the middle goes on where it was.

- It has nothing to do with the plot, and it is not a day (day 0): today's paper lies in Romy's compartment in the themes.
  On a day without an episode it is the last part.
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

## What is measured

`/pilot-ops` counts a day of «Le jour» like any other day: begun, finished, minutes, and where it was left.

- **Minutes:** `chrono.ts` counts on the phone from one sign of life to the next (a line, a tap, a key), a minute at most for each,
  and nothing while the app is out of sight. The seconds stay with the bookmark (`s`), then with the day (`duree`).
- **Events:** the server makes them from the story the phone keeps with the account (`_tell` in `etat.py`): `jour_begun`, `jour_day_done`
  with its seconds, `jour_left` with the step. Whoever never comes back is read from the bookmark (`cohorts.py`).
- **Not measured yet:** French read and written.
- **«Something here looks wrong»** stands under every correction that waits for a tap, and under a sentence nobody understood. What the
  screen showed goes to «What looked wrong?» on `/pilot-ops` (`signal.ts`).

## The way to the next level

Whoever plays only this session can move up (owner, 25 December 2026). A level needs three things:

1. **Words.** Eight in ten of the level's core words are understood (`WORDS_KNOWN_SHARE`). Until 26 December 2026 these were
   called nailed; the condition is the same.
2. **Rules.** 85 % of its rules are held: about 17. A rule is held when it is still known two weeks or more after it was met, and
   the learner has used it alone twice, a week or more apart. Using it alone is a whole sentence written in the
   exercises (`write`), or a sentence of four words or more in a conversation, at the first try and without the words on
   the table. Tapped words never count.
3. **The exam.** Ten questions, eight right, everything typed, no help. A failed one opens again after a week.

Nothing is lost by playing: no level, no rule that was held. Gold and days played do not count.

- `niveau.py` finds the rules of the level that lack something today; the round brings those back before a rule that is only looked at again.
  One sentence a day is written by hand, for the rule that needs it most (`write` on the rule).
- `examen.py` makes the exam: five words in a sentence, five sentences of the level's held rules (words known from reading are asked
  too, and where words run out, more of the held rules). No model is asked. The questions
  are fixed when it is opened and carry no answer to the phone; the server marks it and `level_checkpoint` keeps the result.
- `POST /jour/finish` stores the level (`measure_up`), upwards only.
- «Where you stand» shows words, rules and exam, how much is missing, and for each rule what it lacks and from which day that is possible.
- Under it lies **the collection** (`Recueil.tsx`, `app/services/jour/collection.py`; owner, 26 December 2026): grammar by topic over
  every level, so nothing disappears when a level is reached, and every word in its three groups with one dot for each of the three
  days, 40 at a time, with a search in both languages. `GET /jour/collection/grammar` and `/words` only read. Without a server
  the phone shows its own short lists instead.
- Rules about pronouns are asked in short exchanges («Tu cherches le carnet ? Oui, je le cherche.»): the learner
  answers, and what was said before stands beside the meaning.
- **The line** (`Ligne.tsx`, `ligne.py`). The percent counts only what is finished and stands still for the first two weeks, because no
  rule can be held before. The line counts the way there too: a word that was met is half a word, a rule goes in four steps. Nine stops
  are words and rules, the tenth is the exam; the ninth is reached exactly when the exam opens. After every day the round keeps where
  the line was (`quote_payload["jour"]["ligne"]`). From that come what moved today, the days to the next stop and the weeks to the level;
  until there are six such days, from the speed that was chosen. What cannot be known (more than a year, more than four weeks to a stop) is not said.
- **The end of a day** has two pages with one thought each. The first says what was done today: one number, the leaves, what is new to
  wear. The second says where it has led: the line, how far the next stop is, and at most three things that were added, words that
  became nailed first. Everything else is behind «See everything».
- Simulated in December 2026 at A2.1 with 82 to 85 % right answers and six played days a week: the exam opens after about 7 weeks at «Schnell», 12 at
  «Normal», and about 36 at «Ruhig».

## One rule for one episode

From episode 11 on every episode has one rule as its tool, after the trial with episode 5 (owner, 28 December 2026):

- It brings its own five sentences and its own card (`learn.lecon`), about the people of the house; that rule stands first in `learn.rules`.
- «Getting ready» comes in pieces: the six words early, the rule where the scene needs it, both before the bet.
- In one `say` all three answers are correct French, and the form decides what has happened: «Elle chante depuis une heure» makes Camille listen for
  singing in the café. The wrong one gets its scene first and its explanation after, and nothing is solved before the second try.
- The rule comes back twice the next day: in the server's short review (`rythme.py`) and in one early sentence of the next episode, whose tip says where it is from.
- Sentences the learner builds, writes or says never call anybody by name.

| Episode | A2 | B1 |
| --- | --- | --- |
| 11 | se cacher, cacher: with être or avoir | en + -ant |
| 12 | pendant, depuis, il y a | reported speech in the past |
| 13 | parce que, donc, comme | grâce à, à cause de |
| 14 | lui, leur | pourtant, alors que, par contre |
| 15 | il dit que, elle demande si | te le, le lui: two pronouns |

An object is held up large (`jr-montre`) only while nobody stands in the picture: a photo everybody talks about needs one step with an empty `cast`.

## Written, and not recorded yet

An episode without its voices has gaps: `say()` stays silent, and what has to be understood by ear (`hear`, `write`) shows no text. So a new week goes to
`ATTENTE` in `livre.ts`. There it is held to every test but the one for the voices, and it is not in the season: `jour-saison.mjs` does not write it, the server
does not name it, no phone can open it, and `jour_voices.py` does not record it by accident. Until then somebody at A1 gets
episodes 2 to 5 at A2 with a hand to hold on to. To bring in a new week:

1. `node web-frontend/scripts/jour-lines.mjs attente` lists what has to be recorded. Somebody new needs a voice in `app/services/cast_voices.py` first.
2. Move the days to `SUITE`. A week that draws a new person or new objects needs a newer app: `MOTEUR` in `texte.ts` and `moteurDe` go up by one for it
   (3 for week 3, with Bastien Roux). A phone with an older app is told that there is more, and to update.
3. Record only these days, the learner's lines in both voices: `python scripts/art/jour_voices.py --lui --days 216 … 320 --keep DIR --credits N`.
4. Write the season (`jour-saison.mjs`).

To bring in the first week at A1:

1. `node scripts/jour-lines.mjs attente` (in `web-frontend/`) lists the lines without a voice. Record them as packs 42 to 45.
2. Move the four days from `ATTENTE.A1` to `JOURS_A1` (`script/index.ts`).
3. Set `A1_ECRITS` in `carnet.ts` to 5. These episodes are part of the app, so learners get them with a new version of it.

## Days without an episode

After every five episodes the story rests for two days. After the last written one days without an episode go on until there is another. Nothing
expires: whoever stays away finds the story where they left it. `jourDe(n)` gives seven training days in turn (`ORDINAIRES`): a short joke of the house, about 30 exercises on the
learner's own words and the next rule, a talk of three turns with whoever is there, then the news. The exercises come from the review plan, so they are new
every day even when a scene comes round again. The paper offers one story a week inside such a day. The story stays in the notebook, with the endings found.

## Changing a line

1. Edit it in `script/dayN.ts`, `ordinaire.ts` or `presse.ts`.
2. `node web-frontend/scripts/jour-lines.mjs` lists the lines; `python3 scripts/art/jour_voices.py`
   records the ones without a voice.
3. `node web-frontend/scripts/jour-saison.mjs` writes the episodes from 6 on for the server (`--check` says whether they are current).
4. `node --test web-frontend/components/jour/jour.test.js` names any line without a voice, any word
   without a meaning and any question that cannot be answered.

`node web-frontend/scripts/jour-page.mjs <folder>` builds the session as a page of its own, without a login. Its news are three
stories of the season (`poche.ts`), always at A2, and only simple slips are found in what is written there.

## On Home

`leJour` in `web-frontend/launch-flags.json` is on: the session is the one red button of Home (`Porte.tsx`,
`useJour.ts`), with the five days as dots, later the days of the week, and, once something was practised, what is
nailed, understood and shaky. It leads to where one was last, the
story or the journey. While the story waits or rests it offers Romy's story and
opens her compartment (`/jour?journal=1`). The edition of the day waits
behind one quiet button. `localStorage['atelier.leJour']` = `on` or `off` decides for
one device. The 3D quarter has no door on Home (`quartierOnHome`); `/quartier` itself stays open.

`npm run walk:jour` (from `web-frontend/`) plays six days through Home against a real API, with the news once on its own; on day 6 the story rests. The older
walks turn the session off for themselves (`editionFirst` in `e2e/lib/session.mjs`). `--end bus`, `lettre` or `cafes`
picks the decisions. It writes on the keys of the house by touch and is back on the phone's keyboard for the last day;
`--clavier off` chooses the phone's in the settings from the start. A walk reaches no model, so it plays the written answers. Days 1, 3 and 5 are spoken: Chromium's
test microphone is really recorded, and `mouth()` swaps the sound for the words the server's own fake reads out of it. On the other days the first line to be said is declined.
In episodes 2, 3 and 5 it plays the scene that moves as well (`e2e/lib/jour-scenes.mjs`), at the level it was started with; `--level B2` is told B1 and gets the scenes of B2.

## What it does not do yet

- Episodes 2 to 5 wait for their voices at A1, and from 6 on nothing is written for A1. Whoever stays at A1 types nothing in the later ones either, so a word can be understood there, which the level counts, but never «sitzt».
- The story is told at A1, A2 and B1. At B2 and C1 it is the one of B1; only the exercises go higher.
- Rules have exercises up to B1.2, above that none: such a level cannot be finished by playing yet, and «Where you stand» says how many rules there are exercises for.
- The separate page has no server, so nobody can speak there.
- The journeys are told on B1 only and have five chapters; six of the eight compartments hold none yet.
- A day of rest ends the row of days in a row: the count knows only days played.
