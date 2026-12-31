# The people of «Le jour»

*Decided by the owner on 26 December 2026: the contradictions are to go, and must not come back.*

**In one sentence.** Who somebody is stands in one place, `app/data/jour/figures.json`, and a test reads every line ever
written against it, so a wrong age, a sudden «vous» or a secret told too early fails before anybody hears it.

## 1. Why there were contradictions

The same person was described in five places: the episodes, the season plan, the cards of the live talks (`talks.json`), the voices
(`cast_voices.py`) and the recorder (`jour_voices.py`). Each was right when it was written, and nothing compared them. So M. Marchand
was 65 with a grandchild of 30, Lila was 24 and 31, Gus 45 and 35, and Marin said nothing for a week.

## 2. Before an episode is written

1. Read the tables below for everybody who is on stage: what they want, what they never say, tu or vous.
2. **A new fact goes into the book first**, then into the line. An age, a year, a floor, a family tie or a job that is not in the
   book does not exist. Numbers somebody says go under `said`, with what they are counted from.
3. One question for each person in the scene: what do they want from the other one *here*? Whoever wants nothing goes off the stage.
4. One joke of their own kind each. If two people could say the same line, it belongs to neither.
5. From week 3 on somebody is angry with somebody else once a week. The line gets `face: 'fache'` and `to`. It is not put right in the same episode.
6. Written in A2 and B1: the facts are the same in both.
7. The picture gives nothing away that the text keeps back: Camille is drawn without beard or earrings, because nothing ever says whether Camille is a man or a woman.

## 3. What the test finds, and what to do

`node --test components/jour/script/figures.test.js` in `web-frontend`; it is part of `npm test`, so it runs before anything is merged.

| It says | What to do |
| --- | --- |
| a number, a year, a month or a floor is not in the book | Add it under `said` with `age`, `since`, `year`, `months`, `fact` or `floor`, so that it is worked out; `true` with a reason only where nothing can be worked out |
| somebody says a number the book does not have | Change the line. Never the book, unless the owner wants the fact changed everywhere |
| tu and vous | Change the line; if it is a slip on purpose, put it under `slips` with its episode |
| somebody says what they never say | Say it differently. The one time it is allowed is `breaks` |
| something is given away before its episode | Take it out; the list is `reveals` |
| Margaux talks too much; a regular is missing for a week | Shorten; bring them on |
| nobody is angry in a week | See 2.5 |
| a card, a voice or these tables do not fit | Change the card or the voice; for the tables run `node scripts/jour-figures.mjs` |

A new season sets `now` on, and every age and every «depuis trois ans» that is no longer right fails by itself.

## 4. What no test can find

- **Whether they sound like themselves.** Once a week of episodes is written: `node scripts/jour-figures.mjs blind <folder>` prints lines without names.
  Somebody who has not seen the key says who is speaking. On 26 December 2026 it was 32 of 70 (Camille 7 of 10, Margaux 3 of 10, guessing gives 10 of 70). The aim for week 3 is 45.
- **Whether one likes them, and whether a quarrel is fair.** The owner plays each week before it is recorded.
- **Whether a fact about France is true.** Sources stand in section 10 of `staffel-1.md`.
- **Numbers in the German and English lines.** Only the French is read.

## 5. The book

<!-- written by web-frontend/scripts/jour-figures.mjs from app/data/jour/figures.json: change the book, not this -->

### Age, family, work (in 2026)

| Who | Age | Born | Family | Work |
| --- | --- | --- | --- | --- |
| **Margaux** | 58 | 1968 | – | Runs Le Mistral. A hairdresser before that, for eighteen years. |
| **Gus** | 37 | 1989 | – | He says: Augustin de Roncourt. His papers say: Augustin Court. «Consultant». Pays other people's bills at the Mistral in secret and lets his own be written down. |
| **Lila** | 24 | 2002 | mother: Claire | Illustrator without enough orders. On Fridays she gives the drawing class at the primary school: twenty-four children of eight. |
| **Marin** | 33 | 1993 | father: Hervé, grandmother: Yvonne | At the lost property office, rue des Morillons. He writes the cards: «Parapluie. Noir. Attend depuis mardi.» He takes home nothing, and thinks of everything. |
| **Monsieur Marchand** | 74 | 1952 | – | Owns the house, and reads every bill. |
| **Camille** | 30 | 1996 | grandfather: Monsieur Marchand | City planner. Nothing ever says whether Camille is a man or a woman. |
| **Lucien Aubry** | 80 | 1946 | daughter: Claire | Paints his street and Odile's back. |
| **Romy** | 32 | 1994 | – | Journalist from Montréal. Runs a small paper almost alone. |
| **Odile** | 78 | 1948 | daughter: Claire | Keeps a notebook. Gives orders in writing, so that nobody can answer back. |
| **Claire** | 55 | 1971 | mother: Odile, father: Lucien Aubry | School nurse in Orléans, an hour by train. |
| **Bastien Roux** | 38 | 1988 | – | Buys houses for Solvel. |
| **Hervé** | 61 | 1965 | mother: Yvonne | Fisherman. |
| **Yvonne** | died 2023 | 1938 | – | Fed ten people every Sunday. Her far recipe is from 1974. |
| **Auguste** | long dead | 1884 | – | Gus's great-grandfather, the only real one on the wall. His room was next to the Mona Lisa's for two years. |

