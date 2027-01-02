/**
 * « Pierres à vendre » · B1, the version the others were written from. A building disappears, and everybody wants a piece.
 * The learner answers Palloy's parcels, and hangs up what stood on the empty square: a ball, an elephant, a column.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { ABRISS, CHEZ_GUS, DOS, ETIQUETTE, GUS, ROMY, VITRINE } from './commun';

const PARI = 'pierres.place';

const day: Day = {
  n: jourDe('B1', 'pierres'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Un éléphant à la place', 'Ein Elefant an ihrer Stelle', 'An elephant in its place'),
  cover: { shot: GUS, line: G('Elle est authentique. C’est certifié. Par quelqu’un de très sérieux.', 'Er ist echt. Das ist beglaubigt. Von einer sehr seriösen Person.', 'It’s authentic. It’s been certified. By somebody very reliable.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B12_PASSIVE'],
    words: [
      { fr: 'démolir', de: 'abreißen', en: 'to demolish', line: 'La Bastille a été démolie pierre par pierre, par neuf cents ouvriers.', form: 'démolie' },
      { fr: 'le chantier', de: 'die Baustelle', en: 'the building site', line: 'Le chantier est dirigé par un homme d’affaires : Palloy.' },
      { fr: 'la maquette', de: 'das Modell', en: 'the scale model', line: 'Il envoie une maquette de la Bastille à chaque département.' },
      { fr: 'refuser', de: 'ablehnen', en: 'to refuse', line: 'Refuser une offre sans vexer personne, c’est un métier.' },
      { fr: 'le symbole', de: 'das Symbol', en: 'the symbol', line: 'Un symbole, ça se transporte mieux qu’une prison.' },
    ],
    lecon: {
      unit: 'FR2_B12_PASSIVE', title: n('Passiv: être mit Partizip, angeglichen', 'The passive: être with an agreeing participle'),
      card: {
        de: { fr: 'La Bastille *a été démolie par* des ouvriers.', tr: 'Die Bastille wurde von Arbeitern abgerissen.', rule: 'Être + Partizip, und das Partizip richtet sich nach dem Subjekt: la pierre est vendue. Wer es tut, steht hinter par. Die Zeit steckt in être: est, était, a été, sera. Das deutsche «wurde» ist oft a été.', wrong: 'La lettre *est été signée*.', right: 'La lettre *a été signée*.' },
        en: { fr: 'La Bastille *a été démolie par* des ouvriers.', tr: 'The Bastille was demolished by workers.', rule: 'Être + participle, and the participle agrees with the subject: la pierre est vendue. Whoever does it comes after par. The tense sits in être: est, était, a été, sera. English «was sold» for a single event is a été vendu.', wrong: 'La lettre *est été signée*.', right: 'La lettre *a été signée*.' },
      },
      items: [
        exo('pierres-b1:1', 'judge', 'Cette lettre', 'a été écrite', 'par Gus.', ['a été écrit', 'est été écrite'], 'Dieser Brief wurde von Gus geschrieben.', 'This letter was written by Gus.'),
        exo('pierres-b1:2', 'choose', 'Chaque année, la fête', 'est organisée', 'par le village.', ['est organisé', 'a organisée'], 'Jedes Jahr wird das Fest vom Dorf organisiert.', 'Every year the party is organised by the village.'),
        exo('pierres-b1:3', 'tiles', 'La salle sera', 'décorée par', 'les enfants.', ['décoré par', 'décorée pour'], 'Der Saal wird von den Kindern geschmückt.', 'The hall will be decorated by the children.', { spare: ['été', 'de'] }),
        exo('pierres-b1:4', 'type', 'Hier, deux vélos ont été', 'volés', 'dans la rue.', ['volé', 'voler'], 'Gestern wurden auf der Straße zwei Fahrräder gestohlen.', 'Two bikes were stolen in the street yesterday.', { verb: 'voler' }),
        exo('pierres-b1:5', 'write', 'Le musée', 'a été fermé', 'l’année dernière.', ['est été fermé', 'a fermé été'], 'Das Museum wurde letztes Jahr geschlossen.', 'The museum was closed last year.', { verb: 'fermer' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'pierres.A2' }],
        temps: [
          { line: G('Elle est authentique. C’est certifié. Par quelqu’un de très sérieux.', 'Er ist echt. Das ist beglaubigt. Von einer sehr seriösen Person.', 'It’s authentic. It’s been certified. By somebody very reliable.', 'fier', 'montre') },
          { line: R('J’ai hâte de rencontrer cette personne.', 'Die Person würde ich gern kennenlernen.', 'I can’t wait to meet this person.', 'malice') },
          { line: G('En 1789, tout le monde voulait un morceau de la Bastille. Tout le monde !', '1789 wollten alle ein Stück von der Bastille. Alle!', 'In 1789 everybody wanted a piece of the Bastille. Everybody!', 'joie') },
          { line: R('Là-dessus, tu as raison. Et c’est une drôle d’histoire.', 'Da hast du recht. Und es ist eine seltsame Geschichte.', 'You’re right about that. And it’s an odd story.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Was stand um 1814 auf dem leeren Platz der Bastille?', 'What do you think: what stood on the empty square of the Bastille around 1814?'),
      options: [
        { id: 'statue', ...t('Une statue de Napoléon.', 'Eine Statue von Napoleon.', 'A statue of Napoleon.') },
        { id: 'elephant', ...t('Un éléphant géant.', 'Ein riesiger Elefant.', 'A giant elephant.') },
        { id: 'prison', ...t('Une nouvelle prison.', 'Ein neues Gefängnis.', 'A new prison.') },
        { id: 'marche', ...t('Un marché aux fleurs.', 'Ein Blumenmarkt.', 'A flower market.') },
      ],
      lines: [R('Quand on démolit une prison, il reste un grand trou, et une question : qu’est-ce qu’on met là ?', 'Reißt man ein Gefängnis ab, bleiben ein großes Loch und eine Frage: Was kommt da hin?', 'When you demolish a prison you’re left with a big hole, and a question: what do you put there?')],
      after: [R('Je ne dis rien. Mais l’une de ces réponses a mangé beaucoup de plâtre.', 'Ich sage nichts. Aber eine von diesen Antworten hat eine Menge Gips verschlungen.', 'I’m saying nothing. But one of those answers swallowed a great deal of plaster.', 'malice')],
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'abriss', depart: [50, 50, 0], endroits: ABRISS,
        temps: [
          { t: 'dit', line: R('La Bastille a été démolie pierre par pierre, par neuf cents ouvriers.', 'Die Bastille wurde Stein für Stein abgerissen, von neunhundert Arbeitern.', 'The Bastille was demolished stone by stone, by nine hundred workers.') },
          { t: 'dit', line: R('Ça a duré presque deux ans.', 'Das dauerte fast zwei Jahre.', 'It took almost two years.') },
          { t: 'dit', avec: { vue: [55, 70, 1] }, line: R('Le chantier est dirigé par un homme d’affaires : Palloy.', 'Geleitet wird die Baustelle von einem Geschäftsmann: Palloy.', 'The site is run by a businessman: Palloy.') },
          { t: 'dit', avec: { vue: [55, 70, 1] }, line: R('Il a commencé avant qu’on le lui demande.', 'Er hat angefangen, bevor ihn jemand darum bat.', 'He started before anybody asked him to.', 'malice') },
          {
            t: 'cherche', avec: { vue: [80, 88, 1.8] }, line: R('Ici, une pierre n’est plus jetée : elle est taillée avec soin. Là commence le commerce.', 'Hier wird ein Stein nicht mehr weggeworfen, sondern sorgfältig behauen. Da fängt das Geschäft an.', 'Here a stone isn’t being thrown away any more: it’s being carefully cut. That’s where the business starts.'), ok: 'macons', parmi: ['macons', 'promeneurs', 'porteur', 'charrette', 'chevaux'],
            re: R('Des encriers, des bagues, des maquettes… Un auteur de 1790 raconte qu’on en a vendu même à l’étranger.', 'Tintenfässer, Ringe, Modelle … Ein Autor berichtet 1790, dass man sie bis ins Ausland verkauft hat.', 'Inkwells, rings, models… A writer reports in 1790 that they were sold even abroad.', 'surprise'),
            rate: {
              promeneurs: R('Eux, ce sont déjà les clients.', 'Die beiden sind schon die Kundschaft.', 'Those two are the customers already.', 'malice'),
              porteur: R('Il la porte, il ne la taille pas. Regarde à sa gauche.', 'Er trägt den Stein, er behaut ihn nicht. Schau links von ihm.', 'He’s carrying it, not cutting it. Look to his left.'),
              charrette: R('La charrette, c’est pour la livraison.', 'Der Karren ist für die Lieferung.', 'The cart is for deliveries.'),
              chevaux: R('Les chevaux n’ont rien signé.', 'Die Pferde haben nichts unterschrieben.', 'The horses haven’t signed anything.', 'malice'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 60, 0.7] }, line: R('Ta ville démolit un vieux bâtiment célèbre. Une prison, une gare, un stade… On garde quelque chose, ou on efface tout ?', 'Deine Stadt reißt ein berühmtes altes Gebäude ab. Ein Gefängnis, einen Bahnhof, ein Stadion … Behält man etwas, oder soll alles weg?', 'Your town is demolishing a famous old building. A prison, a station, a stadium… Do you keep something, or wipe it all out?', 'neutre', 'reflechit'),
            goal: n('Sag, was man behalten sollte, und warum.', 'Say what should be kept, and why.'), help: t('Je garderais la porte, parce que tout le monde la connaît.', 'Ich würde das Tor behalten, weil es alle kennen.', 'I’d keep the door, because everybody knows it.'), extra: ['un mur', 'un musée'],
            hears: [
              { id: 'tout', kw: /^(?!.*(tout garder|faut garder|on garde|garderais (le|la|l'|un)))(?=.*(tout (effacer|demolir|detruire|casser|raser)|efface|rien|ne gard|on demolit|neuf))/, ok: true, re: [R('Table rase. Attention : ce sont les endroits vides qui font le plus rêver.', 'Alles weg. Vorsicht: Gerade leere Orte regen die Fantasie an.', 'A clean sweep. Careful: it’s the empty places that set people dreaming.', 'malice')] },
              { id: 'garde', kw: /(gard|conserv|musee|laiss|porte|mur|photo|escalier|facade|plaque|pierre|sauv|en faire|horloge|clocher)/, ok: true, re: [R('Un morceau, pour que les gens demandent : « C’était quoi, ici ? » Bonne idée.', 'Ein Stück, damit die Leute fragen: «Was war hier mal?» Gute Idee.', 'One piece, so that people ask: «What used to be here?» Good idea.', 'joie')] },
            ],
            other: [R('« Je garderais…, parce que… » Une porte ? Un mur ? Rien ?', '«Je garderais …, parce que …» Ein Tor? Eine Mauer? Nichts?', '«Je garderais…, parce que…» A door? A wall? Nothing?')],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Dans cette histoire, les choses sont prises, taillées, envoyées, vendues… Il nous faut le passif.', 'In dieser Geschichte werden Dinge genommen, behauen, verschickt, verkauft … Wir brauchen das Passiv.', 'In this story things are taken, cut, sent, sold… We need the passive.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: {}, traduit: true,
        temps: [
          { t: 'dit', line: R('La France vient d’être coupée en quatre-vingt-trois départements. Palloy a une idée par département, et c’est la même.', 'Frankreich ist gerade in dreiundachtzig Départements aufgeteilt worden. Palloy hat für jedes eine Idee, und zwar dieselbe.', 'France has just been divided into eighty-three départements. Palloy has one idea per département, and it’s the same one.', 'malice') },
          { t: 'dit', line: R('Il envoie une maquette de la Bastille à chaque département.', 'Er schickt jedem Département ein Modell der Bastille.', 'He sends a model of the Bastille to every département.') },
          { t: 'dit', line: R('Dans des caisses très lourdes, avec des discours.', 'In sehr schweren Kisten, mit Reden.', 'In very heavy crates, with speeches.') },
          {
            t: 'note', date: 'Nancy', lines: [G('Je suis la ville de Nancy. J’ouvre la lettre de Palloy. C’est beau. C’est grand. C’est… encombrant.', 'Ich bin die Stadt Nancy. Ich öffne den Brief von Palloy. Schön. Groß. Und … sperrig.', 'I’m the city of Nancy. I open Palloy’s letter. It’s beautiful. It’s big. It’s… bulky.', 'panique'), R('La réponse a été retrouvée. Elle est d’une politesse terrible.', 'Die Antwort ist erhalten. Sie ist fürchterlich höflich.', 'The answer has survived. It’s terribly polite.', 'malice')],
            ask: n('Was schreibt Nancy am 17. August 1790?', 'What does Nancy write on 17 August 1790?'),
            options: [
              { ...t('Nous rendons justice à vos talents, sans les placer sous nos yeux.', 'Wir würdigen Ihr Talent, ohne es uns vor Augen zu stellen.', 'We do justice to your talents, without placing them before our eyes.'), ok: true, re: R('Traduction : bravo, mais nous n’avons pas d’argent.', 'Übersetzt: Bravo, aber wir haben kein Geld.', 'Translation: well done, but we have no money.', 'joie') },
              { ...t('Nous n’avons pas été prévenus, et c’est affreux.', 'Man hat uns nicht Bescheid gesagt, und es ist scheußlich.', 'We weren’t told, and it’s hideous.'), re: G('Une ville ne dit pas ça. Une ville le pense.', 'So etwas sagt eine Stadt nicht. So etwas denkt sie.', 'A city doesn’t say that. A city thinks it.', 'fier') },
              { ...t('Envoyez-nous-en deux, pour faire joli.', 'Schicken Sie uns zwei, das sieht hübsch aus.', 'Send us two, they’ll look pretty.'), re: R('Deux ? Nancy n’a même pas l’argent pour une.', 'Zwei? Nancy hat nicht mal Geld für eins.', 'Two? Nancy can’t even afford one.', 'surprise') },
            ],
          },
          {
            t: 'note', date: 'Perpignan', lines: [G('Moi, je suis le département des Pyrénées-Orientales. J’ai du soleil, et j’ai des vignes.', 'Und ich bin das Département Pyrénées-Orientales. Ich habe Sonne, und ich habe Weinberge.', 'And I’m the département of the Pyrénées-Orientales. I’ve got sunshine, and I’ve got vineyards.', 'joie')],
            ask: n('Und wie dankt dieses Département für das Modell?', 'And how does this département say thank you for the model?'),
            options: [
              { ...t('Cent bouteilles de vin ont été envoyées à Palloy.', 'Palloy wurden hundert Flaschen Wein geschickt.', 'A hundred bottles of wine were sent to Palloy.'), ok: true, re: G('Cent bouteilles ! Pour une seule Bastille ! J’ai raté mon époque.', 'Hundert Flaschen! Für eine einzige Bastille! Ich bin in der falschen Zeit geboren.', 'A hundred bottles! For a single Bastille! I was born in the wrong century.', 'emu') },
              { ...t('Une montagne a été appelée « Palloy ».', 'Ein Berg wurde «Palloy» genannt.', 'A mountain was named «Palloy».'), re: R('Ça lui aurait plu. Mais pense à ce qu’on fait avec des vignes.', 'Das hätte ihm gefallen. Aber denk daran, was man mit Weinbergen macht.', 'He’d have liked that. But think what you do with vineyards.') },
              { ...t('La maquette a été renvoyée à Paris.', 'Das Modell wurde nach Paris zurückgeschickt.', 'The model was sent back to Paris.'), re: R('Avec ce poids ? Non, ils l’ont gardée, et ils ont dit merci.', 'Bei dem Gewicht? Nein, sie haben es behalten und sich bedankt.', 'At that weight? No, they kept it, and said thank you.') },
            ],
          },
          { t: 'dit', line: R('Refuser une offre sans vexer personne, c’est un métier.', 'Ein Angebot abzulehnen, ohne jemanden zu kränken, das ist ein Beruf.', 'Refusing an offer without offending anybody is a profession.', 'malice') },
          {
            t: 'mien', date: 'Aujourd’hui', line: G('Ma pierre, je te l’offre ! Douze kilos ! Elle a été emballée par mes soins. Réponds par écrit, c’est plus officiel.', 'Ich schenke dir meinen Stein! Zwölf Kilo! Von mir persönlich verpackt. Antworte schriftlich, das ist offizieller.', 'I’m giving you my stone! Twelve kilos! It’s been wrapped by me personally. Answer in writing, it’s more official.', 'joie'),
            goal: n('Lehne das Geschenk höflich ab. Danke ihm und nenn einen Grund.', 'Turn the present down politely. Thank him, and give a reason.'), help: t('Ce cadeau me touche beaucoup, mais malheureusement, mon appartement est trop petit.', 'Dieses Geschenk rührt mich sehr, aber leider ist meine Wohnung zu klein.', 'This present touches me very much, but unfortunately my flat is too small.'), extra: ['honneur', 'merci de'],
            hears: [
              { id: 'merci', kw: /^(?!.*\bje la (prends|veux|garde))(?=.*(merci|touche|gentil|remerci|heureu|honneur|magnifique|beau|belle))(?=.*(mais|malheureusement|helas|cependant|pourtant))/, ok: true, re: [G('C’est le plus beau « non » de ma vie. Je vais l’encadrer.', 'Das schönste Nein meines Lebens. Das rahme ich mir ein.', 'That’s the most beautiful «no» of my life. I’m going to frame it.', 'emu')] },
              { id: 'sec', kw: /(non|ne veux pas|ne peux pas|(ne l'|n')accepte pas|pas besoin|trop (lourd|petit|grand|genereux)|pas (de|la) place|refuse|desole|merite pas|prefere)/, ok: true, re: [G('Aïe. Nancy était plus douce. Mais j’ai compris.', 'Autsch. Nancy war sanfter. Aber ich habe verstanden.', 'Ouch. Nancy was gentler. But I get the message.', 'emu')] },
              { id: 'oui', kw: /(oui|accepte|d'accord|je (la|le) (prends|garde)|volontiers)/, ok: true, re: [G('Tu l’acceptes ? Mais… tout le monde refuse, normalement ! Attends, je réfléchis.', 'Du nimmst ihn an? Aber … normalerweise lehnen alle ab! Warte, ich überlege noch mal.', 'You’re accepting it? But… everybody usually refuses! Wait, let me think.', 'panique')] },
            ],
            other: [G('Merci d’abord, « mais » ensuite. C’est la règle des grandes villes.', 'Erst danken, dann «mais». So machen es die großen Städte.', 'First thank me, then «mais». That’s how the great cities do it.', 'fier')],
          },
        ],
      },
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-b1', 0],
      lines: [R('Pourquoi est-ce qu’on rapporte des objets de voyage ? On a déjà mille photos.', 'Warum bringt man eigentlich Dinge von Reisen mit? Man hat doch schon tausend Fotos.', 'Why do we bring things back from our travels? We’ve already got a thousand photos.', 'neutre', 'reflechit'), R('Et toi, tu rapportes quoi ? Ou alors, rien du tout ?', 'Und du, was bringst du mit? Oder gar nichts?', 'And you, what do you bring back? Or nothing at all?', 'joie')],
      goal: n('Erzähl ihr von einem Mitbringsel, oder erklär, warum du keine mitnimmst.', 'Tell her about something you brought back, or explain why you don’t bring things back.'),
      help: t('Je rapporte toujours un caillou. Il est gratuit, et il a été poli par la mer.', 'Ich bringe immer einen Kieselstein mit. Er kostet nichts, und er wurde vom Meer glatt geschliffen.', 'I always bring back a pebble. It’s free, and it was polished by the sea.'), extra: ['fabriqué', 'me rappeler'],
      hears: [
        { id: 'este', kw: /\b(est|sont) ete\b/, lines: [R('Petit détail : « a été », jamais « est été ». « Il a été acheté. »', 'Eine Kleinigkeit: «a été», nie «est été». «Il a été acheté.»', 'One small thing: «a été», never «est été». «Il a été acheté.»')] },
        { id: 'rien', kw: /(rien|inutile|poussiere|place|trop de choses|jamais|photo)/, ok: true, lines: [R('Le voyageur léger ! Palloy aurait pleuré.', 'Reisen mit leichtem Gepäck! Palloy hätte geweint.', 'Travelling light! Palloy would have wept.', 'malice')] },
        { id: 'chine', kw: /(chine|fabrique|magasin|boutique|aeroport|tour eiffel|magnet|aimant)/, ok: true, lines: [R('Et pourtant, on l’achète. Le souvenir n’est pas dans l’objet, il est collé dessus.', 'Und trotzdem kauft man es. Die Erinnerung steckt nicht im Gegenstand, sie klebt daran.', 'And we buy it anyway. The memory isn’t in the object, it’s stuck on it.', 'neutre', 'reflechit')] },
        { id: 'nature', kw: /(caillou|pierre|coquillage|sable|feuille|plage)/, ok: true, lines: [G('Un caillou ! Il te faut un certificat ? J’en fais.', 'Ein Kiesel! Brauchst du ein Zertifikat? Die mache ich.', 'A pebble! Do you need a certificate? I make those.', 'joie')] },
        { id: 'manger', kw: /(fromage|vin|chocolat|epice|the\b|cafe|manger|biscuit|huile)/, ok: true, lines: [R('Le seul souvenir qui disparaît à table. C’est peut-être le meilleur.', 'Das einzige Andenken, das bei Tisch verschwindet. Vielleicht das beste.', 'The only souvenir that disappears at dinner. Perhaps it’s the best one.', 'joie')] },
        { id: 'autre', kw: /(rapport|achet|souvenir|cadeau|rappel|voyage|garde)/, ok: true, lines: [R('Et si on te le volait, tu perdrais quoi ? L’objet, ou le jour ?', 'Und wenn man es dir stehlen würde, was wäre weg? Der Gegenstand oder der Tag?', 'And if it were stolen, what would you lose? The object, or the day?', 'emu')] },
      ],
      other: [R('Un objet, un voyage, une raison. « Je rapporte…, parce que… »', 'Ein Gegenstand, eine Reise, ein Grund. «Je rapporte …, parce que …»', 'An object, a journey, a reason. «Je rapporte…, parce que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'frise', ans: [{ id: 'a1789', an: '1789' }, { id: 'a1790', an: '1790' }, { id: 'a1814', an: 'vers 1814' }, { id: 'a1840', an: '1840' }, { id: 'a1880', an: '1880' }],
        cartes: {
          abriss: { image: 'abriss', vue: [45, 62, 1.1], nom: t('La démolition', 'Der Abriss', 'The demolition') },
          bal: { image: 'bal', vue: [42, 50, 1.2], nom: t('Le bal', 'Das Tanzfest', 'The ball') },
          gavroche: { image: 'gavroche', vue: [45, 52, 1.1], nom: t('Dans l’éléphant', 'Im Elefanten', 'Inside the elephant') },
          colonne: { image: 'colonne', vue: [63, 45, 1.3], nom: t('La colonne', 'Die Säule', 'The column') },
          cle: { image: 'cle', vue: [55, 45, 1], nom: t('La clé', 'Der Schlüssel', 'The key') },
          fete: { image: 'fete', vue: [50, 50, 1], nom: t('La fête nationale', 'Der Nationalfeiertag', 'The national holiday') },
        },
        depart: { pose: { a1789: 'abriss' } },
        temps: [
          { t: 'dit', line: R('Un trou, cinq dates. Voyons par quoi la prison a été remplacée.', 'Ein Loch, fünf Daten. Mal sehen, wodurch das Gefängnis ersetzt wurde.', 'One hole, five dates. Let’s see what the prison was replaced by.') },
          {
            t: 'carte', an: 'a1790', line: R('Un an après, une fête est donnée sur les ruines. Des arbres, des lampions, et des gens qui tournent jusqu’à la nuit.', 'Ein Jahr danach wird auf den Ruinen ein Fest gefeiert. Bäume, Lampions, und Leute, die sich bis in die Nacht drehen.', 'A year later a party is held on the ruins. Trees, lanterns, and people whirling round into the night.'), ask: n('Welches Bild gehört zu 1790?', 'Which picture belongs to 1790?'), ok: 'bal', parmi: ['bal', 'gavroche', 'colonne', 'fete'],
            re: R('Sur la porte, on pouvait lire : « Ici l’on danse. » Devant une prison, ça suffit.', 'Am Tor stand: «Hier wird getanzt.» Vor einem Gefängnis reichen drei Wörter.', 'On the gate you could read: «Here we dance.» In front of a prison, three words are enough.', 'emu'),
            rate: {
              gavroche: R('Ça, c’est à l’intérieur de quelque chose. On y vient.', 'Das ist im Inneren von etwas. Dazu kommen wir.', 'That’s inside something. We’ll get to it.', 'malice'),
              colonne: R('Très solide, cette colonne, pour une fête de quelques jours.', 'Sehr massiv, diese Säule, für ein Fest von ein paar Tagen.', 'Rather solid, that column, for a party of a few days.'),
              fete: R('Belle lumière, mais là, on est au bord de la Seine. Cherche les ruines et les arbres.', 'Schönes Licht, aber das ist an der Seine. Such die Ruinen und die Bäume.', 'Lovely lights, but that’s by the Seine. Look for the ruins and the trees.'),
            },
          },
          {
            t: 'an', carte: 'gavroche', line: R('Napoléon voulait un éléphant en bronze. Après lui, il ne reste que le modèle, en bois et en plâtre. Sur l’image, on est dans son ventre.', 'Napoleon wollte einen Elefanten aus Bronze. Nach ihm bleibt nur das Modell aus Holz und Gips. Auf dem Bild sind wir in seinem Bauch.', 'Napoleon wanted an elephant in bronze. After him only the model is left, in wood and plaster. In the picture we’re inside its belly.'), ask: n('Unter welches Jahr gehört der Elefant?', 'Which year does the elephant belong to?'), ok: 'a1814', parmi: ['a1814', 'a1840', 'a1880'],
            re: R('Et ce garçon y habite. C’est Gavroche, dans « Les Misérables » de Victor Hugo. Le modèle, lui, était grand comme une maison.', 'Und der Junge wohnt dort. Das ist Gavroche aus «Les Misérables» von Victor Hugo. Das Modell war groß wie ein Haus.', 'And that boy lives there. He’s Gavroche, from Victor Hugo’s «Les Misérables». The model was as big as a house.', 'surprise'),
            rate: {
              a1840: R('Napoléon perd le pouvoir bien avant. L’éléphant, lui, est resté longtemps, mais il est plus vieux.', 'Napoleon verliert die Macht viel früher. Der Elefant blieb lange stehen, aber er ist älter.', 'Napoleon loses power long before that. The elephant stayed for a long time, but it’s older.'),
              a1880: R('Trop tard : il a été démoli en 1846. Lui aussi.', 'Zu spät: Er wurde 1846 abgerissen. Er auch.', 'Too late: it was demolished in 1846. It too.', 'malice'),
            },
          },
          {
            t: 'carte', an: 'a1840', line: R('Une colonne est construite sur la place. Mais pas pour 1789 : elle est pour les morts d’une autre révolution, celle de 1830.', 'Auf dem Platz wird eine Säule gebaut. Aber nicht für 1789: Sie gilt den Toten einer anderen Revolution, der von 1830.', 'A column is built on the square. But not for 1789: it’s for the dead of another revolution, the one of 1830.'), ok: 'colonne', parmi: ['colonne', 'fete', 'cle'],
            re: R('Beaucoup de touristes se trompent. Et même une médaille de 1840 mélange les deux.', 'Viele Touristen verwechseln das. Und sogar eine Medaille von 1840 wirft beides zusammen.', 'Plenty of tourists get it wrong. Even a medal of 1840 mixes the two up.', 'joie'),
            rate: {
              cle: R('La clé est loin d’ici : elle est partie pour l’Amérique, en 1790.', 'Der Schlüssel ist weit weg: Er ging 1790 auf die Reise nach Amerika.', 'The key is far from here: it left for America, in 1790.'),
              fete: R('Ça, c’est une fête, avec des bateaux. Il faut une colonne !', 'Das ist ein Fest mit Booten. Wir brauchen eine Säule!', 'That’s a party, with boats. We need a column!', 'malice'),
            },
          },
          { t: 'dit', avec: { pose: { a1880: 'fete' }, montre: 'a1880' }, line: R('Et en 1880, le 14 juillet devient la fête nationale. La prison n’est plus là depuis longtemps. C’est peut-être plus facile comme ça.', 'Und 1880 wird der 14. Juli zum Nationalfeiertag. Das Gefängnis ist längst weg. Vielleicht ist es so sogar leichter.', 'And in 1880, 14 July becomes the national holiday. The prison has been gone for a long time. Perhaps that makes it easier.') },
          { t: 'dit', line: R('Un symbole, ça se transporte mieux qu’une prison.', 'Ein Symbol lässt sich leichter transportieren als ein Gefängnis.', 'A symbol is easier to carry around than a prison.') },
          { t: 'dit', line: G('Et ça se vend mieux.', 'Und es verkauft sich besser.', 'And it sells better.', 'malice') },
          {
            t: 'ecris', line: R('Raconte ton moment préféré de cette histoire.', 'Erzähl deine Lieblingsstelle aus dieser Geschichte.', 'Tell your favourite part of this story.', 'neutre', 'reflechit'),
            goal: n('Erzähl mit ein oder zwei Sätzen, was auf diesem Platz gebaut, gefeiert oder abgerissen wurde.', 'Say in a sentence or two what was built, celebrated or demolished on this square.'), help: t('Un éléphant a été construit sur la place, puis il a été démoli.', 'Auf dem Platz wurde ein Elefant gebaut, dann wurde er abgerissen.', 'An elephant was built on the square, then it was demolished.'), extra: ['remplacé par', 'pour'],
            hears: [
              { id: 'accord', kw: /(?<!\b(de|sur|dans|a|pour|par|avec|sous|devant|contre|en) )(?:la|une|cette|sa) (bastille|prison|colonne|fete|place|pierre|statue)( y)? a( y)? ete (construit|detruit|demoli|remplace|rase|donne|organise|transforme|casse|installe)\b|(?<!\b(de|sur|dans|a|pour|par|avec|sous|devant|contre|en) )(?:l'|un |cet )elephant( y)? a( y)? ete (construite|detruite|demolie|remplacee|rasee|installee)\b/, re: [R('Presque : le participe suit le nom. « La colonne a été construite », « l’éléphant a été construit ».', 'Fast: Das Partizip richtet sich nach dem Nomen. «La colonne a été construite», «l’éléphant a été construit».', 'Almost: the participle follows the noun. «La colonne a été construite», «l’éléphant a été construit».')] },
              { id: 'actif', kw: /\b(bastille|prison|elephant|colonne|place) a (construit|demoli|detruit)\b/, re: [R('Qui a démoli qui ? Avec « été » : « La Bastille a été démolie. »', 'Wer hat hier wen abgerissen? Mit «été»: «La Bastille a été démolie.»', 'Who demolished whom? With «été»: «La Bastille a été démolie.»', 'malice')] },
              { id: 'este', kw: /\b(est|sont) ete\b/, re: [R('« A été construit » : « être » se conjugue avec « avoir », même ici.', '«A été construit»: «être» wird mit «avoir» gebildet, auch hier.', '«A été construit»: «être» goes with «avoir», even here.')] },
              { id: 'elephant', kw: /elephant/, ok: true, re: [G('L’éléphant ! Évidemment, l’éléphant ! Il me manque, et je ne l’ai jamais vu.', 'Der Elefant! Natürlich der Elefant! Er fehlt mir, und ich habe ihn nie gesehen.', 'The elephant! Of course, the elephant! I miss it, and I never even saw it.', 'emu')] },
              { id: 'bal', kw: /(bal\b|dans|fete)/, ok: true, re: [R('Danser à l’endroit exact où l’on avait peur. Je comprends ton choix.', 'Genau da tanzen, wo man Angst hatte. Ich verstehe deine Wahl.', 'Dancing on the very spot where people were afraid. I can see why you chose it.', 'emu')] },
              { id: 'colonne', kw: /(colonne|1830|bastille|prison|demoli|construi|(a|ont) ete)/, ok: true, re: [R('Et voilà comment un trou devient une adresse.', 'Und so wird aus einem Loch eine Adresse.', 'And that’s how a hole becomes an address.', 'joie')] },
            ],
            other: [R('Choisis une image : elle a été construite, donnée, démolie ?', 'Such dir ein Bild aus: Wurde da etwas gebaut, gefeiert, abgerissen?', 'Choose a picture: was something built, held, demolished?')],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['pierres-b1-gus', 0],
      lines: [G('Palloy, patriote ! C’est ma signature. Vous désirez ? Une pierre ? Une bague ? Une petite Bastille pour la cheminée ?', 'Palloy, Patriot! So unterschreibe ich. Sie wünschen? Einen Stein? Einen Ring? Eine kleine Bastille für den Kamin?', 'Palloy, patriot! That’s my signature. What would you like? A stone? A ring? A little Bastille for the mantelpiece?', 'fier', 'salut'), G('Tout a été taillé dans la vraie prison. Demandez-moi ce que vous voulez !', 'Alles wurde aus dem echten Gefängnis gehauen. Fragen Sie, was Sie wollen!', 'It’s all been cut from the real prison. Ask me anything you like!', 'joie'), R('Ça, c’est Palloy qui le dit. Interroge-le !', 'Das sagt Palloy. Frag ihn aus!', 'That’s what Palloy says. Question him!', 'malice')],
      goal: n('Frag Palloy aus: Woher kommt das, wer hat es gemacht, wie kann man es prüfen?', 'Question Palloy: where does it come from, who made it, how can you check?'),
      help: t('Cette bague est très jolie, mais par qui a-t-elle été fabriquée ?', 'Dieser Ring ist sehr hübsch, aber von wem wurde er gemacht?', 'This ring is very pretty, but who was it made by?'), extra: ['une preuve', 'combien'],
      hears: [
        { id: 'este', kw: /\b(est|sont) ete\b/, lines: [G('« A été fabriquée », chère clientèle ! Même la grammaire est garantie, chez moi.', '«A été fabriquée», werte Kundschaft! Bei mir ist sogar die Grammatik garantiert.', '«A été fabriquée», my dear customer! With me even the grammar is guaranteed.', 'fier')] },
        { id: 'preuve', kw: /(preuve|certificat|document|papier|en blanc|platre|vrai|authentique|sur que|verifi|garanti|faux|copie)/, ok: true, lines: [G('La preuve ? Ma parole, imprimée ! J’ai même laissé un blanc pour votre nom.', 'Der Beweis? Mein Wort, gedruckt! Ich habe sogar eine Lücke für Ihren Namen gelassen.', 'Proof? My word, in print! I even left a blank for your name.', 'malice')] },
        { id: 'qui', kw: /(par qui|qui (a|les|l')|ouvrier|fabrique|taille|trouve|d'ou|vient|quand|mur)/, ok: true, lines: [G('Par mes ouvriers ! Neuf cents ! Demandez-leur. Pas tous en même temps.', 'Von meinen Arbeitern! Neunhundert! Fragen Sie sie. Nicht alle auf einmal.', 'By my workers! Nine hundred of them! Ask them. Not all at once.', 'fier')] },
        { id: 'prix', kw: /(prix|combien|cher|cout|argent|payer|livres)/, ok: true, lines: [G('L’argent ! Je vous parle de liberté, et vous me parlez d’argent. …Vous payez comment ?', 'Geld! Ich rede von Freiheit, und Sie reden von Geld. … Wie möchten Sie zahlen?', 'Money! I’m talking about liberty and you’re talking about money. …How would you like to pay?', 'malice')] },
        { id: 'droit', kw: /(droit|permission|appartien|a qui|vole|nation|ville)/, ok: true, lines: [G('À qui est une ruine ? À celui qui se lève le plus tôt. Je me lève très tôt.', 'Wem gehört eine Ruine? Dem, der am frühesten aufsteht. Ich stehe sehr früh auf.', 'Who does a ruin belong to? To whoever gets up earliest. I get up very early.', 'malice')] },
      ],
      other: [G('Posez votre question ! « Par qui…, d’où vient…, comment savoir si… »', 'Stellen Sie Ihre Frage! «Par qui …, d’où vient …, comment savoir si …»', 'Ask your question! «Par qui…, d’où vient…, comment savoir si…»', 'joie')],
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-b1', 1], keep: 'pierres.B1',
      lines: [R('L’étiquette. On ne sait pas d’où vient cette pierre-là. Mais on sait pourquoi quelqu’un en voulait une.', 'Das Schild. Wir wissen nicht, woher dieser Stein kommt. Aber wir wissen, warum jemand so einen haben wollte.', 'The label. We don’t know where this particular stone comes from. But we do know why somebody wanted one.', 'neutre', 'montre'), R('Comment est-ce qu’une prison démolie devient un symbole ?', 'Wie wird aus einem abgerissenen Gefängnis ein Symbol?', 'How does a demolished prison become a symbol?')],
      goal: n('Schreib das Schild: Was geschah mit der Bastille, und warum wollten die Leute ein Stück?', 'Write the label: what happened to the Bastille, and why did people want a piece?'),
      help: t('La Bastille a été démolie, et ses pierres ont été vendues, parce que chacun voulait un morceau de liberté.', 'Die Bastille wurde abgerissen, und ihre Steine wurden verkauft, weil jeder ein Stück Freiheit wollte.', 'The Bastille was demolished and its stones were sold, because everybody wanted a piece of freedom.'), extra: ['envoyées', 'le symbole'],
      hears: [
        { id: 'accord', kw: /(?<!\b(de|sur|dans|a|pour|par|avec|sous|devant|contre|en) )(?:la|une|cette|sa) (bastille|prison|forteresse|pierre) a ete (construit|detruit|demoli|vendu|rase|transforme|casse|taille|envoye)\b|(?<!\b(de|sur|dans|a|pour|par|avec) )(?:les|ses|des) pierres ont ete (vendu|transforme|casse|taille|envoye|construit|detruit)e?\b/, lines: [R('Presque : le participe suit le nom. « La colonne a été construite », « l’éléphant a été construit ».', 'Fast: Das Partizip richtet sich nach dem Nomen. «La colonne a été construite», «l’éléphant a été construit».', 'Almost: the participle follows the noun. «La colonne a été construite», «l’éléphant a été construit».')] },
        { id: 'actif', kw: /\b(bastille|prison) a (demoli|detruit|vendu)\b/, lines: [R('Qui a démoli qui ? Avec « été » : « La Bastille a été démolie. »', 'Wer hat hier wen abgerissen? Mit «été»: «La Bastille a été démolie.»', 'Who demolished whom? With «été»: «La Bastille a été démolie.»', 'malice')] },
        { id: 'este', kw: /\b(est|sont) ete\b/, lines: [R('« A été », « ont été ». Le reste est presque imprimé.', '«A été», «ont été». Der Rest ist schon fast gedruckt.', '«A été», «ont été». The rest is as good as printed.')] },
        { id: 'pas', kw: /(n'a|n'ont) pas ete (demoli|detrui|casse|vendu)|bastille[a-z' ]* (existe|est la) (encore|toujours)/, lines: [R('Si, elle a été démolie. Tu peux chercher sur la place : il reste le nom, et un tracé au sol.', 'Doch, sie wurde abgerissen. Such ruhig auf dem Platz: Geblieben sind der Name und ein Umriss im Pflaster.', 'It was demolished, all right. Look around the square: the name is left, and an outline in the paving.')] },
        { id: 'deux', kw: /(?=.*(demoli|detrui|casse|vendu|taille|envoye|prison|bastille|pierre))(?=.*(parce|car|pour|symbol|libert|voulai|souvenir|peur))/, ok: true, lines: [R('Les murs d’un côté, l’idée de l’autre. J’imprime, et je la signe avec toi.', 'Auf der einen Seite die Mauern, auf der anderen die Idee. Das drucke ich, und wir unterschreiben zusammen.', 'The walls on one side, the idea on the other. I’ll print it, and we’ll sign it together.', 'joie', 'bravo')] },
        { id: 'fait', kw: /(demoli|vendu|pierre|bastille)/, lines: [R('Ça, c’est ce qui s’est passé. Et pourquoi les gens en voulaient-ils ?', 'Das ist passiert. Und warum wollten die Leute so etwas haben?', 'That’s what happened. And why did people want them?')] },
      ],
      other: [R('« La Bastille a été…, et les gens voulaient…, parce que… »', '«La Bastille a été …, et les gens voulaient …, parce que …»', '«La Bastille a été…, et les gens voulaient…, parce que…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Regarde ! Ma pierre retient la porte, et en plus, elle écrase mes factures.', 'Schau mal! Mein Stein hält die Tür auf, und außerdem beschwert er meine Rechnungen.', 'Look! My stone holds the door open, and it keeps my bills flat as well.', 'joie')],
      goal: n('Zwei Dinge auf einmal! Sag es mit der passenden Redensart.', 'Two things at once! Say so with the right idiom.'),
      options: [
        { ...t('D’une pierre deux coups !', 'Zwei Fliegen mit einer Klappe!', 'Two birds with one stone!'), ok: true, re: [G('Exactement. Authentique ou pas, elle travaille.', 'Genau. Echt oder nicht, arbeiten tut er.', 'Exactly. Authentic or not, it does its job.', 'fier')] },
        { ...t('Jamais deux sans trois !', 'Aller guten Dinge sind drei!', 'Things always come in threes!'), re: [G('Trois ? Il n’y a pas de troisième porte. …Si, le four.', 'Drei? Es gibt keine dritte Tür. … Doch, die vom Backofen.', 'Three? There’s no third door. …Yes there is, the oven.', 'malice')] },
        { ...t('Tu as un cœur de pierre !', 'Du hast ein Herz aus Stein!', 'You’ve got a heart of stone!'), re: [G('Moi ? J’ai pleuré pour un éléphant !', 'Ich? Ich habe um einen Elefanten geweint!', 'Me? I cried over an elephant!', 'emu')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'pierres.B1', avant: [{ niveau: 'A2', cle: 'pierres.A2' }],
        temps: [
          { line: R('Et si on rencontrait enfin cet expert très sérieux ?', 'Wollen wir jetzt endlich diese sehr seriöse Person kennenlernen?', 'Shall we finally meet this very reliable expert?', 'malice') },
          { retourne: n('Dreh den Stein um.', 'Turn the stone over.'), line: R('« Signé : Gus. » L’expert est dans la pièce.', '«Gezeichnet: Gus.» Die Fachperson ist im Raum.', '«Signed: Gus.» The expert is in the room.', 'surprise') },
          { line: G('Palloy signait bien les siens lui-même !', 'Palloy hat seine doch auch selbst unterschrieben!', 'Palloy signed his own, didn’t he!', 'panique') },
          { line: R('C’est vrai. Tu as été formé par les meilleurs.', 'Stimmt. Du hast vom Besten gelernt.', 'That’s true. You were trained by the best.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'elephant',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('L’éléphant ! Et tu l’as dit sans rire. Chapeau.', 'Der Elefant! Und das, ohne zu lachen. Hut ab.', 'The elephant! And you said it with a straight face. Hats off.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('C’était l’éléphant, la réponse la plus bête des quatre. L’Histoire fait ce qu’elle veut.', 'Es war der Elefant, die albernste der vier Antworten. Die Geschichte macht, was sie will.', 'It was the elephant, the silliest of the four answers. History does as it pleases.', 'malice')] }],
    },
  ],
  hook: R('Cinq objets, cinq étiquettes neuves. Il ne manque plus qu’un visiteur. Et le premier qui arrive a une question.', 'Fünf Stücke, fünf neue Schilder. Jetzt fehlt nur noch jemand, der sie ansieht. Und der erste Besuch hat eine Frage.', 'Five objects, five new labels. All we need now is a visitor. And the first one to arrive has a question.', 'neutre'),
};

export const b1: Fassung = {
  day, minutes: 19,
  but: n('Sagen, was mit etwas geschah: «a été démoli», «a été remplacé par …»', 'Saying what was done to something: «a été démoli», «a été remplacé par …»'),
  neuf: n('Du beantwortest Palloys Pakete und findest heraus, was nach der Bastille auf dem leeren Platz stand.', 'You answer Palloy’s parcels and find out what stood on the empty square after the Bastille.'),
  sais: [
    { ...n('ein Geschenk höflich ablehnen', 'turn down a present politely'), fr: 'Ce cadeau me touche beaucoup, mais mon appartement est trop petit.' },
    { ...n('die Geschichte eines Ortes erzählen', 'tell the story of a place'), fr: 'Un éléphant a été construit sur la place, puis il a été démoli.' },
    { ...n('zwei Dinge auf einmal erledigen, als Redensart', 'an idiom for doing two things at once'), fr: 'D’une pierre deux coups !' },
  ],
  trouvailles: [
    { id: 'cle', titre: t('La clé d’Amérique', 'Der Schlüssel in Amerika', 'The key in America'), dit: n('Am 17. März 1790 schrieb Lafayette an George Washington, er schenke ihm den Hauptschlüssel der Bastille. Er hängt noch heute in dessen Haus.', 'On 17 March 1790 Lafayette wrote to George Washington that he was giving him the main key of the Bastille. It still hangs in his house today.'), image: 'cle', vue: [55, 45, 1.3] },
    { id: 'elephant', titre: t('Le ventre de l’éléphant', 'Im Bauch des Elefanten', 'The belly of the elephant'), dit: n('Um 1814 stand auf dem Platz ein Elefant aus Holz und Gips. Victor Hugo ließ den Jungen Gavroche darin wohnen.', 'Around 1814 an elephant of wood and plaster stood on the square. Victor Hugo had the boy Gavroche live inside it.'), image: 'gavroche', vue: [42, 42, 1.6] },
    { id: 'medaille', titre: t('Deux révolutions, une médaille', 'Zwei Revolutionen, eine Medaille', 'Two revolutions, one medal'), dit: n('«Den Kämpfern vom Juli 1789 und 1830»: Schon 1840 vermischte eine Medaille die Säule mit der Bastille.', '«To the fighters of July 1789 and 1830»: as early as 1840 a medal mixed up the column and the Bastille.'), image: 'medaille', vue: [25, 50, 1.6] },
  ],
};
