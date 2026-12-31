/**
 * Le mouvement · the three scenes at every level: the same story and the same joke, another thing to do.
 *
 * A1 · fewer and shorter steps, the meaning under the lines, everything is tapped.
 * A2 · proben.ts.
 * B1 · the lines say it round a corner, and the learner says it in their own words (entend.ts reads them).
 * B2 · wishes and riddles instead of names, a whole way in one breath, and what is odd about a picture.
 *
 * All of it is recorded (voix.ts lists what is heard). Whoever writes a new scene writes it four times; the tests ask for all four.
 */
import { G, L, M, N, X, n, t } from '../script/dire';
import type { Day, Step } from '../types';
import { ARMOIRE, FENETRE, PHOTO } from './proben';
import type { Chemin, Marche, Mot, Palier, TourTrajet, Trajet } from './types';

const mot = (id: string, fr: string, de: string, en: string): Mot => ({ id, fr, de, en });
type Trouver = Extract<TourTrajet, { quoi: 'trouver' }>;
type Arret = Extract<TourTrajet, { quoi: 'arret' }>;
const arret = FENETRE.tours.find((x): x is Arret => x.quoi === 'arret') as Arret;

// ---- episode 2, the ride -----------------------------------------------------------------------

const RUE: Trouver['rue'] = ['boulangerie', 'chatdog', 'fleuriste', 'linge'];
const TRAJET_A1: Trajet = {
  ...FENETRE, doux: true,
  tours: [
    {
      quoi: 'trouver', rue: ['chatdog', 'boulangerie', 'linge'], ok: 'chien-balcon',
      line: M('Odile aime le chien du balcon. Il est où ?', 'Odile mag den Hund auf dem Balkon. Wo ist er?', 'Odile likes the dog on the balcony. Where is he?', 'neutre', 'reflechit'),
      re: M('Oui, il est là ! Bonjour, le chien !', 'Ja, da ist er! Guten Tag, Hund!', 'Yes, there he is! Hello, dog!', 'joie', 'bravo'),
      rate: {
        'chat-balcon': M('Non. Ça, c’est un chat.', 'Nein. Das ist eine Katze.', 'No. That’s a cat.', 'malice'),
        'chien-porte': M('C’est un chien, oui. Mais pas au balcon.', 'Das ist ein Hund, ja. Aber nicht auf dem Balkon.', 'It’s a dog, yes. But not on the balcony.', 'neutre'),
        'dame-fleurs': M('Ça, c’est une dame. Bonjour, madame !', 'Das ist eine Dame. Guten Tag!', 'That’s a lady. Good morning!', 'surprise'),
        'velo-mur': M('Non. Ça, c’est un vélo.', 'Nein. Das ist ein Fahrrad.', 'No. That’s a bike.', 'fatigue'),
      },
    },
    {
      quoi: 'dire', bloc: 'feu', debut: 'Il y a', liens: ['', 'avec'],
      line: M('Le bus attend. Et là, il y a qui ?', 'Der Bus wartet. Und wer ist das da draußen?', 'The bus is waiting. And who’s that out there?', 'neutre', 'montre'),
      cases: [
        [mot('dame', 'une dame', 'eine Dame', 'a lady'), mot('monsieur', 'un monsieur', 'ein Herr', 'a gentleman'), mot('chien', 'un chien', 'ein Hund', 'a dog')],
        [mot('ballon', 'un ballon', 'ein Ballon', 'a balloon'), mot('velo', 'un vélo', 'ein Fahrrad', 'a bike'), mot('parapluie', 'un parapluie', 'ein Regenschirm', 'an umbrella')],
      ],
      ok: ['monsieur', 'parapluie'],
      re: M('Un parapluie ? Mais il fait beau !', 'Ein Regenschirm? Aber es ist doch schönes Wetter!', 'An umbrella? But the weather’s lovely!', 'joie'),
      rate: {
        chien: M('Un chien ? Non, regardez !', 'Ein Hund? Nein, sehen Sie hin!', 'A dog? No, look!', 'malice'),
        qui: M('Une dame ? Non, regardez !', 'Eine Dame? Nein, sehen Sie hin!', 'A lady? No, look!', 'malice'),
        objet: M('Non. Il n’a pas ça. Regardez !', 'Nein. Das hat er nicht. Sehen Sie hin!', 'No. He hasn’t got that. Look!', 'malice'),
        couleur: M('Non. Regardez !', 'Nein. Sehen Sie hin!', 'No. Look!', 'malice'),
      },
    },
  ],
};

const pardon = M('Pardon ? Le bus fait trop de bruit. Il y a qui, dehors ?', 'Wie bitte? Der Bus ist zu laut. Wer ist da draußen?', 'Sorry? The bus is too noisy. Who’s out there?', 'neutre');
const faux = {
  qui: M('J’ouvre un œil… Ah non. Regardez mieux : qui est là ?', 'Ich mache ein Auge auf … Ach nein. Sehen Sie genauer hin: Wer steht da?', 'I’m opening one eye… Oh no. Look again: who’s there?', 'malice'),
  quoi: M('J’ouvre un œil… Ce n’est pas ça qu’il tient à la main.', 'Ich mache ein Auge auf … Das hat er nicht in der Hand.', 'I’m opening one eye… That’s not what he’s holding.', 'malice'),
  // nothing says whether the learner is a man or a woman
  teinte: M('J’ouvre un œil… Pour la couleur, regardez encore une fois.', 'Ich mache ein Auge auf … Bei der Farbe sehen Sie noch mal hin.', 'I’m opening one eye… Have another look at the colour.', 'malice'),
  temps: M('Il pleut ? La vitre est sèche, pourtant.', 'Es regnet? Die Scheibe ist aber trocken.', 'It’s raining? But the window’s dry.', 'surprise'),
};

