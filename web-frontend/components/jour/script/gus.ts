/**
 * «Les mensonges de Gus» · the door to history (docs/story/la-maison.md). Five evenings under portraits
 * that all have the same moustache. Lila's class is coming, nothing may be invented, and there is one
 * man on the wall Gus never talks about. Whatever a card of the game calls true is true, with its source;
 * Gus's ancestors are Gus's own.
 */
import type { Day, Shot } from '../types';
import { G, L, M, R, V, n, t, tip } from './dire';

const CHEZ_LUI: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 300 }] };
const VRAI = t('C’est vrai', 'Stimmt', 'It’s true');
const GUS_ = t('C’est du Gus', 'Typisch Gus', 'Pure Gus');

const soir1: Day = {
  n: 901, voix: 31, porte: 'gus', soir: 1, day: t('premier soir', 'erster Abend', 'first evening'),
  title: t('Le roi dansait', 'Der König tanzte', 'The king danced'),
  cover: { shot: CHEZ_LUI, line: G('Entre ! N’aie pas peur, ils ne mordent pas.', 'Komm rein! Keine Angst, die beißen nicht.', 'Come in! Don’t be afraid, they don’t bite.', 'joie', 'salut') },
  learn: {
    rules: ['FR2_A22_IMP_VS_PC', 'FR2_B11_NARRATION'],
    words: [
      { fr: 'l’ancêtre', de: 'der Vorfahr', en: 'the ancestor', line: 'Mille ans d’ancêtres sur un seul mur, et tous avec la même moustache.', form: 'ancêtres' },
      { fr: 'inventer', de: 'erfinden', en: 'to make up, to invent', line: 'Vendredi, Lila amène sa classe. Et elle m’a interdit d’inventer. M’interdire ça, à moi !' },
      { fr: 'jurer', de: 'schwören', en: 'to swear', line: 'Je te jure que c’est vrai. Enfin, presque.', form: 'jure' },
      { fr: 'régner', de: 'herrschen, regieren', en: 'to reign', line: 'Il a régné soixante-douze ans.', form: 'régné' },
      { fr: 'interdire', de: 'verbieten', en: 'to forbid', line: 'Vendredi, Lila amène sa classe. Et elle m’a interdit d’inventer. M’interdire ça, à moi !', form: 'interdit' },
      { fr: 'exagérer', de: 'übertreiben', en: 'to exaggerate', line: 'Bon, j’exagère un peu. C’est de famille.', form: 'exagère' },
    ],
  },
  steps: [
    {
      do: 'say', shot: CHEZ_LUI,
      lines: [
        G('Bienvenue dans ma famille !', 'Willkommen in meiner Familie!', 'Welcome to my family!', 'joie', 'salut'),
        G('Mille ans d’ancêtres sur un seul mur, et tous avec la même moustache.', 'Tausend Jahre Vorfahren an einer einzigen Wand, und alle mit demselben Schnurrbart.', 'A thousand years of ancestors on one wall, and all with the same moustache.', 'fier', 'montre'),
      ],
      goal: n('Dir fällt auf, dass sie alle gleich aussehen. Sag es ihm charmant.', 'You notice they all look the same. Tell him, charmingly.'),
      options: [
        { ...t('C’est fou comme ils se ressemblent.', 'Verrückt, wie ähnlich sie sich sehen.', 'It’s crazy how alike they look.'), ok: true, re: [G('C’est ce qu’on appelle la noblesse. Ou le même peintre.', 'So etwas nennt man Adel. Oder denselben Maler.', 'That’s what we call nobility. Or the same painter.', 'malice')] },
        { ...t('Et toi, tu as perdu ta moustache ?', 'Und du, hast du deinen Schnurrbart verloren?', 'And you, did you lose your moustache?'), re: [G('Je l’ai rasée. Je ne voulais pas me vanter.', 'Den habe ich abrasiert. Ich wollte nicht angeben.', 'I shaved it off. I didn’t want to show off.', 'fier')] },
        { ...t('Ils sont tous à vendre ?', 'Sind die alle zu verkaufen?', 'Are they all for sale?'), re: [G('Ma famille, à vendre ? …Combien ?', 'Meine Familie, zu verkaufen? … Wie viel?', 'My family, for sale? …How much?', 'surprise')] },
      ],
    },
    {
      do: 'hear',
      lines: [G('Tu tombes bien. J’ai un problème, et il a vingt-quatre têtes.', 'Du kommst gerade richtig. Ich habe ein Problem, und es hat vierundzwanzig Köpfe.', 'You’ve come at the right time. I have a problem, and it has twenty-four heads.', 'panique')],
      line: G('Vendredi, Lila amène sa classe. Et elle m’a interdit d’inventer. M’interdire ça, à moi !', 'Am Freitag bringt Lila ihre Klasse mit. Und sie hat mir verboten, etwas zu erfinden. Das mir zu verbieten!', 'On Friday Lila is bringing her class. And she has forbidden me to make things up. Forbidding that, to me!', 'panique'),
      ok: n('Kinder kommen zu Besuch, und er darf nichts erfinden.', 'Children are coming to visit, and he may not make anything up.'),
      not: [n('Lila hat den Kindern den Besuch verboten.', 'Lila has forbidden the children to visit.'), n('Er soll für die Kinder eine Geschichte erfinden.', 'He is supposed to make up a story for the children.')],
    },
    {
      do: 'prep', coach: 'gus',
      lines: [G('Avant d’entrer dans l’histoire de France, on s’échauffe.', 'Bevor wir die französische Geschichte betreten, wärmen wir uns auf.', 'Before we enter the history of France, we warm up.', 'fier', 'signature')],
      after: [G('Magnifique. Avec toi, même Versailles aurait fini à l’heure.', 'Großartig. Mit dir wäre sogar Versailles pünktlich fertig geworden.', 'Magnificent. With you, even Versailles would have been finished on time.', 'joie', 'bravo')],
    },
    {
      do: 'find',
      ask: G('Commençons par le plus modeste. Tu vois celui qui a une couronne ?', 'Fangen wir mit dem Bescheidensten an. Siehst du den mit der Krone?', 'Let’s begin with the most modest one. Do you see the one with a crown?', 'malice'),
      ok: 'roi',
      miss: {
        chevalier: G('Lui, il a une casserole sur la tête. Il dit que c’est un casque.', 'Der hat einen Kochtopf auf dem Kopf. Er sagt, es sei ein Helm.', 'That one has a saucepan on his head. He says it’s a helmet.', 'malice'),
        globe: G('Ça, c’est la Terre. Elle n’est pas de ma famille. Pas encore.', 'Das ist die Erde. Sie gehört nicht zu meiner Familie. Noch nicht.', 'That’s the Earth. It’s not part of my family. Not yet.', 'fier'),
        monsieur: G('Non ! Pas lui. …On ne parle pas de lui.', 'Nein! Nicht der. … Über den sprechen wir nicht.', 'No! Not him. …We don’t talk about him.', 'panique'),
      },
      after: [G('Gustave, mon ancêtre. Il tenait la bougie de Louis XIV.', 'Gustave, mein Vorfahr. Er hielt Ludwig XIV. die Kerze.', 'Gustave, my ancestor. He held the candle for Louis XIV.', 'fier')],
    },
    {
      do: 'vrai', oui: VRAI, non: GUS_,
      lines: [G('Je raconte, et toi, tu me dis : vrai, ou Gus ?', 'Ich erzähle, und du sagst mir: wahr oder Gus?', 'I tell, and you say: true, or Gus?', 'malice', 'montre')],
      items: [
        { ...G('Louis XIV est devenu roi à quatre ans.', 'Ludwig XIV. wurde mit vier Jahren König.', 'Louis XIV became king at the age of four.'), vrai: true, why: n('1643 starb sein Vater. Regiert hat erst einmal die Mutter.', 'His father died in 1643. At first his mother governed.') },
        { ...G('Il a inventé le croissant, un matin où il avait faim.', 'Er hat das Croissant erfunden, an einem Morgen, an dem er Hunger hatte.', 'He invented the croissant one morning when he was hungry.', 'fier'), vrai: false, why: n('Das Croissant kam erst um 1839 nach Paris, mit einem Bäcker aus Wien.', 'The croissant only came to Paris around 1839, with a baker from Vienna.') },
        { ...G('Il dansait sur scène, devant toute la cour.', 'Er tanzte auf der Bühne, vor dem ganzen Hof.', 'He danced on stage, in front of the whole court.'), vrai: true, why: n('1653 tanzte er mit vierzehn die aufgehende Sonne. Sie blieb sein Zeichen.', 'In 1653, at fourteen, he danced the rising sun. It remained his emblem.') },
        { ...G('Il a régné soixante-douze ans.', 'Er hat zweiundsiebzig Jahre regiert.', 'He reigned for seventy-two years.'), vrai: true, why: n('Von 1643 bis 1715. Als er starb, war sein Urenkel an der Reihe.', 'From 1643 to 1715. When he died, it was his great-grandson’s turn.') },
        { ...G('Mon ancêtre lui a appris le rock.', 'Mein Vorfahr hat ihm Rock ’n’ Roll beigebracht.', 'My ancestor taught him rock and roll.', 'fier'), vrai: false, why: n('Gustave wäre dreihundert Jahre zu früh gewesen.', 'Gustave would have been three hundred years too early.') },
      ],
      source: { name: 'Centre de musique baroque de Versailles', url: 'https://cmbv.fr/en/node/2873' },
      after: [G('Bon, j’exagère un peu. C’est de famille.', 'Na gut, ich übertreibe ein bisschen. Das liegt in der Familie.', 'All right, I exaggerate a little. It runs in the family.', 'malice')],
    },
    {
      do: 'gap',
      lines: [G('Un roi de quatre ans ! Moi, à cet âge, je ne savais pas faire mes lacets.', 'Ein König mit vier! Ich konnte mir in dem Alter nicht mal die Schuhe binden.', 'A king at four! At that age I couldn’t tie my shoelaces.', 'surprise')],
      a: 'Quand son père est mort, il', w: 'avait', b: 'quatre ans.', not: ['était', 'a eu'],
      tr: n('Als sein Vater starb, war er vier Jahre alt.', 'When his father died, he was four years old.'),
      tip: tip('il *avait* quatre ans', 'Alter geht mit avoir, und es ist der Hintergrund: Imparfait.', 'Age goes with avoir, and it’s the background: imperfect.'),
      after: [G('Voilà. Et il devait rester assis sans bouger. Une tragédie.', 'Genau. Und er musste still sitzen. Eine Tragödie.', 'Exactly. And he had to sit still. A tragedy.', 'emu')],
    },
    {
      do: 'write',
      line: G('Je te jure que c’est vrai. Enfin, presque.', 'Ich schwöre dir, es ist wahr. Na ja, fast.', 'I swear to you it’s true. Well, almost.', 'malice'),
      extra: ['faux', 'très'],
    },
    {
      do: 'build',
      goal: n('Frag ihn: Und wo war dein Vorfahr in dem Moment?', 'Ask him: and where was your ancestor at that moment?'),
      fr: 'Et ton ancêtre, il était où à ce moment-là ?', extra: ['a', 'quand'],
      tip: tip('il *était* où', 'Eine Situation von damals: Imparfait.', 'A situation back then: imperfect.'),
      after: [
        G('Juste à côté. Hors du cadre. Il était trop grand.', 'Direkt daneben. Außerhalb des Bildes. Er war zu groß.', 'Right beside him. Outside the frame. He was too tall.', 'fier'),
        G('Tu veux une preuve ? Regarde ce programme.', 'Willst du einen Beweis? Sieh dir dieses Programm an.', 'You want proof? Look at this programme.', 'malice', 'montre'),
      ],
    },
    {
      do: 'find', obj: 'programme',
      ask: G('Lis bien. Qui danse le soleil ?', 'Lies genau. Wer tanzt die Sonne?', 'Read carefully. Who dances the sun?', 'joie'),
      ok: 'soleil',
      miss: {
        date: G('1653. Un jeudi, si je me souviens bien.', '1653. Ein Donnerstag, wenn ich mich recht erinnere.', '1653. A Thursday, if I remember rightly.', 'malice'),
        bougie: G('Ah, tu as trouvé Gustave ! …Pourquoi tu regardes mon stylo ?', 'Ah, du hast Gustave gefunden! … Warum siehst du meinen Stift an?', 'Ah, you’ve found Gustave! …Why are you looking at my pen?', 'panique'),
      },
    },
    {
      do: 'free', talk: ['gus-901', 0], obj: null,
      goal: n('Der Name Gustave steht da in seiner Handschrift. Stell ihn zur Rede.', 'The name Gustave is there in his own handwriting. Challenge him.'),
      help: t('C’est toi qui as écrit « Gustave », non ?', '„Gustave“ hast du geschrieben, oder?', 'It was you who wrote “Gustave”, wasn’t it?'), extra: ['est', 'écrire'],
      hears: [
        { id: 'stylo', kw: /stylo|ecri|encre|ajout|toi qui|invent|faux|triche|mens|menti|vrai/, ok: true, lines: [G('Moi ? Mon stylo écrit tout seul. C’est un stylo très ancien.', 'Ich? Mein Stift schreibt von allein. Es ist ein sehr alter Stift.', 'Me? My pen writes by itself. It’s a very old pen.', 'panique')] },
      ],
      other: [G('Tu regardes encore mon stylo. Dis-le, ce que tu penses !', 'Du siehst schon wieder meinen Stift an. Sag schon, was du denkst!', 'You’re looking at my pen again. Say what you’re thinking!', 'panique')],
    },
    {
      do: 'free', talk: ['gus-901', 1],
      lines: [G('D’accord, d’accord. Mais avoue que c’était plus joli avec lui.', 'Schon gut, schon gut. Aber gib zu, dass es mit ihm schöner war.', 'All right, all right. But admit it was prettier with him in it.', 'malice')],
      goal: n('Sag ihm ehrlich, was du von seinen Geschichten hältst.', 'Tell him honestly what you think of his stories.'),
      help: t('J’aime tes histoires, mais les enfants vont te poser des questions.', 'Ich mag deine Geschichten, aber die Kinder werden dir Fragen stellen.', 'I like your stories, but the children will ask you questions.'), extra: ['demander'],
      hears: [
        { id: 'enfants', kw: /enfant|classe|lila|question|eleve/, ok: true, lines: [G('Les enfants… Ils demandent toujours « pourquoi ». C’est leur arme.', 'Kinder … Die fragen immer „warum“. Das ist ihre Waffe.', 'Children… They always ask “why”. It’s their weapon.', 'panique')] },
        { id: 'avis', kw: /aim|beau|belle|joli|drole|histoire|vrai|verite|mens|ment|trop|croi|pens|trouv/, ok: true, lines: [G('Je prends ça pour un compliment. Je prends tout pour un compliment.', 'Das nehme ich als Kompliment. Ich nehme alles als Kompliment.', 'I’ll take that as a compliment. I take everything as a compliment.', 'fier')] },
      ],
      other: [G('Continue, je t’écoute. C’est rare, profites-en.', 'Weiter, ich höre dir zu. Das ist selten, nutz es aus.', 'Go on, I’m listening. It’s rare, make the most of it.', 'neutre')],
    },
    {
      do: 'free', talk: ['gus-901', 2], keep: 'enfance',
      lines: [G('Et toi, quand tu étais enfant, tu inventais quoi ?', 'Und du, was hast du als Kind so erfunden?', 'And you, what did you make up when you were a child?', 'malice', 'reflechit')],
      goal: n('Erzähl ihm, was du als Kind behauptet hast. Oder warum du nicht lügen konntest.', 'Tell him what you claimed as a child. Or why you couldn’t lie.'),
      help: t('Je disais toujours que le chien avait mangé mes devoirs.', 'Ich habe immer gesagt, der Hund hätte meine Hausaufgaben gefressen.', 'I always said the dog had eaten my homework.'), extra: ['est'],
      hears: [
        { id: 'enfance', kw: /enfant|petit|disais|inventais|racontais|mentais|mere|pere|parents|chien|chat|ecole|devoirs|frere|soeur|ami|jamais|toujours|souvent/, ok: true, lines: [G('Tu vois ? Toi aussi, tu as du talent.', 'Siehst du? Du hast auch Talent.', 'You see? You have talent too.', 'joie')] },
      ],
      other: [G('Mystère… J’adore. Mais raconte-moi un vrai souvenir !', 'Geheimnisvoll … Herrlich. Aber erzähl mir eine echte Erinnerung!', 'Mysterious… I love it. But tell me a real memory!', 'malice')],
    },
    {
      do: 'choice', key: 'serment',
      lines: [G('Bon. Il me faut une règle, sinon Lila ne me laissera jamais faire.', 'Gut. Ich brauche eine Regel, sonst lässt Lila mich das nie machen.', 'Right. I need a rule, or Lila will never let me do it.', 'fatigue')],
      ask: n('Welche Regel gibst du ihm?', 'Which rule do you give him?'),
      options: [
        { id: 'cafe', ...t('À chaque mensonge, tu me dois un café.', 'Für jede Lüge schuldest du mir einen Kaffee.', 'For every lie you owe me a coffee.'), re: [G('Un café par mensonge ? Margaux va devenir riche.', 'Ein Kaffee pro Lüge? Margaux wird reich.', 'A coffee per lie? Margaux is going to be rich.', 'panique')] },
        { id: 'un', ...t('Un mensonge par jour, pas un de plus.', 'Eine Lüge am Tag, keine mehr.', 'One lie a day, and not one more.'), re: [G('Un seul ? Alors je vais le choisir avec amour.', 'Nur eine? Dann suche ich sie mit Liebe aus.', 'Only one? Then I’ll choose it with love.', 'amour')] },
      ],
    },
    { do: 'clue', obj: 'programme', name: t('Le programme du ballet', 'Das Programm vom Ballett', 'The ballet programme') },
    {
      do: 'bet', key: 'chapeau', obj: null,
      lines: [G('Non, ne regarde pas le monsieur au chapeau. Celui-là, il n’a rien à dire.', 'Nein, sieh nicht den Herrn mit dem Hut an. Der hat nichts zu sagen.', 'No, don’t look at the gentleman with the hat. That one has nothing to say.', 'panique')],
      ask: n('Wer ist wohl der Mann, über den er nicht spricht?', 'Who might the man be that he won’t talk about?'),
      options: [
        { id: 'voleur', ...t('Un voleur', 'Ein Dieb', 'A thief') },
        { id: 'heros', ...t('Un vrai héros', 'Ein echter Held', 'A real hero') },
        { id: 'honnete', ...t('Le seul qui n’a jamais menti', 'Der Einzige, der nie gelogen hat', 'The only one who never lied') },
      ],
    },
  ],
  hook: G('Demain, l’Empereur. Un homme immense. Enfin, ça dépend de qui raconte.', 'Morgen der Kaiser. Ein riesiger Mann. Na ja, kommt darauf an, wer erzählt.', 'Tomorrow, the Emperor. An enormous man. Well, it depends on who’s telling the story.', 'malice', 'signature'),
};

