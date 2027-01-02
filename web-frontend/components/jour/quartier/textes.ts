/**
 * Le quartier · everything that is said or written there, in French, German and English. The French name of a place
 * stands first wherever one arrives: that is how one learns it. Nobody here tells anything of the story, and nobody
 * says whether the learner or Camille is a man or a woman.
 */
import { nameOf } from '../mots';
import type { Lang, T } from '../types';
import type { Qui } from './socle/monde';

const t = (fr: string, de: string, en: string): T => ({ fr, de, en });

/** The places one can go to, by their id in `vie/orte.ts`. */
export const ORTE: Record<string, T> = {
  haus: t('Chez toi', 'Dein Zuhause', 'Your home'),
  fleuriste: t('Le fleuriste', 'Der Blumenladen', 'The flower shop'),
  boutique: t('La boutique de vêtements', 'Der Kleiderladen', 'The clothes shop'),
  meubles: t('Le magasin de meubles', 'Das Möbelgeschäft', 'The furniture shop'),
  brocante: t('La brocante', 'Der Trödelstand', 'The flea market stall'),
  service: t('Le café', 'Das Café', 'The café'),
  coquilles: t('L’imprimerie', 'Die Druckerei', 'The print shop'),
  canal: t('L’écluse', 'Die Schleuse', 'The lock'),
  trou: t('Le théâtre', 'Das Theater', 'The theatre'),
  valises: t('Les objets trouvés', 'Das Fundbüro', 'The lost property office'),
  toits: t('Les toits', 'Die Dächer', 'The rooftops'),
  gare: t('La gare', 'Der Bahnhof', 'The station'),
  kiosque: t('Le kiosque', 'Der Kiosk', 'The newsstand'),
  boulangerie: t('La boulangerie', 'Die Bäckerei', 'The bakery'),
  colonne: t('La colonne d’affiches', 'Die Litfaßsäule', 'The poster column'),
  arbre: t('Le vieil arbre', 'Der alte Baum', 'The old tree'),
  cour: t('La cour', 'Der Hof', 'The courtyard'),
  jardin: t('Le jardin', 'Der Garten', 'The garden'),
  moulin: t('Le moulin', 'Die Mühle', 'The windmill'),
  peniche: t('La péniche', 'Das Hausboot', 'The houseboat'),
  bank: t('Un banc', 'Eine Bank', 'A bench'),
  tisch: t('Une table libre', 'Ein freier Tisch', 'A free table'),
  ente: t('Le canard', 'Die Ente', 'The duck'),
  katze: t('Le chat', 'Die Katze', 'The cat'),
  sessel: t('Le fauteuil', 'Der Sessel', 'The armchair'),
  kiste: t('La caisse', 'Die Kiste', 'The crate'),
  tischplatz: t('La table', 'Der Tisch', 'The table'),
  bett: t('Le lit', 'Das Bett', 'The bed'),
  kleider: t('Tes vêtements', 'Deine Kleider', 'Your clothes'),
  andenken: t('Ton carnet', 'Dein Heft', 'Your notebook'),
  balkon: t('La fenêtre', 'Das Fenster', 'The window'),
  tuer: t('La porte', 'Die Tür', 'The door'),
};
export const ortDe = (id: string): T => ORTE[id.startsWith('bank') ? 'bank' : id] ?? t('', '', '');