const TRAJET_B1: Trajet = {
  ...FENETRE,
  tours: [
    {
      quoi: 'trouver', rue: RUE, ok: 'dame-fleurs',
      line: M('Elle me parlait d’une dame qui s’occupe de ses plantes comme si c’étaient ses enfants. Elle est toujours là-haut ?', 'Sie hat mir von einer Dame erzählt, die ihre Pflanzen versorgt, als wären es ihre Kinder. Ist sie noch da oben?', 'She used to tell me about a lady who looks after her plants as if they were her children. Is she still up there?', 'neutre', 'reflechit'),
      re: M('Alors, elles ont grandi. Les plantes, je veux dire.', 'Dann sind sie groß geworden. Die Pflanzen, meine ich.', 'Then they’ve grown up. The plants, I mean.', 'emu', 'bravo'),
      rate: {
        'dame-velo': M('Une dame, oui. Mais elle, elle a les pieds sur terre.', 'Eine Dame, ja. Aber die steht mit beiden Füßen auf dem Boden.', 'A lady, yes. But that one has both feet on the ground.', 'malice'),
        'chat-balcon': M('Lui, il s’occupe surtout de lui-même.', 'Die kümmert sich vor allem um sich selbst.', 'That one mostly looks after itself.', 'malice'),
        'chien-balcon': M('Il est là-haut, d’accord. Mais il ne jardine pas.', 'Er ist da oben, gut. Aber er gärtnert nicht.', 'He’s up there, all right. But he doesn’t do any gardening.', 'neutre'),
        'chien-porte': M('Celui-là s’occupe de la porte. Pas des plantes.', 'Der kümmert sich um die Tür. Nicht um Pflanzen.', 'That one looks after the door. Not the plants.', 'neutre'),
        'velo-mur': M('Un vélo. Il faudrait l’arroser, vous croyez ?', 'Ein Fahrrad. Meinen Sie, das muss man gießen?', 'A bike. Do you think it needs watering?', 'fatigue'),
      },
    },
    {
      quoi: 'trouver', rue: RUE, ok: 'chien-porte',
      line: M('Et celui qui garde la porte toute la journée, sans jamais pouvoir l’ouvrir ?', 'Und der, der den ganzen Tag die Tür bewacht und sie nie aufmachen kann?', 'And the one who guards the door all day without ever being able to open it?', 'neutre'),
      re: M('Trois ans de travail, et personne ne l’a payé.', 'Drei Jahre Arbeit, und niemand hat ihn bezahlt.', 'Three years’ work, and nobody has paid him.', 'joie'),
      rate: {
        'chien-balcon': M('Lui, il garde le balcon. C’est moins fatigant.', 'Der bewacht den Balkon. Das ist weniger anstrengend.', 'That one guards the balcony. It’s less tiring.', 'neutre'),
        'chat-balcon': M('Un chat ne garde rien. Il surveille.', 'Eine Katze bewacht nichts. Sie beobachtet.', 'A cat guards nothing. It observes.', 'malice'),
        'dame-fleurs': M('Elle, elle garde ses plantes. On vient d’en parler.', 'Die hütet ihre Pflanzen. Von ihr war gerade die Rede.', 'She guards her plants. We’ve just talked about her.', 'fatigue'),
        'dame-velo': M('Elle attend quelqu’un. Et les portes, elle sait les ouvrir.', 'Sie wartet auf jemanden. Und Türen kann sie aufmachen.', 'She’s waiting for somebody. And she can open doors.', 'neutre'),
        'velo-mur': M('Un vélo, ça garde seulement sa place.', 'Ein Fahrrad hält nur seinen Platz frei.', 'All a bike guards is its parking space.', 'malice'),
      },
    },
    {
      quoi: 'raconter', bloc: 'feu', ok: { qui: 'monsieur', quoi: 'parapluie', teinte: 'rouge' },
      line: M('Feu rouge. Je ferme les yeux, et vous me racontez ce que vous voyez. Je dessine dans ma tête.', 'Rote Ampel. Ich mache die Augen zu, und Sie erzählen mir, was Sie sehen. Ich zeichne im Kopf mit.', 'Red light. I’ll close my eyes and you tell me what you can see. I’m drawing it in my head.', 'amour'),
      but: n('Beschreib ihm, wer da draußen steht.', 'Describe to him who’s standing out there.'),
      modele: t('Il y a un monsieur avec un parapluie rouge.', 'Da ist ein Herr mit einem roten Regenschirm.', 'There’s a gentleman with a red umbrella.'), extra: ['une', 'dame', 'vélo', 'jaune'],
      re: M('Et il ne pleut pas. Ça, je vais le raconter à Odile.', 'Und es regnet gar nicht. Das erzähle ich Odile.', 'And it isn’t even raining. I’m going to tell Odile that.', 'joie'),
      rate: faux,
      manque: {
        qui: M('Je vois la chose. Mais qui la tient ?', 'Die Sache sehe ich. Aber wer hält sie?', 'I can see the thing. But who’s holding it?', 'neutre', 'reflechit'),
        quoi: M('Je le vois presque. Qu’est-ce qu’il tient à la main ?', 'Ich sehe ihn fast. Was hat er in der Hand?', 'I can almost see him. What’s he holding?', 'neutre', 'reflechit'),
        teinte: M('Joli. Mais dans ma tête, c’est encore gris. De quelle couleur ?', 'Hübsch. Aber in meinem Kopf ist es noch grau. Welche Farbe?', 'Nice. But in my head it’s still grey. What colour?', 'neutre', 'reflechit'),
      },
      pardon,
    },
    {
      ...arret,
      line: M('Le terminus est après le pont, mais avant la piscine. Je compte sur vous pour le bouton : le chauffeur nous oublie toujours.', 'Die Endstation kommt nach der Brücke, aber vor dem Schwimmbad. Beim Knopf verlasse ich mich auf Sie: Der Fahrer vergisst uns immer.', 'The last stop is after the bridge, but before the swimming pool. I’m counting on you for the button: the driver always forgets us.', 'neutre', 'montre'),
      rate: { ...arret.rate, ecole: M('Trop tôt. Le pont est encore devant nous.', 'Zu früh. Die Brücke liegt noch vor uns.', 'Too early. The bridge is still ahead of us.', 'neutre') },
    },
  ],
};