const soir2: Day = {
  n: 902, voix: 32, porte: 'gus', soir: 2, day: t('deuxième soir', 'zweiter Abend', 'second evening'),
  title: t('Un mètre soixante-neuf', 'Ein Meter neunundsechzig', 'One metre sixty-nine'),
  cover: { shot: CHEZ_LUI, line: G('Chut ! L’Empereur nous regarde.', 'Pst! Der Kaiser sieht uns an.', 'Shh! The Emperor is watching us.', 'malice', 'montre') },
  learn: {
    rules: ['FR2_A21_COMPARATIVE', 'FR2_B11_NARRATION'],
    words: [
      { fr: 'mesurer', de: 'messen, groß sein', en: 'to measure, to be … tall', line: 'Il mesurait un mètre soixante-neuf. J’ai vérifié.', form: 'mesurait' },
      { fr: 'la taille', de: 'die Größe', en: 'the height, the size', line: 'Sa taille ? Tout le monde se trompe depuis deux cents ans.' },
      { fr: 'se moquer de', de: 'sich lustig machen über', en: 'to make fun of', line: 'Les Anglais se moquaient de lui dans leurs journaux.', form: 'moquaient' },
      { fr: 's’échapper', de: 'fliehen, entkommen', en: 'to escape', line: 'Il s’est échappé d’une île, et il a repris le pouvoir.', form: 'échappé' },
      { fr: 'la moyenne', de: 'der Durchschnitt', en: 'the average', line: 'Pour l’époque, il était même un peu plus grand que la moyenne.' },
      { fr: 'rétrécir', de: 'schrumpfen, einlaufen', en: 'to shrink', line: 'Vous me flattez. Moi, je rétrécis. Lui, il grandit à chaque livre.', form: 'rétrécis' },
    ],
  },
  end: CHEZ_LUI,
  steps: [
    {
      do: 'when', key: 'serment', is: 'cafe',
      then: [{ do: 'lines', shot: CHEZ_LUI, lines: [G('Trois mensonges depuis hier soir, trois cafés. Je note tout, j’ai de l’honneur.', 'Drei Lügen seit gestern Abend, drei Kaffee. Ich schreibe alles auf, ich habe Ehre.', 'Three lies since last night, three coffees. I write everything down, I have my honour.', 'fatigue')] }],
      else: [{ do: 'lines', shot: CHEZ_LUI, lines: [G('Mon mensonge du jour est prêt. Je l’ai repassé comme une chemise.', 'Meine Lüge des Tages ist fertig. Ich habe sie gebügelt wie ein Hemd.', 'My lie of the day is ready. I’ve ironed it like a shirt.', 'fier')] }],
    },
    {
      do: 'say',
      lines: [G('Voici Augustin, mon ancêtre. C’est lui qui portait le chapeau de l’Empereur.', 'Das ist Augustin, mein Vorfahr. Er war es, der den Hut des Kaisers trug.', 'This is Augustin, my ancestor. He was the one who carried the Emperor’s hat.', 'fier', 'montre')],
      goal: n('Frag nach, wie genau er ihn trug.', 'Ask how exactly he carried it.'),
      options: [
        { ...t('Il le portait sur la tête ou à la main ?', 'Trug er ihn auf dem Kopf oder in der Hand?', 'Did he wear it or carry it in his hand?'), ok: true, re: [G('Les deux. L’Empereur avait beaucoup de chapeaux.', 'Beides. Der Kaiser hatte viele Hüte.', 'Both. The Emperor had a lot of hats.', 'malice')] },
        { ...t('Et l’Empereur portait Augustin ?', 'Und der Kaiser trug Augustin?', 'And the Emperor carried Augustin?'), re: [G('Seulement les jours de pluie.', 'Nur an Regentagen.', 'Only on rainy days.', 'fier')] },
        { ...t('Il est où, ce chapeau ?', 'Wo ist er denn, dieser Hut?', 'Where is it, this hat?'), re: [G('Quelqu’un s’est assis dessus en 1815. On ne dit pas qui.', '1815 hat sich jemand draufgesetzt. Man sagt nicht, wer.', 'Somebody sat on it in 1815. We don’t say who.', 'panique')] },
      ],
    },
    {
      do: 'hear',
      line: G('Sa taille ? Tout le monde se trompe depuis deux cents ans.', 'Seine Größe? Da irren sich alle seit zweihundert Jahren.', 'His height? Everybody has been getting it wrong for two hundred years.', 'malice'),
      ok: n('Fast alle glauben etwas Falsches darüber, wie groß er war.', 'Almost everybody believes something false about how tall he was.'),
      not: [n('Niemand weiß, wie groß er war.', 'Nobody knows how tall he was.'), n('Er hat sich zweihundert Mal geirrt.', 'He was wrong two hundred times.')],
    },
    {
      do: 'prep', coach: 'gus',
      lines: [G('On s’échauffe encore. Un empereur n’attend pas.', 'Wir wärmen uns wieder auf. Ein Kaiser wartet nicht.', 'We warm up again. An emperor doesn’t wait.', 'neutre', 'montre')],
      after: [G('Tu progresses plus vite que son armée.', 'Du kommst schneller voran als seine Armee.', 'You’re advancing faster than his army.', 'joie', 'bravo')],
    },
    {
      do: 'vrai', oui: VRAI, non: GUS_,
      lines: [G('Le tribunal est ouvert. Vrai, ou Gus ?', 'Das Gericht ist eröffnet. Wahr oder Gus?', 'The court is in session. True, or Gus?', 'fier')],
      items: [
        { ...G('Napoléon était beaucoup plus petit que les autres Français.', 'Napoleon war viel kleiner als die anderen Franzosen.', 'Napoléon was much shorter than other Frenchmen.'), vrai: false, why: n('Er maß etwa 1,69 m. Das war damals eher groß.', 'He was about 1.69 m. In those days that was rather tall.') },
        { ...G('Il s’est couronné lui-même, devant le pape.', 'Er hat sich selbst gekrönt, vor den Augen des Papstes.', 'He crowned himself, in front of the pope.'), vrai: true, why: n('Notre-Dame, 2. Dezember 1804. Der Papst durfte zusehen.', 'Notre-Dame, 2 December 1804. The pope was allowed to watch.') },
        { ...G('Il cachait un sandwich dans sa veste.', 'Er versteckte ein Sandwich in seiner Weste.', 'He hid a sandwich in his waistcoat.', 'fier'), vrai: false, why: n('Die Hand in der Weste galt auf Porträts einfach als vornehm.', 'A hand in the waistcoat was simply thought elegant in portraits.') },
        { ...G('Il s’est échappé d’une île, et il a repris le pouvoir.', 'Er ist von einer Insel geflohen und kam wieder an die Macht.', 'He escaped from an island and took power again.'), vrai: true, why: n('Elba, Februar 1815. Danach hielt er sich noch rund hundert Tage.', 'Elba, February 1815. After that he lasted about a hundred days.') },
        { ...G('Il a vendu la Louisiane aux Américains.', 'Er hat Louisiana an die Amerikaner verkauft.', 'He sold Louisiana to the Americans.'), vrai: true, why: n('1803, für 15 Millionen Dollar. Die USA wurden dadurch doppelt so groß.', 'In 1803, for 15 million dollars. It doubled the size of the United States.') },
      ],
      source: { name: 'napoleon.org', url: 'https://www.napoleon.org/histoire-des-2-empires/articles/la-taille-de-napoleon' },
      after: [G('Le sandwich, j’y tenais beaucoup.', 'An dem Sandwich hing ich sehr.', 'I was very attached to the sandwich.', 'fatigue')],
    },
    {
      do: 'say',
      shot: { set: 'lac', cast: [{ who: 'marchand', x: 290 }] },
      lines: [M('Vous me dérangez un dimanche pour une question de centimètres ?', 'Sie stören mich wegen einer Frage nach Zentimetern?', 'You’re disturbing me over a question of centimetres?', 'surprise')],
      goal: n('Bleib höflich und frag ihn nach der Größe des Kaisers.', 'Stay polite and ask him how tall the Emperor was.'),
      options: [
        { ...t('Vous savez combien mesurait Napoléon ?', 'Wissen Sie, wie groß Napoleon war?', 'Do you know how tall Napoléon was?'), ok: true, re: [M('L’Empereur, ou le canard ? Soyons précis.', 'Der Kaiser oder die Ente? Seien wir genau.', 'The Emperor, or the duck? Let’s be precise.', 'neutre')] },
        { ...t('Il était vraiment tout petit, non ?', 'Er war wirklich ganz klein, oder?', 'He was really tiny, wasn’t he?'), re: [M('Le canard, oui. L’Empereur, non.', 'Die Ente, ja. Der Kaiser, nein.', 'The duck, yes. The Emperor, no.', 'malice')] },
        { ...t('Vous l’avez connu ?', 'Haben Sie ihn gekannt?', 'Did you know him?'), re: [M('Je suis vieux, mais pas à ce point.', 'Ich bin alt, aber nicht so alt.', 'I am old, but not that old.', 'surprise')] },
      ],
    },
    {
      do: 'gap',
      lines: [M('Il mesurait un mètre soixante-neuf. J’ai vérifié.', 'Er war ein Meter neunundsechzig groß. Ich habe nachgesehen.', 'He was one metre sixty-nine. I checked.', 'fier')],
      a: 'Il était', w: 'aussi', b: 'grand que vous, alors.', not: ['autant', 'comme'],
      tr: n('Dann war er so groß wie Sie.', 'So he was as tall as you.'),
      tip: tip('*aussi* grand *que*', 'Gleich groß: aussi + Adjektiv + que. autant steht bei Nomen und Verben.', 'Equally tall: aussi + adjective + que. autant goes with nouns and verbs.'),
      after: [M('Vous me flattez. Moi, je rétrécis. Lui, il grandit à chaque livre.', 'Sie schmeicheln mir. Ich schrumpfe. Er wächst mit jedem Buch.', 'You flatter me. I’m shrinking. He grows with every book.', 'malice')],
    },
    {
      do: 'write',
      line: M('Les Anglais se moquaient de lui dans leurs journaux.', 'Die Engländer machten sich in ihren Zeitungen über ihn lustig.', 'The English made fun of him in their newspapers.', 'neutre'),
      extra: ['leur', 'avec'],
      tip: tip('se moquer *de* lui', 'Man macht sich „von“ jemandem lustig: de.', 'You make fun “of” somebody: de.'),
    },
    {
      do: 'pick',
      ask: n('Warum glauben bis heute so viele, er sei klein gewesen?', 'Why do so many people still believe he was short?'),
      ok: n('Weil die Gegner ihn klein gezeichnet haben', 'Because his enemies drew him small'),
      not: [n('Weil sein Hut zu groß war', 'Because his hat was too big'), n('Weil er sich selbst kleiner gemacht hat', 'Because he made himself out to be shorter')],
    },
    {
      do: 'build',
      goal: n('Fass zusammen: Er war größer als sein Ruf.', 'Sum it up: he was taller than his reputation.'),
      fr: 'Il était plus grand que sa réputation.', extra: ['comme', 'son'],
      tip: tip('plus grand *que*', 'Vergleiche gehen mit que, nie mit comme.', 'Comparisons go with que, never with comme.'),
      after: [M('Retenez cette phrase. Elle marche pour beaucoup de gens.', 'Merken Sie sich diesen Satz. Er passt auf viele Menschen.', 'Remember that sentence. It works for a lot of people.', 'emu')],
    },
    {
      do: 'free', talk: ['marchand-902', 0],
      lines: [M('Votre ami exagère toujours. Pourquoi, d’après vous ?', 'Ihr Freund übertreibt immer. Warum, was meinen Sie?', 'Your friend always exaggerates. Why, do you think?', 'neutre', 'reflechit')],
      goal: n('Sag ihm, warum Gus deiner Meinung nach immer übertreibt.', 'Tell him why you think Gus always exaggerates.'),
      help: t('Je crois qu’il a peur d’être ordinaire.', 'Ich glaube, er hat Angst, gewöhnlich zu sein.', 'I think he’s afraid of being ordinary.'), extra: ['est'],
      hears: [
        { id: 'peur', kw: /peur|ordinaire|seul|triste|timide|honte|confiance|important/, ok: true, lines: [M('C’est possible. On se cache souvent derrière un grand chapeau.', 'Gut möglich. Man versteckt sich oft hinter einem großen Hut.', 'That’s possible. People often hide behind a big hat.', 'emu')] },
        { id: 'plaisir', kw: /aime|drole|rire|plaisir|amus|theatre|histoire|gens|fait|faire|veut|parce/, ok: true, lines: [M('Au moins, avec lui, le dimanche passe plus vite.', 'Wenigstens vergeht mit ihm der Sonntag schneller.', 'At least, with him, Sundays go by faster.', 'joie')] },
      ],
      other: [M('Je ne vous suis pas. Dites-le plus simplement.', 'Da komme ich nicht mit. Sagen Sie es einfacher.', 'I don’t follow. Say it more simply.', 'surprise')],
    },
    {
      do: 'free', talk: ['marchand-902', 1],
      lines: [M('Moi, pendant trois ans, j’ai menti à une seule personne. À moi.', 'Ich habe drei Jahre lang nur einen Menschen belogen. Mich.', 'For three years I lied to only one person. Myself.', 'emu')],
      goal: n('Frag ihn, was er sich selbst erzählt hat.', 'Ask him what he told himself.'),
      help: t('Qu’est-ce que vous vous êtes raconté ?', 'Was haben Sie sich denn erzählt?', 'What did you tell yourself?'), extra: ['avez'],
      hears: [
        { id: 'quoi', kw: /raconte|dit|disiez|quoi|menti|mensonge|pourquoi|comment|odile|quel/, ok: true, lines: [M('Que je n’étais pas triste. Avec une très bonne grammaire.', 'Dass ich nicht traurig bin. Mit sehr guter Grammatik.', 'That I wasn’t sad. With very good grammar.', 'emu')] },
      ],
      other: [M('Ce n’est pas une question. Posez-moi une question.', 'Das ist keine Frage. Stellen Sie mir eine Frage.', 'That isn’t a question. Ask me a question.', 'malice')],
    },
    {
      do: 'free', talk: ['marchand-902', 2], keep: 'admire',
      lines: [M('Et dans votre famille, qui admirez-vous ?', 'Und in Ihrer Familie, wen bewundern Sie da?', 'And in your family, whom do you admire?', 'neutre', 'reflechit')],
      goal: n('Erzähl ihm, wen du bewunderst und warum.', 'Tell him whom you admire, and why.'),
      help: t('J’admire ma grand-mère, parce qu’elle disait toujours la vérité.', 'Ich bewundere meine Großmutter, weil sie immer die Wahrheit gesagt hat.', 'I admire my grandmother because she always told the truth.'), extra: ['mon'],
      hears: [
        { id: 'admire', kw: /admir|mere|pere|soeur|frere|oncle|tante|parents|famille|parce|personne|cousin|fille|fils/, ok: true, lines: [M('Voilà un portrait. Sans cadre, sans chapeau, et ressemblant.', 'Das ist ein Porträt. Ohne Rahmen, ohne Hut, und gut getroffen.', 'Now that is a portrait. No frame, no hat, and a good likeness.', 'joie')] },
      ],
      other: [M('Je voulais dire : quelqu’un de chez vous. Racontez.', 'Ich meinte: jemanden bei Ihnen zu Hause. Erzählen Sie.', 'I meant: somebody from your own home. Tell me.', 'neutre')],
      after: [M('Racontez ça à Gus. Il en a plus besoin que moi.', 'Erzählen Sie das Gus. Er braucht es mehr als ich.', 'Tell Gus that. He needs it more than I do.', 'emu')],
    },
    {
      do: 'find', obj: 'toise', shot: CHEZ_LUI,
      lines: [G('Pour l’époque, il était même un peu plus grand que la moyenne.', 'Für die damalige Zeit war er sogar etwas größer als der Durchschnitt.', 'For his time he was even a little taller than average.', 'surprise')],
      ask: G('J’ai tout noté. Montre-moi l’Empereur !', 'Ich habe alles aufgeschrieben. Zeig mir den Kaiser!', 'I’ve written it all down. Show me the Emperor!', 'joie'),
      ok: 'empereur',
      miss: {
        canard: G('Ça, c’est l’autre Napoléon. Trente-huit centimètres de colère.', 'Das ist der andere Napoleon. Achtunddreißig Zentimeter Wut.', 'That’s the other Napoléon. Thirty-eight centimetres of rage.', 'malice'),
        gus: G('Ça, c’est moi. Avec le chapeau. Et les chaussures. Et l’ambition.', 'Das bin ich. Mit Hut. Und Schuhen. Und Ehrgeiz.', 'That’s me. With the hat. And the shoes. And the ambition.', 'fier'),
        moyenne: G('Ça, c’est la moyenne. Personne ne veut être la moyenne.', 'Das ist der Durchschnitt. Niemand will der Durchschnitt sein.', 'That’s the average. Nobody wants to be the average.', 'fatigue'),
      },
    },
    { do: 'clue', name: t('Le mur des tailles', 'Die Messlatte', 'The height chart') },
  ],
  hook: G('Demain, je te présente l’homme qui a vendu la tour Eiffel. Et ce n’est même pas un mensonge.', 'Morgen stelle ich dir den Mann vor, der den Eiffelturm verkauft hat. Und das ist nicht mal gelogen.', 'Tomorrow I’ll introduce you to the man who sold the Eiffel Tower. And that’s not even a lie.', 'malice', 'signature'),
};

