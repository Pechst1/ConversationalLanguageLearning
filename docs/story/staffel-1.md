# Season 1: «Les mots d'Odile»

*Plan, 22 December 2026, revised on 26 December: Claire, a real quarrel, and one thing each of them never says until the season breaks it. Weeks 1 and 2 are built. French lines are drafts for the script, B1 unless marked.*

*Who everybody is (age, family, tu or vous, what they want and never say) is decided in `app/data/jour/figures.json` and only there; `figuren.md` shows it as tables and says how to work with it. A test holds every episode against it. Where this file and the book disagree, the book is right.*

**The season in one sentence.** Odile is losing her words while you are finding yours, and a house full of people who
never ask each other anything learns to ask.

- **30 episodes, six weeks.** Five episodes, then two free days (a door, Romy on the spot, Sunday dinner). It runs at the
  learner's own pace: the next episode waits, nothing expires, nothing counts down.
- **One story for the whole app.** The Feuilleton season «La clé d'Odile» (`season-1/`) is retired once week 2 is live. Its best
  material moves in here; where the two disagree, this file is right.
- **Never dated.** The learner starts on any day of the year. No season of the year, no feast, no date for "today"; dates only
  in the past (1970, 1971, 2023, and the 6th of December).

## 1. One canon out of two

| | Old season | Le jour, week 1 | From now on |
| --- | --- | --- | --- |
| Odile | the learner's grandmother, dead | Lila's grandmother, gone for three years | **Lila's grandmother, alive.** Losing her words |
| The learner | inherited a flat | has just moved in, first floor | **just moved in.** The first person who asks |
| The house | sold to Solvel | sold to a hotel with a spa | **Bastien Roux of Solvel, who builds hotels with spas** |
| The fire | 14 March 2023, a secret | "the house could have burnt" | **it did burn a little,** on the third floor; Margaux took the blame |
| «L.» | "a friend I left in 1970" | someone in the rue de Lancry, waiting since 1970 | **Lucien, painter, Lila's grandfather.** He does not know |
| The Polaroids, Gus at 15, the zinc painting | yes | the lake Polaroid | **all of them** |
| Lila | leaves for a year | — | **three months in Berlin,** then she is back |

### What happened

| When | What |
| --- | --- |
| 1948 | Odile is born |
| 1970 | She is 22 and lives with Lucien, a painter, rue de Lancry, third floor. The city wants to lay a motorway over the canal; they paint banners against it. One evening she goes out and does not come back. She is pregnant and believes he loves only his pictures. He believes she had enough of him. He never moves house, so that she can find him |
| 3 March 1971 | Claire is born, Lila's mother. Odile writes it on the back of Lucien's picture of the canal: «Elle a tes mains.» She tells Claire that her father was a sailor |
| 2004 | Margaux takes over the Mistral. Odile comes with her own hammer and hangs the picture above the counter, five minutes from his door: «Ne regarde jamais derrière.» He never comes in. He does not drink coffee. The same year she takes the Polaroid of Gus, fifteen, doing his homework at the bar where his mother Sylvie waits tables |
| 6 December | Lila's birthday |
| Sunday 12 March 2023 | On the 46, M. Marchand asks Odile to live with him. «Je vais réfléchir.» |
| 14 March 2023, night | The gas. A fire in her kitchen on the third floor. Margaux puts it out with the soda siphon and swears it was hers, down in the bar, so that nobody asks about Odile: «Ils vont me prendre ma maison.» |
| 15 March 2023 | Odile's page: she looked for the name of her own street. Her answer to him is yes; so she leaves |
| April 2023 | Margaux takes her to Douarnenez. Marin's grandmother Yvonne has just died, her room is empty, his father Hervé is alone. Margaux gives her word: nobody is told |
| spring 2023 | Claire goes to the police. She is told that her mother is well and does not want anybody to know where she is. She tells Lila only: «Ils cherchent.» So nobody in the house looks any further, and Claire is ashamed of it for three years |
| every 6 December | Odile comes back at six in the morning, drinks a café crème at the Mistral, sits in her kitchen for ten minutes, and leaves a parcel at Lila's door. Lila thinks the parcels are from Margaux |

This closes four things week 1 left open: the receipt of 6 December at 06:12 inside a notebook behind a radiator, the empty
week between the question and her leaving, who L. is, and the envelope for the learner. Odile left it for *the first person
who would ask*. For three years nobody did.