const raconterB1 = TRAJET_B1.tours[2] as Extract<TourTrajet, { quoi: 'raconter' }>;
const TRAJET_B2: Trajet = {
  ...FENETRE,
  tours: [
    {
      quoi: 'trouver', rue: RUE, ok: 'dame-velo',
      line: M('Elle prétendait qu’une dame était toujours sur le point de partir, sans jamais monter en selle. Elle est encore là, cette dame ?', 'Sie hat behauptet, eine Dame sei immer kurz vor dem Losfahren, steige aber nie auf. Ist diese Dame noch da?', 'She claimed there was a lady who was always about to leave but never got into the saddle. Is that lady still there?', 'neutre', 'reflechit'),
      re: M('Trois ans qu’elle hésite. On devrait nous présenter.', 'Seit drei Jahren zögert sie. Man sollte uns bekannt machen.', 'Three years she’s been hesitating. Somebody should introduce us.', 'emu', 'bravo'),
      rate: {
        'velo-mur': M('Le vélo est prêt, lui. C’est la dame qui manque.', 'Das Fahrrad ist bereit. Es fehlt nur die Dame.', 'The bike’s ready. It’s the lady who’s missing.', 'surprise'),
        'dame-fleurs': M('Elle, elle ne va nulle part. Qui arroserait à sa place ?', 'Die geht nirgendwohin. Wer würde sonst gießen?', 'She isn’t going anywhere. Who’d do the watering?', 'malice'),
        'chien-porte': M('Il partirait volontiers, je crois. Mais pas en selle.', 'Der ginge wohl gern. Aber nicht im Sattel.', 'He’d gladly leave, I think. But not in a saddle.', 'malice'),
        'chien-balcon': M('Du balcon, on part rarement à vélo.', 'Vom Balkon fährt man selten mit dem Rad los.', 'People rarely set off by bike from a balcony.', 'fatigue'),
        'chat-balcon': M('Un chat ne part pas. Il s’absente.', 'Eine Katze geht nicht weg. Sie ist nur abwesend.', 'A cat doesn’t leave. It absents itself.', 'malice'),
      },
    },
    {
      quoi: 'trouver', rue: RUE, ok: 'chat-balcon',
      line: M('Et là-haut, celui qui méprise tout le quartier, il est encore à son poste ?', 'Und da oben sitzt doch jemand, der das ganze Viertel verachtet. Immer noch auf dem Posten?', 'And up there, the one who looks down on the whole quarter, is he still at his post?', 'neutre'),
      re: M('Il ne m’a jamais pardonné mes chaussures.', 'Meine Schuhe hat sie mir nie verziehen.', 'He has never forgiven me my shoes.', 'joie'),
      rate: {
        'chien-balcon': M('Là-haut, oui. Mais lui, il aime tout le monde.', 'Da oben, ja. Aber der mag alle.', 'Up there, yes. But that one loves everybody.', 'neutre'),
        'chien-porte': M('Lui ? Il remue la queue dès qu’on le regarde.', 'Der? Der wedelt, sobald man ihn ansieht.', 'Him? He wags his tail as soon as you look at him.', 'neutre'),
        'dame-fleurs': M('Oh non, pas elle ! D’après Odile, elle saluait le bus tous les dimanches.', 'O nein, die nicht! Laut Odile hat sie jeden Sonntag dem Bus zugewinkt.', 'Oh no, not her! According to Odile, she waved at the bus every Sunday.', 'surprise'),
        'dame-velo': M('Elle ne méprise personne. Elle est ailleurs, c’est tout.', 'Sie verachtet niemanden. Sie ist nur mit den Gedanken woanders.', 'She doesn’t look down on anybody. Her mind’s elsewhere, that’s all.', 'neutre'),
        'velo-mur': M('Lui ? Il s’appuie sur le premier mur venu. Ce n’est pas un snob.', 'Das? Das lehnt sich an die erstbeste Wand. Ein Snob ist das nicht.', 'That? It’ll lean on any old wall. It’s no snob.', 'fatigue'),
      },
    },
    {
      ...raconterB1, ok: { ...raconterB1.ok, temps: 'sec' },
      line: M('Feu rouge. Odile ne me disait pas seulement ce qu’il y avait dehors, elle trouvait toujours ce qui clochait. À vous : je ferme les yeux.', 'Rote Ampel. Odile hat mir nicht nur gesagt, was draußen ist, sie hat immer gefunden, was nicht stimmt. Jetzt Sie: Ich mache die Augen zu.', 'Red light. Odile didn’t just tell me what was out there, she always found what didn’t add up. Your turn: I’ll close my eyes.', 'amour'),
      but: n('Beschreib ihm die Szene, und sag auch, was daran seltsam ist.', 'Describe the scene to him, and say what’s odd about it.'),
      modele: t('Un monsieur tient un parapluie rouge alors qu’il ne pleut pas.', 'Ein Herr hält einen roten Regenschirm, obwohl es nicht regnet.', 'A gentleman is holding a red umbrella although it isn’t raining.'), extra: ['une', 'dame', 'parce', 'jaune'],
      re: M('Elle aurait dit : il attend une pluie en particulier. …Je lui raconterai ça.', 'Sie hätte gesagt: Er wartet auf einen ganz bestimmten Regen. … Das erzähle ich ihr.', 'She’d have said: he’s waiting for one particular rain. …I’ll tell her.', 'emu'),
      manque: { ...raconterB1.manque, temps: M('Je le vois, avec son parapluie. Et qu’est-ce qui cloche ?', 'Ich sehe ihn, mit seinem Schirm. Und was stimmt da nicht?', 'I can see him, with his umbrella. And what doesn’t add up?', 'neutre', 'reflechit') },
    },
    {
      ...arret,
      line: M('Le terminus ? Avant le pont, c’est trop tôt. Et si vous voyez la piscine, c’est que le chauffeur nous a oubliés.', 'Die Endstation? Vor der Brücke ist es zu früh. Und wenn Sie das Schwimmbad sehen, hat der Fahrer uns vergessen.', 'The last stop? Before the bridge is too early. And if you can see the swimming pool, the driver has forgotten us.', 'neutre', 'montre'),
      re: M('Exactement ici. Je n’ai rien dit, vous avez tout compris.', 'Genau hier. Ich habe nichts gesagt, und Sie haben alles verstanden.', 'Exactly here. I said nothing, and you understood everything.', 'joie', 'bravo'),
      rate: { ...arret.rate, ecole: M('Trop tôt. Le pont est encore devant nous.', 'Zu früh. Die Brücke liegt noch vor uns.', 'Too early. The bridge is still ahead of us.', 'neutre') },
    },
  ],
};

