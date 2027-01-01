import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { B, M, R, n, t, tip, tiret } from './dire';

const JOURNAL: Shot = { set: 'redaction', cast: [{ who: 'romy', x: 330 }] };
const BUREAU: Shot = { set: 'gerance', cast: [{ who: 'marchand', x: 350 }] };
const A_DEUX: Shot = { set: 'gerance', cast: [{ who: 'roux', x: 170 }, { who: 'marchand', x: 400 }] };

/** Tuesday. Somebody is nice to everybody: gives to them, writes to them, and buys them along with the house. */
export const day14: Day = {
  n: 14, voix: 214,
  day: t('mardi', 'Dienstag', 'Tuesday'),
  title: t('Un homme charmant', 'Ein charmanter Mann', 'A charming man'),
  bref: t('Bastien Roux veut la maison. Dans quinze jours, il paie moins. Et il a vu Odile.', 'Bastien Roux will das Haus. In zwei Wochen zahlt er weniger. Und er hat Odile gesehen.', 'Bastien Roux wants the house. In a fortnight he pays less. And he has seen Odile.'),
  cover: {
    shot: { set: 'gerance', cast: [{ who: 'marchand', x: 350, face: 'surprise' }] },
    line: M('Un monsieur aime ma maison. Il aime aussi mon encrier.', 'Ein Herr mag mein Haus. Er mag auch mein Tintenfass.', 'A gentleman likes my house. He also likes my inkwell.', 'surprise'),
  },
  learn: {
    rules: ['FR2_A21_COI', 'FR2_A21_COD', 'FR2_A21_CAUSE_CONSEQUENCE'],
    lecon: {
      unit: 'FR2_A21_COI',
      card: {
        de: {
          fr: 'Je parle à Lila. Je *lui* parle.', tr: 'Ich rede mit Lila. Ich rede mit ihr.',
          rule: 'Bei sagen, geben, schreiben, anrufen: à + eine Person wird lui, à + mehrere wird leur. Mann oder Frau ist egal. Es steht vor dem Verb.',
          wrong: 'Je *la* parle.', right: 'Je *lui* parle.',
        },
        en: {
          fr: 'Je parle à Lila. Je *lui* parle.', tr: 'I’m talking to Lila. I’m talking to her.',
          rule: 'With saying, giving, writing, phoning: à + one person becomes lui, à + several becomes leur. Man or woman makes no difference. It goes before the verb.',
          wrong: 'Je *la* parle.', right: 'Je *lui* parle.',
        },
      },
      items: [
        exo('p14:cafe', 'judge', 'Marin est triste. Margaux', 'lui', 'fait un café.', ['le', 'leur'], 'Marin ist traurig. Margaux macht ihm einen Kaffee.', 'Marin is sad. Margaux makes him a coffee.'),
        exo('p14:canards', 'choose', 'Les canards ont faim. Gus', 'leur', 'donne son pain.', ['les', 'lui'], 'Die Enten haben Hunger. Gus gibt ihnen sein Brot.', 'The ducks are hungry. Gus gives them his bread.'),
        exo('p14:lettre', 'choose', 'Odile est loin. Lila', 'lui', 'écrit une lettre.', ['la', 'leur'], 'Odile ist weit weg. Lila schreibt ihr einen Brief.', 'Odile is far away. Lila writes her a letter.'),
        exo('p14:voisins', 'tiles', 'Nos voisins ont peur. Camille', 'leur', 'explique le rapport.', ['les', 'lui'], 'Unsere Nachbarn haben Angst. Camille erklärt ihnen den Bericht.', 'Our neighbours are afraid. Camille explains the report to them.', { spare: ['les', 'lui'] }),
        exo('p14:lucien', 'write', 'Lucien est seul. Je', 'lui', 'téléphone ce soir.', ['le', 'leur'], 'Lucien ist allein. Ich rufe ihn heute Abend an.', 'Lucien is alone. I’m phoning him this evening.'),
      ],
    },
    words: [
      { fr: 'la carte', de: 'die Karte', en: 'the card', line: 'Voici ma carte. Jour et nuit.', form: 'carte' },
      { fr: 'le prix', de: 'der Preis', en: 'the price', line: 'Il aime la maison. Il n’aime pas le prix.', form: 'prix' },
      { fr: 'baisser', de: 'sinken, senken', en: 'to go down, to lower', line: 'Dans quinze jours, mon prix baisse.', form: 'baisse' },
      { fr: 'offrir', de: 'schenken, anbieten', en: 'to give, to offer', line: 'Il m’offre beaucoup d’argent. Et moi, qu’est-ce que je perds ?', form: 'offre' },
      { fr: 'traduire', de: 'übersetzen', en: 'to translate', line: 'Traduisez, s’il vous plaît. Je n’ai pas compris le sourire.', form: 'Traduisez' },
      { fr: 'l’acheteur', de: 'der Käufer', en: 'the buyer', line: 'Vous êtes l’acheteur, ou le pâtissier ?' },
    ],
  },
  end: { set: 'gerance', cast: [{ who: 'marchand', x: 350 }] },
  steps: [
    {
      do: 'when', key: 'enquete', is: 'chercher',
      then: [{
        do: 'lines', shot: JOURNAL,
        lines: [R('Hier, j’ai posé ma question à Margaux. Elle m’a donné un torchon. Et j’ai essuyé.', 'Gestern habe ich Margaux meine Frage gestellt. Sie hat mir ein Geschirrtuch gegeben. Und ich habe abgetrocknet.', 'Yesterday I asked Margaux my question. She gave me a tea towel. And I dried up.', 'fatigue')],
      }],
      else: [{
        do: 'lines', shot: JOURNAL,
        lines: [R('J’attends, comme promis. J’ai rangé tous mes stylos. Par couleur.', 'Ich warte, wie versprochen. Ich habe alle meine Stifte sortiert. Nach Farbe.', 'I’m waiting, as promised. I’ve sorted all my pens. By colour.', 'fatigue')],
      }],
    },
    {
      do: 'build',
      lines: [R('Mais regarde : la dernière page est vendue ! Pour un an !', 'Aber schau: Die letzte Seite ist verkauft! Für ein Jahr!', 'But look: the back page is sold! For a year!', 'joie', 'montre')],
      goal: n('Zieh den Schluss: Dann ist deine Zeitung also gerettet?', 'Draw the conclusion: so your paper is saved?'),
      fr: 'Donc, ton journal est sauvé ?', extra: ['car', 'sauver'], alt: ['Alors, ton journal est sauvé ?', 'Donc, est-ce que ton journal est sauvé ?', 'Alors, est-ce que ton journal est sauvé ?', 'Ton journal est donc sauvé ?', 'Ton journal est sauvé, alors ?', 'Ton journal est sauvé, donc ?'],
      tip: tip('*Donc*, ton journal est sauvé ?', 'donc: also. Danach kommt die Folge. Das kennst du von Margaux.', 'donc: so. The result comes after it. You know it from Margaux.'),
      after: [
        R('Oui ! Solvel paie tout. En avance.', 'Ja! Solvel zahlt alles. Im Voraus.', 'Yes! Solvel’s paying for everything. In advance.', 'joie'),
        R('…C’est un annonceur. C’est tout.', '… Das ist ein Anzeigenkunde. Mehr nicht.', '…It’s an advertiser. That’s all.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'marchand', shot: BUREAU,
      lines: [M('J’attends un visiteur. Apprenez vos mots. J’ai six chaises.', 'Ich erwarte Besuch. Lernen Sie Ihre Wörter. Ich habe sechs Stühle.', 'I’m expecting a visitor. Learn your words. I have six chairs.', 'neutre')],
      after: [M('Vous n’avez pris qu’une chaise. C’est très économique.', 'Sie haben nur einen Stuhl gebraucht. Das ist sehr sparsam.', 'You only needed one chair. That’s very economical.', 'joie')],
    },
    {
      do: 'lines', shot: A_DEUX,
      lines: [
        B('Quel bureau magnifique ! Et quel piano !', 'Was für ein großartiges Büro! Und was für ein Klavier!', 'What a magnificent office! And what a piano!', 'joie'),
        M('Il est faux.', 'Es ist verstimmt.', 'It’s out of tune.', 'neutre'),
        B('Bastien Roux, de Solvel. Un macaron ?', 'Bastien Roux von Solvel. Ein Macaron?', 'Bastien Roux, from Solvel. A macaron?', 'joie', 'salut'),
        M('Vous êtes l’acheteur, ou le pâtissier ?', 'Sind Sie der Käufer oder der Konditor?', 'Are you the buyer, or the pastry cook?', 'surprise'),
        B('Et vous… Quel français ! Bravo ! Vraiment, bravo !', 'Und Sie … Was für ein Französisch! Bravo! Wirklich, bravo!', 'And you… What French! Bravo! Really, bravo!', 'joie', 'bravo'),
        M('Mais personne n’a encore parlé.', 'Aber es hat doch noch gar keiner geredet.', 'But nobody has spoken yet.', 'surprise'),
      ],
    },
    {
      do: 'find',
      ask: M('Ce monsieur veut lire les contrats. Montrez-lui les casiers.', 'Der Herr möchte die Verträge lesen. Zeigen Sie ihm die Fächer.', 'The gentleman wants to read the contracts. Show him the pigeonholes.', 'neutre', 'montre'),
      ok: 'casiers',
      miss: {
        piano: M('Il n’y a pas de contrat dans le piano. J’ai regardé.', 'Im Klavier ist kein Vertrag. Ich habe nachgesehen.', 'There’s no contract in the piano. I’ve looked.', 'neutre'),
        horloge: M('C’est l’heure. Elle est à tout le monde.', 'Das ist die Uhrzeit. Die gehört allen.', 'That’s the time. It belongs to everybody.', 'neutre'),
        tampon: B('Oh, le beau tampon ! Plus tard, plus tard.', 'Oh, der schöne Stempel! Später, später.', 'Oh, what a fine stamp! Later, later.', 'malice'),
      },
      after: [B('Formidable ! Tous ces gens ! Je leur ai déjà écrit.', 'Fabelhaft! Diese vielen Menschen! Ich habe ihnen schon geschrieben.', 'Wonderful! All these people! I’ve already written to them.', 'joie')],
    },
    {
      do: 'prep', part: 'regle', coach: 'marchand',
      lines: [M('« Lui », « leur ». Dans un contrat, il faut savoir à qui.', '„Lui“, „leur“. In einem Vertrag muss man wissen, wem.', '“Lui”, “leur”. In a contract you have to know to whom.', 'neutre', 'reflechit')],
      after: [M('À lui, à eux. Maintenant, je sais qui parle à qui.', 'Ihm, ihnen. Jetzt weiß ich, wer mit wem redet.', 'To him, to them. Now I know who’s talking to whom.', 'joie')],
    },
    {
      do: 'hear',
      lines: [M('Et les gens de la maison ? Ils vont où ?', 'Und die Leute im Haus? Wohin gehen die?', 'And the people in the house? Where do they go?', 'neutre')],
      line: B('Je leur offre une enveloppe, et ils déménagent.', 'Ich biete ihnen einen Umschlag an, und sie ziehen aus.', 'I offer them an envelope, and they move out.', 'joie'),
      ok: n('Die Mieter bekommen Geld und müssen gehen.', 'The tenants get money and have to go.'),
      not: [n('Die Mieter geben ihm Geld und dürfen bleiben.', 'The tenants give him money and may stay.'), n('Monsieur Marchand bekommt Geld und zieht aus.', 'Monsieur Marchand gets money and moves out.')],
      after: [M('Traduisez, s’il vous plaît. Je n’ai pas compris le sourire.', 'Übersetzen Sie bitte. Ich habe das Lächeln nicht verstanden.', 'Translate, please. I didn’t understand the smile.', 'surprise')],
    },
    {
      do: 'say',
      goal: n('Erklär es Monsieur Marchand: Er bietet den Mietern Geld an.', 'Explain it to Monsieur Marchand: he is offering the tenants money.'),
      options: [
        { ...t('Il lui offre de l’argent.', 'Er bietet ihm Geld an.', 'He is offering him money.'), re: [M('À lui ? À qui, lui ? Au canard ?', 'Ihm? Wem, ihm? Der Ente?', 'To him? Who’s him? The duck?', 'surprise')] },
        { ...t('Il leur offre de l’argent.', 'Er bietet ihnen Geld an.', 'He is offering them money.'), ok: true, re: [M('De l’argent, pour partir. Personne n’a demandé à partir.', 'Geld, damit sie gehen. Keiner wollte gehen.', 'Money, to leave. Nobody asked to leave.', 'emu')] },
        { ...t('Il les offre avec la maison.', 'Er verschenkt sie mit dem Haus.', 'He is giving them away with the house.'), re: [M('Offrir des gens ? C’est interdit, je crois.', 'Menschen verschenken? Das ist verboten, glaube ich.', 'Giving people away? That’s forbidden, I believe.', 'panique')] },
      ],
    },
    {
      do: 'vrai', oui: t('C’est un fait.', 'Das ist eine Tatsache.', 'That’s a fact.'), non: t('C’est un compliment.', 'Das ist ein Kompliment.', 'That’s a compliment.'),
      lines: [M('Il parle vite, et tout est joli. Aidez-moi : qu’est-ce que j’écris ?', 'Er redet schnell, und alles klingt hübsch. Helfen Sie mir: Was schreibe ich auf?', 'He talks fast, and it all sounds pretty. Help me: what do I write down?', 'neutre', 'reflechit')],
      items: [
        { ...B('Votre maison a du charme, comme vous.', 'Ihr Haus hat Charme, so wie Sie.', 'Your house has charm, like you.', 'joie'), vrai: false, why: n('Das ist nett. Aber man kann es nicht nachprüfen.', 'That’s nice. But nobody can check it.') },
        { ...B('Nous avons déjà trois hôtels à Paris.', 'Wir haben schon drei Hotels in Paris.', 'We already have three hotels in Paris.', 'neutre'), vrai: true, why: n('Drei Hotels kann man zählen.', 'You can count three hotels.') },
        { ...B('Quelle écharpe ! On ne voit qu’elle.', 'Was für ein Schal! Man sieht nur ihn.', 'What a scarf! It’s all one sees.', 'joie'), vrai: false, why: n('Der Schal ist grün. Mehr steht nicht fest.', 'The scarf is green. That’s all we know for sure.') },
        { ...B('Dans quinze jours, mon prix baisse.', 'In zwei Wochen sinkt mein Preis.', 'In a fortnight my price goes down.', 'joie'), vrai: true, why: n('Ein Datum und ein Preis. Den Satz muss man sich merken.', 'A date and a price. That’s the sentence to remember.') },
      ],
      after: [
        M('Il aime la maison. Il n’aime pas le prix.', 'Er mag das Haus. Er mag den Preis nicht.', 'He likes the house. He doesn’t like the price.', 'neutre'),
        B('Parfait ! Vous m’avez compris !', 'Perfekt! Sie haben mich verstanden!', 'Perfect! You’ve understood me!', 'joie'),
      ],
    },
    {
      do: 'pick',
      ask: n('Warum sagt er das mit den zwei Wochen?', 'Why does he mention the fortnight?'),
      ok: n('Damit Monsieur Marchand schnell unterschreibt.', 'So that Monsieur Marchand signs quickly.'),
      not: [n('Weil er in zwei Wochen Geburtstag hat.', 'Because it’s his birthday in a fortnight.'), n('Weil das Haus dann renoviert ist.', 'Because the house will be renovated by then.')],
    },
    {
      do: 'bet', key: 'roux',
      lines: [B('Et vous, je vous cherche depuis longtemps !', 'Und Sie, nach Ihnen suche ich schon lange!', 'And you, I’ve been looking for you for a long time!', 'malice', 'montre')],
      ask: n('Was will der charmante Herr von dir?', 'What does the charming man want from you?'),
      options: [
        { id: 'clefs', ...t('Les clés de la maison.', 'Die Schlüssel des Hauses.', 'The keys to the house.') },
        { id: 'photo', ...t('Une photo avec vous.', 'Ein Foto mit dir.', 'A photo with you.') },
        { id: 'travail', ...t('Votre voix, pour son travail.', 'Deine Stimme, für seine Arbeit.', 'Your voice, for his work.') },
      ],
    },
    {
      do: 'hear',
      line: B('Les gens vous aiment. Parlez-leur pour moi, je vous paie bien !', 'Die Leute mögen Sie. Reden Sie für mich mit ihnen, ich bezahle Sie gut!', 'People like you. Talk to them for me, I’ll pay you well!', 'joie'),
      ok: n('Du sollst für ihn mit den Mietern reden.', 'He wants you to talk to the tenants for him.'),
      not: [n('Du sollst ihm Geld geben und still sein.', 'He wants you to pay him and keep quiet.'), n('Die Mieter sollen mit dir ausziehen.', 'The tenants are to move out with you.')],
      after: [
        M('Un travail d’interprète ? Mais tout le monde parle français, ici.', 'Eine Stelle zum Dolmetschen? Aber hier sprechen doch alle Französisch.', 'A job as an interpreter? But everybody speaks French here.', 'surprise'),
        B('Justement ! Avec vous, c’est plus joli.', 'Eben! Bei Ihnen klingt es hübscher.', 'Exactly! It sounds prettier from you.', 'joie'),
      ],
    },
    {
      do: 'build',
      goal: n('Frag ihn: Haben Sie ihnen die Wahrheit gesagt?', 'Ask him: did you tell them the truth?'),
      fr: 'Vous leur avez dit la vérité ?', extra: ['les', 'lui'], alt: ['Est-ce que vous leur avez dit la vérité ?', ...tiret('Leur avez-vous dit la vérité ?')],
      tip: tip('Vous *leur* avez dit la vérité ?', 'Man sagt es à quelqu’un, also leur. les hieße: Sie haben sie gesagt.', 'You say it à quelqu’un, so leur. les would mean: you said them.'),
      after: [
        B('Quelle belle question ! Je leur ai envoyé des macarons.', 'Was für eine schöne Frage! Ich habe ihnen Macarons geschickt.', 'What a lovely question! I sent them macarons.', 'malice'),
        M('Ce n’est pas une réponse. C’est un gâteau.', 'Das ist keine Antwort. Das ist Gebäck.', 'That isn’t an answer. It’s a cake.', 'neutre'),
      ],
    },
    {
      do: 'free', talk: ['marchand-e14', 0], keep: 'compliment',
      shot: BUREAU,
      lines: [
        M('Il téléphone dans l’escalier. Asseyons-nous.', 'Er telefoniert im Treppenhaus. Setzen wir uns.', 'He’s on the phone on the stairs. Let’s sit down.', 'neutre'),
        M('Quel compliment vous a fait plaisir, un jour ?', 'Über welches Kompliment haben Sie sich einmal gefreut?', 'What compliment made you happy once?', 'neutre', 'reflechit'),
      ],
      goal: n('Erzähl ihm von einem Kompliment.', 'Tell him about a compliment.'),
      help: t('On m’a dit : « Tu es drôle. »', 'Man hat mir gesagt: „Du bist witzig.“', 'Somebody told me: “You’re funny.”'), extra: ['suis'],
      hears: [
        { id: 'rien', kw: /jamais|\brien\b|personne|sais pas|souviens pas/, ok: true, lines: [M('Alors, le premier est pour vous : vous arrivez toujours à l’heure.', 'Dann ist hier das erste für Sie: Sie kommen immer pünktlich.', 'Then here’s your first: you are always on time.', 'joie')] },
        { id: 'faire', kw: /cuisin|gateau|dessin|chant|travail|ecri|\bparl|francais|danse|jou|photo/, ok: true, lines: [M('Ça, c’est un compliment avec une preuve. Ce sont les meilleurs.', 'Das ist ein Kompliment mit einem Beweis. Das sind die besten.', 'Now that’s a compliment with evidence. Those are the best.', 'joie')] },
        { id: 'corps', kw: /yeux|sourire|cheveux|beau|belle|joli|\bvoix|elegan|\bmain/, ok: true, lines: [M('C’est exact. Je le vois d’ici. Même sans lunettes.', 'Das stimmt. Ich sehe es von hier aus. Sogar ohne Brille.', 'That’s correct. I can see it from here. Even without my glasses.', 'joie')] },
        { id: 'etre', kw: /drole|gentil|intelligen|fort|courag|calme|patient|ami|\bes\b|\betes\b/, ok: true, lines: [M('C’est un beau compliment. Je le range avec les factures payées.', 'Das ist ein schönes Kompliment. Ich lege es zu den bezahlten Rechnungen.', 'That’s a fine compliment. I’ll file it with the paid bills.', 'joie')] },
        { id: 'autre', kw: /\bje\b|\bj'|\bon\b|\bun\b|\bune\b/, ok: true, lines: [M('Je comprends. Les compliments sont rares. Comme les bonnes chaises.', 'Ich verstehe. Komplimente sind selten. Wie gute Stühle.', 'I understand. Compliments are rare. Like good chairs.', 'neutre')] },
      ],
      other: [M('Je n’ai pas saisi. On vous a dit quoi, exactement ?', 'Das habe ich nicht verstanden. Was hat man Ihnen genau gesagt?', 'I didn’t catch that. What did they say to you, exactly?', 'neutre')],
    },
    {
      do: 'free', talk: ['marchand-e14', 1], follow: true,
      lines: [M('Qui vous a dit ça ?', 'Wer hat Ihnen das gesagt?', 'Who told you that?', 'neutre')],
      goal: n('Sag, von wem das Kompliment kam.', 'Say who paid you the compliment.'),
      help: t('Mon professeur, à l’école.', 'Mein Lehrer, in der Schule.', 'My teacher, at school.'), extra: ['ma'],
      hears: [
        { id: 'famille', kw: /mere|pere|soeur|frere|maman|papa|mari|femme|fils|fille|oncle|tante|grand/, ok: true, lines: [M('La famille. Elle ne gagne rien à vous flatter. Donc, c’est vrai.', 'Die Familie. Die hat nichts davon, Ihnen zu schmeicheln. Also stimmt es.', 'Family. They have nothing to gain by flattering you. So it’s true.', 'joie')] },
        { id: 'ami', kw: /\bami|copain|copine|colleg|chef|prof|voisin|client/, ok: true, lines: [M('Cette personne sait regarder. C’est rare.', 'Dieser Mensch kann hinsehen. Das ist selten.', 'That person knows how to look. That’s rare.', 'emu')] },
        { id: 'inconnu', kw: /inconnu|\bpersonne\b|quelqu'un|\bdans\b|\brue\b|homme|dame|\bje\b|\bun\b|\bune\b/, ok: true, lines: [M('Et il ne vendait rien ? Alors, gardez-le.', 'Und verkaufen wollte er nichts? Dann behalten Sie es.', 'And they weren’t selling anything? Then keep it.', 'malice')] },
      ],
      other: [M('Un ami ? Quelqu’un de la famille ?', 'Jemand aus dem Freundeskreis? Aus der Familie?', 'A friend? Somebody in the family?', 'neutre')],
    },
    {
      do: 'free', talk: ['marchand-e14', 2],
      lines: [M('Il m’offre beaucoup d’argent. Et moi, qu’est-ce que je perds ?', 'Er bietet mir viel Geld. Und ich, was verliere ich?', 'He’s offering me a lot of money. And what do I lose?', 'emu', 'reflechit')],
      goal: n('Sag ihm, was er verliert, wenn er das Haus verkauft.', 'Tell him what he loses if he sells the house.'),
      help: t('Vous perdez vos voisins.', 'Sie verlieren Ihre Nachbarn.', 'You lose your neighbours.'), extra: ['tes'],
      hears: [
        { id: 'gens', kw: /voisin|\bgens|\bami|camille|lila|margaux|gus|marin|famille|odile|locataire/, ok: true, lines: [M('Ils ne sont pas dans le contrat. J’ai cherché partout.', 'Die stehen nicht im Vertrag. Ich habe überall gesucht.', 'They aren’t in the contract. I’ve looked everywhere.', 'emu')] },
        { id: 'chose', kw: /maison|chaise|canard|cafe|bar|croissant|piano|escalier|bureau|canal|souvenir/, ok: true, lines: [M('C’est juste. On ne trouve pas ça dans un hôtel.', 'Das stimmt. So etwas findet man in keinem Hotel.', 'That’s right. You don’t find that in a hotel.', 'emu')] },
        { id: 'rien', kw: /\brien\b|sais pas|argent|\btout\b/, ok: true, lines: [M('Rien, ou tout. Ce sont deux petits mots pour une grande maison.', 'Nichts oder alles. Das sind zwei kleine Wörter für ein großes Haus.', 'Nothing, or everything. Two small words for a big house.', 'emu')] },
        { id: 'autre', kw: /\bvous\b|perd|\bvos\b|\bvotre\b/, ok: true, lines: [M('Je l’écris. À gauche, l’argent. À droite, vous.', 'Ich schreibe es auf. Links das Geld. Rechts Sie.', 'I’ll write it down. On the left, the money. On the right, you.', 'emu')] },
      ],
      other: [M('Une chose, une seule. Qu’est-ce que je perds ?', 'Eine Sache, nur eine. Was verliere ich?', 'One thing, just one. What do I lose?', 'neutre')],
    },
    {
      do: 'write', shot: A_DEUX,
      lines: [B('Alors, monsieur Marchand ? On signe ?', 'Nun, Monsieur Marchand? Unterschreiben wir?', 'Well, Monsieur Marchand? Shall we sign?', 'joie')],
      line: M('Je leur parle d’abord. Ensuite, je réponds.', 'Erst rede ich mit ihnen. Dann antworte ich.', 'I talk to them first. Then I answer.', 'neutre'),
      extra: ['lui', 'les'],
      tip: tip('Je *leur* parle', 'parler à: mehrere Personen, also leur. Nie mit -s vor dem Verb.', 'parler à: several people, so leur. Never with an -s before the verb.'),
      after: [B('Magnifique ! Parlez, parlez ! …Quinze jours.', 'Großartig! Reden Sie, reden Sie! … Zwei Wochen.', 'Magnificent! Talk, talk! …A fortnight.', 'malice')],
    },
    { do: 'clue', name: t('Un homme charmant', 'Solvel will das Haus. Die Mieter sollen gehen, und in zwei Wochen sinkt der Preis.', 'Solvel wants the house. The tenants are to go, and in a fortnight the price goes down.') },
    {
      do: 'choice', key: 'carte',
      lines: [B('Voici ma carte. Jour et nuit.', 'Hier ist meine Karte. Tag und Nacht.', 'Here’s my card. Day and night.', 'joie', 'montre')],
      ask: n('Er hält dir seine Karte hin. Was machst du?', 'He holds out his card to you. What do you do?'),
      options: [
        { id: 'garder', ...t('Je la garde. On ne sait jamais.', 'Ich behalte sie. Man weiß ja nie.', 'I’ll keep it. You never know.'), re: [B('Parfait ! Elle sent la vanille.', 'Perfekt! Sie duftet nach Vanille.', 'Perfect! It smells of vanilla.', 'joie')] },
        { id: 'rendre', ...t('Je vous la rends. Merci.', 'Ich gebe sie Ihnen zurück. Danke.', 'I’ll give it back to you. Thank you.'), re: [B('Bien sûr ! Je vous la redonne demain.', 'Aber natürlich! Ich gebe sie Ihnen morgen wieder.', 'Of course! I’ll give it to you again tomorrow.', 'joie')] },
      ],
    },
    {
      do: 'lines', shot: { set: 'gerance', cast: [{ who: 'marchand', x: 350 }] },
      lines: [
        M('Il a oublié sa boîte. Elle est vide.', 'Er hat seine Schachtel vergessen. Sie ist leer.', 'He’s forgotten his box. It’s empty.', 'surprise', 'montre'),
        M('Personne n’a mangé de macaron. Et il n’y en a plus.', 'Niemand hat ein Macaron gegessen. Und es sind keine mehr da.', 'Nobody ate a macaron. And there are none left.', 'surprise', 'reflechit'),
      ],
    },
  ],
  hook: B('Et saluez Odile ! Elle avait l’air en forme, le six décembre.', 'Und grüßen Sie Odile! Am sechsten Dezember sah sie so munter aus.', 'And say hello to Odile! She looked so well on the sixth of December.', 'joie'),
};