### Lines of week 1 to touch

- The picture above the counter has to hang there from day 1 (it is not drawn in `mistral.tsx` yet).
- Day 4, B1: «la maison aurait pu brûler» stays; one line says that the kitchen did burn a little. A2 already says «il y a eu le feu».
- The sale notice (`objets.tsx`, `affiche`) names «mercredi 23 décembre». A story that anyone may start in June needs «mercredi, 10 h» only.
- Day 5: nothing. The three endings all lead into week 2 (section 4).

## 2. The people

Week 1's cast stays, and gets more to do. Each of them has **one thing they never say or do**, and the season breaks it exactly once:

| Who | Never | Until |
| --- | --- | --- |
| Margaux | says sorry, or more than nine words | 15: everything in one go |
| Marin | says no | 20: «Non. …On lui demande d'abord.» |
| Gus | says that he was wrong, or his real name | 23: «Je m'appelle Court. À quinze ans, j'ai trouvé ça… court.» |
| Romy | says what she thinks herself | 24 |
| Camille | says a rough number | 25: «Il est parti il y a… environ une heure.» |
| M. Marchand | says that he is alone | 26 |
| Hervé | more than eleven words a day | 26 |
| Lila | says sorry | 27, to Margaux |
| Claire | raises her voice | 27: «Maman !» |
| Lucien | says tu | 28, to Odile |
| Roux | says no | 29 |

**They may be angry with one another.** From week 3 on somebody is really angry with somebody else once a week, on the stage, not reported
afterwards, and it is not put right in the same episode. Never with the learner, who stands between them.

New:

| Who | What the scene needs |
| --- | --- |
| **Lucien Aubry**, 80, painter | Gallant, vain about his hands, deaf when it suits him. Offers tea, never coffee. vous |
| **Bastien Roux**, 38, buys houses | Charming. The only one who praises the learner's French: that is how you know. Always brings macarons. vous |
| **Hervé**, 61, Marin's father, fisherman | Eleven words a day; Marin counts them. Everything he means, he does. tu |
| **Odile**, 78 | A voice and a Polaroid until episode 18, then a body. Quick, funny, bossy. Never pitied, never a riddle to be solved, never the butt of a joke she did not make herself |
| **Claire**, 55, Lila's mother, school nurse in Orléans | The angrier she is, the quieter and the more polite, and the more she tidies: other people's tables, other people's coats. Lucien's hands. From 11 to 18 only a name on Lila's telephone. vous |
| **Someone at the door** (episode 30) | A silhouette with a suitcase |

Running jokes: Gus's numbered rules, never two with the same logic; Marin, son of a fisherman, called Marin, seasick; Hervé's
word count; Lila's marks out of twenty; Camille's model of the house, 1:50, with everybody in it down to the duck; the macarons nobody eats and that are always gone; Camille's «cinq minutes, pas six»; Napoléon the duck.

**About Odile.** Before her scenes are recorded, somebody who works with people with dementia should read them. We show a person,
not an illness: she decides about herself in every version, and nobody ever takes her home against her will.

## 3. The thirty episodes

Each entry: place · what happens · **choice** (key) · last line.

### Week 1 · «Pourquoi Odile est partie» · built (A2 and B1)

1. **La page qui manque** · 2. **Deux croissants** · 3. **La Méthode** · 4. **Les mots perdus** · 5. **Dix heures**
Choices `secret`, `promesse`, `page`, `verite`, `fin`. Last line, Odile's letter: «Rue de Lancry, au troisième étage, quelqu'un m'attend. Depuis 1970.»

### Week 2 · «Troisième étage» · built (A2 and B1)

As written it differs from the plan in small things only. Her visits stay on the street side: she walked over the bridge every morning,
he watched and never opened the window. The back of the picture says «Pour L. Elle a tes mains. Le 3 mars 1971.» There are two more
decisions, because every day has one: `rival` (7: does Lucien hear about M. Marchand) and `croissant` (8: cut it, or give it to one of
them); and `portrait` (10: the face stays empty until she comes, or Lila draws it), which episode 11 has to pick up. Every day has one bet: those in 6
(`aubry`, who Lucien is) and 8 (`elle`, who has his hands) are answered a day later, the others by a French line of the same day (table in
`le-jour.md`). From week 4 on not every episode has a bet (owner, 31 December 2026); one that has needs its question and that line too, and every one has a moment that moves (`folgenwerkstatt.md`). What the learner says is kept as `modele`, `famille`, `appris`.
Nobody says in front of M. Marchand that Odile forgets things.