// ---- episode 3, the wardrobe -------------------------------------------------------------------

const CHEMIN_A1: Chemin = {
  ...ARMOIRE, doux: true,
  // the kiosk stands on the other bank street: from the bridge it is two orders to the café, not four
  plan: { ...ARMOIRE.plan, rues: ARMOIRE.plan.rues.map(({ lieu, ...r }) => (lieu === 'kiosque' ? r : r.de === '2,2' && r.a === '2,3' ? { ...r, lieu: 'kiosque' as const } : { ...r, lieu })) },
  suivre: [
    {
      line: G('Allô, c’est Gus ! Après la fontaine, tourne à gauche.', 'Hallo, hier ist Gus! Nach dem Brunnen biegst du links ab.', 'Hello, it’s Gus! After the fountain, turn left.', 'malice'),
      ordres: [{ va: 'gauche', repere: 'fontaine' }, { va: 'droit', repere: 'boulangerie' }],
      ok: 'boulangerie', parmi: ['boulangerie', 'boulangerie2', 'pharmacie'],
      re: N('Ça sent bon ! C’est du pain !', 'Das riecht gut! Das ist Brot!', 'That smells good! It’s bread!', 'joie'),
      rate: N('Ici ? Non. Mes pieds disent non.', 'Hier? Nein. Meine Füße sagen Nein.', 'Here? No. My feet say no.', 'fatigue'),
    },
    {
      line: G('Bien. Maintenant, tourne à droite et va jusqu’au pont.', 'Gut. Jetzt biegst du rechts ab und gehst bis zur Brücke.', 'Good. Now turn right and go as far as the bridge.', 'fier'),
      ordres: [{ va: 'droite', repere: 'boulangerie' }, { va: 'droit', repere: 'pont' }],
      ok: 'pont', parmi: ['pont', 'pont2', 'pharmacie'],
      re: N('Le pont ! Je ne vois rien, mais j’entends les canards.', 'Die Brücke! Ich sehe nichts, aber ich höre die Enten.', 'The bridge! I can’t see a thing, but I can hear the ducks.', 'joie'),
      rate: N('Ici ? Non. Mes pieds disent non.', 'Hier? Nein. Meine Füße sagen Nein.', 'Here? No. My feet say no.', 'fatigue'),
    },
  ],
  passage: [
    G('Je suis fatigué. Bonne nuit !', 'Ich bin müde. Gute Nacht!', 'I’m tired. Good night!', 'fatigue'),
    N('Gus dort. Et moi, je vais où ? Dis-moi !', 'Gus schläft. Und wohin gehe ich? Sag es mir!', 'Gus is asleep. And where do I go? Tell me!', 'surprise'),
  ],
  reperes: ['pharmacie', 'kiosque', 'mistral'],
  perdu: {
    introuvable: N('Je ne trouve pas. Mais je marche bien !', 'Ich finde es nicht. Aber ich laufe gut!', 'I can’t find it. But I’m walking well!', 'joie'),
    mur: N('Aïe ! C’est un mur.', 'Aua! Das ist eine Wand.', 'Ouch! That’s a wall.', 'emu'),
    loin: [N('C’est encore loin ? Je suis fatigué.', 'Ist es noch weit? Ich bin müde.', 'Is it still far? I’m tired.', 'fatigue'), N('Encore cette rue ? Bonsoir, madame.', 'Schon wieder diese Straße? Guten Abend.', 'This street again? Good evening.', 'neutre')],
  },
  butin: { ...ARMOIRE.butin, '1,1-2,1': 'baguette' },
  arrive: N('Ça sent le café. On est là !', 'Es riecht nach Kaffee. Wir sind da!', 'It smells of coffee. We’re there!', 'joie'),
  fin: [
    G('Déjà ?', 'Schon da?', 'Already?', 'surprise', 'salut'),
    N('Tu es dedans ? Toi ?', 'Du bist da drin? Du?', 'You’re inside? You?', 'surprise', 'oups'),
    G('Oui. C’est très bien, ici.', 'Ja. Es ist sehr schön hier.', 'Yes. It’s very nice in here.', 'fier', 'signature'),
    N('Mais ton armoire est trop grande pour la porte.', 'Aber dein Schrank ist zu groß für die Tür.', 'But your wardrobe is too big for the door.', 'neutre'),
    G('…Bon. Alors, derrière le comptoir.', '… Na gut. Dann eben hinter die Theke.', '…Right. Behind the counter, then.', 'neutre'),
  ],
};

