import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { G, L, M, N, V, X, n, t, tip } from './dire';

const A_TROIS: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 120 }, { who: 'lila', x: 290 }, { who: 'margaux', x: 500, behind: true }] };
const TOUS: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 90, h: 280 }, { who: 'gus', x: 205 }, { who: 'marchand', x: 320 }, { who: 'lila', x: 440, h: 276 }, { who: 'margaux', x: 580, behind: true }] };
const ESCALIER: Shot = { set: 'palier', cast: [{ who: 'lila', x: 290 }] };
const APRES: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 130 }, { who: 'gus', x: 290 }, { who: 'margaux', x: 500, behind: true }] };

/** Wednesday. She says that, he says that: two people stop talking to each other, and everything is passed on. */
export const day15: Day = {
  n: 15, voix: 215,
  day: t('mercredi', 'Mittwoch', 'Wednesday'),
  title: t('Le six décembre', 'Der sechste Dezember', 'The sixth of December'),
  bref: t('Odile revient chaque année, le six décembre. Margaux le savait. Lila ne lui parle plus.', 'Odile kommt jedes Jahr am sechsten Dezember zurück. Margaux wusste es. Lila redet nicht mehr mit ihr.', 'Odile comes back every year on the sixth of December. Margaux knew. Lila has stopped talking to her.'),
  cover: {
    shot: { set: 'mistral', cast: [{ who: 'gus', x: 200 }, { who: 'margaux', x: 480, behind: true }] },
    line: G('Tout le monde est là. Et personne ne commande.', 'Alle sind da. Und keiner bestellt etwas.', 'Everybody’s here. And nobody’s ordering.', 'panique'),
  },
  learn: {
    rules: ['FR2_A22_REPORTED_PRESENT', 'FR2_A21_COI', 'FR2_A12_PRONOMINAL'],
    lecon: {
      unit: 'FR2_A22_REPORTED_PRESENT',
      card: {
        de: {
          fr: 'Elle dit : « Je monte. » Elle dit *qu’elle* monte.', tr: 'Sie sagt: „Ich gehe hoch.“ Sie sagt, dass sie hochgeht.',
          rule: 'Beim Weitersagen: dire que. Aus je wird il oder elle. Aus einer Frage mit Ja oder Nein wird demander si.',
          wrong: 'Elle dit *que je* monte.', right: 'Elle dit *qu’elle* monte.',
        },
        en: {
          fr: 'Elle dit : « Je monte. » Elle dit *qu’elle* monte.', tr: 'She says: “I’m going up.” She says that she is going up.',
          rule: 'Passing it on: dire que. je becomes il or elle. A yes-or-no question becomes demander si.',
          wrong: 'Elle dit *que je* monte.', right: 'Elle dit *qu’elle* monte.',
        },
      },
      items: [
        exo('p15:genie', 'judge', 'Gus dit', 'qu’il est', 'un génie.', ['que je suis', 's’il est'], 'Gus sagt, dass er ein Genie ist.', 'Gus says that he is a genius.', { verb: 'être', juste: true }),
        exo('p15:pluie', 'choose', 'Lucien demande', 's’il pleut', 'sur le canal.', ['qu’il pleut', 'que pleut'], 'Lucien fragt, ob es am Kanal regnet.', 'Lucien asks whether it’s raining on the canal.', { verb: 'pleuvoir' }),
        exo('p15:signe', 'choose', 'Marin répète', 'que c’est', 'un signe.', ['si c’est', 'quoi c’est'], 'Marin sagt immer wieder, dass es ein Zeichen ist.', 'Marin keeps saying that it’s a sign.', { verb: 'être' }),
        exo('p15:chaise', 'tiles', 'Il demande', 'si cette chaise', 'est libre.', ['que cette chaise', 'est-ce que cette chaise'], 'Er fragt, ob dieser Stuhl frei ist.', 'He asks whether this chair is free.', { spare: ['que', 'quoi'] }),
        exo('p15:faim', 'write', 'Le canard dit', 'qu’il a', 'faim.', ['qu’il est', 's’il a'], 'Die Ente sagt, dass sie Hunger hat.', 'The duck says that it’s hungry.', { verb: 'avoir', accept: ['Le canard dit avoir faim.'] }),
      ],
    },
    words: [
      { fr: 'le colis', de: 'das Paket', en: 'the parcel', line: 'Trois anniversaires, trois colis devant ma porte.', form: 'colis' },
      { fr: 'l’anniversaire', de: 'der Geburtstag', en: 'the birthday', line: 'Le six décembre, c’est mon anniversaire.', form: 'anniversaire' },
      { fr: 'ouvrir', de: 'öffnen', en: 'to open', line: 'Le dernier, je ne veux pas l’ouvrir.' },
      { fr: 'la carte postale', de: 'die Postkarte', en: 'the postcard', line: 'Il y a une carte postale sur le comptoir. Elle n’était pas là, avant.' },
      { fr: 'le timbre', de: 'die Briefmarke', en: 'the stamp', line: 'Ça, c’est le timbre. Il a pris l’eau.' },
      { fr: 'le port', de: 'der Hafen', en: 'the harbour', line: 'Un port, des bateaux, une fenêtre bleue.', form: 'port' },
    ],
  },
  end: { set: 'mistral', cast: [{ who: 'gus', x: 170 }, { who: 'marin', x: 330 }] },
  steps: [
    {
      do: 'when', key: 'carte', is: 'garder',
      then: [{
        do: 'lines', shot: A_TROIS,
        lines: [N('Tu as sa carte de visite ? Elle sent la vanille. Même les objets perdus ne sentent pas ça.', 'Du hast seine Visitenkarte? Die duftet nach Vanille. So riecht nicht mal eine Fundsache.', 'You’ve got his business card? It smells of vanilla. Not even lost property smells like that.', 'surprise')],
      }],
      else: [{
        do: 'lines', shot: A_TROIS,
        lines: [N('Tu lui as rendu sa carte ? En face ? Moi, je dis merci même aux portes.', 'Du hast ihm seine Karte zurückgegeben? Ins Gesicht? Ich bedanke mich sogar bei Türen.', 'You gave him his card back? To his face? I say thank you even to doors.', 'surprise')],
      }],
    },
    {
      do: 'say',
      lines: [L('Et l’homme aux macarons ? Il a dit quoi, à la fin ?', 'Und der Mann mit den Macarons? Was hat er am Schluss gesagt?', 'And the man with the macarons? What did he say at the end?', 'neutre')],
      goal: n('Erzähl es Lila: Er sagt, dass er Odile gesehen hat.', 'Tell Lila: he says that he saw Odile.'),
      options: [
        { ...t('Il demande si tu as vu Odile.', 'Er fragt, ob du Odile gesehen hast.', 'He asks whether you saw Odile.'), re: [L('Moi ? Je la cherche partout ! C’est lui qui demande ?', 'Ich? Ich suche sie überall! Und er fragt?', 'Me? I’m looking for her everywhere! And he’s asking?', 'surprise')] },
        { ...t('Il dit qu’il a vu Odile.', 'Er sagt, dass er Odile gesehen hat.', 'He says that he saw Odile.'), ok: true, re: [L('Il a… Quand ? Où ? Ici ?', 'Er hat … Wann? Wo? Hier?', 'He… When? Where? Here?', 'panique')] },
        { ...t('Il dit que je suis Odile.', 'Er sagt, dass ich Odile bin.', 'He says that I am Odile.'), re: [L('Toi ? Alors, tu me dois trois ans de lettres.', 'Du? Dann schuldest du mir Briefe von drei Jahren.', 'You? Then you owe me three years of letters.', 'malice')] },
      ],
    },
    {
      do: 'lines', obj: 'caisse',
      lines: [
        V('Ici. Le six décembre.', 'Hier. Am sechsten Dezember.', 'Here. On the sixth of December.'),
        L('Le six décembre, c’est mon anniversaire.', 'Am sechsten Dezember habe ich Geburtstag.', 'The sixth of December is my birthday.', 'emu'),
        L('Je l’ai vu sur le ticket, le premier jour. Je n’ai rien dit.', 'Ich habe es am ersten Tag auf dem Bon gesehen. Ich habe nichts gesagt.', 'I saw it on the receipt, the first day. I said nothing.', 'neutre'),
      ],
    },
    {
      do: 'find', obj: 'caisse',
      ask: N('Regardez bien. Qui commande ça, ici ?', 'Schaut genau hin. Wer bestellt hier so etwas?', 'Look closely. Who orders that here?', 'surprise', 'reflechit'),
      ok: 'cafe',
      miss: {
        heure: L('Ça, c’est l’heure. Margaux dort. Elle nous l’a juré.', 'Das ist die Uhrzeit. Da schläft Margaux. Das hat sie uns geschworen.', 'That’s the time. Margaux is asleep then. She swore it to us.', 'malice'),
        date: L('La date, je la connais. J’ai soufflé des bougies dessus.', 'Das Datum kenne ich. Da habe ich Kerzen ausgeblasen.', 'I know the date. I blew out candles on it.', 'neutre'),
        total: N('Ça, c’est le prix. Le prix ne dit rien. Il est timide.', 'Das ist der Preis. Der Preis sagt nichts. Er ist schüchtern.', 'That’s the price. The price says nothing. It’s shy.', 'neutre'),
      },
      after: [
        N('Un café crème. Gus boit du chocolat. Moi, du lait.', 'Ein Café crème. Gus trinkt Kakao. Ich Milch.', 'A café crème. Gus drinks chocolate. I drink milk.', 'neutre'),
        L('Le café crème, c’est ma grand-mère.', 'Café crème, das ist meine Großmutter.', 'Café crème means my grandmother.', 'emu'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'marin',
      lines: [N('Apprends tes mots. Moi, je tiens le mouchoir. Pour qui, je ne sais pas encore.', 'Lern deine Wörter. Ich halte das Taschentuch. Für wen, weiß ich noch nicht.', 'Learn your words. I’ll hold the handkerchief. I don’t know who for yet.', 'neutre')],
      after: [N('Six mots, et je n’ai pleuré qu’une fois. C’est un signe.', 'Sechs Wörter, und ich habe nur einmal geweint. Das ist ein Zeichen.', 'Six words, and I only cried once. It’s a sign.', 'joie')],
    },
    {
      do: 'build',
      lines: [L('Elle essuie un verre. Elle nous regarde. Elle sait.', 'Sie trocknet ein Glas ab. Sie sieht zu uns her. Sie weiß es.', 'She’s drying a glass. She’s looking at us. She knows.', 'neutre', 'reflechit')],
      goal: n('Sag Lila: Wir müssen ihr den Bon zeigen.', 'Tell Lila: we have to show her the receipt.'),
      fr: 'On doit lui montrer le ticket.', extra: ['la', 'leur'], alt: ['Il faut lui montrer le ticket.', 'Nous devons lui montrer le ticket.'],
      tip: tip('On doit *lui* montrer le ticket', 'montrer à Margaux: lui. Das kennst du von Monsieur Roux und seinen Umschlägen.', 'montrer à Margaux: lui. You know it from Monsieur Roux and his envelopes.'),
      after: [L('Oui. Maintenant. Devant tout le monde.', 'Ja. Jetzt. Vor allen.', 'Yes. Now. In front of everybody.', 'neutre')],
    },
    {
      do: 'prep', part: 'regle', coach: 'gus', shot: TOUS,
      lines: [G('« Il dit que », « elle demande si ». Moi, je répète tout. C’est un don.', '„Er sagt, dass“, „sie fragt, ob“. Ich sage alles weiter. Das ist eine Gabe.', '“He says that”, “she asks whether”. I pass everything on. It’s a gift.', 'fier')],
      after: [G('Règle numéro huit : on répète bien, ou on se tait.', 'Regel Nummer acht: Man gibt es richtig weiter oder man schweigt.', 'Rule number eight: pass it on right, or keep quiet.', 'fier')],
    },
    {
      do: 'bet', key: 'retour',
      lines: [L('Trois anniversaires, trois colis devant ma porte.', 'Drei Geburtstage, drei Pakete vor meiner Tür.', 'Three birthdays, three parcels outside my door.', 'neutre'), L('Je pensais : c’est Margaux.', 'Ich dachte: Das ist Margaux.', 'I thought: it’s Margaux.', 'neutre')],
      ask: n('Wie oft war Odile seit ihrem Weggang hier?', 'How often has Odile been here since she left?'),
      options: [
        { id: 'une', ...t('Une seule fois.', 'Ein einziges Mal.', 'Just once.') },
        { id: 'tous', ...t('Tous les ans.', 'Jedes Jahr.', 'Every year.') },
        { id: 'jamais', ...t('Jamais. Roux a menti.', 'Nie. Roux hat gelogen.', 'Never. Roux lied.') },
      ],
    },
    {
      do: 'hear',
      lines: [
        L('Margaux. Qui a bu ce café ?', 'Margaux. Wer hat diesen Kaffee getrunken?', 'Margaux. Who drank that coffee?', 'neutre'),
        X('…J’ai fini mes verres.', '… Ich habe keine Gläser mehr.', '…I’ve run out of glasses.', 'fatigue'),
      ],
      line: X('Elle revient pour ton anniversaire. Chaque année, à six heures.', 'Sie kommt zu deinem Geburtstag. Jedes Jahr, um sechs Uhr.', 'She comes back for your birthday. Every year, at six o’clock.', 'emu'),
      ok: n('Odile kommt jedes Jahr zu Lilas Geburtstag.', 'Odile comes for Lila’s birthday every year.'),
      not: [n('Odile will nächstes Jahr zurückkommen.', 'Odile wants to come back next year.'), n('Odile schickt jedes Jahr eine Geburtstagskarte.', 'Odile sends a birthday card every year.')],
      after: [
        X('Elle boit son café. Elle monte dix minutes. Elle pose le colis.', 'Sie trinkt ihren Kaffee. Sie geht für zehn Minuten hoch. Sie stellt das Paket hin.', 'She drinks her coffee. She goes up for ten minutes. She puts down the parcel.', 'emu'),
        M('Elle est revenue trois fois. …Je dormais.', 'Sie war dreimal hier. … Ich habe geschlafen.', 'She came back three times. …I was asleep.', 'emu'),
      ],
    },
    {
      do: 'pairs',
      lines: [L('Le premier colis : des crayons. Le deuxième : les mêmes crayons.', 'Das erste Paket: Stifte. Das zweite: die gleichen Stifte.', 'The first parcel: pencils. The second: the same pencils.', 'emu', 'montre')],
      pairs: [
        t('le ruban', 'das Band', 'the ribbon'), t('le papier', 'das Papier', 'the paper'),
        t('les crayons', 'die Stifte', 'the pencils'), t('la boîte', 'die Schachtel', 'the box'),
      ],
      after: [
        L('Je pensais : Margaux n’a pas d’idées.', 'Ich dachte: Margaux fällt nichts ein.', 'I thought: Margaux has no ideas.', 'emu'),
        L('Le dernier, je ne veux pas l’ouvrir.', 'Das letzte will ich nicht aufmachen.', 'I don’t want to open the last one.', 'emu'),
      ],
    },
    {
      do: 'hear',
      line: { ...L('Trois ans que je la cherche. Trois ans que tu me regardes la chercher.', 'Drei Jahre suche ich sie. Drei Jahre siehst du mir beim Suchen zu.', 'Three years I’ve been looking for her. Three years you’ve watched me look.', 'fache'), to: 'margaux' },
      ok: n('Margaux hat Lila suchen lassen und geschwiegen.', 'Margaux let Lila search and said nothing.'),
      not: [n('Margaux hat drei Jahre lang mitgesucht.', 'Margaux helped her look for three years.'), n('Margaux hat Odile auch nie wiedergesehen.', 'Margaux never saw Odile again either.')],
    },
    {
      do: 'lines',
      lines: [
        X('Je lui ai donné ma parole, Lila, dans l’escalier, avec la fumée encore dans les cheveux, et je pensais : une semaine, pas plus.', 'Ich habe ihr mein Wort gegeben, Lila, auf der Treppe, mit dem Rauch noch in den Haaren, und ich dachte: eine Woche, länger nicht.', 'I gave her my word, Lila, on the stairs, with the smoke still in my hair, and I thought: a week, no more.', 'emu'),
        X('Et puis tu es descendue, un matin, tu as demandé si j’avais des nouvelles, et j’ai dit non, et j’ai essuyé un verre.', 'Und dann bist du eines Morgens heruntergekommen und hast gefragt, ob ich etwas gehört habe, und ich habe Nein gesagt und ein Glas abgetrocknet.', 'And then one morning you came down and asked whether I had any news, and I said no, and I dried a glass.', 'emu'),
        X('J’essuie le même verre depuis trois ans. Je voulais te le dire tous les matins. Pardon, Lila. Pardon.', 'Seit drei Jahren trockne ich dasselbe Glas ab. Jeden Morgen wollte ich es dir sagen. Verzeih, Lila. Verzeih.', 'I’ve been drying the same glass for three years. Every morning I wanted to tell you. Sorry, Lila. I’m sorry.', 'emu'),
        { ...L('Tu n’es pas ma famille.', 'Du bist nicht meine Familie.', 'You are not my family.', 'fache'), to: 'margaux' },
      ],
    },
    {
      do: 'say', shot: TOUS,
      lines: [
        L('Gus. Dis à Margaux que je monte.', 'Gus. Sag Margaux, dass ich hochgehe.', 'Gus. Tell Margaux I’m going up.', 'neutre'),
        G('Elle est là. Elle est devant toi. …Aide-moi !', 'Sie ist doch hier. Sie steht vor dir. … Hilf mir!', 'She’s right there. She’s in front of you. …Help me!', 'panique'),
      ],
      goal: n('Gib es an Margaux weiter: Lila sagt, dass sie hochgeht.', 'Pass it on to Margaux: Lila says that she is going up.'),
      options: [
        { ...t('Elle dit que tu montes.', 'Sie sagt, dass du hochgehst.', 'She says that you are going up.'), re: [X('Moi ? Non. Moi, je reste derrière mon bar.', 'Ich? Nein. Ich bleibe hinter meiner Bar.', 'Me? No. I’m staying behind my bar.', 'surprise')] },
        { ...t('Elle dit que Gus monte.', 'Sie sagt, dass Gus hochgeht.', 'She says that Gus is going up.'), re: [G('Pourquoi moi ?! J’ai rien fait ! …Aujourd’hui.', 'Warum ich?! Ich habe nichts getan! … Heute.', 'Why me?! I haven’t done anything! …Today.', 'panique')] },
        { ...t('Elle dit qu’elle monte.', 'Sie sagt, dass sie hochgeht.', 'She says that she is going up.'), ok: true, re: [X('J’entends. Dis-lui que la lampe du deuxième est cassée.', 'Ich höre es. Sag ihr, dass die Lampe im zweiten Stock kaputt ist.', 'I can hear. Tell her that the light on the second floor is broken.', 'emu')] },
      ],
    },
    {
      do: 'gap', who: 'gus',
      lines: [X('Elle a mangé ? Demande-lui.', 'Hat sie etwas gegessen? Frag sie.', 'Has she eaten? Ask her.', 'emu')],
      a: 'Lila ! Margaux demande', w: 'si', b: 'tu as mangé !', not: ['que', 'quoi'],
      tr: n('Lila! Margaux fragt, ob du gegessen hast!', 'Lila! Margaux is asking whether you’ve eaten!'),
      tip: tip('Margaux demande *si* tu as mangé', 'Auf die Frage antwortet man mit Ja oder Nein: demander si.', 'The question is answered with yes or no: demander si.'),
      after: [
        L('Dis-lui que ça ne la regarde pas.', 'Sag ihr, dass sie das nichts angeht.', 'Tell her it’s none of her business.', 'neutre'),
        G('Elle dit… qu’elle a très bien mangé. Merci.', 'Sie sagt … dass sie sehr gut gegessen hat. Danke.', 'She says… that she’s eaten very well. Thank you.', 'panique'),
        M('Je sors un moment. Les chaises sont dures, aujourd’hui.', 'Ich gehe kurz hinaus. Die Stühle sind hart heute.', 'I’m going out for a moment. The chairs are hard today.', 'emu'),
      ],
    },
    {
      do: 'free', talk: ['lila-e15', 0],
      shot: ESCALIER,
      lines: [L('Reste. Ne dis rien sur elle. Et toi ? On t’a déjà caché quelque chose ?', 'Bleib. Sag nichts über sie. Und du? Hat man dir schon mal etwas verheimlicht?', 'Stay. Don’t say anything about her. And you? Has anybody ever kept something from you?', 'emu', 'reflechit')],
      goal: n('Erzähl Lila davon. Es darf auch etwas Kleines sein.', 'Tell Lila about it. It can be something small.'),
      help: t('Oui, une fête pour mon anniversaire.', 'Ja, eine Feier zu meinem Geburtstag.', 'Yes, a party for my birthday.'), extra: ['ma'],
      hears: [
        { id: 'non', kw: /^(?!.*(malad|\bmort|divorc|rien dit|jamais (rien )?dit)).*(\bnon\b|jamais|\brien\b|sais pas)/, ok: true, lines: [L('Tu as de la chance. Ou alors, ils mentent très bien.', 'Du hast Glück. Oder sie lügen sehr gut.', 'You’re lucky. Or they lie very well.', 'malice')] },
        { id: 'fete', kw: /fete|cadeau|surprise|anniversaire|voyage|gateau|chocolat|noel/, ok: true, lines: [L('Ça, c’est un bon secret. Il finit avec un gâteau.', 'Das ist ein gutes Geheimnis. Es endet mit Kuchen.', 'Now that’s a good secret. It ends with cake.', 'emu')] },
        { id: 'grave', kw: /malad|mort|divorc|rien dit|jamais (rien )?dit|pere|mere|parent|famille|ami|travail|argent|verite|frere|soeur/, ok: true, lines: [L('Alors, tu sais ce que ça fait. Dans le ventre.', 'Dann weißt du, wie sich das anfühlt. Im Bauch.', 'Then you know what it feels like. In your stomach.', 'emu')] },
        { id: 'autre', kw: /\boui\b|\bon\b|\bje\b|\bj'|\bun\b|\bune\b/, ok: true, lines: [L('Merci. Je me sens un peu moins bête.', 'Danke. Ich komme mir etwas weniger dumm vor.', 'Thank you. I feel a little less stupid.', 'emu')] },
      ],
      other: [L('Pardon ? J’ai du bruit dans la tête.', 'Wie bitte? In meinem Kopf ist es laut.', 'Sorry? It’s noisy in my head.', 'fatigue')],
    },
    {
      do: 'free', talk: ['lila-e15', 1], follow: true,
      lines: [L('Et après ? Tu as crié ? Tu as ri ?', 'Und dann? Hast du geschrien? Hast du gelacht?', 'And then? Did you shout? Did you laugh?', 'neutre')],
      goal: n('Sag, wie du reagiert hast.', 'Say how you reacted.'),
      help: t('Je n’ai pas parlé pendant deux jours.', 'Ich habe zwei Tage lang nicht geredet.', 'I didn’t speak for two days.'), extra: ['depuis'],
      hears: [
        { id: 'silence', kw: /pas parle|silence|\brien\b|\btais|parti|porte|\bseul/, ok: true, lines: [L('Moi, je commence maintenant. Premier jour.', 'Ich fange jetzt damit an. Erster Tag.', 'I’m starting now. Day one.', 'neutre')] },
        { id: 'fort', kw: /cri|pleur|colere|fach|furieu|triste/, ok: true, lines: [L('Oui. Et après, on a mal à la gorge.', 'Ja. Und danach tut einem der Hals weh.', 'Yes. And afterwards your throat hurts.', 'emu')] },
        { id: 'doux', kw: /\bri\b|\brire|content|heureu|pardonn|embrass|merci|parle/, ok: true, lines: [L('Dix-huit sur vingt. Moi, je suis à deux.', 'Achtzehn von zwanzig. Ich bin bei zwei.', 'Eighteen out of twenty. I’m at two.', 'malice')] },
        { id: 'autre', kw: /\bje\b|\bj'|\bon\b/, ok: true, lines: [L('Je te crois. C’est reposant, quelqu’un que je crois.', 'Ich glaube dir. Das tut gut, jemand, dem ich glaube.', 'I believe you. It’s restful, somebody I believe.', 'emu')] },
      ],
      other: [L('Un mot, ça suffit. J’ai tout l’escalier.', 'Ein Wort reicht. Ich habe die ganze Treppe Zeit.', 'One word will do. I have the whole staircase.', 'neutre')],
    },
    {
      do: 'free', talk: ['lila-e15', 2],
      lines: [L('C’est quoi, pour toi, une famille ?', 'Was ist für dich eine Familie?', 'What is a family, for you?', 'emu', 'reflechit')],
      goal: n('Sag ihr, was für dich eine Familie ist.', 'Tell her what a family is for you.'),
      help: t('Ce sont les gens qui restent.', 'Das sind die Leute, die bleiben.', 'It’s the people who stay.'), extra: ['est'],
      hears: [
        { id: 'liens', kw: /mere|pere|parent|frere|soeur|enfant|grand|sang/, ok: true, lines: [L('Chez moi, ils partent tous. C’est notre sport.', 'Bei mir gehen sie alle weg. Das ist unser Sport.', 'In mine, they all leave. It’s our sport.', 'fatigue')] },
        { id: 'reste', kw: /\breste|attend|\baide|\baime|\bami|toujours|ensemble|ecout|maison|\bla\b/, ok: true, lines: [L('…Ne dis pas ça. Je pense à quelqu’un, en bas.', '… Sag das nicht. Da denke ich an jemanden da unten.', '…Don’t say that. It makes me think of somebody downstairs.', 'emu')] },
        { id: 'autre', kw: /\bc'est\b|\bje\b|\bdes\b|\bles\b|\bun\b|\bune\b/, ok: true, lines: [L('Je vais le dessiner. Peut-être que je comprends mieux après.', 'Ich zeichne das. Vielleicht verstehe ich es dann besser.', 'I’ll draw it. Maybe I’ll understand it better then.', 'emu')] },
      ],
      other: [L('Des gens ? Une table ? Un nom ?', 'Leute? Ein Tisch? Ein Name?', 'People? A table? A name?', 'neutre')],
    },
    { do: 'clue', name: t('Chaque six décembre', 'Odile kommt jedes Jahr zu Lilas Geburtstag und geht wieder. Margaux wusste es.', 'Odile comes for Lila’s birthday every year and leaves again. Margaux knew.') },
    {
      do: 'choice', key: 'colis',
      lines: [L('Le dernier colis. Il est encore fermé.', 'Das letzte Paket. Es ist noch zu.', 'The last parcel. It’s still closed.', 'emu', 'montre')],
      ask: n('Lila hält dir das ungeöffnete Paket hin. Was rätst du ihr?', 'Lila holds out the unopened parcel. What do you advise?'),
      options: [
        { id: 'ouvrir', ...t('Ouvre-le. Il est pour toi.', 'Mach es auf. Es ist für dich.', 'Open it. It’s for you.'), re: [L('…Encore des crayons. Mais regarde : cette fois, ils sont tous bleus.', '… Schon wieder Stifte. Aber sieh mal: Diesmal sind alle blau.', '…Pencils again. But look: this time they’re all blue.', 'emu')] },
        { id: 'garder', ...t('Garde-le. Vous allez l’ouvrir ensemble.', 'Heb es auf. Ihr macht es zusammen auf.', 'Keep it. You two will open it together.'), re: [L('Avec elle ? …D’accord. Alors, il faut la trouver.', 'Mit ihr? … Gut. Dann müssen wir sie finden.', 'With her? …All right. Then we have to find her.', 'emu')] },
      ],
    },
    {
      do: 'when', key: 'feu', is: 'moi',
      then: [{
        do: 'lines', shot: APRES,
        lines: [X('Lundi, tu as parlé pour moi. Aujourd’hui, j’ai parlé sans toi.', 'Am Montag hast du für mich gesprochen. Heute habe ich ohne dich gesprochen.', 'On Monday you spoke for me. Today I spoke without you.', 'emu')],
      }],
      else: [{
        do: 'lines', shot: APRES,
        lines: [X('Lundi, tu étais à côté de moi. Reste encore un peu.', 'Am Montag warst du neben mir. Bleib noch ein bisschen.', 'On Monday you were beside me. Stay a little longer.', 'emu')],
      }],
    },
    {
      do: 'build',
      lines: [X('Un sandwich. Pour là-haut. Ce n’est pas moi.', 'Ein Sandwich. Für oben. Es ist nicht von mir.', 'A sandwich. For upstairs. It isn’t from me.', 'emu')],
      goal: n('Lila will nichts. Gib es weiter: Sie sagt, dass sie keinen Hunger hat.', 'Lila doesn’t want anything. Pass it on: she says that she isn’t hungry.'),
      fr: 'Elle dit qu’elle n’a pas faim.', extra: ['est', 'si'], alt: ['Lila dit qu’elle n’a pas faim.'],
      tip: tip('Elle dit *qu’elle* n’a pas faim', 'Lila sagt: „Je n’ai pas faim.“ Beim Weitersagen wird aus je: elle.', 'Lila says: «Je n’ai pas faim.» When you pass it on, je becomes elle.'),
      after: [
        X('Alors, c’est pour le canard. Le canard habite chez Lila.', 'Dann ist es für die Ente. Die Ente wohnt bei Lila.', 'Then it’s for the duck. The duck lives at Lila’s.', 'emu'),
        G('J’y vais. Je suis facteur, maintenant.', 'Bin schon unterwegs. Ich bin jetzt Briefträger.', 'I’m on my way. I’m a postman now.', 'emu'),
      ],
    },
    {
      do: 'find', obj: 'postale',
      lines: [
        X('J’ai promis de ne rien dire. Je ne dis rien.', 'Ich habe versprochen, nichts zu sagen. Ich sage nichts.', 'I promised to say nothing. I’m saying nothing.', 'neutre'),
        N('Il y a une carte postale sur le comptoir. Elle n’était pas là, avant.', 'Auf der Theke liegt eine Postkarte. Die lag vorhin noch nicht da.', 'There’s a postcard on the counter. It wasn’t there before.', 'surprise', 'montre'),
      ],
      ask: N('Il manque quelque chose. Où ?', 'Da fehlt etwas. Wo?', 'Something’s missing. Where?', 'neutre', 'reflechit'),
      ok: 'adresse',
      miss: {
        timbre: N('Ça, c’est le timbre. Il a pris l’eau.', 'Das ist die Briefmarke. Die ist nass geworden.', 'That’s the stamp. It got wet.', 'neutre'),
        texte: N('Le texte est court, mais il est entier.', 'Der Text ist kurz, aber vollständig.', 'The text is short, but it’s all there.', 'neutre'),
      },
      after: [
        N('« Rue… », et puis rien. « La maison avec le bar. »', '„Rue …“, und dann nichts. „Das Haus mit der Bar.“', '“Rue…”, and then nothing. “The house with the bar.”', 'emu'),
        N('Le facteur l’a trouvée quand même. J’aime cet homme.', 'Der Briefträger hat es trotzdem gefunden. Ich mag diesen Mann.', 'The postman found it all the same. I like that man.', 'emu'),
      ],
    },
    {
      do: 'write',
      lines: [N('Lis, Gus. Moi, je pleure déjà.', 'Lies du, Gus. Ich weine schon.', 'You read it, Gus. I’m crying already.', 'emu')],
      line: G('Elle écrit qu’elle voit la mer.', 'Sie schreibt, dass sie das Meer sieht.', 'She writes that she can see the sea.', 'surprise'),
      extra: ['si', 'vois'],
      tip: tip('Elle écrit *qu’elle voit* la mer', 'Auf der Karte steht: „Je vois la mer.“ Beim Weitersagen: qu’elle voit.', 'The card says: «Je vois la mer.» When you pass it on: qu’elle voit.'),
      after: [
        G('Attends. Il y a une image, derrière.', 'Warte. Auf der Rückseite ist ein Bild.', 'Wait. There’s a picture on the back.', 'surprise', 'montre'),
      ],
    },
    {
      // the other side, large
      do: 'lines', obj: 'port', shot: { set: 'mistral', cast: [] },
      lines: [G('Un port, des bateaux, une fenêtre bleue.', 'Ein Hafen, Boote, ein blaues Fenster.', 'A harbour, boats, a blue window.', 'neutre')],
    },
    {
      do: 'pick', obj: null, shot: APRES,
      ask: n('Margaux darf nichts sagen. Warum liegt die Karte dann da?', 'Margaux may not say anything. So why is the card there?'),
      ok: n('Sie zeigt den Weg, ohne ihr Wort zu brechen.', 'She shows the way without breaking her word.'),
      not: [n('Sie hat die Karte dort vergessen.', 'She left the card there by mistake.'), n('Sie will die Karte an Lila verkaufen.', 'She wants to sell Lila the card.')],
    },
  ],
  hook: N('Ça, c’est la fenêtre de ma grand-mère.', 'Das ist das Fenster meiner Großmutter.', 'That’s my grandmother’s window.', 'emu'),
};