*Who has been waiting since 1970? Subject: painting, and Paris in 1970. True story: the motorway planned over the Canal Saint-Martin, dropped in 1971.*

6. **Les ascensoristes** · rue de Lancry. Gus's magnificent plan: dressed as lift inspectors, in a house without a lift. The door is
   already open. A studio full of pictures of one woman, always from behind. Odile's favour: tell him he may stop waiting.
   **Choice `attente`**: tell him she is not coming · tell him not yet. Last line, LUCIEN: «Vous avez cinquante-six ans de retard. Asseyez-vous.»
7. **Il manque le visage** · the studio. 1970: banners by day, pictures by night. She went out one evening. He never painted the face: he was
   waiting for her to come back and sit. Game *Le portrait*. Last line: «Pendant cinquante ans, elle est passée sur ce pont. En manteau vert. Et je n'ai jamais osé ouvrir la fenêtre.»
8. **Deux messieurs, un croissant** · the Mistral. M. Marchand and Lucien meet: the politest duel in Paris, over who may hold the door. Then Lucien
   looks up. «Ça, c'est à moi.» On the back of the picture, Odile's hand: «Pour L. — le 3 mars 1971. Elle a tes mains.» Last line, LILA: «Le 3 mars 1971… C'est l'anniversaire de ma mère.»
9. **Elle a tes mains** · Lila's room. She does the sum on paper, twice. She has a grandfather five minutes away and does not want one before breakfast.
   **Choice `mains`**: tell Lucien tonight · leave it to Lila. Last line: a man of eighty with flowers in front of the house, who does not ring (told) · light in the
   rue de Lancry at midnight, two shadows at one easel (left).
10. **La même erreur** · the studio. They draw together and both begin with the hands, which is wrong. She calls him «Lucien». Then once, by accident, not.
   Last line, CAMILLE on the stairs with a folding rule: «Le feu de 2023 n'a jamais commencé dans le bar. J'ai mesuré.»

### Week 3 · «Le feu du 14 mars» · written (A2 and B1), not recorded

As written it differs from the plan in small things only. Every day has a decision, so three are new: `figurine` (11: where your little figure stands), `enquete` (12: Romy asks
Margaux, or waits) and `colis` (15: the last parcel, opened or kept; in the quarrel itself there is still nothing to choose). The live conversation of 14 is with M. Marchand while
Roux telephones on the stairs; the evening with Roux comes in 23. In 15 the first two parcels hold the same pencils. Lila makes a joke of it, and nobody draws the conclusion.
No line names Douarnenez yet: the postmark has been in the water.

*Who lied, and for whom? Subject: the house, insurance, a proper interrogation. True story: the letter every tenant in France must be able to write, the* constat *and the five days one has to report damage.*

11. **Le mauvais étage** · third floor. Camille measures; Gus assists, and opens one door too many: the house as a model, 1:50, with all of them in it. CAMILLE: «C'est pour les calculs.» GUS: «Le canard aussi ?»
   New plaster upstairs, old smoke behind the cupboard. The bar never burnt, but the bar was paid for. Lila's telephone says «Maman». She turns it over.
   Last line, MARGAUX, without turning round: «C'est moi. Affaire classée. Deux cafés ?»