/** What can be read where there is nothing to do but look. */
export const SCHAU: Record<string, T> = {
  fleuriste: t('Ça sent la pluie et le thym.', 'Es riecht nach Regen und Thymian.', 'It smells of rain and thyme.'),
  boutique: t('Dans le miroir, il reste de la place pour un chapeau.', 'Im Spiegel ist noch Platz für einen Hut.', 'There is still room for a hat in the mirror.'),
  meubles: t('Une chaise regarde la rue. Elle a l’air bien.', 'Ein Stuhl schaut auf die Straße. Es geht ihm gut.', 'A chair is watching the street. It looks happy.'),
  brocante: t('Trois lampes, deux horloges, et pas la même heure.', 'Drei Lampen, zwei Uhren und nicht dieselbe Uhrzeit.', 'Three lamps, two clocks, and not the same time.'),
  kiosque: t('Le journal, des cartes postales, et du chewing-gum.', 'Die Zeitung, Postkarten und Kaugummi.', 'The paper, postcards, and chewing gum.'),
  boulangerie: t('La baguette est encore chaude.', 'Das Baguette ist noch warm.', 'The baguette is still warm.'),
  arbre: t('Il était là avant la rue.', 'Er war vor der Straße da.', 'It was here before the street.'),
  cour: t('Ici, on entend la rue de loin.', 'Hier hört man die Straße nur von fern.', 'From here the street sounds far away.'),
  jardin: t('Les tomates ont plus de place que nous.', 'Die Tomaten haben mehr Platz als wir.', 'The tomatoes have more room than we do.'),
  moulin: t('Il ne moud plus rien. Il tourne pour le plaisir.', 'Sie mahlt nichts mehr. Sie dreht sich zum Vergnügen.', 'It no longer grinds anything. It turns for fun.'),
  peniche: t('Elle ne va nulle part, et elle le fait bien.', 'Es fährt nirgendwohin, und das macht es gut.', 'It is going nowhere, and doing it well.'),
};

/** What one can do there. */
export const TUN: Record<string, T> = {
  haus: t('Entrer', 'Hineingehen', 'Go in'),
  spiel: t('Jouer', 'Spielen', 'Play'),
  person: t('Dire bonjour', 'Ansprechen', 'Say hello'),
  sitz: t('S’asseoir', 'Hinsetzen', 'Sit down'),
  ente: t('Saluer', 'Begrüßen', 'Say hello'),
  katze: t('Caresser', 'Streicheln', 'Stroke'),
  gare: t('Voir les voyages', 'Themenreisen ansehen', 'See the journeys'),
  kleider: t('Se changer', 'Umziehen', 'Get changed'),
  andenken: t('Ouvrir', 'Aufschlagen', 'Open'),
  balkon: t('Regarder dehors', 'Hinaussehen', 'Look outside'),
  tuer: t('Sortir', 'Hinausgehen', 'Go out'),
  colonne: t('Voir les affiches', 'Plakate ansehen', 'See the posters'),
};