const sourd = N('Pardon, j’ai une porte contre l’oreille. Gauche, droite, tout droit ?', 'Entschuldige, ich habe eine Tür am Ohr. Links, rechts, geradeaus?', 'Sorry, I’ve got a door against my ear. Left, right, straight on?', 'surprise');
const CHEMIN_B1: Chemin = {
  ...ARMOIRE,
  libre: { but: n('Sag ihm mit deinen Worten, wie er zum Mistral kommt.', 'Tell him in your own words how to get to the Mistral.'), pardon: sourd, encore: N('Ça, c’est fait. Et maintenant ?', 'Das habe ich. Und jetzt?', 'That’s done. And now?', 'neutre') },
  suivre: [{
    line: G('Je suis… chez moi. Après la fontaine, à gauche. À la boulangerie, à droite. Puis le pont, encore à droite, première porte.', 'Ich bin … zu Hause. Nach dem Brunnen links. Bei der Bäckerei rechts. Dann die Brücke, noch mal rechts, erste Tür.', 'I’m… at home. After the fountain, left. At the bakery, right. Then the bridge, right again, first door.', 'malice'),
    ordres: [{ va: 'gauche', repere: 'fontaine' }, { va: 'droit', repere: 'boulangerie' }, { va: 'droite', repere: 'boulangerie' }, { va: 'droite', repere: 'pont' }, { va: 'droit', repere: 'pharmacie' }],
    ok: 'pharmacie', parmi: ['pharmacie', 'fleuriste', 'boulangerie2', 'boulangerie'],
    re: N('J’y suis ! Elle est lourde, ton armoire. Qu’est-ce que tu as mis dedans ?', 'Ich bin da! Dein Schrank ist schwer. Was hast du da reingetan?', 'I’m here! Your wardrobe’s heavy. What did you put in it?', 'fatigue'),
    rate: N('Ici ? Je ne vois que mes pieds, et ils ne sont pas d’accord.', 'Hier? Ich sehe nur meine Füße, und die sind nicht einverstanden.', 'Here? I can only see my feet, and they don’t agree.', 'neutre'),
  }],
  passage: [
    G('Rien d’important. Je ferme les yeux deux minutes.', 'Nichts Wichtiges. Ich mache zwei Minuten die Augen zu.', 'Nothing important. I’m closing my eyes for two minutes.', 'fatigue'),
    N('Il s’est endormi. Toi, tu vois la rue : guide-moi, je fais exactement ce que tu dis.', 'Er ist eingeschlafen. Du siehst die Straße: Führ mich, ich mache genau, was du sagst.', 'He’s fallen asleep. You can see the street: guide me, I’ll do exactly what you say.', 'neutre'),
  ],
};
const CHEMIN_B2: Chemin = {
  ...ARMOIRE,
  libre: { entier: true, but: n('Erklär ihm den ganzen Weg zum Mistral in einem Zug.', 'Explain the whole way to the Mistral in one go.'), pardon: sourd, encore: N('Jusque-là, j’ai suivi. Après, j’ai perdu le fil… et une baguette.', 'Bis hierher bin ich mitgekommen. Dann habe ich den Faden verloren … und ein Baguette.', 'I followed you as far as this. Then I lost the thread… and a baguette.', 'emu') },
  suivre: [{
    line: G('Après la fontaine, à droite… Non, à gauche ! Tourne à la boulangerie, traverse le pont, prends à droite et laisse la pharmacie derrière toi.', 'Nach dem Brunnen rechts … Nein, links! Bieg an der Bäckerei ab, geh über die Brücke, dann rechts, und lass die Apotheke hinter dir.', 'After the fountain, right… No, left! Turn at the bakery, cross the bridge, go right and leave the chemist’s behind you.', 'malice'),
    ordres: [{ va: 'gauche', repere: 'fontaine' }, { va: 'droit', repere: 'boulangerie' }, { va: 'droite', repere: 'boulangerie' }, { va: 'droite', repere: 'pont' }, { va: 'droit', repere: 'fleuriste' }],
    ok: 'fleuriste', parmi: ['pharmacie', 'fleuriste', 'boulangerie2', 'boulangerie'],
    re: N('J’y suis ! On dirait que ton armoire parle en même temps que toi. C’est normal ?', 'Ich bin da! Dein Schrank klingt, als würde er mitreden. Ist das normal?', 'I’m here! It sounds as if your wardrobe’s talking along with you. Is that normal?', 'surprise'),
    rate: N('Ici ? J’ai beau regarder mes pieds, ils ne me disent rien.', 'Hier? Ich kann meine Füße ansehen, solange ich will, sie sagen mir nichts.', 'Here? However hard I look at my feet, they tell me nothing.', 'neutre'),
  }],
  passage: [
    G('C’est le bois qui travaille. …Bonne nuit.', 'Das ist das Holz, das arbeitet. … Gute Nacht.', 'That’s the wood settling. …Good night.', 'fatigue'),
    N('Il a raccroché. Explique-moi tout en une seule fois : en marchant, je n’entends plus rien.', 'Er hat aufgelegt. Erklär mir alles auf einmal: Beim Gehen höre ich nichts mehr.', 'He’s hung up. Explain it all in one go: once I’m walking I can’t hear a thing.', 'neutre'),
  ],
};