const REDACTION: Shot = { set: 'redaction', night: true, cast: [{ who: 'gus', x: 210 }, { who: 'romy', x: 370 }] };
const soir3: Day = {
  n: 903, voix: 33, porte: 'gus', soir: 3, day: t('troisième soir', 'dritter Abend', 'third evening'),
  title: t('Tour Eiffel, bon état', 'Eiffelturm, gut erhalten', 'Eiffel Tower, good condition'),
  cover: { shot: REDACTION, line: G('Pour une fois que je dis la vérité, personne ne me croit !', 'Da sage ich ein Mal die Wahrheit, und keiner glaubt mir!', 'The one time I tell the truth, nobody believes me!', 'panique') },
  learn: {
    rules: ['FR2_B11_DONT', 'FR2_A21_SUPERLATIVE'],
    words: [
      { fr: 'l’escroc', de: 'der Betrüger', en: 'the con man', line: 'D’accord, c’était un escroc. Mais quel costume !' },
      { fr: 'la ferraille', de: 'der Schrott', en: 'scrap metal', line: 'Il l’a vendue à un marchand de ferraille, dans un hôtel de luxe.' },
      { fr: 'démonter', de: 'abbauen', en: 'to take down, to dismantle', line: 'On devait la démonter au bout de vingt ans. C’est la radio qui l’a sauvée.' },
      { fr: 'trier', de: 'sortieren, aussortieren', en: 'to sort', line: 'Tout le reste, on le trie. À toi : vrai, ou Gus ?', form: 'trie' },
      { fr: 'vérifier', de: 'überprüfen', en: 'to check', line: 'Chez nous, on vérifie tout deux fois.', form: 'vérifie' },
      { fr: 'clocher', de: 'faul sein, nicht stimmen', en: 'to be not quite right', line: 'Gus a trouvé ça « dans sa famille ». Qu’est-ce qui cloche ?', form: 'cloche' },
    ],
  },
  end: { set: 'redaction', night: true, cast: [{ who: 'romy', x: 360 }] },
  steps: [
    {
      do: 'when', key: 'serment', is: 'cafe',
      then: [{ do: 'lines', shot: REDACTION, lines: [G('Je te dois cinq cafés. Margaux m’a ouvert un compte.', 'Ich schulde dir fünf Kaffee. Margaux hat mir ein Konto eröffnet.', 'I owe you five coffees. Margaux has opened an account for me.', 'fatigue')] }],
      else: [{ do: 'lines', shot: REDACTION, lines: [G('Aujourd’hui, je n’ai même pas utilisé mon mensonge. Note-le.', 'Heute habe ich meine Lüge nicht mal gebraucht. Schreib das auf.', 'Today I haven’t even used my lie. Write that down.', 'fier')] }],
    },
    {
      do: 'say',
      lines: [
        R('Gus dit que quelqu’un a vendu la tour Eiffel. J’ai ri pendant dix minutes.', 'Gus sagt, jemand hat den Eiffelturm verkauft. Ich habe zehn Minuten gelacht.', 'Gus says somebody sold the Eiffel Tower. I laughed for ten minutes.', 'joie'),
        G('Pour une fois que je dis la vérité, personne ne me croit !', 'Da sage ich ein Mal die Wahrheit, und keiner glaubt mir!', 'The one time I tell the truth, nobody believes me!', 'panique'),
      ],
      goal: n('Schlag vor, es einfach nachzuprüfen.', 'Suggest simply checking it.'),
      options: [
        { ...t('Et si on cherchait dans les vieux journaux ?', 'Und wenn wir in den alten Zeitungen suchen?', 'What if we looked in the old newspapers?'), ok: true, re: [R('Chez nous, on vérifie tout deux fois.', 'Bei uns wird alles zweimal geprüft.', 'Here we check everything twice.', 'malice', 'montre')] },
        { ...t('Elle coûtait combien, la tour ?', 'Was hat er denn gekostet, der Turm?', 'How much was the tower?'), re: [G('Trop cher. Et elle ne rentre pas dans l’ascenseur.', 'Zu viel. Und er passt nicht in den Aufzug.', 'Too much. And it doesn’t fit in the lift.', 'malice')] },
        { ...t('Et moi, je peux acheter le Louvre ?', 'Und ich, kann ich den Louvre kaufen?', 'And me, can I buy the Louvre?'), re: [G('Le Louvre… Ne plaisante pas avec le Louvre. Pas chez nous.', 'Der Louvre … Mach keine Witze über den Louvre. Nicht bei uns.', 'The Louvre… Don’t joke about the Louvre. Not in our family.', 'emu')] },
      ],
    },
    {
      do: 'hear',
      line: R('On devait la démonter au bout de vingt ans. C’est la radio qui l’a sauvée.', 'Man wollte ihn nach zwanzig Jahren abbauen. Gerettet hat ihn das Radio.', 'It was supposed to be taken down after twenty years. It was radio that saved it.', 'neutre'),
      ok: n('Der Turm steht noch, weil man ihn als Antenne brauchte.', 'The tower is still there because it was needed as an antenna.'),
      not: [n('Nach zwanzig Jahren wurde der Turm neu gebaut.', 'After twenty years the tower was rebuilt.'), n('Das Radio wollte den Turm abbauen lassen.', 'The radio wanted the tower taken down.')],
    },
    {
      do: 'prep', coach: 'romy',
      lines: [R('Pendant que j’ouvre les archives, entraîne-toi. Une bonne enquête, ça se prépare.', 'Während ich das Archiv öffne, trainier du. Eine gute Recherche will vorbereitet sein.', 'While I open the archives, you practise. A good investigation needs preparation.', 'neutre', 'montre')],
      after: [R('Impeccable. Je te garde pour l’édition du soir.', 'Tadellos. Dich behalte ich für die Abendausgabe.', 'Spotless. I’m keeping you for the evening edition.', 'joie', 'bravo')],
    },
    {
      do: 'gap', who: 'gus',
      lines: [R('J’ai quelque chose ! 1925. Un certain Victor Lustig.', 'Ich habe etwas! 1925. Ein gewisser Victor Lustig.', 'I’ve got something! 1925. A certain Victor Lustig.', 'surprise', 'montre')],
      a: 'C’est l’homme', w: 'dont', b: 'je t’ai parlé !', not: ['que', 'qui'],
      tr: n('Das ist der Mann, von dem ich dir erzählt habe!', 'That’s the man I told you about!'),
      tip: tip('l’homme *dont* je parle', 'parler de + jemand: aus de wird dont.', 'parler de + somebody: de turns into dont.'),
      after: [
        R('Il l’a vendue à un marchand de ferraille, dans un hôtel de luxe.', 'Er hat ihn einem Schrotthändler verkauft, in einem Luxushotel.', 'He sold it to a scrap dealer, in a luxury hotel.', 'surprise'),
        G('D’accord, c’était un escroc. Mais quel costume !', 'Na gut, er war ein Betrüger. Aber was für ein Anzug!', 'All right, he was a con man. But what a suit!', 'amour'),
      ],
    },
    {
      do: 'vrai', oui: VRAI, non: GUS_,
      lines: [R('Tout le reste, on le trie. À toi : vrai, ou Gus ?', 'Den Rest sortieren wir. Du bist dran: wahr oder Gus?', 'The rest, we sort. Over to you: true, or Gus?', 'malice')],
      items: [
        { ...G('Des artistes célèbres ont protesté contre la tour.', 'Berühmte Künstler haben gegen den Turm protestiert.', 'Famous artists protested against the tower.'), vrai: true, why: n('Februar 1887, noch bevor sie stand. Auch Maupassant unterschrieb.', 'February 1887, before it was even built. Maupassant signed too.') },
        { ...G('Au départ, elle devait aller à Marseille, mais le train était complet.', 'Eigentlich sollte er nach Marseille, aber der Zug war voll.', 'Originally it was meant for Marseille, but the train was full.', 'fier'), vrai: false, why: n('Gebaut wurde er für die Weltausstellung 1889 in Paris.', 'It was built for the 1889 World’s Fair in Paris.') },
        { ...G('En été, la tour est un peu plus haute qu’en hiver.', 'Im Sommer ist der Turm etwas höher als im Winter.', 'In summer the tower is a little taller than in winter.'), vrai: true, why: n('Eisen dehnt sich in der Wärme aus. Es sind ein paar Zentimeter.', 'Iron expands in the heat. It’s a few centimetres.') },
        { ...G('Mon ancêtre l’a repeinte tout seul, en un week-end.', 'Mein Vorfahr hat ihn ganz allein gestrichen, an einem Wochenende.', 'My ancestor repainted it all by himself, in one weekend.', 'fier'), vrai: false, why: n('Ein neuer Anstrich dauert viele Monate, mit Dutzenden von Malern.', 'A new coat of paint takes many months and dozens of painters.') },
        { ...G('Un homme a vraiment vendu la tour Eiffel.', 'Ein Mann hat den Eiffelturm wirklich verkauft.', 'A man really did sell the Eiffel Tower.'), vrai: true, why: n('1925 gab sich Victor Lustig als hoher Beamter aus. Der Käufer schwieg vor Scham.', 'In 1925 Victor Lustig passed himself off as a senior official. The buyer was too ashamed to talk.') },
      ],
      source: { name: 'toureiffel.paris', url: 'https://www.toureiffel.paris/en/news/history-and-culture/who-sold-eiffel-tower' },
      after: [R('Trois vérités sur cinq, Gus. C’est ton record.', 'Drei Wahrheiten von fünf, Gus. Das ist dein Rekord.', 'Three truths out of five, Gus. That’s your record.', 'joie', 'bravo')],
    },
    {
      do: 'write',
      lines: [V('Et l’acheteur ? Il n’est pas allé voir la police ?', 'Und der Käufer? Ist er nicht zur Polizei gegangen?', 'And the buyer? Didn’t he go to the police?')],
      line: R('Il a eu honte, alors il n’a rien dit.', 'Er hat sich geschämt, also hat er nichts gesagt.', 'He was ashamed, so he said nothing.', 'emu'),
      extra: ['donc', 'quelque'],
      tip: tip('il *a eu* honte', 'avoir honte, und zwar in diesem Moment: Passé composé.', 'avoir honte, and at that very moment: passé composé.'),
    },
    {
      do: 'find', obj: 'vente',
      ask: R('Gus a trouvé ça « dans sa famille ». Qu’est-ce qui cloche ?', 'Das hat Gus „in seiner Familie“ gefunden. Was ist da faul?', 'Gus found this “in his family”. What’s wrong with it?', 'malice'),
      ok: 'signature',
      miss: {
        annee: R('1925, c’est la bonne année. Descends un peu.', '1925 ist das richtige Jahr. Geh ein Stück tiefer.', '1925 is the right year. Go down a bit.', 'neutre'),
        poids: R('Sept mille trois cents tonnes de fer : ça, c’est exact.', 'Siebentausenddreihundert Tonnen Eisen: Das stimmt genau.', 'Seven thousand three hundred tons of iron: that’s exact.', 'surprise'),
        tampon: R('Le tampon est très joli. Lis plutôt ce qui est écrit dessous.', 'Der Stempel ist sehr hübsch. Lies lieber, was darunter steht.', 'The stamp is very pretty. Read what’s written below it instead.', 'neutre'),
      },
      after: [R('« Signé : le vrai ministre. » Un vrai ministre n’écrit jamais ça.', '„Gezeichnet: der echte Minister.“ So etwas schreibt ein echter Minister nie.', '“Signed: the real minister.” A real minister never writes that.', 'malice')],
    },
    {
      do: 'build', obj: null,
      goal: n('Sag zu Gus: Das ist deine beste Geschichte, und sie ist wahr.', 'Say to Gus: that’s your best story, and it’s true.'),
      fr: 'C’est ta meilleure histoire, et elle est vraie.', extra: ['mieux', 'vrai'],
      tip: tip('ta *meilleure* histoire', 'Beim Nomen: bonne → meilleure. mieux gehört zum Verb.', 'With a noun: bonne → meilleure. mieux goes with the verb.'),
    },
    {
      do: 'free', talk: ['gus-903', 0],
      lines: [G('Vraie, oui. Et mon ancêtre n’était même pas là. C’est injuste.', 'Wahr, ja. Und mein Vorfahr war nicht mal dabei. Das ist ungerecht.', 'True, yes. And my ancestor wasn’t even there. It’s unfair.', 'fatigue')],
      goal: n('Muntere ihn auf.', 'Cheer him up.'),
      help: t('Tu n’as pas besoin d’un ancêtre célèbre.', 'Du brauchst keinen berühmten Vorfahren.', 'You don’t need a famous ancestor.'), extra: ['une'],
      hears: [
        { id: 'courage', kw: /besoin|grave|import|ancetre|celebre|histoire|toi|bien|drole|raconte|triste|aim|courage|tant pis/, ok: true, lines: [G('C’est gentil. Répète-le demain, je risque de l’oublier.', 'Das ist lieb. Sag es morgen noch mal, sonst vergesse ich es.', 'That’s kind. Say it again tomorrow, I might forget it.', 'emu')] },
      ],
      other: [G('Je souffre, et tu me parles d’autre chose.', 'Ich leide, und du redest von etwas anderem.', 'I’m suffering, and you’re talking about something else.', 'fatigue')],
    },
    {
      do: 'free', talk: ['gus-903', 1],
      lines: [G('Mais vendredi, les enfants vont vouloir des héros.', 'Aber am Freitag werden die Kinder Helden wollen.', 'But on Friday the children will want heroes.', 'panique')],
      goal: n('Sag ihm, was Kinder deiner Meinung nach wirklich hören wollen.', 'Tell him what you think children really want to hear.'),
      help: t('Les enfants préfèrent les histoires vraies, même petites.', 'Kinder mögen lieber wahre Geschichten, auch kleine.', 'Children prefer true stories, even small ones.'), extra: ['vrai'],
      hears: [
        { id: 'vraies', kw: /vrai|verite|petit|simple|honnete|erreur|normal/, ok: true, lines: [G('Vraies et petites… Tu me demandes de chanter sans orchestre.', 'Wahr und klein … Da soll ich ja ohne Orchester singen.', 'True and small… You’re asking me to sing without an orchestra.', 'emu')] },
        { id: 'autre', kw: /enfant|veul|prefer|aim|rire|animaux|chevalier|roi|dragon|jeu|jouer|questions|histoire|gateau|bonbon/, ok: true, lines: [G('Tu as l’air de bien les connaître. Moi, ils me font peur.', 'Du scheinst sie gut zu kennen. Mir machen sie Angst.', 'You seem to know them well. They scare me.', 'panique')] },
      ],
      other: [G('Concentre-toi : vingt-quatre enfants, moi, et rien à dire.', 'Konzentrier dich: vierundzwanzig Kinder, ich, und nichts zu sagen.', 'Concentrate: twenty-four children, me, and nothing to say.', 'panique')],
    },
    {
      do: 'free', talk: ['gus-903', 2], keep: 'cru',
      lines: [G('Et toi, on t’a déjà fait croire n’importe quoi ?', 'Und dir, hat man dir schon mal irgendeinen Unsinn eingeredet?', 'And you, did anybody ever make you believe some nonsense?', 'malice', 'reflechit')],
      goal: n('Erzähl ihm, welchen Unsinn du mal geglaubt hast.', 'Tell him what nonsense you once believed.'),
      help: t('On m’a dit que la lune était en fromage, et je l’ai cru.', 'Man hat mir gesagt, der Mond sei aus Käse, und ich habe es geglaubt.', 'I was told the moon was made of cheese, and I believed it.'), extra: ['est'],
      hears: [
        { id: 'cru', kw: /cru|croyais|croire|dit|disait|raconte|lune|noel|pere|mere|frere|soeur|ami|jamais|oui|souris|petit/, ok: true, lines: [G('Moi, j’y croirais encore. C’est trop beau.', 'Ich würde es immer noch glauben. Es ist zu schön.', 'I’d still believe it. It’s too beautiful.', 'amour')] },
      ],
      other: [G('Allez, avoue. Un petit mensonge que tu as avalé tout rond.', 'Komm, gib es zu. Eine kleine Lüge, die du ganz geschluckt hast.', 'Come on, admit it. One little lie you swallowed whole.', 'malice')],
    },
    {
      do: 'say',
      lines: [R('Et le dernier portrait, chez toi ? Celui au chapeau melon ?', 'Und das letzte Porträt bei dir? Der mit der Melone?', 'And the last portrait at your place? The one with the bowler hat?', 'neutre')],
      goal: n('Gus wird still. Frag ihn, wer das ist.', 'Gus goes quiet. Ask him who it is.'),
      options: [
        { ...t('C’est qui, le monsieur au chapeau ?', 'Wer ist der Herr mit dem Hut?', 'Who is the gentleman with the hat?'), ok: true, re: [G('Personne. Un voisin. …Il est tard, bonne nuit.', 'Niemand. Ein Nachbar. … Es ist spät, gute Nacht.', 'Nobody. A neighbour. …It’s late, good night.', 'panique')] },
        { ...t('Il te ressemble, lui aussi.', 'Der sieht dir auch ähnlich.', 'He looks like you too.'), re: [G('Justement.', 'Eben.', 'Exactly.', 'emu')] },
        { ...t('C’est lui qui a acheté la tour ?', 'Hat der den Turm gekauft?', 'Is he the one who bought the tower?'), re: [G('Non. Ça, au moins, ça aurait été drôle.', 'Nein. Das wäre wenigstens lustig gewesen.', 'No. That, at least, would have been funny.', 'fatigue')] },
      ],
    },
    { do: 'clue', obj: 'vente', name: t('Le reçu du « vrai ministre »', 'Die Quittung vom „echten Minister“', 'The receipt from the “real minister”') },
  ],
  hook: R('Gus est parti sans finir sa phrase. Ça n’arrive jamais. Va le voir demain.', 'Gus ist gegangen, ohne seinen Satz zu beenden. Das passiert nie. Geh morgen zu ihm.', 'Gus left without finishing his sentence. That never happens. Go and see him tomorrow.', 'emu'),
};