/** Small things people say in passing. They come from their habits (docs/story/figuren.md), never from the plot. */
const SAGT: Record<Qui, T[]> = {
  margaux: [
    t('Salut. Ce verre est propre depuis dix minutes. Je continue.', 'Hallo. Das Glas ist seit zehn Minuten sauber. Ich mache weiter.', 'Hi. This glass has been clean for ten minutes. I’m carrying on.'),
    t('On me demande l’heure. L’horloge est juste là. Affaire classée.', 'Man fragt mich nach der Uhrzeit. Die Uhr hängt genau da. Fall erledigt.', 'People ask me the time. The clock is right there. Case closed.'),
    t('Il y a une table libre. Elle ne mord pas.', 'Ein Tisch ist frei. Er beißt nicht.', 'There’s a free table. It doesn’t bite.'),
  ],
  gus: [
    t('Règle numéro quatre : on ne traverse jamais un pont l’estomac vide.', 'Regel Nummer vier: Man geht nie mit leerem Magen über eine Brücke.', 'Rule number four: never cross a bridge on an empty stomach.'),
    t('Règle numéro neuf : un croissant partagé, c’est un demi-croissant.', 'Regel Nummer neun: Ein geteiltes Croissant ist ein halbes Croissant.', 'Rule number nine: a croissant shared is half a croissant.'),
    t('Tu as faim ? Moi, non. Enfin, si.', 'Hast du Hunger? Ich nicht. Na ja, doch.', 'Are you hungry? I’m not. Well, I am.'),
  ],
  marin: [
    t('J’ai trouvé un gant. Un seul. C’est un signe.', 'Ich habe einen Handschuh gefunden. Nur einen. Das ist ein Zeichen.', 'I found a glove. Just the one. It’s a sign.'),
    t('Regarder l’eau, ça va. Être dessus, c’est autre chose.', 'Aufs Wasser schauen geht. Darauf sein ist etwas anderes.', 'Looking at the water is fine. Being on it is another matter.'),
    t('Un parapluie, trois clés, et personne ne demande rien.', 'Ein Regenschirm, drei Schlüssel, und niemand fragt danach.', 'One umbrella, three keys, and nobody asks for anything.'),
  ],
  lila: [
    t('Ne bouge pas. Voilà. Le canal : quatorze sur vingt.', 'Nicht bewegen. So. Der Kanal: vierzehn von zwanzig.', 'Don’t move. There. The canal: fourteen out of twenty.'),
    t('J’ai dessiné sept pigeons. Un seul a bien posé.', 'Ich habe sieben Tauben gezeichnet. Nur eine hat gut stillgehalten.', 'I’ve drawn seven pigeons. Only one sat still properly.'),
    t('Dix-sept sur vingt pour les nuages. Ils ont fait un effort.', 'Siebzehn von zwanzig für die Wolken. Sie haben sich Mühe gegeben.', 'Seventeen out of twenty for the clouds. They made an effort.'),
  ],
  marchand: [
    t('J’ai compté les marches. Quarante-deux. Hier aussi. Tout va bien.', 'Ich habe die Stufen gezählt. Zweiundvierzig. Gestern auch. Alles in Ordnung.', 'I counted the stairs. Forty-two. Yesterday as well. All is well.'),
    t('On m’a dit : « Il pleut des cordes. » J’ai regardé. C’était de l’eau.', 'Man sagte mir: «Es regnet Bindfäden.» Ich habe nachgesehen. Es war Wasser.', 'I was told: “It’s raining cats and dogs.” I looked. It was water.'),
    t('Napoléon vous salue. Enfin, je crois.', 'Napoléon grüßt Sie. Na ja, ich glaube.', 'Napoléon says hello. Well, I think so.'),
  ],
  camille: [
    t('D’ici au pont : une minute. Pas deux.', 'Von hier zur Brücke: eine Minute. Nicht zwei.', 'From here to the bridge: one minute. Not two.'),
    t('Ce banc mesure un mètre quatre-vingts. C’est un bon banc.', 'Diese Bank ist einen Meter achtzig lang. Es ist eine gute Bank.', 'This bench is one metre eighty long. It’s a good bench.'),
    t('Vous marchez vite. Je l’ai mesuré.', 'Sie gehen schnell. Ich habe es gemessen.', 'You walk fast. I’ve measured it.'),
  ],
  romy: [
    t('Un pigeon a volé un croissant. Qui l’a dit ? Et qui l’a vu ?', 'Eine Taube hat ein Croissant gestohlen. Wer hat das gesagt? Und wer hat es gesehen?', 'A pigeon stole a croissant. Who said so? And who saw it?'),
    t('Salut ! Quoi de neuf dans la rue ? Je note tout.', 'Hallo! Was gibt es Neues in der Straße? Ich schreibe alles auf.', 'Hi! What’s new in the street? I’m writing it all down.'),
    t('Deux témoins, trois versions. J’adore cette rue.', 'Zwei Zeugen, drei Fassungen. Ich liebe diese Straße.', 'Two witnesses, three versions. I love this street.'),
  ],
  lucien: [
    t('Regardez l’eau. Elle n’est jamais bleue. Jamais.', 'Schauen Sie aufs Wasser. Es ist nie blau. Nie.', 'Look at the water. It’s never blue. Never.'),
    t('Un thé, un banc, un peu de lumière. Que demander de plus ?', 'Ein Tee, eine Bank, ein wenig Licht. Was will man mehr?', 'A tea, a bench, a little light. What more could one ask for?'),
    t('Cette ombre-là, hier, était plus verte.', 'Dieser Schatten da war gestern grüner.', 'That shadow over there was greener yesterday.'),
  ],
};
/** What somebody says the next time one comes by. */
export const sagt = (who: Qui, k: number): T => SAGT[who][((k % SAGT[who].length) + SAGT[who].length) % SAGT[who].length];
/** Said once: one can also lead the figure. */
export const FUEHREN = t('Garde le doigt posé et montre le chemin.', 'Lass den Finger liegen und zeig, wohin.', 'Keep your finger down and show the way.');
export const COIN = t('Coin.', 'Quak.', 'Quack.');
export const RONRON = t('Ronron.', 'Schnurr.', 'Purr.');

/**
 * The first walk (`Rundgang.tsx`). The French stands large and says little; the sentence under it begins with what it means.
 */
