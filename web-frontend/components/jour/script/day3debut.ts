import type { Day, Placed, Step } from '../types';
import { day3 } from './day3';
import { day3a } from './day3a';
import { G, N, X, n, pareil, t } from './dire';

/**
 * The third episode for somebody who has never said a word of French, over two days (docs/story/a1-weg.md).
 * The first is the rehearsal: Gus plays Margaux, badly, and the learner orders from him. The second is the night
 * itself, with the real one. What was only a joke in the rehearsal (no sugar!) is what saves Gus now.
 */
/** Lines that no recording has yet, and their characters. */
export const NEUVES3 = { lignes: 83, signes: 1852 };

/** Gus, creeping along behind the counter: a little nearer to the till each time. */
const guet = (x: number, up = -96): Placed[] => [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x, up, behind: true, face: 'malice' }];

/** The rehearsal. */
export const COMPRENDRE3: Step[] = [
  {
    ...pareil(day3a, 'say', 0),
    lines: [G('Chut !', 'Pst!', 'Shh!', 'panique')],
    goal: n('Im Dunkeln flüstert jemand. Frag, wer das ist.', 'Somebody is whispering in the dark. Ask who it is.'),
    options: [
      { ...t('Où est Gus ?', 'Wo ist Gus?', 'Where is Gus?'), re: [G('Ici ! Chut !', 'Hier! Pst!', 'Here! Shh!', 'panique')] },
      { ...t('C’est qui ?', 'Wer ist das?', 'Who is it?'), ok: true, re: [G('Chut ! C’est moi.', 'Pst! Ich bin’s.', 'Shh! It’s me.', 'malice')] },
      { ...t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), re: [G('Pour toi. J’ai un plan !', 'Für dich. Ich habe einen Plan!', 'For you. I have a plan!', 'fier')] },
    ],
  },
  {
    do: 'prep', part: 'mots', coach: 'gus',
    lines: [G('Quatre mots. Et sans chaussures !', 'Vier Wörter. Und ohne Schuhe!', 'Four words. And no shoes!', 'malice', 'montre')],
  },
  {
    // somebody who told nobody: how does he know, then?
    do: 'when', key: 'secret', is: 'garder',
    then: [{ do: 'lines', lines: [G('Tu ne dis rien. Mais ton visage parle !', 'Du sagst nichts. Aber dein Gesicht redet!', 'You say nothing. But your face talks!', 'malice', 'montre')] }],
    else: [],
  },
  pareil(day3a, 'find', 0),
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: G('Moi, la page. Toi, un café !', 'Ich: die Seite. Du: einen Kaffee!', 'Me, the page. You, a coffee!', 'malice', 'montre'),
      label: n('Das ist der ganze Plan', 'This is the whole plan'),
      ask: n('Wer macht was?', 'Who does what?'),
      ok: n('Er holt die Seite, du bestellst Kaffee.', 'He gets the page, you order coffee.'), not: [n('Du holst die Seite, er bestellt Kaffee.', 'You get the page, he orders coffee.'), n('Ihr holt beide die Seite.', 'You both get the page.')],
    },
    after: [
      N('Et moi ?', 'Und ich?', 'And me?', 'surprise'),
      G('Toi, tu pleures.', 'Du weinst.', 'You cry.', 'neutre'),
      N('Ça, je sais faire.', 'Das kann ich.', 'That I can do.', 'fier', 'bravo'),
    ],
  },
  {
    do: 'premier',
    lines: [
      G('On répète ! Moi, je suis Margaux.', 'Wir proben! Ich bin Margaux.', 'Let’s rehearse! I’m Margaux.', 'fier', 'signature'),
      N('Margaux ne rit pas, Gus.', 'Margaux lacht nicht, Gus.', 'Margaux doesn’t laugh, Gus.', 'neutre'),
      G('Bonsoir. Tu veux quoi ?', 'Guten Abend. Was möchtest du?', 'Good evening. What would you like?', 'fatigue'),
    ],
    jeu: { type: 'dis', cache: true, line: t('Un café, s’il vous plaît.', 'Einen Kaffee, bitte.', 'A coffee, please.'), goal: n('Gus spielt Margaux. Bestell bei ihm einen Kaffee.', 'Gus is playing Margaux. Order a coffee from him.') },
    after: [G('Un café ? La nuit ? …Bon.', 'Einen Kaffee? Nachts? … Na gut.', 'A coffee? At night? …Fine.', 'fatigue')],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', line: t('Avec du lait, s’il vous plaît.', 'Mit Milch, bitte.', 'With milk, please.'), goal: n('Gus braucht Zeit für die Kasse. Bestell noch Milch dazu.', 'Gus needs time for the till. Ask for milk as well.') },
    after: [
      N('Et du sucre !', 'Und Zucker!', 'And sugar!', 'joie'),
      G('Non ! Pas de sucre !', 'Nein! Keinen Zucker!', 'No! No sugar!', 'panique', 'oups'),
      G('Le sucre est derrière elle. Et moi aussi !', 'Der Zucker steht hinter ihr. Und ich auch!', 'The sugar is behind her. And so am I!', 'panique', 'montre'),
    ],
  },
  {
    do: 'say',
    lines: [G('Alors… Et du sucre ?', 'Also … Und Zucker?', 'So… And sugar?', 'fatigue')],
    goal: n('Jetzt ist er wieder Margaux. Was sagst du?', 'Now he’s Margaux again. What do you say?'),
    options: [
      { ...t('Oui, s’il vous plaît !', 'Ja, bitte!', 'Yes, please!'), re: [G('Non ! Elle va me voir !', 'Nein! Dann sieht sie mich!', 'No! She’ll see me!', 'panique')] },
      { ...t('Non, merci !', 'Nein, danke!', 'No, thanks!'), ok: true, re: [N('Bravo ! Pas de sucre !', 'Bravo! Keinen Zucker!', 'Bravo! No sugar!', 'joie', 'bravo')] },
      { ...t('Où est Gus ?', 'Wo ist Gus?', 'Where is Gus?'), re: [G('Chut ! …Gus n’est pas là !', 'Pst! … Gus ist nicht da!', 'Shh! …Gus isn’t here!', 'panique')] },
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Gleich kommt die echte Margaux. Hör genau hin: der Klang aus «clé» oder der aus «lait»?', 'The real Margaux is on her way. Listen closely: the sound in “clé” or the one in “lait”?'),
      sons: [
        { id: 'e', fr: 'la cl*é*', ...n('der Schlüssel', 'the key'), how: n('wie e in «See»', 'like “ay” in “say”, but short') },
        { id: 'ai', fr: 'du l*ai*t', ...n('Milch', 'milk'), how: n('wie ä in «hätte»', 'like “e” in “bed”') },
      ],
      tours: [
        { ...t('le pi*è*ge', 'die Falle', 'the trap'), son: 'ai' }, { ...t('la v*é*rit*é*', 'die Wahrheit', 'the truth'), son: 'e' },
        { ...t('Et le caf*é* ?', 'Und der Kaffee?', 'And the coffee?'), son: 'e' }, { ...t('du s*e*l', 'Salz', 'salt'), son: 'ai' },
      ],
    },
    after: [G('Chut ! C’est Margaux !', 'Pst! Das ist Margaux!', 'Shh! It’s Margaux!', 'panique', 'oups')],
  },
  {
    do: 'premier', shot: { set: 'mistral', night: true, cast: [...guet(700), { who: 'marin', x: 230 }] },
    jeu: {
      type: 'rappel', la: true, line: X('Bonsoir. Où est Gus ?', 'Guten Abend. Wo ist Gus?', 'Good evening. Where is Gus?', 'neutre', 'reflechit'),
      label: n('Gus ist gerade noch hinter die Theke gekommen', 'Gus has just made it behind the counter'),
      ask: n('Was will Margaux wissen?', 'What does Margaux want to know?'),
      ok: n('Wo Gus ist.', 'Where Gus is.'), not: [n('Wo die Seite ist.', 'Where the page is.'), n('Wer Gus ist.', 'Who Gus is.')],
    },
  },
  {
    do: 'premier',
    jeu: {
      type: 'halte', title: n('Das hast du heute gesagt', 'This is what you said today'),
      phrases: [t('Un café, s’il vous plaît.', 'Einen Kaffee, bitte.', 'A coffee, please.'), t('Avec du lait, s’il vous plaît.', 'Mit Milch, bitte.', 'With milk, please.'), t('Non, merci !', 'Nein, danke!', 'No, thanks!')],
      text: n('Margaux fragt nach Gus. Er hockt direkt hinter ihr, beim Zucker. Beim nächsten Mal redest du, und diesmal ist es die echte.', 'Margaux is asking for Gus. He’s crouching right behind her, by the sugar. Next time you do the talking, and this time she’s the real one.'),
    },
  },
];

