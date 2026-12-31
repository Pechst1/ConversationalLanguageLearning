import type { Day } from '../types';
import { G, L, N, V, X, n, t, tip, tiret } from './dire';

/** Saturday. A house for sale, a cut page, a receipt from an hour when the café is closed. */
export const day1: Day = {
  n: 1,
  day: t('samedi', 'Samstag', 'Saturday'),
  title: t('La page qui manque', 'Die fehlende Seite', 'The missing page'),
  bref: t('Tu entres au Mistral, et la maison est à vendre. Odile a disparu. Dans son carnet, il manque une page.', 'Du kommst ins Mistral, und das Haus soll verkauft werden. Odile ist verschwunden. In ihrem Heft fehlt eine Seite.', 'You walk into Le Mistral, and the house is for sale. Odile is gone. A page is missing from her notebook.'),
  cover: {
    shot: { set: 'porte', cast: [{ who: 'gus', x: 300, face: 'panique' }] },
    line: G('Te voilà ! Viens vite !', 'Da bist du ja! Komm schnell!', 'There you are! Come quick!', 'panique', 'salut'),
  },
  learn: {
    rules: ['FR2_A21_PC_AVOIR', 'FR2_A12_PC_CHUNKS', 'FR2_A11_QUESTION_WORDS'],
    words: [
      { fr: 'l’immeuble', de: 'das Haus, das Gebäude', en: 'the building', line: 'Tu veux acheter l’immeuble ?' },
      { fr: 'vendre', de: 'verkaufen', en: 'to sell', line: 'On cherche pourquoi il vend. Et moi, je fais un plan.', form: 'vend' },
      { fr: 'le carnet', de: 'das Heft, das Notizbuch', en: 'the notebook', line: 'Hier, j’ai trouvé son carnet !' },
      { fr: 'couper', de: 'schneiden', en: 'to cut', line: 'Qui a coupé la page ?', form: 'coupé' },
      { fr: 'fermé', de: 'geschlossen', en: 'closed', line: 'Donc, à six heures, il est fermé !' },
      { fr: 'promettre', de: 'versprechen', en: 'to promise', line: 'Je ne dis pas son nom. J’ai promis.', form: 'promis' },
    ],
  },
  steps: [
    {
      do: 'find', obj: 'affiche',
      shot: { set: 'porte', cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      lines: [
        G('Il vend ! Il vend tout l’immeuble !', 'Er verkauft! Er verkauft das ganze Haus!', 'He’s selling! He’s selling the whole building!', 'panique', 'oups'),
        N('Le Mistral aussi ?', 'Das Mistral auch?', 'The Mistral too?', 'surprise'),
        G('Surtout le Mistral !', 'Vor allem das Mistral!', 'Above all the Mistral!', 'panique'),
      ],
      ask: G('C’est quel jour ? Regarde l’affiche !', 'An welchem Tag? Sieh auf den Aushang!', 'Which day? Look at the notice!', 'surprise', 'montre'),
      ok: 'jour',
      miss: {
        heure: N('Non, ça, c’est l’heure.', 'Nein, das ist die Uhrzeit.', 'No, that’s the time.', 'neutre'),
        vente: G('Ça, je sais ! Mais quel jour ?', 'Das weiß ich! Aber an welchem Tag?', 'I know that! But which day?', 'panique'),
        nom: G('Ça, c’est lui. Monsieur Marchand.', 'Das ist er. Monsieur Marchand.', 'That’s him. Monsieur Marchand.', 'fatigue'),
      },
      after: [
        N('Mercredi. On a quatre jours. C’est un signe.', 'Mittwoch. Wir haben vier Tage. Das ist ein Zeichen.', 'Wednesday. We have four days. It’s a sign.', 'fier'),
        G('C’est quatre jours, Marin. C’est tout.', 'Das sind vier Tage, Marin. Mehr nicht.', 'It’s four days, Marin. That’s all.', 'fatigue'),
      ],
    },
    {
      do: 'hear', obj: null,
      line: G('Au printemps, ici, c’est un hôtel.', 'Im Frühling ist hier ein Hotel.', 'In the spring, this will be a hotel.', 'emu'),
      ok: n('Im Frühling ist hier ein Hotel.', 'In the spring, this will be a hotel.'),
      not: [n('Im Frühling machen wir Urlaub.', 'In the spring we’re going on holiday.'), n('Im Winter ist das Café zu.', 'The café is closed in winter.')],
    },
    {
      do: 'say',
      goal: n('Das darf nicht passieren. Frag, was ihr tun könnt.', 'That can’t happen. Ask what you can do.'),
      options: [
        { ...t('On fait quoi ?', 'Was machen wir?', 'What do we do?'), ok: true, re: [G('On cherche pourquoi il vend. Et moi, je fais un plan.', 'Wir finden heraus, warum er verkauft. Und ich mache einen Plan.', 'We find out why he’s selling. And I make a plan.', 'fier', 'signature'), N('Oh non.', 'Oh nein.', 'Oh no.', 'surprise')] },
        { ...t('C’est combien ?', 'Wie viel kostet es?', 'How much is it?'), re: [G('Tu veux acheter l’immeuble ?', 'Willst du das Haus kaufen?', 'You want to buy the building?', 'surprise')] },
        { ...t('On va où ?', 'Wohin gehen wir?', 'Where are we going?'), re: [N('Nulle part. C’est ça, le problème.', 'Nirgendwohin. Das ist ja das Problem.', 'Nowhere. That’s the problem.', 'emu')] },
      ],
    },
    {
      do: 'lines',
      shot: { set: 'porte', cast: [{ who: 'lila', x: 330 }] },
      lines: [L('Te voilà ! Monte chez Odile. Vite !', 'Da bist du ja! Komm rauf zu Odile. Schnell!', 'There you are! Come up to Odile’s. Quick!', 'surprise', 'salut'), V('J’arrive !', 'Ich komme!', 'I’m coming!')],
    },
    {
      do: 'gap',
      shot: { set: 'odile', cast: [{ who: 'lila', x: 330 }] },
      lines: [
        L('C’est la cuisine de ma grand-mère, Odile.', 'Das ist die Küche meiner Großmutter Odile.', 'This is my grandmother Odile’s kitchen.', 'neutre'),
        L('Un jour, elle est partie. Personne ne sait pourquoi.', 'Eines Tages ist sie weggegangen. Niemand weiß, warum.', 'One day she left. Nobody knows why.', 'emu'),
      ],
      who: 'lila', a: 'Personne ne sait', w: 'pourquoi', b: '.', not: ['comment', 'combien'],
      tr: n('Niemand weiß, warum.', 'Nobody knows why.'),
      tip: tip('*pourquoi*', 'warum. comment = wie, combien = wie viel.', 'why. comment = how, combien = how much.'),
    },
    {
      do: 'find', obj: 'carnet',
      lines: [L('Hier, j’ai trouvé son carnet !', 'Gestern habe ich ihr Heft gefunden!', 'Yesterday I found her notebook!', 'joie')],
      ask: L('Mais il manque une page. Tu vois où ?', 'Aber eine Seite fehlt. Siehst du, wo?', 'But a page is missing. Do you see where?', 'surprise', 'reflechit'),
      ok: 'coupure',
      miss: {
        gauche: L('Ça, c’est Gus. Il casse toujours des verres.', 'Das ist Gus. Er zerbricht immer Gläser.', 'That’s Gus. He’s always breaking glasses.', 'malice'),
        date: L('« M. m’a demandé… » Demandé quoi ? Regarde à côté !', '„M. hat mich gefragt …“ Was gefragt? Sieh daneben!', '“M. asked me…” Asked what? Look next to it!', 'surprise'),
        blanc: L('Cette page est vide. Regarde à côté !', 'Diese Seite ist leer. Sieh daneben!', 'This page is empty. Look next to it!', 'neutre'),
      },
      after: [L('Voilà ! La page est coupée !', 'Da! Die Seite ist herausgeschnitten!', 'There! The page has been cut out!', 'surprise', 'montre')],
    },
    { do: 'clue', name: t('La page coupée', 'Jemand hat eine Seite aus Odiles Heft geschnitten.', 'Someone cut a page out of Odile’s notebook.') },
    {
      do: 'build', obj: null,
      goal: n('Wer hat die Seite herausgeschnitten?', 'Who cut out the page?'),
      fr: 'Qui a coupé la page ?', extra: ['quand', 'coupe'],
      tip: tip('Qui *a coupé* la page ?', 'Vergangenheit: a + coupé. Nach „qui“ kommt direkt das Verb.', 'Past: a + coupé. The verb comes straight after “qui”.'),
      after: [L('Je ne sais pas. Mais il y avait ça, dedans.', 'Ich weiß es nicht. Aber das hier lag darin.', 'I don’t know. But this was inside.', 'neutre', 'reflechit')],
    },
    {
      do: 'find', obj: 'caisse',
      ask: L('Un ticket du Mistral ! À quelle heure ?', 'Ein Bon vom Mistral! Um wie viel Uhr?', 'A receipt from the Mistral! What time?', 'surprise'),
      ok: 'heure',
      miss: {
        date: L('Ça, c’est la date : le six décembre. Et l’heure ?', 'Das ist das Datum: der sechste Dezember. Und die Uhrzeit?', 'That’s the date: the sixth of December. And the time?', 'neutre'),
        nom: L('Oui, c’est le Mistral. Mais à quelle heure ?', 'Ja, das ist das Mistral. Aber um wie viel Uhr?', 'Yes, that’s the Mistral. But what time?', 'neutre'),
        cafe: L('Un café crème. Le café d’Odile… Et l’heure ?', 'Ein Milchkaffee. Odiles Kaffee … Und die Uhrzeit?', 'A coffee with cream. Odile’s coffee… And the time?', 'emu'),
        total: L('Ça, c’est le prix. Et l’heure ?', 'Das ist der Preis. Und die Uhrzeit?', 'That’s the price. And the time?', 'neutre'),
      },
      after: [L('Six heures douze ! Et le café ouvre à quelle heure ?', 'Sechs Uhr zwölf! Und wann macht das Café auf?', 'Twelve past six! And what time does the café open?', 'surprise', 'reflechit')],
    },
    {
      do: 'say', obj: null,
      goal: n('Du hast es an der Tür gesehen: um sieben.', 'You saw it on the door: at seven.'),
      options: [
        { ...t('À sept heures.', 'Um sieben Uhr.', 'At seven o’clock.'), ok: true, re: [L('Donc, à six heures, il est fermé !', 'Also ist es um sechs noch zu!', 'So at six it’s closed!', 'surprise')] },
        { ...t('À sept euros.', 'Für sieben Euro.', 'For seven euros.'), re: [L('Un café à sept euros ? Même à Paris, non.', 'Ein Kaffee für sieben Euro? Nicht mal in Paris.', 'Coffee for seven euros? Not even in Paris.', 'malice')] },
        { ...t('Il est sept heures.', 'Es ist sieben Uhr.', 'It’s seven o’clock.'), re: [L('Maintenant ? Non. Il ouvre à quelle heure ?', 'Jetzt? Nein. Wann macht es auf?', 'Now? No. What time does it open?', 'neutre')] },
      ],
    },
    {
      do: 'who',
      ask: n('Wer ist schon um sechs Uhr morgens im Mistral?', 'Who is at the Mistral at six in the morning?'),
      ok: 'margaux', not: ['gus', 'marin'],
      miss: L('Lui ? À six heures, il dort !', 'Der? Um sechs schläft der noch!', 'Him? At six he’s asleep!', 'joie'),
      after: [L('Margaux… Va lui parler. À moi, elle ne dit rien.', 'Margaux … Geh und rede mit ihr. Mir sagt sie nichts.', 'Margaux… Go and talk to her. She won’t tell me anything.', 'malice')],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Attends. Avec Margaux, il faut les bons mots. On s’entraîne !', 'Warte. Bei Margaux brauchst du die richtigen Wörter. Wir üben!', 'Wait. With Margaux you need the right words. Let’s practise!', 'malice', 'montre')],
      after: [L('Voilà. Tu sais tout. Vas-y !', 'So. Du kannst alles. Los!', 'There. You know it all. Go!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] },
      lines: [X('C’est fermé.', 'Es ist geschlossen.', 'We’re closed.', 'neutre')],
      goal: n('Grüß sie und bestell höflich einen Kaffee.', 'Greet her and politely order a coffee.'),
      options: [
        { ...t('Bonjour ! Un café, s’il vous plaît.', 'Guten Tag! Einen Kaffee, bitte.', 'Hello! A coffee, please.'), ok: true, re: [X('Bon. Un café. Et après, tu parles.', 'Na gut. Ein Kaffee. Und dann redest du.', 'Fine. One coffee. And then you talk.', 'malice')] },
        { ...t('Donnez-moi un café.', 'Geben Sie mir einen Kaffee.', 'Give me a coffee.'), re: [X('Et « bonjour », c’est pour les chiens ?', 'Und „Guten Tag“ sagt man nur zu Hunden?', 'And “hello” is just for dogs?', 'neutre')] },
        { ...t('Je suis un café.', 'Ich bin ein Kaffee.', 'I am a coffee.'), re: [X('Enchantée. Moi, c’est Margaux.', 'Sehr erfreut. Ich bin Margaux.', 'Nice to meet you. I’m Margaux.', 'malice')] },
      ],
    },
    {
      do: 'build',
      goal: n('Frag sie: Waren Sie um sechs Uhr hier?', 'Ask her: were you here at six?'),
      fr: 'Vous étiez ici à six heures ?', extra: ['êtes', 'heure'],
      alt: ['À six heures vous étiez ici ?', 'Vous étiez à six heures ici ?', ...tiret('Étiez-vous ici à six heures ?')],
      tip: tip('Vous *étiez* ici.', 'étiez = waren. êtes = sind.', 'étiez = were. êtes = are.'),
      after: [X('À six heures, je dors.', 'Um sechs Uhr schlafe ich.', 'At six I’m asleep.', 'neutre')],
    },
    {
      do: 'say', obj: 'caisse',
      goal: n('Das stimmt nicht, und du kannst es beweisen.', 'That’s not true, and you can prove it.'),
      options: [
        { ...t('Et ce ticket, alors ?', 'Und dieser Bon?', 'And what about this receipt?'), ok: true, re: [X('…Où tu as trouvé ça ?', '… Wo hast du das gefunden?', '…Where did you find that?', 'surprise')] },
        { ...t('Vous dormez bien ?', 'Schlafen Sie gut?', 'Do you sleep well?'), re: [X('Très bien, merci. Autre chose ?', 'Sehr gut, danke. Sonst noch etwas?', 'Very well, thanks. Anything else?', 'neutre')] },
        { ...t('Moi aussi, je dors.', 'Ich schlafe auch.', 'I’m asleep too.'), re: [X('Alors, bonne nuit.', 'Dann gute Nacht.', 'Then good night.', 'malice')] },
      ],
    },
    {
      do: 'gap', obj: null,
      a: 'C’est vous qui avez', w: 'coupé', b: 'la page.', not: ['couper', 'coupez'],
      tr: n('Sie haben die Seite herausgeschnitten.', 'You’re the one who cut out the page.'),
      tip: tip('vous avez *coupé*', 'Nach avez steht das Partizip auf -é. Es klingt genau wie couper und coupez.', 'After avez comes the participle in -é. It sounds just like couper and coupez.'),
      after: [X('Ah oui ? Et pourquoi tu penses ça ?', 'Ach ja? Und warum denkst du das?', 'Oh really? And why do you think that?', 'neutre', 'reflechit')],
    },
    {
      do: 'free', talk: ['margaux-1', 0],
      goal: n('Sag ihr, was dich darauf gebracht hat.', 'Tell her what gave it away.'),
      help: t('Le ticket dit six heures douze.', 'Auf dem Bon steht sechs Uhr zwölf.', 'The receipt says twelve past six.'), extra: ['sept'],
      hears: [
        // the tile that lies: the whole case hangs on this hour
        { id: 'sept', kw: /^(?!.*(\bsix\b|\b6)).*((\bsept|\b7) ?(heures|h) ?(douze|12)|(ticket|recu) .*(\bsept\b|\b7))/, lines: [X('Hm. Et le ticket, il dit quoi ?', 'Hm. Und was steht auf dem Bon?', 'Hm. And what does the receipt say?', 'neutre')] },
        { id: 'heure', kw: /six|\b6\b|6 ?h|douze|heure|matin|ferme|ouvre|tot\b/, ok: true, lines: [X('Six heures douze. Évidemment.', 'Sechs Uhr zwölf. Natürlich.', 'Twelve past six. Of course.', 'fatigue')] },
        { id: 'ticket', kw: /ticket|caisse|papier|recu|creme|cafe/, ok: true, lines: [X('Un petit ticket. J’ai été bête.', 'Ein kleiner Bon. Wie dumm von mir.', 'One little receipt. That was silly of me.', 'fatigue')] },
        { id: 'seule', kw: /seul|personne|cle\b|cles\b|amie|odile|toujours/, ok: true, lines: [X('Tu regardes bien, toi.', 'Du siehst genau hin.', 'You notice things.', 'malice')] },
        { id: 'sais', kw: /sais pas|aucune idee|crois|pense|peut-etre/, lines: [X('Penser, c’est bien. Et le ticket, il dit quoi ?', 'Denken ist gut. Und was steht auf dem Bon?', 'Thinking is good. And what does the receipt say?', 'malice')] },
      ],
      other: [X('Hm. Et le ticket, il dit quoi ?', 'Hm. Und was steht auf dem Bon?', 'Hm. And what does the receipt say?', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-1', 1],
      lines: [X('Et toi, pourquoi tu cherches ?', 'Und du, warum suchst du?', 'And you, why are you looking?', 'neutre', 'reflechit')],
      goal: n('Sag ihr, warum dir das wichtig ist.', 'Tell her why this matters to you.'),
      help: t('Je veux aider Lila.', 'Ich möchte Lila helfen.', 'I want to help Lila.'), extra: ['aide'],
      hears: [
        { id: 'lila', kw: /lila|ami|aide|gus|marin/, ok: true, lines: [X('Lila a de la chance.', 'Lila hat Glück.', 'Lila is lucky.', 'emu')] },
        { id: 'cafe', kw: /cafe|bar\b|mistral|maison|immeuble|vend|habite/, ok: true, lines: [X('Moi aussi, j’aime cet endroit.', 'Ich mag diesen Ort auch.', 'I love this place too.', 'emu')] },
        { id: 'odile', kw: /odile|savoir|curieu|histoire|verite|trouver|comprendre|partie/, ok: true, lines: [X('Odile aussi voulait tout savoir.', 'Odile wollte auch alles wissen.', 'Odile wanted to know everything too.', 'malice')] },
        { id: 'autre', kw: /\b(je|j'|parce|pour|c'est|elle|il|on)\b|\bj'/, ok: true, lines: [X('C’est une bonne raison.', 'Das ist ein guter Grund.', 'That’s a good reason.', 'neutre')] },
      ],
      other: [X('Pardon ? Dis-moi ça en français.', 'Wie bitte? Sag mir das auf Französisch.', 'Sorry? Tell me that in French.', 'neutre')],
      after: [X('Bon. La page, c’est moi.', 'Na gut. Das mit der Seite war ich.', 'All right. The page, that was me.', 'emu')],
    },
    {
      do: 'hear',
      line: X('J’ai promis à Odile. Il ne doit jamais savoir.', 'Ich habe es Odile versprochen. Er darf es nie erfahren.', 'I promised Odile. He must never know.', 'emu'),
      ok: n('Sie hat es Odile versprochen: Er darf es nie erfahren.', 'She promised Odile: he must never know.'),
      not: [n('Odile hat ihr versprochen, bald zurückzukommen.', 'Odile promised her she’d be back soon.'), n('Sie hat Odile alles über ihn erzählt.', 'She told Odile everything about him.')],
    },
    {
      do: 'say',
      goal: n('Er? Frag, wer das ist.', 'He? Ask who that is.'),
      options: [
        { ...t('C’est qui ?', 'Wer ist das?', 'Who is it?'), ok: true, re: [X('Je ne dis pas son nom. J’ai promis.', 'Seinen Namen sage ich nicht. Ich habe es versprochen.', 'I won’t say his name. I promised.', 'neutre'), X('Mais personne ne m’a parlé d’un ticket de bus.', 'Aber von einem Busticket hat niemand etwas gesagt.', 'But nobody said anything about a bus ticket.', 'malice', 'signature')] },
        { ...t('C’est quoi ?', 'Was ist das?', 'What is it?'), re: [X('« Quoi » ? Il va être content.', '„Was“? Da wird er sich aber freuen.', '“What”? He’ll be delighted.', 'malice')] },
        { ...t('C’est où ?', 'Wo ist das?', 'Where is it?'), re: [X('Ici. C’est toujours ici.', 'Hier. Es ist immer hier.', 'Here. It’s always here.', 'neutre')] },
      ],
    },
    {
      do: 'find', obj: 'ticket',
      ask: X('Lis. Odile n’était pas seule, ce jour-là.', 'Lies. Odile war an dem Tag nicht allein.', 'Read it. Odile wasn’t alone that day.', 'malice'),
      ok: 'main',
      miss: {
        bus: X('Le 46, oui. Mais avec qui ?', 'Der 46er, ja. Aber mit wem?', 'The 46, yes. But with whom?', 'neutre'),
        trajet: X('Jusqu’au lac, oui. Mais avec qui ?', 'Bis zum See, ja. Aber mit wem?', 'All the way to the lake, yes. But with whom?', 'neutre'),
        jour: X('Un dimanche, oui. Mais avec qui ?', 'Ein Sonntag, ja. Aber mit wem?', 'A Sunday, yes. But with whom?', 'neutre'),
      },
    },
    { do: 'clue', name: t('Le 46, avec M.', 'Odile fuhr sonntags Bus. Mit jemandem, der „M.“ heißt.', 'On Sundays Odile took the bus. With someone called “M.”') },
    {
      do: 'choice', key: 'secret', obj: null,
      lines: [X('Et Lila ? Tu vas lui dire, pour la page ?', 'Und Lila? Sagst du ihr das mit der Seite?', 'And Lila? Will you tell her about the page?', 'neutre', 'reflechit')],
      ask: n('Margaux hat die Seite. Sagst du es Lila?', 'Margaux has the page. Do you tell Lila?'),
      options: [
        { id: 'garder', ...t('Je ne dis rien à Lila.', 'Ich sage Lila nichts.', 'I won’t tell Lila anything.'), re: [X('Merci. Je te dois un café.', 'Danke. Ich schulde dir einen Kaffee.', 'Thank you. I owe you a coffee.', 'joie')] },
        { id: 'dire', ...t('Je dis la vérité à Lila.', 'Ich sage Lila die Wahrheit.', 'I’ll tell Lila the truth.'), re: [X('…D’accord. Mais demain. Ce soir, je dors.', '… Einverstanden. Aber morgen. Heute Abend schlafe ich.', '…All right. But tomorrow. Tonight I sleep.', 'fatigue')] },
      ],
    },
    {
      do: 'bet', key: 'm',
      ask: n('Wer ist M.?', 'Who is M.?'),
      options: [
        { id: 'marin', who: 'marin', ...t('Marin', 'Marin', 'Marin') },
        { id: 'marchand', who: 'marchand', ...t('M. Marchand', 'M. Marchand', 'M. Marchand') },
        { id: 'margaux', who: 'margaux', ...t('Margaux', 'Margaux', 'Margaux') },
      ],
    },
  ],
  hook: L('Demain, dix heures : on prend le 46 !', 'Morgen um zehn nehmen wir den 46er!', 'Tomorrow at ten we’re taking the 46!', 'joie', 'salut'),
};