export const RUNDGANG = {
  haus: { kopf: t('Voilà ton quartier.', 'Das ist dein Viertel.', 'This is your quarter.'), satz: t('C’est ton quartier. À chaque épisode, une fenêtre s’ouvre dans la maison, et peu à peu de nouveaux endroits arrivent.', 'Das ist dein Viertel. Mit jeder Folge geht im Haus ein Fenster auf, und nach und nach kommen neue Orte dazu.', 'This is your quarter. With every episode a window opens in the house, and little by little new places appear.') },
  gruss: (wer: string) => ({ kopf: t(`Va dire bonjour à ${wer}.`, `Sag ${wer} hallo.`, `Go and say hello to ${wer}.`), satz: t(`Touche ${wer}, et tu y vas.`, `Sag ${wer} hallo: einmal antippen, und du gehst hin.`, `Say hello to ${wer}: one tap and you walk over.`) }),
  gegruesst: { kopf: t('Bien joué !', 'Gut gemacht!', 'Well done!'), satz: t('Ici, tout le monde a une phrase pour toi.', 'Gut gemacht! Wer hier unterwegs ist, hat immer einen Satz für dich.', 'Well done! Whoever is about always has a sentence for you.') },
  gehen: { kopf: t('Promène-toi !', 'Geh spazieren!', 'Go for a walk!'), satz: t('Garde le doigt posé et montre le chemin. Glisse pour regarder autour.', 'Geh spazieren: Halte den Finger gedrückt und zieh, wohin du willst. Mit Wischen siehst du dich um.', 'Go for a walk: press and hold, then pull where you want to go. Swipe to look around.') },
  gegangen: { kopf: t('Tu es chez toi.', 'Du bist hier zu Hause.', 'You’re at home here.'), satz: t('T’asseoir, caresser le chat, monter chez toi : touche ce qui te plaît.', 'Du bist hier zu Hause. Auf die Bank, zur Katze, in deine Wohnung: Tipp an, was dir gefällt.', 'You’re at home here. The bench, the cat, your flat: tap whatever you like.') },
  weit: { kopf: t('Tout est là.', 'Alles ist da.', 'It’s all here.'), satz: t('Six jeux, de petites histoires à la gare, et ta maison. Touche un nom, et tu y es.', 'Alles ist da: sechs Spiele, kleine Geschichten am Bahnhof und dein Zuhause. Tipp auf ein Schild, und du bist dort.', 'It’s all here: six games, small stories at the station, and your home. Tap a sign and you’re there.') },
  tag: { kopf: t('Et le plus important ?', 'Und das Wichtigste?', 'And what matters most?'), satz: t('Ce bouton. C’est là que l’histoire continue. Le reste est pour le plaisir, et tu ne rates rien.', 'Und das Wichtigste? Dieser Knopf. Dort geht die Geschichte weiter. Alles andere ist zum Vergnügen, und du verpasst nichts.', 'And what matters most? This button. That’s where the story goes on. Everything else is for fun, and you can’t miss a thing.') },
  /** the same, on a day whose episode is played */
  tagFertig: { kopf: t('Et le plus important ?', 'Und das Wichtigste?', 'And what matters most?'), satz: t('Ce bouton. Dès que le prochain épisode est là, il devient rouge. Le reste est pour le plaisir, et tu ne rates rien.', 'Und das Wichtigste? Dieser Knopf. Sobald die nächste Folge da ist, wird er rot. Alles andere ist zum Vergnügen, und du verpasst nichts.', 'And what matters most? This button. It turns red as soon as the next episode is here. Everything else is for fun, and you can’t miss a thing.') },
};