// ---- episode 5, the photograph -----------------------------------------------------------------

const MARCHE_A1: Marche = {
  ...PHOTO, doux: true,
  debut: [L('On fait une photo ! Vous entrez un par un !', 'Wir machen ein Foto! Ihr kommt einzeln rein!', 'Let’s take a photo! Come in one by one!', 'joie', 'bravo')],
  tours: [
    {
      who: 'margaux', places: ['milieu', 'comptoir', 'fenetre'], ok: [['met', 'comptoir']],
      voeu: X('Moi, je travaille ! Je fais le café !', 'Ich arbeite! Ich mache den Kaffee!', 'I’m working! I make the coffee!', 'fier'),
      re: X('Voilà. Ici, c’est chez moi.', 'So. Hier bin ich zu Hause.', 'There. This is my place.', 'fier', 'bravo'),
      rate: {
        milieu: X('Au milieu ? Et le café ?', 'In der Mitte? Und der Kaffee?', 'In the middle? And the coffee?', 'surprise'),
        fenetre: X('La fenêtre ? Non, mon comptoir !', 'Das Fenster? Nein, meine Theke!', 'The window? No, my counter!', 'neutre'),
        assis: X('Je ne suis pas fatiguée. Je travaille !', 'Ich bin nicht müde. Ich arbeite!', 'I’m not tired. I’m working!', 'fatigue'),
        autre: X('Non. Pas ici.', 'Nein. Nicht hier.', 'No. Not here.', 'neutre'),
      },
    },
    {
      who: 'marin', places: ['fenetre', 'milieu', 'table'], ok: [['assoit', 'table']],
      voeu: N('Je suis fatigué. Et j’ai faim !', 'Ich bin müde. Und ich habe Hunger!', 'I’m tired. And I’m hungry!', 'fatigue'),
      re: N('Merci. C’est très bien, ici.', 'Danke. Hier ist es sehr schön.', 'Thank you. It’s very nice here.', 'emu', 'bravo'),
      rate: {
        'met-table': N('La table, oui. Et la chaise ?', 'Der Tisch, ja. Und der Stuhl?', 'The table, yes. And the chair?', 'fatigue'),
        'assoit-milieu': N('Par terre ? Et ma chaise ?', 'Auf den Boden? Und mein Stuhl?', 'On the floor? What about my chair?', 'surprise'),
        assis: N('Une chaise, oui. Mais où est la table ?', 'Ein Stuhl, ja. Aber wo ist der Tisch?', 'A chair, yes. But where’s the table?', 'neutre'),
        autre: N('Non… Je suis trop fatigué.', 'Nein … Ich bin zu müde.', 'No… I’m too tired.', 'fatigue'),
      },
    },
    {
      who: 'gus', places: ['table', 'fenetre', 'milieu'], ok: [['met', 'milieu']],
      voeu: G('Pas au bord ! Je suis debout, au centre !', 'Nicht am Rand! Ich stehe, und zwar im Zentrum!', 'Not at the edge! I’m standing, in the centre!', 'fier'),
      re: G('Oui ! Tout le monde me regarde !', 'Ja! Alle sehen mich an!', 'Yes! Everybody’s looking at me!', 'fier', 'signature'),
      rate: {
        fenetre: G('La fenêtre ? Non, non !', 'Das Fenster? Nein, nein!', 'The window? No, no!', 'panique'),
        table: G('La table ? Je ne mange pas !', 'Der Tisch? Ich esse doch nicht!', 'The table? I’m not eating!', 'surprise'),
        assis: G('Je suis grand ! Je ne m’assois pas.', 'Ich bin groß! Ich setze mich nicht.', 'I’m tall! I’m not sitting down.', 'surprise'),
        autre: G('Non, non, non !', 'Nein, nein, nein!', 'No, no, no!', 'neutre'),
      },
    },
    {
      who: 'lila', places: ['comptoir', 'pres', 'pres-marin'], ok: [['met', 'pres']],
      voeu: L('Marin est fatigué. Moi, je reste debout avec Gus !', 'Marin ist müde. Ich bleibe bei Gus stehen!', 'Marin’s tired. I’m staying on my feet, with Gus!', 'malice'),
      re: L('Parfait ! On ne bouge plus !', 'Perfekt! Keiner bewegt sich!', 'Perfect! Nobody move!', 'joie', 'bravo'),
      rate: {
        comptoir: L('Le comptoir est à Margaux !', 'Die Theke gehört Margaux!', 'The counter is Margaux’s!', 'surprise'),
        'pres-marin': L('Chut ! Marin dort.', 'Pst! Marin schläft.', 'Shh! Marin’s asleep.', 'malice'),
        assis: L('Non, debout ! Je fais la photo !', 'Nein, im Stehen! Ich mache das Foto!', 'No, standing! I’m taking the photo!', 'neutre'),
        autre: L('Non, pas ici !', 'Nein, nicht hier!', 'No, not here!', 'neutre'),
      },
    },
  ],
  passant: { who: 'marchand', line: M('Pardon !', 'Verzeihung!', 'Excuse me!', 'neutre') },
  fin: [
    L('Et lui, là ? On ne voit pas son visage !', 'Und er da? Man sieht sein Gesicht nicht!', 'And him, there? You can’t see his face!', 'malice'),
    G('C’est une très belle photo.', 'Das ist ein sehr schönes Foto.', 'It’s a very beautiful photo.', 'joie'),
  ],
};