### What drives them

| Who | Wants | Hurts | Changes in episode |
| --- | --- | --- | --- |
| **Margaux** | That nobody asks. She has kept so many people's secrets that nobody has ever kept one of hers. | She gave Odile her word, and pays for it with Lila. | 15: she tells everything in one go and has to hear Lila's anger without a dry answer. 28: Lila sits down next to her. |
| **Gus** | To be somebody before anybody asks who he is. | He was fifteen when he thought up the «de Roncourt», at the counter, on homework paper. His mother Sylvie waited tables there. Margaux has kept his bill under «A. C.» for twenty-two years and never said a word. | 23: whoever bids has to show an identity card. «Je m'appelle Court. À quinze ans, j'ai trouvé ça… court.» 24: he signs the list with it. |
| **Lila** | To know, at once. And to draw something of her own: a letter from Berlin lies in her folder. | In her family people leave without a word. When it happens to her she is quick, funny and unfair. | 15: «Tu n'es pas ma famille», to Margaux, and it stands until 27. 18: she rings her mother. 22: Berlin. 27: she says sorry first. |
| **Marin** | That what is lost is fetched. That his father asks. | Three years without a word from his father, because neither asked. | 16–17: his father. 20: everybody wants to take Odile home at once. Marin: «Non. …On lui demande d'abord.» 24: the café of everybody is his idea. |
| **Monsieur Marchand** | An answer. | He took a silence for a no and never asked again. | 26: how one asks a second time. 28: he asks. |
| **Camille** | To build something once, not only to work out what it costs. | Everybody asks how the grandfather is. Nobody asks Camille. | 11: the model is found. 13: angry with Margaux, and right. 25: «Il est parti il y a… environ une heure.» 29: votes with a figure moved in the model. |
| **Lucien Aubry** | To paint her face, and to be admired while he does it. | For years she walked past under his window, and he never opened it. | 10: he forgets the vous once. 16: gives you something for her. 22: meets his daughter. 28: says tu to Odile. |
| **Romy** | One story that saves the paper. | The house has the best story she ever had, and it belongs to her friends. | 12: she notices that the photo is too good a story. 14: Solvel pays the back page of her paper. 24: «Je publie, ou je me tais ?» 25: what she loses by it. |
| **Odile** | To decide for herself, to the end. | She left before anybody could see it. | 18: a body, not a riddle. 20: «Je veux rentrer.» 28: «J'ai déjà dit oui. Vous n'écoutez jamais.» |
| **Claire** | That for once somebody tells her before it is over. | Her father was «a sailor». Her mother vanished. She went to the police, and was told: your mother is well and does not want you to know where she is. She has never told Lila that second half. | 21: she stands in the dark stairwell. 22: a father with her thumbs. 24: her no. 27: «Maman !» 28: she stays, at the far end of the table. |
| **Bastien Roux** | To be liked by the people he buys out. It is not an act, and that is what makes him dangerous. | Nobody ever eats his macarons in front of him. | 29: he says it once. |
| **Hervé** | That his son asks. | He did not write when his mother died. Nor did Marin. | 26: words twelve and thirteen, on the phone: «On arrive.» |

### What makes them funny, and different from the next one