const MOTS = {
  rundgang: t('Petite visite du quartier', 'Kleiner Rundgang', 'A short walk around'),
  rundgangEncore: t('Refaire la visite', 'Rundgang noch mal machen', 'Take the walk again'),
  ueberspringen: t('Passer', 'Überspringen', 'Skip'),
  weiter: t('Continuer', 'Weiter', 'Next'),
  verstanden: t('C’est parti', 'Alles klar', 'Got it'),
  quartier: t('Quartier', 'Viertel', 'Quarter'),
  quartierDit: t('Voir tout le quartier', 'Das ganze Viertel sehen', 'See the whole quarter'),
  maison: t('Maison', 'Zuhause', 'Home'),
  maisonDit: t('Revenir devant la maison', 'Zurück vor das Haus', 'Back to the house'),
  plus: t('Plus', 'Mehr', 'More'),
  plusDit: t('Jeux, voyages, appartement et réglages', 'Spiele, Themenreisen, Wohnung und Einstellungen', 'Games, journeys, flat and settings'),
  barre: t('Le quartier', 'Das Viertel', 'The quarter'),
  retour: t('Retour au quartier', 'Zurück ins Viertel', 'Back to the quarter'),
  encore: t('On y est tout de suite', 'Gleich dort', 'Skip ahead'),
  fenetre: t('Par la fenêtre', 'Aus dem Fenster', 'Look out'),
  regarder: t('Regarder autour', 'Umsehen', 'Look around'),
  revenir: t('Revenir', 'Zurück zu mir', 'Back to me'),
  vetements: t('Se changer', 'Umziehen', 'Get changed'),
  sortir: t('Sortir', 'Hinaus', 'Go out'),
  entrer: t('Entrer', 'Hineingehen', 'Go in'),
  jeux: t('Six jeux', 'Sechs Spiele', 'Six games'),
  salle: t('Tableau et étagère', 'Tafel und Regal', 'Slate and shelf'),
  voyages: t('Voyages', 'Themenreisen', 'Journeys'),
  voyagesDit: t('Petites histoires à part', 'Kleine eigene Geschichten', 'Small stories of their own'),
  appartement: t('Appartement', 'Deine Wohnung', 'Your flat'),
  personnage: t('Ton personnage', 'Deine Figur', 'Your character'),
  carnet: t('Carnet', 'Heft', 'Notebook'),
  progres: t('Tes progrès', 'Dein Stand', 'Your progress'),
  episodes: t('Les épisodes', 'Alle Folgen', 'All episodes'),
  aujourdhui: t('Aujourd’hui', 'Heute', 'Today'),
  aide: t('Comment ça marche', 'So funktioniert’s', 'How it works'),
  reglages: t('Réglages', 'Einstellungen', 'Settings'),
  sonOui: t('Son activé', 'Ton an', 'Sound on'),
  sonNon: t('Son coupé', 'Ton aus', 'Sound off'),
  fini: t('C’est fait pour aujourd’hui', 'Für heute fertig', 'Done for today'),
  libre: t('Jour libre', 'Freier Tag', 'Free day'),
  reviser: t('Réviser', 'Auffrischen', 'Review'),
  revu: t('Révision faite', 'Aufgefrischt', 'Reviewed'),
  saison: t('La saison est racontée', 'Die Staffel ist erzählt', 'The season is told'),
  pratique: t('Une petite journée', 'Ein kurzer Übungstag', 'A short day of practice'),
  arrive: t('L’épisode arrive', 'Die Folge kommt gerade', 'The episode is on its way'),
  absent: t('Pas encore sur ce téléphone', 'Noch nicht auf diesem Handy', 'Not on this phone yet'),
  recap: t('avec un rappel', 'mit Rückblick', 'with a recap'),
  coinDit: t('Chez lui, ça veut tout dire.', 'Das heißt bei ihm alles.', 'With him, that means everything.'),
  chatDit: t('Il reviendra, c’est sûr.', 'Sie kommt jetzt öfter vorbei.', 'She will be coming by more often.'),
  chatLa: t('Le chat est déjà là.', 'Die Katze ist schon da.', 'The cat is already here.'),
  panne: t('Le quartier se repose aujourd’hui. Ta leçon est là.', 'Das Viertel ruht sich gerade aus. Deine Folge ist da.', 'The quarter is taking a rest. Your episode is here.'),
} satisfies Record<string, T>;
type Cle = keyof typeof MOTS;
export const motsQuartier = (lang: Lang): Record<Cle, string> => Object.fromEntries((Object.keys(MOTS) as Cle[]).map((k) => [k, MOTS[k][lang]])) as Record<Cle, string>;