const LA_NUIT: Shot = { set: 'cabinet', night: true, cast: [{ who: 'gus', x: 300 }] };
const soir4: Day = {
  n: 904, voix: 34, porte: 'gus', soir: 4, day: t('quatrième soir', 'vierter Abend', 'fourth evening'),
  title: t('Le monsieur au chapeau', 'Der Herr mit dem Hut', 'The gentleman with the hat'),
  cover: { shot: LA_NUIT, line: G('Ce soir, pas de mensonge. Assieds-toi.', 'Heute Abend keine Lügen. Setz dich.', 'No lies tonight. Sit down.', 'emu') },
  learn: {
    rules: ['FR2_B11_PLUS_QUE_PARFAIT', 'FR2_A22_IMPARFAIT'],
    words: [
      { fr: 'honnête', de: 'ehrlich', en: 'honest', line: 'Ils ont demandé à Auguste si son voisin était honnête.' },
      { fr: 'cacher', de: 'verstecken', en: 'to hide', line: 'Il l’avait cachée chez lui. Et son voisin, c’était Auguste.', form: 'cachée' },
      { fr: 'fouiller', de: 'durchsuchen', en: 'to search', line: 'La police est venue. Ils n’ont même pas fouillé la chambre.', form: 'fouillé' },
      { fr: 'le clou', de: 'der Nagel', en: 'the nail', line: '« Lui ? Il ne volerait pas un clou ! »' },
      { fr: 'remarquer', de: 'bemerken', en: 'to notice', line: 'Il avait vécu deux ans à côté d’elle sans rien remarquer.' },
      { fr: 'l’héritage', de: 'das Erbe', en: 'the inheritance', line: 'Merci. Un secret bien gardé, c’est aussi un héritage.' },
    ],
  },
  end: { set: 'cabinet', night: true, cast: [{ who: 'lila', x: 200 }, { who: 'gus', x: 360 }] },
  steps: [
    {
      do: 'find', shot: LA_NUIT,
      lines: [G('Tu es là. Bien. Ce soir, pas de mensonge, pas de café.', 'Du bist da. Gut. Heute Abend keine Lüge, kein Kaffee.', 'You’re here. Good. Tonight, no lies, no coffee.', 'fatigue')],
      ask: G('Montre-le-moi, toi. Celui au chapeau melon.', 'Zeig du ihn mir. Den mit der Melone.', 'You show him to me. The one with the bowler hat.', 'emu'),
      ok: 'monsieur',
      miss: {
        roi: G('Non. Les rois, c’est facile.', 'Nein. Könige sind leicht.', 'No. Kings are easy.', 'fatigue'),
        empereur: G('Pas lui. Lui, il supporte tout.', 'Nicht der. Der hält alles aus.', 'Not him. He can take anything.', 'fatigue'),
      },
      after: [
        G('Auguste, mon arrière-grand-père. Le seul dont j’ai une photo.', 'Auguste, mein Urgroßvater. Der Einzige, von dem ich ein Foto habe.', 'Auguste, my great-grandfather. The only one I have a photo of.', 'emu'),
        G('Je vais t’avouer quelque chose. Les autres, je les ai achetés aux puces.', 'Ich gestehe dir etwas. Die anderen habe ich auf dem Flohmarkt gekauft.', 'I’m going to confess something. The others, I bought at the flea market.', 'fatigue'),
      ],
    },
    {
      do: 'say',
      goal: n('Lach nicht. Frag nach Auguste.', 'Don’t laugh. Ask about Auguste.'),
      options: [
        { ...t('Et Auguste, qu’est-ce qu’il a fait ?', 'Und Auguste, was hat er gemacht?', 'And Auguste, what did he do?'), ok: true, re: [G('Rien. C’est bien ça, le problème.', 'Nichts. Genau das ist das Problem.', 'Nothing. That’s exactly the problem.', 'emu')] },
        { ...t('Je le savais depuis le début.', 'Das wusste ich von Anfang an.', 'I knew from the start.'), re: [G('Tout le monde le sait, et personne ne le dit. C’est gentil, au fond.', 'Alle wissen es, und keiner sagt es. Eigentlich ist das nett.', 'Everybody knows, and nobody says it. It’s kind, really.', 'emu')] },
        { ...t('Combien, la moustache du roi ?', 'Wie viel hat der Schnurrbart vom König gekostet?', 'How much was the king’s moustache?'), re: [G('Douze euros. Avec le cadre.', 'Zwölf Euro. Mit Rahmen.', 'Twelve euros. Frame included.', 'malice')] },
      ],
    },
    {
      do: 'prep', coach: 'gus',
      lines: [G('Attends, laisse-moi respirer. Entraîne-toi un peu, ça me calme.', 'Warte, lass mich durchatmen. Üb ein bisschen, das beruhigt mich.', 'Wait, let me catch my breath. Practise a little, it calms me.', 'fatigue')],
      after: [G('Bon. Derrière le cadre, il y a un vieux journal. Prends-le.', 'Gut. Hinter dem Rahmen steckt eine alte Zeitung. Nimm sie.', 'Right. Behind the frame there’s an old newspaper. Take it.', 'emu', 'montre')],
    },
    {
      do: 'find', obj: 'une',
      ask: G('Qu’est-ce qu’on avait retrouvé, ce jour-là ?', 'Was hatte man an dem Tag wiedergefunden?', 'What had been found that day?', 'emu'),
      ok: 'titre',
      miss: {
        date: G('Décembre 1913. On la cherchait depuis plus de deux ans.', 'Dezember 1913. Man suchte sie seit über zwei Jahren.', 'December 1913. They’d been looking for her for more than two years.', 'neutre'),
        photo: G('Elle sourit. Elle savait tout, elle.', 'Sie lächelt. Sie wusste alles.', 'She’s smiling. She knew everything.', 'malice'),
      },
    },
    {
      do: 'hear', obj: null,
      line: G('Un lundi, le musée était fermé. Un ouvrier est sorti avec elle, tout simplement.', 'An einem Montag war das Museum zu. Ein Arbeiter ging mit ihr hinaus, ganz einfach.', 'One Monday the museum was closed. A workman walked out with her, just like that.', 'neutre'),
      ok: n('Der Dieb hat das Bild am Schließtag einfach hinausgetragen.', 'The thief simply carried the picture out on the closing day.'),
      not: [n('Ein Arbeiter hat das Museum am Montag abgeschlossen.', 'A workman locked the museum on Monday.'), n('Das Bild ist verschwunden, als viele Besucher da waren.', 'The picture vanished when there were many visitors.')],
    },
    {
      do: 'gap',
      a: 'Et pendant deux ans, personne ne', w: 'savait', b: 'où elle était ?', not: ['connaissait', 'saurait'],
      tr: n('Und zwei Jahre lang wusste niemand, wo sie war?', 'And for two years nobody knew where she was?'),
      tip: tip('personne ne *savait*', 'Ein Zustand, der dauert: Imparfait. Tatsachen weiß man mit savoir.', 'A state that lasts: imperfect. Facts are known with savoir.'),
      after: [
        G('Personne. Elle était dans une chambre, à dix minutes d’ici.', 'Niemand. Sie war in einem Zimmer, zehn Minuten von hier.', 'Nobody. She was in a room, ten minutes from here.', 'emu'),
        G('Il l’avait cachée chez lui. Et son voisin, c’était Auguste.', 'Er hatte sie bei sich versteckt. Und sein Nachbar, das war Auguste.', 'He had hidden her at his place. And his neighbour was Auguste.', 'emu'),
      ],
    },
    {
      do: 'build',
      goal: n('Frag nach: Hatte er etwas gehört?', 'Ask: had he heard anything?'),
      fr: 'Il avait entendu quelque chose ?', extra: ['était', 'rien'],
      tip: tip('il *avait entendu*', 'Noch weiter zurück: Imparfait von avoir + Partizip.', 'Further back still: imperfect of avoir + participle.'),
      after: [
        G('La police est venue. Ils n’ont même pas fouillé la chambre.', 'Die Polizei kam. Sie haben das Zimmer nicht einmal durchsucht.', 'The police came. They didn’t even search the room.', 'surprise'),
        G('Ils ont demandé à Auguste si son voisin était honnête.', 'Sie haben Auguste gefragt, ob sein Nachbar ehrlich ist.', 'They asked Auguste whether his neighbour was honest.', 'emu'),
      ],
    },
    {
      do: 'write',
      line: G('« Lui ? Il ne volerait pas un clou ! »', '„Der? Der würde keinen Nagel stehlen!“', '“Him? He wouldn’t steal a nail!”', 'emu'),
      extra: ['volait', 'le'],
      tip: tip('il ne *volerait* pas', 'Was er nie tun würde: Conditionnel.', 'What he would never do: conditional.'),
      after: [
        G('Il y croyait vraiment. Et la Joconde était derrière le mur.', 'Er glaubte das wirklich. Und die Mona Lisa war hinter der Wand.', 'He really believed it. And the Mona Lisa was behind the wall.', 'emu'),
        G('Il avait vécu deux ans à côté d’elle sans rien remarquer.', 'Er hatte zwei Jahre neben ihr gelebt und nichts bemerkt.', 'He had lived next to her for two years without noticing a thing.', 'fatigue'),
        G('Après, tout le quartier a ri. Jusqu’à sa mort.', 'Danach lachte das ganze Viertel. Bis zu seinem Tod.', 'After that the whole neighbourhood laughed. Until he died.', 'emu'),
      ],
    },
    {
      do: 'pick',
      ask: n('Warum erfindet Gus Helden für seine Familie?', 'Why does Gus make up heroes for his family?'),
      ok: n('Weil der Einzige, der ehrlich war, ausgelacht wurde', 'Because the only honest one was laughed at'),
      not: [n('Weil Auguste das Bild gestohlen hatte', 'Because Auguste had stolen the picture'), n('Weil Auguste die Polizei belogen hatte', 'Because Auguste had lied to the police')],
    },
    {
      do: 'when', key: 'chapeau', is: 'honnete',
      then: [{ do: 'lines', lines: [G('Tu l’avais deviné dès le premier soir. Le seul qui n’a jamais menti.', 'Du hattest es schon am ersten Abend erraten. Der Einzige, der nie gelogen hat.', 'You guessed it on the very first evening. The only one who never lied.', 'emu')] }],
      else: [{ do: 'lines', lines: [G('Ni un voleur, ni un héros. Juste un homme qui disait la vérité.', 'Kein Dieb, kein Held. Nur ein Mann, der die Wahrheit sagte.', 'Not a thief, not a hero. Just a man who told the truth.', 'emu')] }],
    },
    {
      do: 'vrai', oui: VRAI, non: GUS_,
      lines: [G('Le reste, c’est dans les livres. Enfin… presque tout.', 'Der Rest steht in den Büchern. Na ja … fast alles.', 'The rest is in the books. Well… almost all of it.', 'malice')],
      items: [
        { ...G('Des milliers de gens sont venus voir le mur vide.', 'Tausende kamen, um die leere Wand zu sehen.', 'Thousands of people came to see the empty wall.'), vrai: true, why: n('So viele Besucher hatte der Louvre wegen des Bildes selbst nie.', 'The Louvre had never had such crowds for the picture itself.') },
        { ...G('La police a interrogé Picasso.', 'Die Polizei hat Picasso verhört.', 'The police questioned Picasso.'), vrai: true, why: n('Auch sein Freund Apollinaire war verdächtig. Er saß ein paar Tage im Gefängnis.', 'His friend Apollinaire was a suspect too. He spent a few days in prison.') },
        { ...G('Le voleur envoyait des cartes postales au Louvre.', 'Der Dieb schickte dem Louvre Postkarten.', 'The thief sent postcards to the Louvre.', 'fier'), vrai: false, why: n('Er blieb still, über zwei Jahre lang.', 'He kept quiet for more than two years.') },
        { ...G('La police est venue chez le voleur, et elle n’a rien vu.', 'Die Polizei war beim Dieb zu Hause und hat nichts gesehen.', 'The police went to the thief’s home and saw nothing.'), vrai: true, why: n('Vincenzo Peruggia wohnte in der Rue de l’Hôpital-Saint-Louis, hier im 10. Bezirk.', 'Vincenzo Peruggia lived in the rue de l’Hôpital-Saint-Louis, here in the 10th.') },
      ],
      source: { name: 'Sortir à Paris', url: 'https://www.sortiraparis.com/en/what-to-visit-in-paris/history-heritage/articles/257946-louvre-museum-mona-lisa-theft-1911-august-22-paris' },
    },
    {
      do: 'free', talk: ['gus-904', 0],
      lines: [G('Alors ? Dis-moi ce que tu penses de lui. Vraiment.', 'Und? Sag mir, was du von ihm hältst. Ehrlich.', 'Well? Tell me what you think of him. Really.', 'emu')],
      goal: n('Sag ihm, was du über Auguste denkst.', 'Tell him what you think of Auguste.'),
      help: t('Il faisait confiance aux gens, et c’est rare.', 'Er hat den Menschen vertraut, und das ist selten.', 'He trusted people, and that’s rare.'), extra: ['fait'],
      hears: [
        { id: 'bien', kw: /confiance|honnete|verite|gentil|bon|bien|courage|heros|sympa|aime|normal|sincere|faute|admir/, ok: true, lines: [G('On ne m’avait jamais dit ça de lui.', 'So etwas hat mir noch nie jemand über ihn gesagt.', 'Nobody had ever said that to me about him.', 'emu')] },
        { id: 'naif', kw: /naif|bete|drole|triste|dommage|malheureux|pauvre|chance/, ok: true, lines: [G('Oui. Un peu tout ça à la fois. Comme nous.', 'Ja. Ein bisschen alles auf einmal. Wie wir.', 'Yes. A bit of all that at once. Like us.', 'emu')] },
      ],
      other: [G('De lui, pas de moi. Moi, je connais.', 'Von ihm, nicht von mir. Mich kenne ich schon.', 'Of him, not of me. Me I know.', 'malice')],
    },
    {
      do: 'free', talk: ['gus-904', 1],
      lines: [G('Toute ma vie, j’ai eu peur qu’on rie de moi comme de lui.', 'Mein ganzes Leben hatte ich Angst, dass man über mich lacht wie über ihn.', 'All my life I’ve been afraid people would laugh at me the way they laughed at him.', 'emu')],
      goal: n('Antworte ihm ehrlich.', 'Give him an honest answer.'),
      help: t('On rit avec toi, pas de toi.', 'Man lacht mit dir, nicht über dich.', 'People laugh with you, not at you.'), extra: ['sur'],
      hears: [
        { id: 'avec', kw: /avec toi|rit|rire|rions|aime|ami|drole|peur|normal|grave|toi|comprend|personne/, ok: true, lines: [G('Attention, je vais pleurer, et j’ai la voix pour.', 'Vorsicht, gleich weine ich, und ich habe die Stimme dafür.', 'Careful, I’m going to cry, and I have the voice for it.', 'emu')] },
      ],
      other: [G('Dis-le autrement. J’ai le cœur lent, ce soir.', 'Sag es anders. Mein Herz ist heute langsam.', 'Say it differently. My heart is slow tonight.', 'fatigue')],
    },
    {
      do: 'free', talk: ['gus-904', 2], keep: 'gene',
      lines: [G('Et toi, raconte. Une fois où tu avais envie de disparaître.', 'Und du, erzähl. Von einem Mal, wo du am liebsten verschwunden wärst.', 'And you, tell me. About a time you wanted to disappear.', 'malice', 'reflechit')],
      goal: n('Erzähl ihm von einem peinlichen Moment.', 'Tell him about an embarrassing moment.'),
      help: t('Un jour, j’ai dit « tu » au directeur, et tout le monde a ri.', 'Einmal habe ich den Direktor geduzt, und alle haben gelacht.', 'One day I said “tu” to the headmaster, and everybody laughed.'), extra: ['est'],
      hears: [
        { id: 'gene', kw: /jour|fois|dit|tombe|oublie|ri\b|tout le monde|ecole|travail|chef|prof|quand|etait|jamais|perdu|casse/, ok: true, lines: [G('Magnifique. C’est petit, c’est vrai, et je ne l’oublierai jamais.', 'Großartig. Es ist klein, es ist wahr, und ich vergesse es nie.', 'Magnificent. It’s small, it’s true, and I’ll never forget it.', 'joie')] },
      ],
      other: [G('Tu te caches, là. Je connais la technique.', 'Du versteckst dich gerade. Ich kenne die Methode.', 'You’re hiding there. I know the technique.', 'malice')],
    },
    {
      do: 'choice', key: 'auguste',
      lines: [G('Demain, vingt-quatre enfants vont me demander qui c’est.', 'Morgen fragen mich vierundzwanzig Kinder, wer das ist.', 'Tomorrow twenty-four children are going to ask me who that is.', 'panique')],
      ask: n('Was rätst du ihm?', 'What do you advise him?'),
      options: [
        { id: 'raconter', ...t('Raconte-leur Auguste. Toute l’histoire.', 'Erzähl ihnen von Auguste. Die ganze Geschichte.', 'Tell them about Auguste. The whole story.'), re: [G('Sans cheval, sans épée ? …Tu me demandes beaucoup.', 'Ohne Pferd, ohne Schwert? … Du verlangst viel von mir.', 'Without a horse, without a sword? …You’re asking a lot of me.', 'emu')] },
        { id: 'garder', ...t('Garde-le pour toi, si tu préfères.', 'Behalt ihn für dich, wenn dir das lieber ist.', 'Keep him to yourself, if you prefer.'), re: [G('Merci. Un secret bien gardé, c’est aussi un héritage.', 'Danke. Ein gut gehütetes Geheimnis ist auch ein Erbe.', 'Thank you. A well-kept secret is an inheritance too.', 'emu')] },
      ],
    },
    { do: 'clue', obj: 'une', name: t('Le journal d’Auguste', 'Augustes Zeitung', 'Auguste’s newspaper') },
  ],
  hook: L('Demain, dix heures, vingt-quatre enfants. Gus, respire. Toi aussi.', 'Morgen, zehn Uhr, vierundzwanzig Kinder. Gus, atmen. Du auch.', 'Tomorrow, ten o’clock, twenty-four children. Gus, breathe. You too.', 'malice', 'salut'),
};