| Who | Funny | Not to be confused | Habit | Never | Until |
| --- | --- | --- | --- | --- | --- |
| **Margaux** | She leaves things out. The joke is what she does not say, and she never explains it. | Lila teases to be close; Margaux is dry to keep her distance. M. Marchand is literal by nature; she is short on purpose. | Dries one glass while somebody lies to her. «Affaire classée.» | She never says sorry. | 15 |
| **Gus** | Grand words for small things. His plans have numbers, and no two follow the same logic. | Marin feels everything; Gus performs everything. | «Règle numéro …», never two with the same logic. Always hungry. | He never says that he was wrong, and never what his real name is. | 23 |
| **Lila** | Fast. She draws what she thinks of you, and gives marks out of twenty. | Margaux waits; Lila cannot. Her jokes stop when she is hurt, and then it gets loud. | Marks out of twenty, for plans, lies and coffee. | She never says sorry. | 27 |
| **Marin** | He takes the smallest thing seriously. Named after the sea, and seasick. | Gus wants an audience; Marin would rather there were none. | «C'est un signe.» And: «Et maintenant, je pleure ?» | He never says no to anybody. | 20 |
| **Monsieur Marchand** | He takes everything literally, and is never aware of it. | Lucien sees colours; he counts. Lucien plays; he means it. | Two croissants, six chairs, Napoléon the duck, his hat. | He never says that he is alone or sad. He says it with chairs. | 26 |
| **Camille** | Exact where nobody needs it: «Cinq minutes. Pas six.» | M. Marchand is exact out of politeness; Camille out of worry. | Measures, counts, corrects. Up at five every morning: on the model of the house, 1:50, with everybody in it, down to the duck. Nobody may know. | Never a rough number, never «perhaps». | 25 |
| **Lucien Aubry** | Vain, a flatterer, deaf when it suits him. He looks at people as if they were pictures. | M. Marchand states facts; Lucien talks in light, colours, noses and hands. | His hands, his tea, the good ear. | He says vous to everybody. | 28 |
| **Romy** | Asks the second question. Where the French word is another one, she keeps hers. | Lila says what she thinks; Romy only says what she can prove. | «Qui l'a dit ? Et qui l'a vu ?» A word from Québec now and then, always explained by the scene. | She never says what she herself thinks. | 24 |
| **Odile** | Quick and bossy. She makes the jokes about her memory, nobody else does. | Lucien wants to please; Odile could not care less. | Labels, orders, names for animals. | She never asks for pity. | always |
| **Claire** | The angrier she is, the more politely she speaks, and the more she tidies: other people's tables, other people's coats. | Lila gets loud; Claire gets quiet. | Tidies and wipes while she tells you off. Margaux wipes the same counter from the other side. | She never raises her voice: no exclamation mark. | 27 |
| **Bastien Roux** | Praises everything, above all the learner's French. | Gus lies to look bigger; Roux tells the truth and leaves out the price. | Macarons, compliments. | He never says no. | 29 |
| **Hervé** | Eleven words a day, and Marin counts them. | Margaux could say more. Hervé has nothing left. | Everything he means, he does. | Never more than eleven words in one episode. | 26 |

### Tu and vous

| Who | Says |
| --- | --- |
| **Margaux** | the learner: tu; Monsieur Marchand: vous; Lucien Aubry: vous; Camille: vous |
| **Gus** | the learner: tu; Monsieur Marchand: vous; Lucien Aubry: vous |
| **Lila** | the learner: tu; Monsieur Marchand: vous; Lucien Aubry: vous; Camille: vous |
| **Marin** | the learner: tu; Monsieur Marchand: vous; Lucien Aubry: vous; Camille: vous |
| **Monsieur Marchand** | the learner: vous; Camille: tu; everybody else: vous |
| **Camille** | the learner: vous; Monsieur Marchand: tu; everybody else: vous |
| **Lucien Aubry** | the learner: vous; everybody else: vous |
| **Romy** | the learner: tu; Monsieur Marchand: vous; Lucien Aubry: vous; Camille: vous |
| **Odile** | the learner: tu; Monsieur Marchand: vous |
| **Claire** | the learner: vous; Lila: tu; Odile: tu; everybody else: vous |
| **Bastien Roux** | the learner: vous; everybody else: vous |
| **Hervé** | the learner: tu |

### What happened when

| When | What |
| --- | --- |
| August 1970 | Odile goes out for five minutes and does not come back. She is pregnant and does not tell him. |
| 1971 | The motorway over the canal is given up. True. |
| March 1971 | 3 March. Odile writes it on the back of Lucien's picture of the bridge: «Elle a tes mains.» |
| 1996 | M. Marchand buys the house. |
| 2004 | Margaux takes over the café. Odile comes with a hammer and hangs up the picture, five minutes from Lucien's door: «Ne regarde jamais derrière.» The same year she takes a Polaroid of a boy of fifteen who does his homework at the counter: Gus. |
| March 2023 | Sunday 12 March, on the 46: M. Marchand asks Odile to live with him. «Je vais réfléchir.» |
| March 2023 | Night of 14 March: a small fire in Odile's kitchen, third floor. Margaux puts it out with a soda siphon, burns her left hand through the oven glove, paints the wall over the same night and tells the insurance company it was in her bar. |
| March 2023 | Marin's grandmother. Her room in Douarnenez is empty. |
| April 2023 | Three weeks after his question. Margaux drives her to Douarnenez and gives her word. |