12. **L'alibi** · the Mistral. Margaux confesses, and has an alibi: a Polaroid of 14 March, eleven at night, Margaux at a microphone. She is the only suspect who ever fought
   her own alibi. Romy asks the second question («Et la photo, qui l'a prise ?») and hears that this is too good a story. Game *L'alibi*. Last line: at the edge of the photo, a window on the third floor. It is orange.
13. **Ne dis rien** · the Mistral, closed. The soda siphon, the slippers, «ils vont me prendre ma maison». **Choice `feu`**: you tell Camille · Margaux tells Camille, and you sit next to her.
   Camille is angry, coldly and with every right: «Trois ans, Margaux. Un café tous les matins, et pas un mot.» Margaux has no answer, and nobody finds one for her.
   Last line, CAMILLE: «L'assurance veut son argent. Quarante mille euros. Et ça, c'est seulement la bonne nouvelle.»
14. **Un homme charmant** · M. Marchand's office. Bastien Roux, macarons, compliments. He offers you work as an interpreter. In a fortnight his price goes down.
   He has also bought the back page of Romy's paper, for a year. ROMY: «C'est un annonceur. C'est tout.» Nobody asked.
   **Choice `carte`**: keep his card · give it back. Last line, in the doorway: «Et saluez Odile. Elle avait l'air en forme, le six décembre.»
15. **Le six décembre** · the Mistral, everybody. The receipt from episode 1. Margaux's last secret: every year, at six in the morning. Lila goes and gets her birthday parcels, one after the other.
   **The quarrel.** LILA: «Trois ans que je la cherche. Trois ans que tu me regardes la chercher.» And Margaux, who never says more than nine words, tells everything in one go. It does not help. LILA: «Tu n'es pas ma famille.»
   It is unfair, it stands there, and the two do not speak to each other again until 27: until then everything goes through Gus. You sit between them, and there is nothing to choose.
   Margaux may not say where Odile is. But nobody forbade her to put a postcard on the counter (the bus ticket of episode 1 again): sent by Odile to herself, with a hole in the address: «Rue ______, la maison avec le bar». On the front a harbour.
   Last line, MARIN: «Ça, c'est la fenêtre de ma grand-mère.»

### Week 4 · «Le mot sur la porte» · Douarnenez, Brittany

*Where is Odile, and what does she want? Subject: the sea, the sardine women. True story: the strike of winter 1924/25, women who sang, held out for weeks and won.*

16. **Voie huit** · gare Montparnasse, then the train. You, Lila, Marin, and one ticket left. **Choice `place`**: M. Marchand · Lucien. The other one gives you something to take along. Gus comes to
   wave and forgets to get off. Last line, MARIN: «Mon père ne sait pas qu'on arrive. On ne s'est pas parlé depuis trois ans.» — «Pourquoi ?» — «Il n'a pas demandé.»
17. **Onze mots** · Hervé's kitchen. Rain, sardines, a far with salt. Yvonne's mother was in the strike of 1924, and there is a song.
   Last line: upstairs, somebody sings the second verse.
18. **La porte, la fenêtre, la tasse** · Odile's room. On everything a label in her hand: LA PORTE, LA FENÊTRE, LA TASSE (PAS CELLE DE HERVÉ). To Lila she says «Claire». To you: «Vous, je ne vous connais pas.
   Formidable. Alors ce n'est pas ma faute.» Some labels have come off. Game *Les étiquettes*: you write them, with words you know for good.
   ODILE: «Tu apprends les mots que je perds. On va bien finir par se croiser.»
   In the corridor Lila rings the number she has turned over for a week. LILA: «Maman. Je l'ai trouvée.» A long pause at the other end. CLAIRE: «…Elle a mangé ?»
   Last line, at the window: «Et ce monsieur, dans le jardin… Comment il s'appelle, déjà ? Je crois que je l'aime.»
19. **C'est dimanche** · Hervé's kitchen. It is Thursday. For Odile it is Sunday, and she asks when the 46 comes. **Choice `dimanche`**: four chairs in a row, and the 46 leaves · tell her gently what day it is.
   She explains the envelope: «C'était pour la première personne qui demanderait.» Last line: at night the front door stands open. On the floor, a label: LA PORTE.
20. **Le 46 est en retard** · the harbour at low tide. You ask strangers and describe her. She is at the bus stop, with a suitcase. «J'attends le 46.» — «Il ne passe pas ici.» — «Il est en retard, c'est tout.» And then, quite clear: «Je veux rentrer.»
   Everybody talks at once: the train, tonight, a taxi. MARIN: «Non.» They all turn round. He has never said it before. «…On lui demande d'abord.»
   **Choice `retour`**: ask her where home is · ask her what she would like to do there. Last line, CAMILLE on the phone: «Monsieur Roux est dans le bureau de mon grand-père. Avec un stylo.»

### Week 5 · «Ce que vaut une maison»

*What would each of them give? Subject: money, persuading, one's opinion. True story: French villages whose inhabitants run their own café together, two of them in the same département as Douarnenez.*

21. **Le stylo** · the stairs. House meeting; the light goes out every three minutes, always in the middle of a sentence. 137,000 euros. Three ideas: sell the picture, everybody buys, or Roux. Gus's plan number fourteen is not among them.
   Lila and Margaux stand two steps apart: «Gus, dis à Margaux que…» — «Dis à Lila que j'ai entendu.»
   Last line, in the dark, a voice nobody knows: «Bonsoir. Je cherche ma fille. Et ma mère. Dans l'ordre que vous voulez.»
22. **Comment on fait ?** · the canal. Claire has tidied Lila's whole room, and a letter has fallen out of a folder. It is not in French: «Künstlerhaus am Kanal, Berlin.» The question the season has been saving: Lila asks *you* how one lives in a language that is not one's own. She has until Friday. **Choice `berlin`**: keep it to yourself · get her to tell the others.
   On the bridge Lucien waits, in his good coat, for a daughter of fifty-five. CLAIRE: «J'ai cinquante-cinq ans, monsieur. C'est un peu tard pour les devoirs.» She says thank you for the tea. She has his thumbs.
   Last line, LUCIEN: «Ne vendez pas ce tableau sans me demander. Et surtout, ne me demandez pas.»
23. **Adjugé** · an auction room. What a picture is worth: the canal of 1971, with their banners in it. Gus scratches his nose and owns a stuffed heron.
   Whoever has bought something shows an identity card. The auctioneer reads it out: «Monsieur Court ?» GUS: «À quinze ans, j'ai trouvé ça… court.» MARGAUX: «Je sais. C'est sur ton ardoise. Depuis vingt-deux ans.» Nobody laughs, and then he does.
   Last line: somebody has already offered double. The initials are B. R.
24. **Le café de tout le monde** · five doors in the house and the street. Marin's idea, which he saw at home. You persuade, one door after another, everyone for a different reason. The list on the counter: «M. M. : oui, si Margaux reste.» Gus signs with his real name.
   One door stays shut. CLAIRE, very politely: «Ma mère a mis cinquante ans à ne rien me dire. Et vous me proposez un vote.» She is told no reason that would be good enough, and the game counts it: four out of five is the most.
   Romy says for the first time what she thinks herself, and it is not what is good for the paper. Last line, ROMY: «Avec l'histoire d'Odile en une, demain, vous avez l'argent. Je publie, ou je me tais ?»
25. **Édition spéciale** · the newsroom. **Choice `une`**: the house's story, without Odile · ring Odile and let her decide. Either way, a paper with your quotation in it, and without its back page: Solvel has cancelled.
   CAMILLE: «Mon grand-père est parti. Il y a… environ une heure.» Environ. Everybody puts their cups down. Last line: Camille's sofa is empty. On the pillow, a note from M. Marchand: «Je vais réfléchir.»

### Week 6 · «Une maison qui attend»

*What do we keep? Subject: speaking in front of people. True story: the* fête des voisins*, which began in the 17th arrondissement in 1999.*

26. **Je vais réfléchir** · the 46, the lake. He is not thinking about the sale. He does not know how one asks a second time. «J'achète deux croissants parce que je suis seul. Voilà. C'est dit.» You play Odile, he practises. Last line, HERVÉ on the phone, words twelve and thirteen: «On arrive.»
27. **Il manque des chaises** · the whole house. Eight chairs, sixty people. Every flat gives chairs, every chair a story. Lila tells or has told. One chair is missing, and it is Margaux's own; Lila brings it down from her room. «Pardon. Tu es ma famille. C'est ça, le problème.» MARGAUX: «Assieds-toi.»
   The fish van stops. Claire, who has not raised her voice once, is the first one out of the door: «Maman !» Last line, Odile gets out and looks up: «C'est joli, ici. C'est chez qui ?»
28. **Le dîner** · the Mistral, one long table out to the canal. Labels on everything. She introduces the two gentlemen to each other. LUCIEN, who says vous to the whole world: «Tu avais dit cinq minutes.»
   Claire sits at the far end and says what she has to say, quietly, to the end, and nobody makes it better. She stays for the cheese. You make the speech, out of sentences you have written in six weeks. M. Marchand asks. ODILE: «J'ai déjà dit oui. Vous n'écoutez jamais.»
   Last line: Roux in the doorway, with macarons. «Demain, dix heures ?»
29. **Dix heures, encore** · the notary's. **Choice `maison`**: `tableau` · `partage` · `cinquieme` (section 5). Everyone who is against it says so, and you answer.
   Camille votes without a word: by moving one small figure in the model. Roux, who has never said no to anybody, says it once. Last line, the notary: «Il manque une signature.» He is looking at you.
30. **Il suffisait de demander** · gare de l'Est, then the Mistral in the evening. Lila leaves with a box of labels for Berlin. Rain. Somebody with a suitcase in the door, soaked, with ten words of French. MARGAUX: «C'est fermé.» It is episode 1, and this time you are the one inside.
   The learner's own first sentence comes up next to today's. In the suitcase there is Odile's portrait, **with a face**. Signed: Marseille, 1972. Last line, LUCIEN: «Je n'ai jamais peint ça.»

## 4. How choices travel

| Key | Where it comes back |
| --- | --- |
| `fin` (5) | 6–8: M. Marchand is back from the terminus without her · waits for the post · keeps the second cup warm. 30: where Odile lives: he moves to the sea · they write, and she comes for one Sunday a month · she comes home to the third floor, with help |
| `attente` (6) | 7: Lucien puts his brushes away, or gets a second cup out. 16: what he gives you for her |
| `mains` (9) | 10: who says it first. 18: whom Odile talks about when she hears his name |
| `figurine` (11) | 12: what Camille says about the model |
| `enquete` (12) | 14: what Romy got for her question |
| `feu` (13) | 15: what Margaux says to you after the quarrel. 21 and 29: whether Camille votes with you |
| `carte` (14) | 15: what Marin says about it. 23: whether Roux rings you or somebody else. 29: the terms of `cinquieme` |
| `colis` (15) | 16: whether a closed parcel travels with you. If it does, it is opened with Odile |
| `place` (16) | 18–20: who stands in the garden. 28: who already knows, and who meets her now |
| `dimanche` (19) | 28: whether dinner is on a Sunday (it is a Wednesday) |
| `retour` (20) | 27: what is ready for her in the third floor: her kitchen, or a chair by the window |
| `berlin` (22) | 27: a surprise, or a farewell that everybody has cooked for |
| `une` (25) | 29: how much money there is, and which ending is the hard one |

**How this stays writable.** One written spine; each choice changes who is there and four to eight lines of a later episode, never
the order of events. Every line is recorded once and heard by everybody who takes that way. Only the learner's own
conversations are made on the spot.

**What else is the learner's own.** Their level; the words on Odile's labels (18) and in the speech (28), taken from what they really know; what they told
someone comes back in that person's mouth; their first sentence comes back at the end (30).

## 5. Three endings, all of them visible in the house for good

The house is the app's home, so it is never lost. What changes is what it cost.

| Ending | What is saved | What it costs | On the start picture from then on |
| --- | --- | --- | --- |
| **Le tableau** | The house stays M. Marchand's, the roof is paid | The picture goes to the city's museum | A pale rectangle above the counter; new roof |
| **À nous tous** | Everybody owns a piece, the picture stays | Nobody is in charge any more. Gus is treasurer | A brass plate at the door with all names, the learner's among them |
| **Le diable au cinquième** | Roux pays for the roof, in exchange for two floors | He lives there now | Light on the fifth floor, guests on the stairs, macarons |

`maison` × where Odile lives (`fin`) gives nine last pictures. A finished season offers the episode from which another ending can be reached, as week 1 does.

## 6. What each week teaches

| Week | A2 | B1 | Talks: by Friday one can | Its own game |
| --- | --- | --- | --- | --- |
| 1 | past tenses, first steps | conditional, past perfect, si | ask, and stay polite about it | — |
| 2 | qui/que/où, comparing, asking politely | dont, ce qui/ce que, telling a story in three tenses | describe a person and a picture | *Le portrait*: hear it, find it |
| 3 | reflexive past, cause and consequence | indirect questions, reported speech in the past | say what happened, and object | *L'alibi*: which sentence cannot be true |
| 4 | future, y and en | subjunctive after vouloir and il faut | say what one wants for somebody else | *Les étiquettes*: write the words that fell off |
| 5 | tu devrais, meilleur/mieux | opinion with subjunctive, opposition | persuade five people for five reasons | *Porte à porte*: the right reason for each door |
| 6 | reporting what somebody says, tout | gerund, quand/dès que + future, c'est … qui | make a short speech | *Le discours*: your own sentences, in order |

Six new words an episode, as now: about 150 more by the end. They live in Odile's box: from week 2 the word cards are called
«la boîte d'Odile», and what one knows for good gets a label.

## 7. The two free days, and going away

*Doors, tickets and «Romy sur place» are themes and live in their own place since 23 December 2026 (`docs/story/themen.md`). The
story rests on its free days and starts nothing by itself. Sunday dinner stays with the story.*

- **A door** (gold): an evening with Gus, Marin and later the others. Side stories, played whenever one likes; they are set in the six weeks and never decide anything in the main one.
- **«Romy sur place»**: once a week Romy rings from where something happened one or two days ago. It uses the checked news that already exists; new are the place, a map and nine
  drawn backdrops (harbour, mountains, market, museum, stadium, station, village square, beach, street). You ask her three questions; she answers only from the checked facts. No tragedies. The place stays on the map in your flat.
- **Sunday dinner**: ten minutes at one table, the week's words, no exercises.
- **Tickets** (gold): a place the season has been to stays open. Douarnenez first (Hervé, the market hall, the tide), later Marseille and Québec. The main story is never behind gold.

## 8. After season 1

- **Season 2, Marseille.** Who painted Odile's face in 1972? The person with the suitcase knows half. L'Estaque, the painters' harbour. The house in Paris rings up.
- **Season 3, Québec.** Romy goes home. Words one thought one knew.
- Six weeks of story, then two weeks of doors and journeys, would be six seasons a year.

## 9. What has to be built

| Week | New places | New figures |
| --- | --- | --- |
| 2 | studio rue de Lancry, picture above the counter | Lucien |
| 3 | burnt kitchen (from Odile's room), Camille's model as an object; M. Marchand's office exists | Bastien Roux |
| 4 | platform and train, harbour, Hervé's kitchen, Odile's room by the sea, bus shelter | Hervé, Odile |
| 5 | stairs exist, auction room; canal, newsroom exist | Claire; auctioneer (half figure) |
| 6 | the long table at night, gare de l'Est; bus, lake, notary exist | the person at the door (silhouette) |

Order: (1) story progress in the account on the server, instead of only on the phone: done; (2) week 2 in A2 and B1: done, to be played by the owner before the next one is recorded; (3) weeks 3 to 6
the same way; (4) the map with «Romy sur place» right after week 4; (5) the Feuilleton off when week 2 is live. After that B2, and an own beginning for A1, which most new learners need.

## 10. Facts, with sources

| Used in | Fact | Source |
| --- | --- | --- |
| Week 2 | A motorway was planned over the Canal Saint-Martin in the 1960s and given up in 1971. Number of lanes differs by source (4, or 6 to 8): do not name one | paris.fr, «Le canal Saint-Martin fête ses 200 ans»; Wikipedia, «Canal Saint-Martin» |
| Week 3 | A tenant reports a fire to their insurer within five working days of learning of it | service-public.gouv.fr, A15917 |
| Weeks 3 and 5 | An insurer who paid on a false report may claim the money back, for five years from the day the truth is known. What the policy itself says about false statements was not checked: name no other sum and no penalty | Cour de cassation, 2nd civil chamber, 13 March 2025, no. 23-13.219; mediation-assurance.org |
| Weeks 4 and 5 | An adult who disappears and is found is free to get in touch with the family or not. That the police pass on an address only with consent is stated for the old, abolished procedure: read the current page in full before Claire says it | justice.fr, «Disparition d'un adulte» (seen as a search result only) |
| Week 5 | First-time bidders show an identity card; rules differ by auction house, and some ask for it before the sale, not after | conditions of sale of a house at Drouot (seen as a search result only) |
| Week 4 | Strike of the sardine workers of Douarnenez, from 21 November 1924 to the first days of January 1925; it ended with a pay rise. Hourly wages differ by source: check before use | Théo Bernard, *Cahiers d'histoire*, 2022, journals.openedition.org/chrhc/19929 |
| Week 4 | Paris Montparnasse–Quimper takes a little over three and a half hours direct; from Quimper on by coach | sncf-connect.com; timetable of the coach still to be checked |
| Week 5 | Cafés run by their inhabitants as a co-operative: Locmélar and Le Tréhou, both in Finistère | banquedesterritoires.fr |
| Week 6 | First *fête des voisins* in 1999 in the 17th arrondissement, started by Atanase Périfan | connexionfrance.com; icalendrier.fr |

Still to be checked before it goes into a script: whether tenants sign at a sale. Where the law does
not play along, the scene changes, not the law.