/** The night itself. */
export const PARLER3: Step[] = [
  {
    do: 'say', shot: { set: 'mistral', night: true, cast: [...guet(700), { who: 'marin', x: 230 }] },
    lines: [X('Alors ? Où est Gus ?', 'Und? Wo ist Gus?', 'Well? Where is Gus?', 'neutre', 'reflechit')],
    goal: n('Verrat ihn nicht: Du weißt es nicht.', 'Don’t give him away: you don’t know.'),
    options: [
      { ...t('Il est là.', 'Er ist da.', 'He’s there.'), re: [G('Non !', 'Nein!', 'No!', 'panique'), X('Qui a dit « non » ?', 'Wer hat „Nein“ gesagt?', 'Who said “no”?', 'surprise')] },
      { ...t('Où est Marin ?', 'Wo ist Marin?', 'Where is Marin?'), re: [X('Là. Il pleure.', 'Da. Er weint.', 'There. He’s crying.', 'malice', 'montre')] },
      { ...t('Je ne sais pas.', 'Ich weiß es nicht.', 'I don’t know.'), ok: true, re: [X('Hm. C’est calme, sans Gus.', 'Hm. Ohne Gus ist es ruhig.', 'Hm. It’s quiet without Gus.', 'malice')] },
    ],
  },
  {
    do: 'premier', shot: { set: 'mistral', night: true, cast: guet(700) },
    lines: [X('On ferme.', 'Wir schließen.', 'We’re closing.', 'fatigue')],
    jeu: { type: 'dis', cache: true, line: t('Attendez ! Un café, s’il vous plaît !', 'Warten Sie! Einen Kaffee, bitte!', 'Wait! A coffee, please!'), goal: n('Nicht jetzt schon! Sie soll warten. Und bestell schnell etwas.', 'Not yet! Make her wait. And quick, order something.') },
    after: [X('Un café ? La nuit ? …Bon.', 'Einen Kaffee? Nachts? … Na gut.', 'A coffee? At night? …Fine.', 'surprise')],
  },
  {
    do: 'build', shot: { set: 'mistral', night: true, cast: guet(660) },
    goal: n('Gus braucht mehr Zeit: mit Milch, bitte!', 'Gus needs more time: with milk, please!'),
    fr: 'Avec du lait, s’il vous plaît.', extra: ['le', 'sucre'], alt: ['S’il vous plaît, avec du lait.'],
    tip: { fr: 'avec *du* lait', ...n('avec = mit. du lait = etwas Milch.', 'avec = with. du lait = some milk.') },
    after: [X('Du lait. Voilà.', 'Milch. Bitte sehr.', 'Milk. There you go.', 'neutre'), X('Et du sucre ? Il est derrière moi.', 'Und Zucker? Er steht hinter mir.', 'And sugar? It’s behind me.', 'neutre', 'montre')],
  },
  {
    do: 'say',
    goal: n('Hinter ihr hockt Gus! Was hast du mit ihm geübt?', 'Gus is right behind her! What did you rehearse?'),
    options: [
      { ...t('Oui, s’il vous plaît !', 'Ja, bitte!', 'Yes, please!'), re: [G('Miaou !', 'Miau!', 'Miaow!', 'panique'), X('Un chat ? Ici ?', 'Eine Katze? Hier?', 'A cat? Here?', 'surprise')] },
      { ...t('Non, merci !', 'Nein, danke!', 'No, thanks!'), ok: true, re: [X('Pas de sucre. Bien.', 'Keinen Zucker. Gut.', 'No sugar. Good.', 'neutre')] },
      { ...t('Où est le sucre ?', 'Wo ist der Zucker?', 'Where is the sugar?'), re: [X('Là. Derrière moi.', 'Da. Hinter mir.', 'There. Behind me.', 'neutre', 'montre')] },
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'regle', title: n('Aus «du» wird «pas de»', '“Du” becomes “pas de”'),
      avant: t('avec *du* lait', 'mit Milch', 'with milk'), apres: t('*pas de* lait', 'keine Milch', 'no milk'),
      rule: n('le lait: Meint man „etwas davon“, wird aus «le» ein «du». Will man nichts davon, sagt man «pas de».', 'le lait: for “some” of it, “le” becomes “du”. For none of it, you say “pas de”.'),
    },
  },
  {
    do: 'build', shot: { set: 'mistral', night: true, cast: [...guet(610, -80), { who: 'marin', x: 230 }] },
    lines: [X('Et pour Marin ? Du sucre ?', 'Und für Marin? Zucker?', 'And for Marin? Sugar?', 'neutre')],
    goal: n('Schon wieder der Zucker! Antworte für ihn: Nein, keinen Zucker!', 'The sugar again! Answer for him: no, no sugar!'),
    fr: 'Non, pas de sucre !', extra: ['du', 'lait'], alt: ['Pas de sucre, non !'],
    tip: { fr: 'pas *de* sucre', ...n('Nach pas steht de, nicht du.', 'After pas comes de, not du.') },
    after: [
      N('Mais moi, j’aime le sucre…', 'Aber ich mag Zucker …', 'But I like sugar…', 'emu'),
      G('Aïe !', 'Aua!', 'Ouch!', 'panique', 'oups'),
      X('C’est quoi, ce bruit ?', 'Was ist das für ein Geräusch?', 'What’s that noise?', 'surprise'),
    ],
  },
  {
    do: 'say',
    goal: n('Schnell, eine Ausrede! Was konnte Marin so gut?', 'Quick, an excuse! What was Marin so good at?'),
    options: [
      { ...t('C’est Marin. Il pleure.', 'Das ist Marin. Er weint.', 'It’s Marin. He’s crying.'), ok: true, re: [N('Oui ! Je pleure ! Regarde !', 'Ja! Ich weine! Sieh her!', 'Yes! I’m crying! Look!', 'emu', 'signature'), X('Encore ?', 'Schon wieder?', 'Again?', 'fatigue')] },
      { ...t('C’est Marin. Il crie.', 'Das ist Marin. Er schreit.', 'It’s Marin. He’s shouting.'), re: [X('Marin ? Non. Marin pleure.', 'Marin? Nein. Marin weint.', 'Marin? No. Marin cries.', 'malice')] },
      { ...t('C’est Gus.', 'Das ist Gus.', 'It’s Gus.'), re: [G('Non !', 'Nein!', 'No!', 'panique'), X('Qui a dit « non » ?', 'Wer hat „Nein“ gesagt?', 'Who said “no”?', 'surprise')] },
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Marin schluchzt laut weiter, alles durch die Nase. Klingt es wie in «Marin» oder wie in «vendre»?', 'Marin sobs on loudly, all through the nose. Does it sound as in “Marin” or as in “vendre”?'),
      sons: [
        { id: 'in', who: 'marin', fr: 'Et moi, c’est Mar*in*.', ...n('Und ich bin Marin.', 'And I’m Marin.'), how: n('durch die Nase, Mund breit', 'through the nose, mouth wide') },
        { id: 'an', fr: 'v*en*dre', ...n('verkaufen', 'to sell'), how: n('durch die Nase, Mund offen', 'through the nose, mouth open') },
      ],
      tours: [
        { ...t('Trop tard, Mar*in*.', 'Zu spät, Marin.', 'Too late, Marin.'), who: 'gus', son: 'in' }, { ...t('S*an*s chaussures ?', 'Ohne Schuhe?', 'Without shoes?'), who: 'margaux', son: 'an' },
        { ...t('m*en*tir', 'lügen', 'to lie'), son: 'an' }, { ...t('le mat*in*', 'der Morgen', 'the morning'), son: 'in' },
      ],
    },
  },
  {
    do: 'premier', shot: { set: 'mistral', night: true, cast: guet(590, -84) },
    lines: [X('Tiens. Écris, pour la porte.', 'Hier. Schreib, für die Tür.', 'Here. Write this, for the door.', 'neutre', 'montre')],
    jeu: { type: 'memoire', goal: n('Margaux will ein Schild für die Tür: Nachts ist zu.', 'Margaux wants a sign for the door: closed at night.'), a: 'C’est fermé la', w: 'nuit', b: '.', tr: n('Nachts ist geschlossen.', 'It’s closed at night.'), de_trop: 'oe' },
    after: [X('Merci. C’est pour Gus.', 'Danke. Das ist für Gus.', 'Thank you. It’s for Gus.', 'malice')],
  },
  {
    do: 'premier', shot: { set: 'mistral', night: true, cast: guet(530, -92) },
    jeu: { type: 'dis', line: t('Encore un café, s’il vous plaît !', 'Noch einen Kaffee, bitte!', 'Another coffee, please!'), goal: n('Er hat die Hand schon in der Kasse. Bestell noch einen Kaffee!', 'He’s got his hand in the till. Order another coffee!') },
    after: [X('Encore ? …Gus. Sors de là.', 'Noch einen? … Gus. Komm da raus.', 'Another? …Gus. Come out of there.', 'neutre')],
  },
  pareil(day3a, 'lines', 0),
  pareil(day3a, 'say', (s) => s.options.some((o) => o.fr === 'On cherche la page.')),
  pareil(day3a, 'when', (s) => s.key === 'secret'),
  {
    do: 'premier', obj: 'enveloppe',
    lines: [X('Et regarde. C’est d’Odile.', 'Und sieh mal. Das ist von Odile.', 'And look. It’s from Odile.', 'emu')],
    jeu: { type: 'dis', cache: true, line: t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), goal: n('Ein Umschlag! Frag, für wen er ist.', 'An envelope! Ask who it’s for.') },
  },
  { ...pareil(day3a, 'find', (s) => s.obj === 'enveloppe'), lines: undefined, ask: X('C’est écrit là. Où ?', 'Es steht da. Wo?', 'It’s written there. Where?', 'malice', 'montre') },
  pareil(day3, 'clue'),
  {
    do: 'premier', obj: null, shot: { set: 'porte', night: true, cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
    lines: [G('Règle numéro deux !', 'Regel Nummer zwei!', 'Rule number two!', 'fier')],
    jeu: {
      type: 'rappel', la: true, line: G('On prend toujours deux choses.', 'Man nimmt immer zwei Dinge.', 'Always take two things.', 'malice', 'signature'),
      label: n('Gus grinst', 'Gus is grinning'),
      ask: n('Was sagt seine Regel?', 'What does his rule say?'),
      ok: n('Man nimmt immer zwei Dinge.', 'Always take two things.'), not: [n('Man nimmt nie zwei Dinge.', 'Never take two things.'), n('Man gibt immer zwei Dinge zurück.', 'Always give two things back.')],
    },
    after: [G('Du sucre… et la page d’Odile !', 'Zucker … und Odiles Seite!', 'Sugar… and Odile’s page!', 'fier', 'bravo'), N('Maintenant, je pleure.', 'Jetzt weine ich.', 'Now I’m crying.', 'panique', 'signature')],
  },
  pareil(day3a, 'choice'),
  {
    do: 'when', key: 'page', is: 'rendre',
    then: [{
      do: 'lines', shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [
        X('La page ? Pour moi ?', 'Die Seite? Für mich?', 'The page? For me?', 'surprise'),
        X('Merci. …Bon. Demain, on lit avec Lila.', 'Danke. … Na gut. Morgen lesen wir mit Lila.', 'Thank you. …All right. Tomorrow we read it with Lila.', 'emu'),
      ],
    }],
    else: pareil(day3a, 'when', (s) => s.key === 'page').else,
  },
];

export const day3debut: Day & { texte: string } = {
  ...day3a,
  texte: 'debut-3',
  learn: { rules: ['FR2_A11_PARTITIVE'], words: day3a.learn.words.filter((w) => w.fr !== 'pleurer') },
  steps: [...COMPRENDRE3, ...PARLER3],
};