### Lines for the next recording

Nothing here is in the app. Each needs a new recording and the owner's yes.

| Episode | Who | Now | Then | Why |
| --- | --- | --- | --- | --- |
| 5 A2 | Monsieur Marchand | C’est facile à dire. | Doucement. J’ai soixante-quatorze ans. | The joke about his age, with the right age. |
| 5 A2 | Camille | Il est dix heures, grand-père. | Grand-père ? …Tu signes ? | The question the moment needs, with tu. |
| 1 B1 | Margaux | J’ai donné ma parole à Odile : il ne doit jamais savoir ce qu’elle a écrit. | J’ai donné ma parole à Odile. Il ne doit rien savoir. | Fifteen words are not her. |
| 8 A2 and B1 | Marin | (new) | Aux objets trouvés, personne ne réclame jamais un croissant. | Where he works, said once in passing. |
| 6 A2 and B1 | Lila | (new) | Ton plan ? Quatre sur vingt. Et je suis gentille. | Her marks begin before week 3. |
| 7 B1 | Lucien Aubry | Nous aussi. On croyait qu’on avait le temps. | Nous non plus. On croyait qu’on avait le temps. | After a sentence with «ne … rien» French agrees with «non plus». |
| 7 B1 | Lucien Aubry | J’ai réfléchi à son message. Arrêter d’attendre, à mon âge, c’est comme arrêter de fumer : on n’y pense plus qu’à ça. | J’ai réfléchi à son message. Arrêter d’attendre, à mon âge, c’est comme arrêter de fumer : on ne pense plus qu’à ça. | «y» and «à ça» say the same thing twice. |
| 6 B1 | Lucien Aubry | Odile. …Ça faisait longtemps que quelqu’un d’autre n’avait pas dit ce nom. | Odile. …Ça faisait longtemps que personne d’autre n’avait dit ce nom. | «Nobody else» is «personne d’autre … ne». |
| 12 B1 | Romy | Et la photo dit qu’elle était restée en bas. L’une des deux ment. | Et la photo dit qu’elle est restée en bas. L’une des deux ment. | After «dit» in the present nothing moves back, and this is the episode about just that. |
| 11 B1 | Gus | En poussant le placard, j’ai fait une découverte. Et mal à mon dos. | En poussant le placard, j’ai fait une découverte. Et je me suis fait mal au dos. | «Se faire mal au dos»; a learner cannot tell the joke from the mistake. |
| 10 A2 and B1 | Lucien Aubry | (new) | Je suis désolé. Dites-le quand même, tout bas. | For «Non, il est mort.» when the live answer cannot be reached. Until then he says «Ça, on ne l’oublie pas. Les mains se souviennent.» |
| 9 A2 and B1 | Lila | (new) | Pardon. Tu me raconteras, un jour ? | For «Mon père est mort.» when the live answer cannot be reached. Until then she says «J’essaie de le dessiner dans ma tête.» It fits «Je n’ai pas de famille.» too, which still gets «Alors, tu es un original.» |
| 12 B1 | Camille | D’après le rapport, c’est le bar qui brûlait à cette heure-là. | À cette heure-là, c’est le bar qui brûlait. | The report really says so; whoever reads closely is marked wrong. |
| 11 B1 | Camille | Mon grand-père croit que je compte ses factures. Est-ce que je devrais la lui montrer ? | Mon grand-père croit que je compte ses factures. Est-ce que je devrais lui montrer la maquette ? | «la» has nothing to stand for. |
| 6 B1 | Odile | Dites-lui qu’il a le droit de ne plus m’attendre. | Dis-lui qu’il a le droit de ne plus m’attendre. | Odile says tu to the learner, in her letter the evening before and at A2. The German changes with it. |
| 10 B1 | the learner | Et si vous l’appeliez « papi » ? | Et si tu l’appelais « papi » ? | The learner says tu to Lila, and the scene is about just that. Two voices. |
| 8 A2 | Lucien Aubry | On prend la table dehors ? Après vous, monsieur. | On prend la table du fond ? Après vous, monsieur. | The two are at the door on their way in, not out. |
| 8 B1 | Lucien Aubry | La terrasse, monsieur ? Je vous en prie, passez devant. | La table du fond, monsieur ? Je vous en prie, passez devant. | The two are at the door on their way in, not out. |
| 15 A2 | Margaux | Je lui ai donné ma parole, Lila, dans l’escalier, avec la fumée encore dans les cheveux, et je pensais : une semaine, pas plus. | Je lui ai donné ma parole, Lila, sur la route, et je pensais : une semaine, pas plus. | She gave her word in April, on the way to Douarnenez, not on the night of the fire; and Monsieur Marchand must not hear of smoke. |
| 15 B1 | Margaux | Je lui ai donné ma parole, Lila, dans l’escalier, le siphon à la main et la fumée dans les cheveux, et je croyais que ça durerait une semaine. | Je lui ai donné ma parole, Lila, sur la route, et je croyais que ça durerait une semaine. | As at A2. |
| 3 B1 | Margaux | Cette page, Odile me l’a donnée le jour de son départ. | Ce secret, Odile me l’a confié le jour de son départ. | In episode 1 Margaux admits that she cut the page out. The gap changes with it. |
| 2 B1 | Monsieur Marchand | « Je vais réfléchir. » Trois semaines plus tard, je suis monté chez elle. | « Je vais réfléchir. » Trois semaines plus tard, j’ai sonné chez elle. | He lives on the fourth floor, Odile on the third. |
| 14 A2 and B1 | Camille | (new) | Quarante mille euros. Et l’assurance sait déjà pour la lettre. | Takes up the end of episode 13: how much, how they know so soon, and why it was «only the good news». The words are a proposal, the owner decides what follows. |
| 5 B1 | the learner | Dans son carnet. Elle commençait à oublier : les rues, les noms, le gaz. | Dans son carnet. Elle commençait à oublier : les rues, les noms, les dates. | Camille stands beside them, and in episode 13 the gas is news to her. Two voices. |
| 7 B1 | Lucien Aubry | Enfin, l’objet dont j’avais besoin pour travailler, et qu’elle me volait pour attacher ses cheveux. | Enfin, l’objet dont j’avais besoin pour travailler, et qu’elle me volait tous les matins. | Four lines earlier he says that her hair was very short. |
| 4 A2 | Camille | Mon grand-père dort. Revenez jeudi. | Mon grand-père se repose. Revenez jeudi. | Later she says that he no longer sleeps. |
| 4 A1 | Camille | Bonsoir. Mon grand-père dort. | Bonsoir. Mon grand-père se repose. | As at A2. |
| 3 A2 | Gus | (new) | Tu n’as rien dit. Mais ton visage parle très fort. | Whoever kept the secret in episode 1 finds that Gus knows about the page all the same. |
| 13 B1 | Margaux | Tu ferais un bon barman. Tu pèses tes mots. | Tu serais bien, derrière un bar. Tu pèses tes mots. | Nothing says whether the learner is a man or a woman. |
| 9 A2 and B1 | Lila | Alors, tu es un original. J’aime bien. | Alors, tu ne ressembles à personne. J’aime bien. | Nothing says whether the learner is a man or a woman. |
| 8 A2 | Monsieur Marchand | Et vous, vous êtes jaloux, quelquefois ? | Et la jalousie, vous connaissez ? | Nothing says whether the learner is a man or a woman. |
| 8 B1 | Monsieur Marchand | Vous est-il déjà arrivé d’être jaloux, vous ? | Et la jalousie, ça vous est déjà arrivé ? | Nothing says whether the learner is a man or a woman. |
| 2 B1 | Lila | Margaux ? Ça fait trois ans qu’elle me sert mon café en me regardant dans les yeux ! | Margaux ? Elle ? Trois ans, et pas un mot ? | The reproach with the coffee belongs to Camille in episode 13. |
| 5 B1 | Monsieur Marchand | Vous, Margaux ? Vous me serviez mon café tous les matins ! | Vous, Margaux ? Trois ans ? | The reproach with the coffee belongs to Camille in episode 13. Margaux’ next line, «Et tous les matins …», is read again with it. |
| 3 A2 and B1 | Marin | (new) | Un gant. Tout seul. Je le garde ? | In the first week he only cries; once he takes something small seriously. |
| 5 A2 | Monsieur Marchand | « Il va croire que c’est non. Mais c’était oui. » | « Mais c’était oui. » | As it stands the line answers the question that follows it. |
