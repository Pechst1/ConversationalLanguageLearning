import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { day14 } from './day14';
import { B, M, R, entend, n, pareil, t, tip } from './dire';

const JOURNAL: Shot = { set: 'redaction', cast: [{ who: 'romy', x: 330 }] };
const BUREAU: Shot = { set: 'gerance', cast: [{ who: 'marchand', x: 350 }] };
const A_DEUX: Shot = { set: 'gerance', cast: [{ who: 'roux', x: 170 }, { who: 'marchand', x: 400 }] };

/** Tuesday at B1: everything he says is nice, and yet. */
export const day14b: Day = {
  n: 14, voix: 314, day: day14.day, title: day14.title, bref: day14.bref,
  cover: {
    shot: day14.cover.shot,
    line: M('On a complimenté mon encrier. Je me demande ce qu’il a fait.', 'Man hat meinem Tintenfass ein Kompliment gemacht. Ich frage mich, was es getan hat.', 'Somebody paid my inkwell a compliment. I wonder what it did.', 'surprise'),
  },
  learn: {
    rules: ['FR2_B12_OPPOSITION', 'FR2_B11_CAUSE_PREPOSITIONS', 'FR2_B12_REPORTED_PAST'],
    lecon: {
      unit: 'FR2_B12_OPPOSITION',
      card: {
        de: {
          fr: 'Il sourit, *pourtant* il compte.', tr: 'Er lächelt, trotzdem rechnet er.',
          rule: 'pourtant = trotzdem, gegen die Erwartung. alors que = während, zwei Dinge im Gegensatz. par contre = dagegen. Vorsicht: Gus rit, alors Marin pleure heißt: Er weint deswegen.',
          wrong: 'Gus rit, *malgré* Marin pleure.', right: 'Gus rit, *alors que* Marin pleure.',
        },
        en: {
          fr: 'Il sourit, *pourtant* il compte.', tr: 'He’s smiling, and yet he’s counting.',
          rule: 'pourtant = and yet, against what you expect. alors que = whereas, two things in contrast. par contre = on the other hand. Careful: Gus rit, alors Marin pleure means he cries because of it.',
          wrong: 'Gus rit, *malgré* Marin pleure.', right: 'Gus rit, *alors que* Marin pleure.',
        },
      },
      items: [
        exo('p14b:toit', 'judge', 'Marin adore le toit,', 'pourtant il', 'a le vertige.', ['malgré il', 'alors que'], 'Marin liebt das Dach, trotzdem hat er Höhenangst.', 'Marin loves the roof, and yet he’s afraid of heights.', { fill: ['mais il'], juste: true }),
        exo('p14b:lune', 'choose', 'Lila parle vite,', 'alors que Lucien', 'cherche ses mots.', ['malgré Lucien', 'pourtant que Lucien'], 'Lila redet schnell, während Lucien nach Worten sucht.', 'Lila talks fast, whereas Lucien searches for words.'),
        exo('p14b:the', 'choose', 'Lucien déteste le café.', 'Par contre, il', 'boit du thé toute la journée.', ['Alors que il', 'Malgré il'], 'Lucien hasst Kaffee. Dagegen trinkt er den ganzen Tag Tee.', 'Lucien hates coffee. On the other hand, he drinks tea all day.'),
        exo('p14b:canape', 'tiles', 'Camille dort peu,', 'alors que Gus', 'dort partout.', ['alors Gus', 'malgré Gus'], 'Camille schläft wenig, während Gus überall schläft.', 'Camille sleeps little, whereas Gus sleeps everywhere.', { spare: ['malgré', 'par'], accept: ['Alors que Gus dort partout, Camille dort peu.', 'Gus dort partout, alors que Camille dort peu.', 'Alors que Camille dort peu, Gus dort partout.'] }),
        exo('p14b:tasse', 'write', 'La tasse est cassée,', 'pourtant elle', 'est toujours là.', ['malgré elle', 'alors que elle'], 'Die Tasse ist kaputt, trotzdem ist sie noch da.', 'The cup is broken, and yet it’s still there.', { fill: ['mais elle'], accept: ['La tasse est cassée, mais elle est toujours là.', 'La tasse est cassée, et pourtant elle est toujours là.'] }),
      ],
    },
    words: [
      { fr: 'flatter', de: 'schmeicheln', en: 'to flatter', line: 'Il me flatte. Même mon encrier y a droit.', form: 'flatte' },
      { fr: 'l’annonceur', de: 'der Anzeigenkunde', en: 'the advertiser', line: 'C’est un annonceur. C’est tout.', form: 'annonceur' },
      { fr: 'insister', de: 'drängen, darauf bestehen', en: 'to insist', line: 'Interprète, c’est un beau métier. Je n’insiste jamais. Je reviens, c’est différent.', form: 'insiste' },
      { fr: 'le locataire', de: 'der Mieter', en: 'the tenant', line: 'Chaque locataire reçoit une enveloppe, et une date.' },
      { fr: 'négocier', de: 'verhandeln', en: 'to negotiate', line: 'Je ne négocie pas avec quelqu’un qui sourit autant. Trions ses phrases.', form: 'négocie' },
      { fr: 'l’engagement', de: 'die Zusage', en: 'the commitment', line: 'Un compliment n’est pas un engagement.', form: 'engagement' },
    ],
  },
  end: day14.end,
  steps: [
    {
      do: 'when', key: 'enquete', is: 'chercher',
      then: [{
        do: 'lines', shot: JOURNAL,
        lines: [R('Ma question du jour à Margaux ? Elle y a répondu avec un torchon. J’ai fait la vaisselle.', 'Meine Tagesfrage an Margaux? Die hat sie mit einem Geschirrtuch beantwortet. Ich habe abgewaschen.', 'My question of the day for Margaux? She answered it with a tea towel. I did the washing-up.', 'fatigue')],
      }],
      else: [{
        do: 'lines', shot: JOURNAL,
        lines: [R('J’attends, puisque je l’ai promis. J’ai classé mes stylos par ordre de patience.', 'Ich warte, weil ich es versprochen habe. Ich habe meine Stifte nach Geduld sortiert.', 'I’m waiting, since I promised. I’ve sorted my pens in order of patience.', 'fatigue')],
      }],
    },
    {
      do: 'build',
      lines: [R('Et puis, une bonne nouvelle : la dernière page est vendue, un an d’avance !', 'Und dann eine gute Nachricht: Die letzte Seite ist verkauft, ein Jahr im Voraus!', 'And then some good news: the back page is sold, a year in advance!', 'joie', 'montre')],
      goal: n('Freu dich mit ihr: Deine Zeitung ist also dank einer Anzeige gerettet?', 'Be glad with her: so your paper is saved thanks to an ad?'),
      fr: 'Ton journal est sauvé grâce à une publicité ?', extra: ['cause', 'parce'], alt: ['Alors, ton journal est sauvé grâce à une publicité ?', 'Grâce à une publicité, ton journal est sauvé ?'],
      tip: tip('*grâce à* une publicité', 'Etwas Gutes: grâce à. Mit à cause de klänge es wie ein Vorwurf. Das kennst du von Margaux.', 'Something good: grâce à. With à cause de it would sound like a reproach. You know it from Margaux.'),
      after: [
        R('Grâce à Solvel. Des gens très polis.', 'Dank Solvel. Sehr höfliche Leute.', 'Thanks to Solvel. Very polite people.', 'joie'),
        R('C’est un annonceur. C’est tout.', 'Das ist ein Anzeigenkunde. Mehr nicht.', 'It’s an advertiser. That’s all.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'marchand', shot: BUREAU,
      lines: [M('Mon visiteur est en avance dans l’escalier. Il admire la rampe. Révisez.', 'Mein Besuch ist zu früh dran und steht im Treppenhaus. Er bewundert das Geländer. Wiederholen Sie.', 'My visitor is early, out on the stairs. He’s admiring the banister. Revise.', 'neutre')],
      after: [M('Vous avez terminé avant la rampe. Je vous félicite.', 'Sie waren vor dem Geländer fertig. Ich gratuliere.', 'You’ve finished before the banister. I congratulate you.', 'joie')],
    },
    {
      do: 'lines', shot: A_DEUX,
      lines: [
        B('Quelle lumière ! Et ce piano ! On sent qu’on y joue.', 'Was für ein Licht! Und dieses Klavier! Man spürt, dass darauf gespielt wird.', 'What light! And that piano! You can feel it’s being played.', 'joie'),
        M('Il est faux depuis 1996.', 'Es ist seit 1996 verstimmt.', 'It’s been out of tune since 1996.', 'neutre'),
        B('Bastien Roux, de Solvel. Je vous ai apporté des macarons.', 'Bastien Roux von Solvel. Ich habe Ihnen Macarons mitgebracht.', 'Bastien Roux, from Solvel. I’ve brought you some macarons.', 'joie', 'salut'),
        B('Et vous, quel français ! Bravo ! On dirait que vous êtes d’ici !', 'Und Sie, was für ein Französisch! Bravo! Als wären Sie von hier!', 'And you, what French! Bravo! As if you were from here!', 'joie', 'bravo'),
        M('Personne n’a encore ouvert la bouche.', 'Es hat noch gar keiner den Mund aufgemacht.', 'Nobody has opened their mouth yet.', 'surprise'),
      ],
    },
    {
      do: 'find',
      ask: M('Monsieur souhaite consulter les contrats. Si vous vouliez bien lui montrer où ils sont.', 'Der Herr möchte die Verträge einsehen. Wenn Sie ihm bitte zeigen würden, wo sie sind.', 'The gentleman wishes to look at the contracts. If you would kindly show him where they are.', 'neutre', 'montre'),
      ok: 'casiers',
      miss: {
        piano: M('J’y ai rangé des partitions, et un sandwich. Aucun contrat.', 'Da drin liegen Noten und ein belegtes Brot. Keine Verträge.', 'I keep sheet music in there, and a sandwich. No contracts.', 'neutre'),
        horloge: B('Quelle belle horloge ! Elle me rappelle que le temps passe.', 'Was für eine schöne Uhr! Sie erinnert mich daran, dass die Zeit vergeht.', 'What a beautiful clock! It reminds me that time is passing.', 'malice'),
        tampon: M('Le tampon sert à la fin. Nous n’en sommes pas à la fin.', 'Der Stempel ist für den Schluss. Wir sind nicht am Schluss.', 'The stamp is for the end. We aren’t at the end.', 'neutre'),
      },
      after: [M('Il me flatte. Même mon encrier y a droit.', 'Er schmeichelt mir. Sogar mein Tintenfass bekommt etwas ab.', 'He flatters me. Even my inkwell gets its share.', 'surprise', 'reflechit')],
    },
    {
      do: 'prep', part: 'regle', coach: 'marchand',
      lines: [M('Ma mère disait : après un compliment, attendez le « pourtant ».', 'Meine Mutter sagte immer: Nach einem Kompliment warten Sie auf das „pourtant“.', 'My mother used to say: after a compliment, wait for the “pourtant”.', 'neutre', 'reflechit')],
      after: [M('Vous l’avez trouvé à chaque fois. Ma mère vous aurait offert une chaise.', 'Sie haben es jedes Mal gefunden. Meine Mutter hätte Ihnen einen Stuhl angeboten.', 'You found it every time. My mother would have offered you a chair.', 'joie')],
    },
    {
      do: 'hear',
      lines: [
        M('Et ceux qui habitent ici, dans votre hôtel, où seront-ils ?', 'Und die Leute, die hier wohnen, wo sind die dann in Ihrem Hotel?', 'And the people who live here, where will they be in your hotel?', 'neutre'),
        B('Chaque locataire reçoit une enveloppe, et une date.', 'Jeder Mieter bekommt einen Umschlag und ein Datum.', 'Every tenant gets an envelope, and a date.', 'joie'),
      ],
      line: B('Prenez votre temps ! Mon prix, par contre, baisse dans quinze jours.', 'Lassen Sie sich Zeit! Mein Preis dagegen sinkt in zwei Wochen.', 'Take your time! My price, on the other hand, goes down in a fortnight.', 'malice'),
      ok: n('Wer überlegt, bekommt weniger Geld.', 'Whoever thinks it over gets less money.'),
      not: [n('In zwei Wochen bietet er mehr.', 'In a fortnight he’ll offer more.'), n('Er braucht noch zwei Wochen zum Nachdenken.', 'He needs another fortnight to think.')],
      after: [M('Traduisez, je vous prie. J’ai entendu les mots, et pas la phrase.', 'Übersetzen Sie bitte. Ich habe die Wörter gehört, aber nicht den Satz.', 'Translate, please. I heard the words, but not the sentence.', 'surprise')],
    },
    {
      do: 'say',
      goal: n('Sag Monsieur Marchand: Er ist nett, und trotzdem drängt er.', 'Tell Monsieur Marchand: he is nice, and yet he is pushing.'),
      options: [
        { ...t('Il est gentil, pourtant il vous presse.', 'Er ist nett, trotzdem drängt er Sie.', 'He is nice, and yet he is rushing you.'), ok: true, re: [M('C’est donc ça. J’ai cru que c’était le café.', 'Das ist es also. Ich dachte, es wäre der Kaffee.', 'So that’s it. I thought it was the coffee.', 'surprise')] },
        { ...t('Il vous presse parce qu’il est gentil.', 'Er drängt Sie, weil er nett ist.', 'He is rushing you because he is nice.'), re: [M('Par gentillesse ? Alors, je le remercie, et je signe ?', 'Aus Nettigkeit? Dann bedanke ich mich und unterschreibe?', 'Out of kindness? Then I thank him, and sign?', 'panique')] },
        { ...t('Il est gentil et il vous connaît.', 'Er ist nett, und er kennt Sie.', 'He is nice and he knows you.'), re: [M('Moi ? Nous nous sommes rencontrés il y a un macaron.', 'Mich? Wir haben uns vor einem Macaron kennengelernt.', 'Me? We met one macaron ago.', 'surprise')] },
      ],
    },
    {
      do: 'vrai', oui: t('C’est un engagement.', 'Das ist eine Zusage.', 'That’s a commitment.'), non: t('C’est du vent.', 'Das ist heiße Luft.', 'That’s hot air.'),
      lines: [M('Je ne négocie pas avec quelqu’un qui sourit autant. Trions ses phrases.', 'Mit jemandem, der so viel lächelt, verhandle ich nicht. Sortieren wir seine Sätze.', 'I don’t negotiate with somebody who smiles that much. Let’s sort his sentences.', 'neutre', 'reflechit')],
      items: [
        { ...B('Cette maison a une âme, ça se sent dès l’entrée.', 'Dieses Haus hat eine Seele, das spürt man schon am Eingang.', 'This house has a soul, you feel it as soon as you come in.', 'joie'), vrai: false, why: n('Schön gesagt. In einem Vertrag stünde davon nichts.', 'Nicely put. You wouldn’t find it in a contract.') },
        { ...B('Le jour de la signature, tout est payé, d’un seul coup.', 'Am Tag der Unterschrift wird alles bezahlt, auf einmal.', 'On the day of signing everything is paid, all at once.', 'neutre'), vrai: true, why: n('Wer, wann, wie viel: Das kann man nachprüfen.', 'Who, when, how much: that can be checked.') },
        { ...B('Les habitants seront toujours chez eux, dans nos cœurs.', 'Die Bewohner werden immer ein Zuhause haben, in unseren Herzen.', 'The residents will always have a home, in our hearts.', 'emu'), vrai: false, why: n('In den Herzen gibt es keine Küche und keinen Mietvertrag.', 'Hearts have no kitchen and no lease.') },
        { ...B('À la place du bar, il y aura un spa.', 'Wo die Bar ist, kommt ein Spa hin.', 'Where the bar is, there’ll be a spa.', 'joie'), vrai: true, why: n('Das meint er genau so. Und es klingt gar nicht mehr nett.', 'He means exactly that. And it no longer sounds nice at all.') },
      ],
      after: [M('Un compliment n’est pas un engagement.', 'Ein Kompliment ist keine Zusage.', 'A compliment is not a commitment.', 'neutre', 'signature'), M('Et un piège à la vanille reste un piège.', 'Und eine Falle mit Vanille bleibt eine Falle.', 'And a trap that tastes of vanilla is still a trap.', 'fier')],
    },
    {
      do: 'pick',
      ask: n('Was ist an seinem Angebot der Haken?', 'What’s the catch in his offer?'),
      ok: n('Die Frist soll verhindern, dass jemand nachdenkt.', 'The deadline is there to stop anybody thinking.'),
      not: [n('Er hat gar nicht genug Geld für das Haus.', 'He doesn’t have enough money for the house.'), n('Er will das Haus nur, wenn alle bleiben.', 'He only wants the house if everybody stays.')],
    },
    { ...pareil(day14, 'bet'), lines: [B('Mais c’est vous que je suis venu voir ! Enfin, vous aussi.', 'Aber eigentlich wollte ich ja zu Ihnen! Na ja, auch zu Ihnen.', 'But it’s you I came to see! Well, you as well.', 'malice', 'montre')] },
    {
      do: 'hear',
      line: B('Ils se méfient de moi, alors qu’ils vous écoutent. Travaillez pour nous !', 'Mir misstrauen sie, während sie auf Sie hören. Arbeiten Sie für uns!', 'They distrust me, whereas they listen to you. Come and work for us!', 'joie'),
      ok: n('Die Mieter vertrauen dir, und das will er nutzen.', 'The tenants trust you, and he wants to use that.'),
      not: [n('Die Mieter hören auf ihn, aber nicht auf dich.', 'The tenants listen to him, but not to you.'), n('Du sollst die Mieter für ihn beobachten.', 'He wants you to watch the tenants for him.')],
      after: [
        B('Interprète, c’est un beau métier. Je n’insiste jamais. Je reviens, c’est différent.', 'Dolmetschen ist ein schöner Beruf. Ich dränge nie. Ich komme wieder, das ist etwas anderes.', 'Interpreting is a fine profession. I never insist. I come back, that’s different.', 'malice'),
        M('Un interprète, entre des gens qui parlent la même langue ?', 'Dolmetschen, zwischen Leuten, die dieselbe Sprache sprechen?', 'An interpreter, between people who speak the same language?', 'surprise'),
      ],
    },
    {
      do: 'build',
      goal: n('Die Schachtel steht offen da. Sag, was dir auffällt: Alle bedanken sich, und trotzdem isst niemand.', 'The box is standing open. Say what you notice: everybody says thank you, and yet nobody eats.'),
      fr: 'Tout le monde dit merci, pourtant personne ne mange.', extra: ['donc', 'puisque'], alt: ['Tout le monde dit merci, et pourtant personne ne mange.', 'Personne ne mange, pourtant tout le monde dit merci.'],
      tip: tip('*pourtant* personne ne mange', 'pourtant: trotzdem. Es steht vor dem, was man nicht erwartet hätte.', 'pourtant: and yet. It goes before the thing you would not have expected.'),
      after: [
        B('…Vous aussi, vous l’avez remarqué.', '… Das ist Ihnen also auch aufgefallen.', '…So you’ve noticed it too.', 'emu'),
        B('Formidable ! Quel sens de l’observation !', 'Fabelhaft! Was für eine Beobachtungsgabe!', 'Wonderful! What powers of observation!', 'joie'),
      ],
    },
    {
      do: 'free', talk: ['marchand-e14b', 0], keep: 'compliment',
      shot: BUREAU,
      lines: [
        M('Il téléphone sur le palier. Nous avons deux minutes, et du silence.', 'Er telefoniert auf dem Flur. Wir haben zwei Minuten und Ruhe.', 'He’s on the phone on the landing. We have two minutes, and silence.', 'neutre'),
        M('Vous souvenez-vous d’un compliment qui n’avait pas de prix ?', 'Erinnern Sie sich an ein Kompliment, das unbezahlbar war?', 'Do you remember a compliment that was priceless?', 'neutre', 'reflechit'),
      ],
      goal: n('Erzähl ihm davon: was man dir gesagt hat und warum es dir gutgetan hat.', 'Tell him about it: what was said to you and why it did you good.'),
      help: t('On m’a dit que je savais écouter, et ça m’a fait du bien.', 'Man hat mir gesagt, dass ich gut zuhören kann, und das hat mir gutgetan.', 'I was told that I’m a good listener, and that did me good.'), extra: ['sais'],
      ...entend(day14, 'marchand-e14', 0),
    },
    {
      do: 'free', talk: ['marchand-e14b', 1], follow: true,
      lines: [M('Cette personne avait-elle quelque chose à vendre ?', 'Hatte dieser Mensch etwas zu verkaufen?', 'Did that person have something to sell?', 'neutre')],
      goal: n('Sag, wer es war und ob er etwas davon hatte.', 'Say who it was and whether they had anything to gain.'),
      help: t('Non, c’était une collègue qui partait à la retraite.', 'Nein, das war eine Kollegin, die in Rente ging.', 'No, it was a colleague who was retiring.'), extra: ['que'],
      ...entend(day14, 'marchand-e14', 1),
    },
    {
      do: 'free', talk: ['marchand-e14b', 2],
      lines: [M('Il a chiffré tout ce que je gagnerais. Et ce que je perdrais ?', 'Er hat alles ausgerechnet, was ich gewinnen würde. Und was ich verlieren würde?', 'He has worked out everything I’d gain. And what I’d lose?', 'emu', 'reflechit')],
      goal: n('Sag ihm, was er verlieren würde, und warum das zählt.', 'Tell him what he would lose, and why it matters.'),
      help: t('Vous perdriez des gens qui vous attendent le matin.', 'Sie würden Menschen verlieren, die morgens auf Sie warten.', 'You’d lose people who wait for you in the morning.'), extra: ['perdez'],
      ...entend(day14, 'marchand-e14', 2),
    },
    {
      do: 'write', shot: A_DEUX,
      lines: [B('Alors, cher monsieur ? Mon stylo est à vous. Gardez-le, d’ailleurs.', 'Nun, verehrter Monsieur? Mein Stift gehört Ihnen. Behalten Sie ihn übrigens.', 'Well, my dear sir? My pen is yours. Do keep it, by the way.', 'joie')],
      line: M('Il écrit bien, pourtant je ne signe pas.', 'Er schreibt gut, trotzdem unterschreibe ich nicht.', 'It writes well, and yet I’m not signing.', 'fier'),
      extra: ['donc', 'signez'],
      tip: tip('*pourtant* je ne signe pas', 'Der Stift ist gut, man erwartet eine Unterschrift. pourtant: trotzdem nicht.', 'The pen is good, you expect a signature. pourtant: and yet, no.'),
      after: [B('Magnifique ! J’adore les gens qui réfléchissent. Quinze jours, donc.', 'Großartig! Ich liebe Menschen, die nachdenken. Also zwei Wochen.', 'Magnificent! I love people who think things over. A fortnight, then.', 'malice')],
    },
    pareil(day14, 'clue'),
    {
      do: 'choice', key: 'carte',
      lines: [B('Je vous laisse ma carte. On ne sait jamais ce que la vie nous réserve.', 'Ich lasse Ihnen meine Karte da. Man weiß nie, was das Leben für uns bereithält.', 'I’ll leave you my card. You never know what life has in store.', 'joie', 'montre')],
      ask: pareil(day14, 'choice').ask,
      options: [
        { id: 'garder', ...t('Je la garde. Mais je ne promets rien.', 'Ich behalte sie. Aber ich verspreche nichts.', 'I’ll keep it. But I’m not promising anything.'), re: [B('Parfait ! Les promesses, c’est mon rayon.', 'Perfekt! Versprechen sind meine Abteilung.', 'Perfect! Promises are my department.', 'joie')] },
        { id: 'rendre', ...t('Reprenez-la. J’ai déjà un métier.', 'Nehmen Sie sie zurück. Ich habe schon einen Beruf.', 'Take it back. I already have a job.'), re: [B('Mais bien sûr ! Je vous en apporterai une plus belle.', 'Aber natürlich! Ich bringe Ihnen eine schönere mit.', 'But of course! I’ll bring you a nicer one.', 'joie')] },
      ],
    },
    {
      do: 'lines', shot: { set: 'gerance', cast: [{ who: 'marchand', x: 350 }] },
      lines: [
        M('Il a laissé sa boîte. Personne n’y a touché, pourtant elle est vide.', 'Er hat seine Schachtel dagelassen. Niemand hat sie angerührt, trotzdem ist sie leer.', 'He’s left his box. Nobody touched it, and yet it’s empty.', 'surprise', 'montre'),
        M('Je le note, sous « mystères ». C’est une nouvelle page.', 'Das schreibe ich auf, unter „Rätsel“. Das ist eine neue Seite.', 'I’ll write that down, under “mysteries”. It’s a new page.', 'neutre'),
      ],
    },
  ],
  hook: B('Et saluez Odile de ma part ! Elle avait l’air en forme, le six décembre.', 'Und grüßen Sie Odile von mir! Am sechsten Dezember sah sie so munter aus.', 'And give Odile my regards! She looked so well on the sixth of December.', 'joie'),
};