const [margaux, , gus, lila] = PHOTO.tours;
const LILA_RATE = {
  pres: L('Gus tient debout tout seul, lui. Pour l’instant.', 'Gus steht allein. Noch.', 'Gus can stand up by himself. For now.', 'malice'),
  'pres-margaux': L('Derrière ? Elle va me faire essuyer les verres.', 'Dahinter? Da lässt sie mich Gläser abtrocknen.', 'Behind there? She’ll have me drying glasses.', 'surprise'),
  milieu: L('Au milieu, il y a déjà Gus. Et son avis sur la question.', 'In der Mitte ist schon Gus. Mit seiner Meinung dazu.', 'There’s already Gus in the middle. And his opinion on it.', 'malice'),
  'assoit-pres-marin': L('Si je m’assois aussi, on s’endort tous les deux.', 'Wenn ich mich auch setze, schlafen wir beide ein.', 'If I sit down too, we’ll both fall asleep.', 'fatigue'),
  assis: L('Assise ? Et qui appuie sur le bouton ?', 'Im Sitzen? Und wer drückt auf den Knopf?', 'Sitting? And who presses the button?', 'neutre'),
  autre: L('Et lui, il s’endort tout seul dans son coin ?', 'Und er schläft allein in seiner Ecke ein?', 'And he falls asleep all alone in his corner?', 'neutre'),
};
const MARIN_RATE = {
  'met-fenetre': N('Je vois la rue, oui. Mais mes jambes ne veulent pas la voir debout.', 'Ich sehe die Straße, ja. Aber meine Beine wollen sie nicht im Stehen sehen.', 'I can see the street, yes. But my legs don’t want to see it standing up.', 'fatigue'),
  'assoit-table': N('Je suis assis, merci. Mais d’ici, je ne vois que le sucre.', 'Ich sitze, danke. Aber von hier sehe ich nur den Zucker.', 'I’m sitting, thank you. But all I can see from here is the sugar.', 'emu'),
  assis: N('Par terre ? D’accord. Mais la rue, je ne la vois plus.', 'Auf den Boden? Gut. Aber die Straße sehe ich nicht mehr.', 'On the floor? All right. But I can’t see the street any more.', 'neutre'),
  autre: N('Debout, et sans la rue ? Là, je vais vraiment pleurer.', 'Im Stehen, und ohne die Straße? Da muss ich wirklich weinen.', 'Standing, and without the street? Now I really am going to cry.', 'emu'),
};
const GUS_RATE = {
  comptoir: G('Derrière, on me coupe en deux ! Le meilleur est en bas.', 'Dahinter schneidet man mich mittendurch! Das Beste ist unten.', 'Behind it I’m cut in two! The best part’s at the bottom.', 'surprise'),
  table: G('La table cache mes chaussures. Autant rester chez moi.', 'Der Tisch verdeckt meine Schuhe. Da kann ich gleich zu Hause bleiben.', 'The table hides my shoes. I might as well stay at home.', 'panique'),
  fenetre: G('Au bord ? On coupe toujours les gens au bord !', 'An den Rand? Am Rand werden die Leute immer abgeschnitten!', 'At the edge? People at the edge always get cut off!', 'panique'),
  assis: G('Assis ? On perd la moitié de moi !', 'Im Sitzen? Da geht die Hälfte von mir verloren!', 'Sitting? You lose half of me!', 'surprise'),
  autre: G('Non, non, non. Je ne suis pas un détail.', 'Nein, nein, nein. Ich bin doch keine Nebensache.', 'No, no, no. I’m not a detail.', 'neutre'),
};
const MARCHE_B1: Marche = {
  ...PHOTO,
  tours: [
    { ...margaux, voeu: X('Je veux surveiller tout le monde, et ma caisse aussi. Je suis la patronne, même sur une photo.', 'Ich will alle im Blick haben, und meine Kasse auch. Ich bin die Chefin, auch auf einem Foto.', 'I want to keep an eye on everybody, and on my till. I’m the boss, even in a photo.', 'fier') },
    {
      who: 'marin', places: ['comptoir', 'milieu', 'fenetre', 'table'], ok: [['assoit', 'fenetre']],
      voeu: N('J’ai dansé toute la matinée, je ne tiens plus debout. Mais j’aimerais bien voir la rue.', 'Ich habe den ganzen Vormittag getanzt, ich kann nicht mehr stehen. Aber ich würde gern die Straße sehen.', 'I’ve been dancing all morning, I can’t stand up any more. But I’d really like to see the street.', 'fatigue'),
      re: N('Merci. Si je pleure, c’est à cause de la vue.', 'Danke. Wenn ich weine, dann wegen der Aussicht.', 'Thank you. If I cry, it’s because of the view.', 'emu', 'bravo'),
      rate: MARIN_RATE,
    },
    {
      ...gus, places: ['table', 'comptoir', 'milieu', 'fenetre'],
      voeu: G('Il faut qu’on me voie en entier, des cheveux jusqu’aux chaussures. Et surtout, pas au bord !', 'Man muss mich ganz sehen, von den Haaren bis zu den Schuhen. Und bloß nicht am Rand!', 'People have to see all of me, from my hair to my shoes. And above all, not at the edge!', 'fier'),
      rate: GUS_RATE,
    },
    {
      who: 'lila', places: ['pres', 'milieu', 'pres-marin', 'pres-margaux'], ok: [['met', 'pres-marin']],
      voeu: L('Celui qui a trop dansé va s’endormir. Je reste debout à côté de lui, au cas où.', 'Wer zu viel getanzt hat, schläft gleich ein. Ich bleibe neben ihm stehen, für alle Fälle.', 'The one who danced too much is about to nod off. I’ll stand next to him, just in case.', 'malice'),
      re: lila.re, rate: LILA_RATE,
    },
  ],
};
const MARCHE_B2: Marche = {
  ...PHOTO,
  libre: { but: n('Schick %s an den richtigen Platz.', 'Send %s to the right place.'), pardon: L('Attends, je n’ai pas bien compris. Où ça, exactement ?', 'Warte, das habe ich nicht ganz verstanden. Wohin genau?', 'Wait, I didn’t quite get that. Where exactly?', 'neutre') },
  tours: [
    { ...margaux, voeu: X('Moi, je ne pose pas, je travaille. Si quelqu’un veut un café pendant la photo, il faudra bien que je le serve.', 'Ich posiere nicht, ich arbeite. Wenn jemand während des Fotos Kaffee will, muss ich ihn ja machen können.', 'I don’t pose, I work. If somebody wants a coffee during the photo, I’ll have to be able to serve it.', 'fier') },
    {
      who: 'marin', places: ['comptoir', 'milieu', 'fenetre', 'table'], ok: [['assoit', 'fenetre']],
      voeu: N('Mes jambes ont démissionné ce matin. Mais si je dois pleurer sur la photo, autant que ce soit avec une belle vue.', 'Meine Beine haben heute Morgen gekündigt. Aber wenn ich auf dem Foto schon weinen muss, dann wenigstens mit schöner Aussicht.', 'My legs handed in their notice this morning. But if I have to cry in the photo, it may as well be with a nice view.', 'fatigue'),
      re: N('Voilà. On jurerait que je suis quelqu’un de profond.', 'So. Man könnte schwören, ich sei tiefsinnig.', 'There. You’d swear I was deep.', 'emu', 'bravo'),
      rate: MARIN_RATE,
    },
    {
      ...gus, places: ['table', 'comptoir', 'milieu', 'fenetre'],
      voeu: G('Je suis modeste : je demande seulement qu’on ne me coupe nulle part. Et qu’on voie mes chaussures.', 'Ich bin bescheiden: Ich verlange nur, dass man mich nirgends abschneidet. Und dass man meine Schuhe sieht.', 'I’m modest: all I ask is not to be cut off anywhere. And that my shoes can be seen.', 'fier'),
      rate: GUS_RATE,
    },
    {
      who: 'lila', places: ['pres', 'milieu', 'pres-marin', 'pres-margaux'], ok: [['met', 'pres-marin']],
      voeu: L('Il y en a un qui va s’endormir devant sa belle vue. Je reste debout près de lui : quelqu’un doit bien le réveiller.', 'Einer schläft gleich ein vor seiner schönen Aussicht. Ich bleibe bei ihm stehen: Jemand muss ihn ja wecken.', 'One of them is about to fall asleep in front of his nice view. I’ll stay standing near him: somebody has to wake him.', 'malice'),
      re: lila.re, rate: LILA_RATE,
    },
  ],
};