export const folgeVon = (n: number, von: number): T => t(`Épisode ${n} sur ${von}`, `Folge ${n} von ${von}`, `Episode ${n} of ${von}`);
export const gespieltDit = (n: number): T => t(`Épisode ${n} terminé`, `Folge ${n} gespielt`, `Episode ${n} played`);
export const nochMinuten = (n: number): T => t(`encore ${n} min`, `noch ${n} Min.`, `${n} min left`);
export const minuten = (n: number): T => t(`${n} min`, `${n} Min.`, `${n} min`);
/** After an episode one window more stands open in the house. */
export const fensterMehr = (n: number, von: number): T => t(`Une fenêtre de plus : ${n} sur ${von}`, `Ein Fenster mehr: ${n} von ${von}`, `One more window: ${n} of ${von}`);

/** How it works, for whoever has the quarter as the start page. */
export const AIDE: Array<{ id: string; was: T; wie: T }> = [
  { id: 'folge', was: t('La leçon', 'Die Folge', 'The episode'), wie: t('Le bouton rouge lance l’épisode du jour. Après cinq épisodes, l’histoire se repose deux jours.', 'Der rote Knopf startet die heutige Folge. Nach fünf Folgen hat die Geschichte zwei Tage frei.', 'The red button starts today’s episode. After five episodes the story takes two days off.') },
  { id: 'gehen', was: t('Marcher', 'Gehen', 'Walking'), wie: t('Touche un endroit et tu y vas. Ou garde le doigt posé et montre le chemin. Glisse pour regarder autour.', 'Tipp auf eine Stelle und du gehst hin. Oder lass den Finger liegen und zeig, wohin. Wischen heißt umsehen.', 'Tap a spot and you walk there. Or keep your finger down and show the way. Swipe to look around.') },
  { id: 'quartier', was: t('Le quartier', 'Das Viertel', 'The quarter'), wie: t('Il est là pour le plaisir. Rien ne t’y attend, rien ne s’y perd.', 'Es ist zum Vergnügen da. Nichts wartet dort, und nichts geht verloren.', 'It is there for fun. Nothing is waiting for you there, and nothing gets lost.') },
  { id: 'retour', was: t('Les exercices', 'Übungen', 'Exercises'), wie: t('Ce que tu as appris revient tout seul : les mots, les règles et tes propres erreurs.', 'Was du gelernt hast, kommt von selbst wieder: Wörter, Regeln und deine eigenen Fehler.', 'What you’ve learned comes back by itself: words, rules and your own mistakes.') },
  { id: 'voyages', was: t('Les voyages', 'Themenreisen', 'Journeys'), wie: t('À la gare. De petites histoires à part, que tu ouvres avec des feuilles d’or.', 'Am Bahnhof. Kleine eigene Geschichten, die du mit Blattgold öffnest.', 'At the station. Small stories of their own, which you open with gold leaf.') },
  { id: 'jeux', was: t('Les jeux', 'Spiele', 'Games'), wie: t('Chacun a son endroit dans le quartier. Tous sont aussi sous « Plus ».', 'Jedes hat seinen Ort im Viertel. Alle stehen auch unter «Mehr».', 'Each has its place in the quarter. They are all under “More” as well.') },
  { id: 'niveau', was: t('A1, A2, B1', 'A1, A2, B1', 'A1, A2, B1'), wie: t('La langue de l’histoire. Tu peux changer sous « Plus », « Aujourd’hui ».', 'So schwer reden die Leute in der Geschichte. Umschalten kannst du unter «Mehr», «Heute».', 'How hard people talk in the story. You can switch under “More”, “Today”.') },
];

/** Who a sign or a button is about. */
export const nameVon = (who: Qui): string => nameOf(who);
/** All texts, for the test that looks at every one of them. */
export const ALLE: T[] = [...Object.values(ORTE), ...Object.values(SCHAU), ...Object.values(TUN), ...Object.values(SAGT).flat(), ...Object.values(MOTS), COIN, RONRON, FUEHREN, ...[RUNDGANG.haus, RUNDGANG.gruss('Gus'), RUNDGANG.gegruesst, RUNDGANG.gehen, RUNDGANG.gegangen, RUNDGANG.weit, RUNDGANG.tag, RUNDGANG.tagFertig].flatMap((r) => [r.kopf, r.satz]), ...AIDE.flatMap((a) => [a.was, a.wie]), folgeVon(3, 30), gespieltDit(3), nochMinuten(3), minuten(3), fensterMehr(3, 30)];