const FINS_GUS = [
  { id: 'auguste', ...t('Auguste', 'Gus hat die Wahrheit erzählt.', 'Gus told the truth.') },
  { id: 'vingtquatre', ...t('Vingt-quatre histoires', 'Die Kinder haben die Geschichte selbst erfunden.', 'The children made up the story themselves.') },
];
const LA_CLASSE: Shot = { set: 'cabinet', cast: [{ who: 'lila', x: 190 }, { who: 'gus', x: 370 }] };
const soir5: Day = {
  n: 905, voix: 35, porte: 'gus', soir: 5, day: t('dernier soir', 'letzter Abend', 'last evening'),
  title: t('La visite', 'Der Besuch', 'The visit'),
  cover: { shot: LA_CLASSE, line: G('J’ai tout oublié ! Qui était roi ? Qui était petit ?', 'Ich habe alles vergessen! Wer war König? Wer war klein?', 'I’ve forgotten everything! Who was king? Who was short?', 'panique') },
  learn: {
    rules: ['FR2_B11_TEMPORAL_FUTURE', 'FR2_B11_NARRATION'],
    words: [
      { fr: 'chuchoter', de: 'flüstern', en: 'to whisper', line: 'Ils sont dans l’escalier. Ils chuchotent : c’est mauvais signe.', form: 'chuchotent' },
      { fr: 'tousser', de: 'husten', en: 'to cough', line: 'Dès qu’ils seront assis, tu commenceras. Et si tu inventes, je tousserai.', form: 'tousserai' },
      { fr: 'se taire', de: 'schweigen', en: 'to be silent', line: 'Vingt-quatre enfants qui se taisent. Je n’ai jamais vu ça.', form: 'taisent' },
      { fr: 'applaudir', de: 'klatschen, applaudieren', en: 'to applaud', line: 'Ils ont applaudi pendant cinq minutes. Et moi, j’ai pleuré.', form: 'applaudi' },
      { fr: 'encadrer', de: 'einrahmen', en: 'to frame', line: 'Ce que tu leur as raconté, je l’ai encadré.', form: 'encadré' },
      { fr: 'le menteur', de: 'der Lügner', en: 'the liar', line: 'Je suis toujours un menteur. Mais maintenant, j’ai le choix.' },
    ],
  },
  end: CHEZ_LUI,
  steps: [
    {
      do: 'say', shot: LA_CLASSE,
      lines: [
        L('Ils sont dans l’escalier. Ils chuchotent : c’est mauvais signe.', 'Sie sind im Treppenhaus. Sie flüstern: Das ist ein schlechtes Zeichen.', 'They’re on the stairs. They’re whispering: that’s a bad sign.', 'malice'),
        G('J’ai tout oublié ! Qui était roi ? Qui était petit ?', 'Ich habe alles vergessen! Wer war König? Wer war klein?', 'I’ve forgotten everything! Who was king? Who was short?', 'panique'),
      ],
      goal: n('Beruhige ihn und hilf ihm auf die Sprünge.', 'Calm him down and jog his memory.'),
      options: [
        { ...t('Respire. Commence par le roi qui dansait.', 'Atme durch. Fang mit dem König an, der getanzt hat.', 'Breathe. Start with the king who danced.'), ok: true, re: [G('Le roi qui dansait. Oui. Roi à quatre ans, danseur à quatorze !', 'Der König, der getanzt hat. Ja. Mit vier König, mit vierzehn Tänzer!', 'The king who danced. Yes. King at four, dancer at fourteen!', 'joie')] },
        { ...t('Cache-toi derrière le fauteuil !', 'Versteck dich hinter dem Sessel!', 'Hide behind the armchair!'), re: [L('Gus, sors de là. On voit tes pieds.', 'Gus, komm da raus. Man sieht deine Füße.', 'Gus, come out of there. We can see your feet.', 'fatigue')] },
        { ...t('Dis-leur que le musée est fermé.', 'Sag ihnen, das Museum hat zu.', 'Tell them the museum is closed.'), re: [L('Un musée fermé, tu sais comment ça finit. On perd un tableau.', 'Du weißt ja, wie das mit geschlossenen Museen ausgeht. Am Ende fehlt ein Bild.', 'You know how closed museums end up. You lose a painting.', 'malice')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Il nous reste cinq minutes. Toi aussi, tu révises.', 'Wir haben noch fünf Minuten. Du wiederholst auch.', 'We have five minutes left. You’re revising too.', 'neutre', 'montre')],
      after: [L('Tu es plus calme que lui. Reste près de moi.', 'Du bist ruhiger als er. Bleib in meiner Nähe.', 'You’re calmer than he is. Stay close to me.', 'joie')],
    },
    {
      do: 'hear',
      line: L('Dès qu’ils seront assis, tu commenceras. Et si tu inventes, je tousserai.', 'Sobald sie sitzen, fängst du an. Und wenn du etwas erfindest, huste ich.', 'As soon as they’re seated, you’ll begin. And if you make things up, I’ll cough.', 'malice'),
      ok: n('Lila gibt Gus ein Zeichen, wenn er lügt.', 'Lila will give Gus a signal if he lies.'),
      not: [n('Gus soll anfangen, sobald Lila hustet.', 'Gus should begin as soon as Lila coughs.'), n('Die Kinder sollen husten, wenn sie Fragen haben.', 'The children should cough if they have questions.')],
    },
    {
      do: 'free', talk: ['lila-905', 0], keep: 'souvenir',
      lines: [L('Gus cherche ses mots. Vite, raconte-leur quelque chose de toi !', 'Gus sucht nach Worten. Schnell, erzähl ihnen etwas von dir!', 'Gus is searching for words. Quick, tell them something about yourself!', 'panique', 'montre')],
      goal: n('Erzähl den Kindern, was du als Kind einmal angestellt hast.', 'Tell the children about something you once got up to as a child.'),
      help: t('Un jour, j’ai mangé tout le chocolat, et j’ai accusé le chat.', 'Einmal habe ich die ganze Schokolade gegessen und die Katze beschuldigt.', 'One day I ate all the chocolate, and I blamed the cat.'), extra: ['mangeais'],
      hears: [
        { id: 'histoire', kw: /jour|fois|quand|enfant|petit|mange|casse|cache|vole|perdu|dit|chat|chien|frere|soeur|ecole|mere|pere/, ok: true, lines: [L('Ils rient ! Continue, ils te mangent dans la main !', 'Sie lachen! Weiter, sie fressen dir aus der Hand!', 'They’re laughing! Go on, they’re eating out of your hand!', 'joie')] },
      ],
      other: [L('Ils te regardent avec de grands yeux. Quelque chose de ton enfance !', 'Sie sehen dich mit großen Augen an. Etwas aus deiner Kindheit!', 'They’re looking at you wide-eyed. Something from your childhood!', 'surprise')],
    },
    {
      do: 'free', talk: ['lila-905', 1], follow: true,
      lines: [L('Un garçon lève la main : « Et après, qu’est-ce qui s’est passé ? »', 'Ein Junge meldet sich: „Und was ist danach passiert?“', 'A boy puts his hand up: “And what happened next?”', 'joie')],
      goal: n('Erzähl, wie es ausging.', 'Tell them how it ended.'),
      help: t('Ma mère a vu mes mains, et elle a tout compris.', 'Meine Mutter hat meine Hände gesehen und alles verstanden.', 'My mother saw my hands, and she understood everything.'), extra: ['voyait'],
      hears: [
        { id: 'fin', kw: /mere|pere|parents|vu|compris|ri\b|pleure|puni|dit|apres|finalement|rien|personne|colere|trouve/, ok: true, lines: [L('Regarde-les. Ils en veulent encore.', 'Sieh sie dir an. Sie wollen noch mehr.', 'Look at them. They want more.', 'joie')] },
      ],
      other: [L('Ils n’ont pas suivi. Dis-leur juste la fin !', 'Sie sind nicht mitgekommen. Sag ihnen nur, wie es ausging!', 'They didn’t follow. Just tell them the ending!', 'neutre')],
    },
    {
      do: 'free', talk: ['lila-905', 2],
      lines: [L('Une petite demande comment on sait qu’une histoire est vraie.', 'Eine Kleine fragt, woran man merkt, dass eine Geschichte wahr ist.', 'A little girl asks how you can tell that a story is true.', 'surprise', 'reflechit')],
      goal: n('Erklär ihr, woran man das deiner Meinung nach merkt.', 'Explain to her how you think you can tell.'),
      help: t('Dans les vraies histoires, on a un peu honte.', 'In wahren Geschichten schämt man sich ein bisschen.', 'In true stories, you feel a little ashamed.'), extra: ['vrai'],
      hears: [
        { id: 'vraie', kw: /vrai|honte|detail|petit|verif|demand|preuve|livre|yeux|voix|croi|histoire|coeur|toujours|sait|savoir/, ok: true, lines: [L('Je note. Lundi, je leur fais une dictée avec ça.', 'Das schreibe ich mir auf. Am Montag gibt es damit ein Diktat.', 'I’m writing that down. On Monday they’re getting it as a dictation.', 'joie')] },
      ],
      other: [L('Elle n’a pas compris. Explique-lui avec tes mots.', 'Sie hat es nicht verstanden. Erklär es ihr mit deinen Worten.', 'She didn’t understand. Explain it to her in your own words.', 'neutre')],
      after: [L('Vingt-quatre enfants qui se taisent. Je n’ai jamais vu ça.', 'Vierundzwanzig Kinder, die schweigen. Das habe ich noch nie erlebt.', 'Twenty-four silent children. I’ve never seen that.', 'surprise')],
    },
    {
      do: 'vrai', oui: VRAI, non: GUS_,
      lines: [G('À moi, maintenant ! Les enfants : vrai, ou Gus ?', 'Jetzt ich! Kinder: wahr oder Gus?', 'My turn now! Children: true, or Gus?', 'joie', 'signature')],
      items: [
        { ...G('Le roi a dansé, déguisé en soleil.', 'Der König hat getanzt, als Sonne verkleidet.', 'The king danced, dressed up as the sun.'), vrai: true, why: n('1653, da war er vierzehn.', 'In 1653, when he was fourteen.') },
        { ...G('Napoléon mesurait un mètre cinquante, avec le cheval.', 'Napoleon war ein Meter fünfzig groß, mit Pferd.', 'Napoléon was one metre fifty tall, including the horse.', 'fier'), vrai: false, why: n('1,69 m, ohne Pferd.', '1.69 m, without the horse.') },
        { ...G('La tour Eiffel devait disparaître au bout de vingt ans.', 'Der Eiffelturm sollte nach zwanzig Jahren verschwinden.', 'The Eiffel Tower was meant to disappear after twenty years.'), vrai: true, why: n('Die Funktechnik hat ihn gerettet.', 'Radio saved it.') },
        { ...G('Un voleur a gardé la Joconde dans sa chambre.', 'Ein Dieb hat die Mona Lisa in seinem Zimmer aufbewahrt.', 'A thief kept the Mona Lisa in his room.'), vrai: true, why: n('Über zwei Jahre, zehn Minuten von hier.', 'For more than two years, ten minutes from here.') },
      ],
      source: { name: 'toureiffel.paris', url: 'https://www.toureiffel.paris/en/news/130-years/how-did-radio-save-tower' },
      after: [L('Je n’ai pas toussé une seule fois. Enfin, une. Pour le cheval.', 'Ich habe kein einziges Mal gehustet. Na ja, einmal. Wegen des Pferdes.', 'I didn’t cough once. Well, once. For the horse.', 'malice')],
    },
    {
      do: 'pick',
      lines: [L('Attention, la petite du premier rang montre quelqu’un. Le monsieur au chapeau.', 'Achtung, die Kleine in der ersten Reihe zeigt auf jemanden. Auf den Herrn mit dem Hut.', 'Careful, the little one in the front row is pointing at somebody. The gentleman with the hat.', 'surprise')],
      ask: n('Auf wen zeigt das Kind?', 'Who is the child pointing at?'),
      ok: n('Auf Auguste, den Nachbarn des Diebs', 'At Auguste, the thief’s neighbour'),
      not: [n('Auf Augustin mit dem Kaiserhut', 'At Augustin with the Emperor’s hat'), n('Auf den Dieb der Mona Lisa', 'At the thief of the Mona Lisa')],
    },
    {
      do: 'when', key: 'auguste', is: 'raconter',
      then: [
        {
          do: 'write',
          lines: [
            G('Lui, c’est Auguste. Il n’avait ni cheval, ni épée.', 'Das ist Auguste. Er hatte weder Pferd noch Schwert.', 'That’s Auguste. He had neither a horse nor a sword.', 'emu'),
            G('Un jour, on lui a posé une question, et il a répondu honnêtement.', 'Eines Tages hat man ihm eine Frage gestellt, und er hat ehrlich geantwortet.', 'One day he was asked a question, and he answered honestly.', 'emu'),
          ],
          line: G('Il avait tort, mais il ne mentait pas.', 'Er hatte unrecht, aber er hat nicht gelogen.', 'He was wrong, but he wasn’t lying.', 'emu'),
          extra: ['était', 'et'],
          tip: tip('il *avait* tort', 'Unrecht haben: avoir tort. Beides beschreibt, wie er war: Imparfait.', 'To be wrong: avoir tort. Both describe how he was: imperfect.'),
          after: [L('Personne ne rit, Gus. Regarde-les.', 'Keiner lacht, Gus. Sieh sie dir an.', 'Nobody’s laughing, Gus. Look at them.', 'emu')],
        },
        { do: 'fin', id: 'auguste', all: FINS_GUS },
      ],
      else: [
        {
          do: 'write',
          lines: [G('Lui ? …Je ne sais pas. Et vous, qu’est-ce que vous croyez ?', 'Er? … Ich weiß es nicht. Und ihr, was glaubt ihr?', 'Him? …I don’t know. And you, what do you think?', 'malice')],
          line: L('Ils ont tous levé la main en même temps.', 'Sie haben alle gleichzeitig die Hand gehoben.', 'They all put their hands up at the same time.', 'surprise'),
          extra: ['tout', 'temp'],
          tip: tip('ils ont *tous* levé la main', 'Alle Kinder: tous, und das s hört man.', 'All the children: tous, and you hear the s.'),
          after: [
            L('« C’était un espion ! » « Un boulanger ! » « Il attendait son chien ! »', '„Er war ein Spion!“ „Ein Bäcker!“ „Er hat auf seinen Hund gewartet!“', '“He was a spy!” “A baker!” “He was waiting for his dog!”', 'joie'),
            G('Vingt-quatre Auguste. Et pas un seul ridicule.', 'Vierundzwanzig Augustes. Und kein einziger lächerlich.', 'Twenty-four Augustes. And not one of them ridiculous.', 'emu'),
          ],
        },
        { do: 'fin', id: 'vingtquatre', all: FINS_GUS },
      ],
    },
    {
      do: 'gap', shot: CHEZ_LUI,
      lines: [
        G('Ils ont applaudi pendant cinq minutes. Et moi, j’ai pleuré.', 'Sie haben fünf Minuten lang geklatscht. Und ich habe geweint.', 'They clapped for five minutes. And I cried.', 'emu'),
      ],
      a: 'Quand ils', w: 'seront', b: 'grands, ils se souviendront de toi.', not: ['sont', 'étaient'],
      tr: n('Wenn sie groß sind, werden sie sich an dich erinnern.', 'When they’re grown up, they’ll remember you.'),
      tip: tip('Quand ils *seront* grands', 'Es geht um später: Nach quand steht im Französischen das Futur.', 'It’s about later: after quand, French uses the future.'),
    },
    {
      do: 'when', key: 'serment', is: 'cafe',
      then: [{ do: 'lines', lines: [G('Onze cafés ! Je paie tout. Margaux nous offre le douzième.', 'Elf Kaffee! Ich zahle alles. Den zwölften spendiert Margaux.', 'Eleven coffees! I’ll pay for them all. Margaux is treating us to the twelfth.', 'joie')] }],
      else: [{ do: 'lines', lines: [G('Mon mensonge du jour ? Je n’en ai pas eu besoin.', 'Meine Lüge des Tages? Ich habe sie nicht gebraucht.', 'My lie of the day? I didn’t need it.', 'emu')] }],
    },
    {
      do: 'build',
      lines: [G('Je suis toujours un menteur. Mais maintenant, j’ai le choix.', 'Ich bin immer noch ein Lügner. Aber jetzt habe ich die Wahl.', 'I’m still a liar. But now I have a choice.', 'malice')],
      goal: n('Sag ihm: Auguste wäre stolz auf dich.', 'Tell him: Auguste would be proud of you.'),
      fr: 'Auguste serait fier de toi.', extra: ['sera', 'sur'],
      tip: tip('Auguste *serait* fier *de* toi', 'Er lebt nicht mehr: Conditionnel. Und stolz ist man „von“ jemandem.', 'He is no longer alive: conditional. And you’re proud “of” somebody: de.'),
    },
    {
      do: 'find', obj: 'cadre',
      lines: [G('Attends, il y avait encore une place vide sur le mur.', 'Warte, an der Wand war noch ein Platz frei.', 'Wait, there was still an empty space on the wall.', 'fier', 'montre'), G('Ce que tu leur as raconté, je l’ai encadré.', 'Was du ihnen erzählt hast, habe ich eingerahmt.', 'What you told them, I’ve framed it.', 'fier')],
      ask: G('Lis la petite plaque, en bas.', 'Lies das kleine Schild, ganz unten.', 'Read the little plate at the bottom.', 'joie'),
      ok: 'plaque',
      miss: { cadre: G('Douze euros aux puces. Mais ce qu’il y a dedans, ça ne s’achète pas.', 'Zwölf Euro auf dem Flohmarkt. Aber was drin ist, kann man nicht kaufen.', 'Twelve euros at the flea market. But what’s inside can’t be bought.', 'emu') },
      after: [G('« Vrai de vrai. » C’est la première fois que j’écris ça.', '„Echt wahr.“ Das schreibe ich zum ersten Mal.', '“Truly true.” It’s the first time I’ve written that.', 'emu')],
    },
    { do: 'clue', name: t('Ta place sur le mur', 'Dein Platz an der Wand', 'Your place on the wall') },
    {
      do: 'say', obj: null,
      lines: [G('Et si on invitait Jeanne d’Arc, la prochaine fois ?', 'Und wenn wir nächstes Mal Jeanne d’Arc einladen?', 'What if we invited Joan of Arc next time?', 'malice', 'signature')],
      goal: n('Du kennst ihn inzwischen. Stell eine Bedingung.', 'You know him by now. Set one condition.'),
      options: [
        { ...t('Seulement si ton ancêtre n’était pas là.', 'Nur, wenn dein Vorfahr nicht dabei war.', 'Only if your ancestor wasn’t there.'), ok: true, re: [G('Pas là ? Non, non. Juste à côté. Il tenait le cheval.', 'Nicht dabei? Nein, nein. Direkt daneben. Er hielt das Pferd.', 'Not there? No, no. Right beside her. He was holding the horse.', 'fier')] },
        { ...t('Elle avait une moustache, elle aussi ?', 'Hatte sie auch einen Schnurrbart?', 'Did she have a moustache too?'), re: [G('Je vérifierai. Deux fois.', 'Das prüfe ich nach. Zweimal.', 'I’ll check. Twice.', 'malice')] },
        { ...t('Elle est libre vendredi ?', 'Hat sie am Freitag Zeit?', 'Is she free on Friday?'), re: [G('Depuis 1431, oui.', 'Seit 1431, ja.', 'Since 1431, yes.', 'malice')] },
      ],
    },
  ],
  hook: G('Ma porte reste ouverte. Reviens quand tu veux, et apporte une histoire.', 'Meine Tür bleibt offen. Komm wieder, wann du willst, und bring eine Geschichte mit.', 'My door stays open. Come back whenever you like, and bring a story.', 'joie', 'salut'),
};

export const GUS: Day[] = [soir1, soir2, soir3, soir4, soir5];