// ------------------------------------------------------------------------------------------------

export type Scenes = { trajet: Trajet; chemin: Chemin; marche: Marche };
export const PALIERS: Record<Palier, Scenes> = {
  A1: { trajet: TRAJET_A1, chemin: CHEMIN_A1, marche: MARCHE_A1 },
  A2: { trajet: FENETRE, chemin: ARMOIRE, marche: PHOTO },
  B1: { trajet: TRAJET_B1, chemin: CHEMIN_B1, marche: MARCHE_B1 },
  B2: { trajet: TRAJET_B2, chemin: CHEMIN_B2, marche: MARCHE_B2 },
};

/** A step that moves, at another level; any other step as it is. */
const au = (s: Step, p: Palier): Step => (s.do === 'trajet' ? { ...s, trajet: PALIERS[p].trajet } : s.do === 'chemin' ? { ...s, chemin: PALIERS[p].chemin } : s.do === 'marche' ? { ...s, marche: PALIERS[p].marche } : s);
/** The day with its moving scene at this level; a day without one is the same day. */
export const auPalier = (day: Day, p: Palier): Day => (day.steps.some((s) => s.do === 'trajet' || s.do === 'chemin' || s.do === 'marche') ? { ...day, steps: day.steps.map((s) => au(s, p)) } : day);

/** Which file its voices are in, with the episode's number on top: the episode's own at that level; the ones for A1 lie with the first week at A1. */
export const FICHIER: Record<Palier, number> = { A1: 40, A2: 0, B1: 20, B2: 20 };
