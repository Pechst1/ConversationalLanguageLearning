import type { Day, Placed } from '../types';
import { day3 } from './day3';
import { G, L, N, X, n, pareil, t, tip } from './dire';

/** Gus, creeping along behind the counter: a little nearer to the till each time. */
const guet = (x: number, up = -96): Placed[] => [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x, up, behind: true, face: 'malice' }];

/**
 * The third episode in its first words. Who has no words for small talk can still order: milk, coffee, once more.
 * The sugar stands where Gus is crouching, so what a beginner says decides whether Margaux turns round.
 */
export const day3a: Day = {
  n: 3,
  voix: 43,
  doux: true,
  day: day3.day,
  title: day3.title,
  bref: t('C’est la nuit. Tu parles avec Margaux, et Gus prend la page.', 'Es ist Nacht. Du redest mit Margaux, und Gus nimmt die Seite.', 'It’s night. You talk to Margaux, and Gus takes the page.'),
  cover: day3.cover,
  learn: {
    rules: ['FR2_A11_PARTITIVE', 'FR2_A12_QUANTITIES', 'FR2_A11_NEGATION'],
    words: [
      { fr: 'la nuit', de: 'die Nacht', en: 'the night', line: 'La nuit, Margaux ne voit rien.' },
      { fr: 'la boîte', de: 'die Schachtel', en: 'the box', line: 'La page est dans une boîte.' },
      { fr: 'pleurer', de: 'weinen', en: 'to cry', line: 'Toi, tu pleures.', form: 'pleures' },
      { fr: 'le lait', de: 'die Milch', en: 'the milk', line: 'Du lait. Voilà.' },
      { fr: 'le sucre', de: 'der Zucker', en: 'the sugar', line: 'Je cherche… du sucre !' },
    ],
  },
  end: day3.end,
  steps: [
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: [{ who: 'marin', x: 330 }, { who: 'gus', x: 480 }] },
      lines: [G('Chut ! C’est moi.', 'Pst! Ich bin’s.', 'Shh! It’s me.', 'malice', 'salut')],
      goal: n('Es ist Abend. Sag hallo.', 'It’s evening. Say hello.'),
      options: [
        { ...t('Bonjour !', 'Guten Tag!', 'Good morning!'), re: [G('Bonjour ? Il fait nuit !', 'Guten Tag? Es ist Nacht!', 'Good morning? It’s dark!', 'surprise', 'montre')] },
        { ...t('Merci !', 'Danke!', 'Thank you!'), re: [N('Merci ? On n’a rien fait !', 'Danke? Wir haben nichts gemacht!', 'Thank you? We haven’t done anything!', 'surprise')] },
        { ...t('Bonsoir !', 'Guten Abend!', 'Good evening!'), ok: true, re: [G('Bonsoir. Mais… chut !', 'Guten Abend. Aber … pst!', 'Good evening. But… shh!', 'malice')] },
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'gus',
      lines: [G('Cinq mots. Et pas de bruit !', 'Fünf Wörter. Und keinen Lärm!', 'Five words. And no noise!', 'malice', 'montre')],
    },
    {
      do: 'pairs',
      pairs: [t('la nuit', 'die Nacht', 'the night'), t('la boîte', 'die Schachtel', 'the box'), t('pleurer', 'weinen', 'to cry'), t('le lait', 'die Milch', 'the milk'), t('le sucre', 'der Zucker', 'the sugar')],
      after: [G('Bien. Et maintenant, le plan !', 'Gut. Und jetzt der Plan!', 'Good. And now, the plan!', 'fier', 'signature')],
    },
    {
      do: 'find',
      lines: [
        G('La nuit, Margaux ne voit rien.', 'Nachts sieht Margaux nichts.', 'At night Margaux can’t see a thing.', 'malice'),
        G('La page est dans une boîte.', 'Die Seite ist in einer Schachtel.', 'The page is in a box.', 'fier'),
        G('La boîte est dans la caisse.', 'Die Schachtel ist in der Kasse.', 'The box is in the till.', 'fier'),
      ],
      ask: G('Et la caisse, elle est où ?', 'Und wo ist die Kasse?', 'And where’s the till?', 'neutre', 'reflechit'),
      ok: 'caisse',
      miss: {
        plante: G('Ça, c’est une plante.', 'Das ist eine Pflanze.', 'That’s a plant.', 'fatigue'),
        bouteilles: G('Non, non ! La caisse !', 'Nein, nein! Die Kasse!', 'No, no! The till!', 'malice'),
        cafe: G('Ça, c’est ton café.', 'Das ist dein Kaffee.', 'That’s your coffee.', 'neutre'),
        fenetre: G('Ça, c’est la fenêtre. Et la caisse ?', 'Das ist das Fenster. Und die Kasse?', 'That’s the window. And the till?', 'fatigue'),
        miroir: G('Ça, c’est moi. Je suis beau, non ?', 'Das bin ich. Schön, oder?', 'That’s me. Handsome, right?', 'fier'),
      },
    },
    {
      do: 'hear',
      line: G('Moi, je cherche. Toi, tu parles à Margaux.', 'Ich suche. Du redest mit Margaux.', 'I search. You talk to Margaux.', 'malice', 'montre'),
      ok: n('Er sucht, und du redest mit Margaux.', 'He searches and you talk to Margaux.'),
      not: [n('Du suchst, und er redet mit Margaux.', 'You search and he talks to Margaux.'), n('Margaux sucht, und ihr redet.', 'Margaux searches and the two of you talk.')],
      after: [
        N('Et moi ?', 'Und ich?', 'And me?', 'surprise'),
        G('Toi, tu pleures.', 'Du weinst.', 'You cry.', 'neutre'),
        N('Ça, je sais faire.', 'Das kann ich.', 'That I can do.', 'fier', 'bravo'),
      ],
    },
    pareil(day3, 'bet'),
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: guet(700) },
      lines: [X('On ferme.', 'Wir schließen.', 'We’re closing.', 'fatigue')],
      goal: n('Gus schleicht hinter die Theke. Bestell schnell etwas!', 'Gus is creeping behind the counter. Quick, order something!'),
      options: [
        { ...t('Un café, s’il vous plaît !', 'Einen Kaffee, bitte!', 'A coffee, please!'), ok: true, re: [X('Un café ? La nuit ? …Bon.', 'Einen Kaffee? Nachts? … Na gut.', 'A coffee? At night? …Fine.', 'surprise')] },
        { ...t('Bonne nuit !', 'Gute Nacht!', 'Good night!'), re: [X('Bonne nuit. La porte est là.', 'Gute Nacht. Da ist die Tür.', 'Good night. The door is there.', 'neutre')] },
        { ...t('La caisse, s’il vous plaît !', 'Die Kasse, bitte!', 'The till, please!'), re: [X('La caisse ? Elle est à moi.', 'Die Kasse? Die gehört mir.', 'The till? It’s mine.', 'surprise')] },
      ],
    },
    {
      do: 'build',
      goal: n('Gus braucht mehr Zeit. Bestell noch Milch dazu.', 'Gus needs more time. Ask for some milk too.'),
      fr: 'Avec du lait, s’il vous plaît.', extra: ['le', 'une'],
      alt: ['S’il vous plaît, avec du lait.'],
      tip: tip('avec *du* lait', 'Etwas Milch: du lait. Etwas Marmelade: de la confiture. Keine Milch: pas de lait.', 'Some milk: du lait. Some jam: de la confiture. No milk: pas de lait.'),
      after: [X('Du lait. Voilà.', 'Milch. Bitte sehr.', 'Milk. There you go.', 'neutre'), X('Et du sucre ? Il est derrière moi.', 'Und Zucker? Er steht hinter mir.', 'And sugar? It’s behind me.', 'neutre')],
    },
    {
      do: 'say',
      goal: n('Hinter ihr sitzt Gus! Sie darf sich nicht umdrehen.', 'Gus is right behind her! She mustn’t turn round.'),
      options: [
        { ...t('Oui, du sucre, s’il vous plaît !', 'Ja, Zucker, bitte!', 'Yes, sugar, please!'), re: [G('Miaou !', 'Miau!', 'Miaow!', 'panique'), X('Un chat ? On n’a pas de chat.', 'Eine Katze? Wir haben keine Katze.', 'A cat? We don’t have a cat.', 'surprise')] },
        { ...t('Non, merci ! Pas de sucre !', 'Nein, danke! Keinen Zucker!', 'No, thanks! No sugar!'), ok: true, re: [X('Pas de sucre. Bien.', 'Keinen Zucker. Gut.', 'No sugar. Good.', 'neutre')] },
        { ...t('Un canard, s’il vous plaît !', 'Eine Ente, bitte!', 'A duck, please!'), re: [X('Ici ? On n’a pas de canard.', 'Hier? Wir haben keine Ente.', 'Here? We don’t have a duck.', 'malice')] },
      ],
    },
    {
      do: 'gap',
      shot: { set: 'mistral', night: true, cast: guet(660) },
      a: 'Vous êtes ici', w: 'depuis', b: 'quand ?', not: ['pour', 'avec'],
      tr: n('Seit wann sind Sie hier?', 'How long have you been here?'),
      tip: tip('*depuis* quand ?', 'depuis = seit. pour = für, avec = mit.', 'depuis = since. pour = for, avec = with.'),
      after: [X('Depuis vingt-deux ans.', 'Seit zweiundzwanzig Jahren.', 'For twenty-two years.', 'neutre')],
    },
    {
      do: 'hear',
      line: X('Et les gens parlent trop.', 'Und die Leute reden zu viel.', 'And people talk too much.', 'fatigue'),
      ok: n('Die Leute reden ihr zu viel.', 'People talk too much for her.'),
      not: [n('Die Leute trinken ihr zu viel.', 'People drink too much for her.'), n('Die Leute reden nie mit ihr.', 'People never talk to her.')],
      after: [X('Toi aussi.', 'Du auch.', 'You too.', 'malice')],
    },
    {
      do: 'write',
      line: X('Odile chante toujours. Et très mal.', 'Odile singt immer. Und sehr schlecht.', 'Odile is always singing. And very badly.', 'joie'),
      extra: ['bien', 'lait'],
      tip: tip('très *mal*', 'mal = schlecht, bien = gut.', 'mal = badly, bien = well.'),
    },
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: [...guet(610, -80), { who: 'marin', x: 250 }] },
      lines: [G('Aïe !', 'Aua!', 'Ouch!', 'panique', 'oups'), X('C’est quoi, ce bruit ?', 'Was ist das für ein Geräusch?', 'What’s that noise?', 'surprise')],
      goal: n('Schnell, eine Ausrede!', 'Quick, an excuse!'),
      options: [
        { ...t('C’est Marin. Il pleure.', 'Das ist Marin. Er weint.', 'It’s Marin. He’s crying.'), ok: true, re: [N('Oui ! Je pleure ! Regarde !', 'Ja! Ich weine! Sieh her!', 'Yes! I’m crying! Look!', 'emu', 'signature'), X('Encore ?', 'Schon wieder?', 'Again?', 'fatigue')] },
        { ...t('C’est le frigo.', 'Das ist der Kühlschrank.', 'It’s the fridge.'), re: [X('Un frigo ne dit pas « aïe ».', 'Ein Kühlschrank sagt nicht „aua“.', 'A fridge doesn’t say “ouch”.', 'malice')] },
        { ...t('C’est Gus.', 'Das ist Gus.', 'It’s Gus.'), re: [G('Non !', 'Nein!', 'No!', 'panique'), X('Qui dit « non » ?', 'Wer sagt „Nein“?', 'Who’s saying “no”?', 'surprise')] },
      ],
    },
    {
      do: 'prep', part: 'regle', coach: 'marin',
      shot: { set: 'mistral', night: true, cast: [{ who: 'marin', x: 300 }] },
      lines: [N('Psst ! Viens. On s’entraîne !', 'Psst! Komm. Wir üben!', 'Psst! Come here. Let’s practise!', 'malice', 'montre')],
      after: [N('Bravo ! Et maintenant, parle !', 'Bravo! Und jetzt rede!', 'Bravo! And now, talk!', 'joie', 'bravo')],
    },
    {
      do: 'free', keep: 'journee',
      shot: { set: 'mistral', night: true, cast: guet(590, -84) },
      lines: [X('Et toi ? Tu fais quoi, le jour ?', 'Und du? Was machst du tagsüber?', 'And you? What do you do all day?', 'neutre', 'reflechit')],
      goal: n('Halt sie am Reden! Erzähl ihr etwas von dir.', 'Keep her talking! Tell her something about you.'),
      help: t('Je prends toujours le bus.', 'Ich nehme immer den Bus.', 'I always take the bus.'), extra: ['mange', 'des', 'croissants', 'travaille', 'beaucoup'],
      hears: [
        { id: 'bus', kw: /\bbus\b/, ok: true, lines: [X('Toujours ? Oh, c’est triste.', 'Immer? Ach, wie traurig.', 'Always? Oh, that’s sad.', 'malice')] },
        { id: 'manger', kw: /mange|croissant/, ok: true, lines: [X('Des croissants ? Et pour moi ? Rien ?', 'Croissants? Und für mich? Nichts?', 'Croissants? And for me? Nothing?', 'malice')] },
        { id: 'travail', kw: /travail/, ok: true, lines: [X('Beaucoup ? C’est trop.', 'Viel? Das ist zu viel.', 'A lot? That’s too much.', 'neutre')] },
        { id: 'autre', kw: /\bje\b|\bj'|beaucoup|toujours/, lines: [X('Oui ? Et puis ?', 'Ja? Und dann?', 'Yes? And then?', 'malice')] },
      ],
      other: [X('Pardon ? En français.', 'Wie bitte? Auf Französisch.', 'Excuse me? In French.', 'neutre')],
    },
    {
      do: 'free',
      shot: { set: 'mistral', night: true, cast: guet(530, -92) },
      lines: [X('Bon. Et maintenant, tu veux quoi ?', 'Gut. Und was willst du jetzt?', 'Right. And what do you want now?', 'fatigue')],
      goal: n('Er hat die Hand schon in der Kasse. Bestell noch etwas!', 'He’s got his hand in the till. Order something else!'),
      help: t('Encore du lait, s’il vous plaît.', 'Noch etwas Milch, bitte.', 'Some more milk, please.'), extra: ['un', 'café', 'sucre'],
      hears: [
        { id: 'sucre', kw: /sucre/, ok: true, lines: [X('Du sucre ? Il est là…', 'Zucker? Der ist da …', 'Sugar? It’s there…', 'malice')] },
        { id: 'cafe', kw: /cafe/, ok: true, lines: [X('Encore un café ? La nuit ?', 'Noch einen Kaffee? Nachts?', 'Another coffee? At night?', 'surprise')] },
        { id: 'lait', kw: /\blait\b/, ok: true, lines: [X('Encore du lait ? Tu es un chat ?', 'Noch mehr Milch? Bist du eine Katze?', 'More milk? Are you a cat?', 'malice')] },
        { id: 'plait', kw: /plait|encore/, lines: [X('Oui, mais quoi ?', 'Ja, aber was?', 'Yes, but what?', 'neutre')] },
      ],
      other: [X('Pardon ? En français.', 'Wie bitte? Auf Französisch.', 'Excuse me? In French.', 'neutre')],
      after: [X('Gus. Sors de là.', 'Gus. Komm da raus.', 'Gus. Come out of there.', 'neutre')],
    },
    {
      do: 'lines',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x: 590, behind: true, face: 'panique' }, { who: 'marin', x: 270 }] },
      lines: [
        G('Je cherche… du sucre !', 'Ich suche … Zucker!', 'I’m looking for… sugar!', 'panique'),
        X('Sans chaussures ?', 'Ohne Schuhe?', 'Without shoes?', 'malice'),
        N('Je pleure maintenant ?', 'Soll ich jetzt weinen?', 'Do I cry now?', 'surprise'),
        G('Trop tard, Marin.', 'Zu spät, Marin.', 'Too late, Marin.', 'fatigue'),
      ],
    },
    {
      do: 'say',
      goal: n('Sag Margaux die Wahrheit.', 'Tell Margaux the truth.'),
      options: [
        { ...t('On cherche du lait.', 'Wir suchen Milch.', 'We’re looking for milk.'), re: [X('Il est là, le lait.', 'Da steht sie, die Milch.', 'It’s there, the milk.', 'malice')] },
        { ...t('On cherche Marin.', 'Wir suchen Marin.', 'We’re looking for Marin.'), re: [X('Il est là. Il pleure.', 'Der ist da. Er weint.', 'He’s there. He’s crying.', 'malice')] },
        { ...t('On cherche la page.', 'Wir suchen die Seite.', 'We’re looking for the page.'), ok: true, re: [X('Oui. Je sais.', 'Ja. Ich weiß.', 'Yes. I know.', 'joie')] },
      ],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      then: [{ do: 'lines', lines: [X('Et Lila sait tout.', 'Und Lila weiß alles.', 'And Lila knows everything.', 'fatigue'), X('…C’est bien. Merci.', '… Das ist gut. Danke.', '…That’s good. Thank you.', 'emu')] }],
      else: [{ do: 'lines', lines: [X('Et Lila ne sait toujours rien. Merci.', 'Und Lila weiß immer noch nichts. Danke.', 'And Lila still doesn’t know. Thank you.', 'emu'), X('Le café est pour moi.', 'Der Kaffee geht auf mich.', 'The coffee’s on me.', 'joie')] }],
    },
    {
      do: 'find', obj: 'enveloppe',
      lines: [X('Et regarde. C’est d’Odile.', 'Und sieh mal. Das ist von Odile.', 'And look. It’s from Odile.', 'emu', 'montre')],
      ask: X('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?', 'malice'),
      ok: 'texte',
      miss: { cachet: X('Ne touche pas ! C’est fermé.', 'Nicht anfassen! Das ist zu.', 'Don’t touch! It’s sealed.', 'surprise') },
      after: [
        X('Pour toi. « Quand tu parleras français. »', 'Für dich. „Wenn du Französisch sprichst.“', 'For you. “When you speak French.”', 'emu'),
        X('Pas encore !', 'Noch nicht!', 'Not yet!', 'malice'),
      ],
    },
    pareil(day3, 'clue'),
    {
      do: 'hear', obj: null,
      shot: { set: 'porte', night: true, cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      lines: [G('Règle numéro deux !', 'Regel Nummer zwei!', 'Rule number two!', 'fier')],
      line: G('On prend toujours deux choses.', 'Man nimmt immer zwei Dinge.', 'Always take two things.', 'malice', 'signature'),
      ok: n('Man nimmt immer zwei Dinge.', 'Always take two things.'),
      not: [n('Man nimmt nie etwas mit.', 'Never take anything.'), n('Man braucht immer zwei Schuhe.', 'You always need two shoes.')],
      after: [G('Du sucre… et la page d’Odile !', 'Zucker … und Odiles Seite!', 'Sugar… and Odile’s page!', 'fier', 'bravo'), N('Maintenant, je pleure.', 'Jetzt weine ich.', 'Now I’m crying.', 'panique', 'signature')],
    },
    {
      do: 'choice', key: 'page',
      ask: pareil(day3, 'choice').ask,
      options: [
        { id: 'rendre', ...t('On rend la page à Margaux.', 'Wir geben Margaux die Seite zurück.', 'We give the page back to Margaux.') },
        { id: 'lire', ...t('Je garde la page !', 'Ich behalte die Seite!', 'I’m keeping the page!') },
      ],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }] },
        lines: [X('La page ? Pour moi ?', 'Die Seite? Für mich?', 'The page? For me?', 'surprise'), X('Merci. Demain, on lit à deux.', 'Danke. Morgen lesen wir zu zweit.', 'Thank you. Tomorrow we read it together.', 'emu')],
      }],
      else: [{
        do: 'lines',
        lines: [G('Ne me dis rien !', 'Sag mir nichts!', 'Don’t tell me anything!', 'panique'), G('…Si. Dis-moi tout.', '… Doch. Sag mir alles.', '…Actually, do. Tell me everything.', 'malice')],
      }],
    },
  ],
  hook: L('Demain, on lit la page. Chez Odile !', 'Morgen lesen wir die Seite. Bei Odile!', 'Tomorrow we read the page. At Odile’s!', 'emu'),
};
