/**
 * « Qui a une voix ? » · B1, the version the others were written from. Twelve hundred deputies, and six weeks of quarrel
 * about how to count. The learner counts the same votes twice and gets two different winners.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, ETIQUETTE, GUS, OUVERTURE, ROMY, SERMENT, SIEGES, VITRINE } from './commun';

const PARI = 'voix.dispute';

const day: Day = {
  n: jourDe('B1', 'voix'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Un contre deux', 'Einer gegen zwei', 'One against two'),
  cover: { shot: GUS, line: G('Cette cloche a fait taire douze cents députés.', 'Diese Glocke hat zwölfhundert Abgeordnete zum Schweigen gebracht.', 'This bell silenced twelve hundred deputies.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B12_SUBJ_WILL'],
    words: [
      { fr: 'la voix', de: 'die Stimme', en: 'the voice; the vote', line: 'Une voix, c’est pour parler. Et c’est aussi pour voter.' },
      { fr: 'le député', de: 'der Abgeordnete', en: 'the deputy', line: 'Cette cloche a fait taire douze cents députés.', form: 'députés' },
      { fr: 'compter', de: 'zählen', en: 'to count', line: 'Le roi n’a pas dit comment on compte.', form: 'compte' },
      { fr: 'exiger', de: 'verlangen', en: 'to demand', line: 'Le tiers exige qu’on travaille tous ensemble.', form: 'exige' },
      { fr: 'jurer', de: 'schwören', en: 'to swear', line: 'Ils jurent de rester ensemble jusqu’à ce que la France ait une constitution.', form: 'jurent' },
    ],
    lecon: {
      unit: 'FR2_B12_SUBJ_WILL', title: n('Subjonctif nach vouloir que, exiger que, il faut que', 'Subjonctif after vouloir que, exiger que, il faut que'),
      card: {
        de: { fr: 'Nous voulons que chaque député *ait* une voix.', tr: 'Wir wollen, dass jeder Abgeordnete eine Stimme hat.', rule: 'Hinter vouloir que, demander que, exiger que, souhaiter que steht der Subjonctif: Jemand will etwas von einem anderen. Will man selbst etwas tun, bleibt der Infinitiv: Je veux voter.', wrong: 'Je veux que tu *viens*.', right: 'Je veux que tu *viennes*.' },
        en: { fr: 'Nous voulons que chaque député *ait* une voix.', tr: 'We want every deputy to have a vote.', rule: 'After vouloir que, demander que, exiger que, souhaiter que comes the subjunctive: somebody wants something of somebody else. English says «I want you to come»; French needs que. If you want to do it yourself, keep the infinitive: Je veux voter.', wrong: 'Je veux que tu *viens*.', right: 'Je veux que tu *viennes*.' },
      },
      items: [
        exo('voix-b1:1', 'judge', 'Romy veut que Gus', 'soit', 'plus précis.', ['est', 'sera'], 'Romy will, dass Gus genauer ist.', 'Romy wants Gus to be more precise.'),
        exo('voix-b1:2', 'choose', 'Je voudrais que tu', 'viennes', 'dimanche.', ['viens', 'viendras'], 'Ich möchte, dass du am Sonntag kommst.', 'I would like you to come on Sunday.'),
        exo('voix-b1:3', 'tiles', 'Ils demandent que tout le monde', 'puisse', 'parler.', ['peut', 'pourra'], 'Sie verlangen, dass alle reden dürfen.', 'They ask that everybody should be able to speak.', { spare: ['peut', 'pouvoir'] }),
        exo('voix-b1:4', 'type', 'Gus souhaite qu’on', 'fasse', 'une pause.', ['fait', 'fera'], 'Gus wünscht sich, dass wir eine Pause machen.', 'Gus would like us to take a break.', { verb: 'faire' }),
        exo('voix-b1:5', 'write', 'Nous voulons que chaque voix', 'ait', 'le même poids.', ['a', 'aura'], 'Wir wollen, dass jede Stimme dasselbe Gewicht hat.', 'We want every vote to have the same weight.', { verb: 'avoir' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'voix.A2' }],
        temps: [
          { line: G('Cette cloche a fait taire douze cents députés.', 'Diese Glocke hat zwölfhundert Abgeordnete zum Schweigen gebracht.', 'This bell silenced twelve hundred deputies.', 'fier', 'montre') },
          { line: R('Douze cents ? Avec ça ? Elle ne ferait pas taire deux canaris.', 'Zwölfhundert? Damit? Die bringt keine zwei Kanarienvögel zum Schweigen.', 'Twelve hundred? With that? It wouldn’t silence two canaries.', 'malice') },
          { line: G('Elle a une voix de montagne.', 'Sie hat eine Stimme aus den Bergen.', 'It’s got a voice from the mountains.', 'emu') },
          { line: R('De montagne. Intéressant. Je note le mot.', 'Aus den Bergen. Interessant. Das merke ich mir.', 'From the mountains. Interesting. I’ll make a note of that.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Worüber streiten sie sechs Wochen lang?', 'What do you think: what do they argue about for six weeks?'),
      options: [
        { id: 'pain', ...t('Le prix du pain.', 'Über den Brotpreis.', 'The price of bread.') },
        { id: 'impots', ...t('Les impôts des nobles.', 'Über die Steuern der Adligen.', 'The nobles’ taxes.') },
        { id: 'salle', ...t('La façon de voter.', 'Über die Art, wie abgestimmt wird.', 'How to vote.') },
        { id: 'roi', ...t('Le départ du roi.', 'Darüber, ob der König gehen soll.', 'Whether the king should go.') },
      ],
      lines: [
        R('Une voix, c’est pour parler. Et c’est aussi pour voter.', 'Eine Stimme braucht man zum Sprechen. Und auch zum Abstimmen.', 'A voice is for speaking. And in French, «voix» is also what you vote with.'),
        R('En mai 1789, le roi n’a plus d’argent. Il fait venir des députés de tout le pays. Et là, rien n’avance.', 'Im Mai 1789 hat der König kein Geld mehr. Er lässt Abgeordnete aus dem ganzen Land kommen. Und dann geht nichts voran.', 'In May 1789 the king has run out of money. He summons deputies from all over the country. And then nothing moves.', 'neutre', 'reflechit'),
      ],
      after: [R('On entre dans la salle. Essuie tes pieds, c’est Versailles.', 'Wir gehen in den Saal. Putz dir die Schuhe ab, wir sind in Versailles.', 'Let’s go into the hall. Wipe your feet, this is Versailles.', 'malice')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'ouverture', depart: [50, 50, 0], endroits: OUVERTURE,
        temps: [
          { t: 'dit', line: R('Le 5 mai. Tout au fond, le roi sur son trône. Et devant lui, trois groupes qui ne se mélangent pas.', 'Der 5. Mai. Ganz hinten der König auf seinem Thron. Und vor ihm drei Gruppen, die sich nicht mischen.', 'The 5th of May. Right at the back, the king on his throne. And in front of him, three groups that don’t mix.') },
          {
            t: 'cherche', avec: { vue: [52, 64, 1.1] }, line: R('L’Église est à gauche. La noblesse est en face d’elle. Trouve la noblesse.', 'Die Kirche sitzt links. Ihr gegenüber sitzt der Adel. Such den Adel.', 'The Church is on the left. The nobility is facing it. Find the nobility.'), ok: 'noblesse', parmi: ['noblesse', 'clerge', 'tiers', 'public'],
            re: G('Près du roi, bien sûr. On ne met pas des plumes au fond.', 'Nah beim König, natürlich. Federn setzt man nicht nach hinten.', 'Near the king, of course. You don’t put feathers at the back.', 'fier'),
            rate: {
              clerge: R('Ça, c’est l’Église. Regarde de l’autre côté de l’allée.', 'Das ist die Kirche. Schau auf die andere Seite des Gangs.', 'That’s the Church. Look across the aisle.'),
              tiers: R('Eux, ils sont loin du roi. La noblesse est juste à côté de lui.', 'Die sitzen weit weg vom König. Der Adel sitzt ganz nah bei ihm.', 'They’re a long way from the king. The nobility is right next to him.'),
              public: R('Ça, c’est le public. Il regarde, il ne vote pas.', 'Das ist das Publikum. Es schaut zu und stimmt nicht ab.', 'That’s the public. They watch, they don’t vote.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [50, 74, 1.1] }, line: R('Et le tiers état : tous les autres. Des avocats et des juges, surtout. On leur a dit : habit noir, pas de plumes.', 'Und der Dritte Stand: alle anderen. Vor allem Anwälte und Richter. Man hat ihnen gesagt: schwarzer Anzug, keine Federn.', 'And the Third Estate: everybody else. Lawyers and judges, mostly. They were told: black suit, no feathers.'), ok: 'tiers', parmi: ['tiers', 'clerge', 'noblesse', 'public'],
            re: R('Les plus nombreux, et les plus loin du roi.', 'Am zahlreichsten, und am weitesten weg vom König.', 'The most numerous, and the farthest from the king.'),
            rate: {
              clerge: R('L’Église, on l’a déjà. Cherche les rangs sombres, au premier plan.', 'Die Kirche hatten wir schon. Such die dunklen Reihen ganz vorn im Bild.', 'We’ve already had the Church. Look for the dark rows in the foreground.'),
              noblesse: R('Trop près du roi. Cherche tout devant, sur l’image.', 'Zu nah am König. Such ganz vorn im Bild.', 'Too close to the king. Look right at the front of the picture.'),
              public: R('Derrière les colonnes, c’est le public. Cherche plus bas.', 'Hinter den Säulen ist das Publikum. Such weiter unten.', 'Behind the columns is the public. Look lower down.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 62, 0.9], montre: 'tiers' }, line: R('Ta place est là. On te voit de dos, en noir. Un ministre parle, et tu n’entends presque rien.', 'Du sitzt da, von hinten zu sehen, in Schwarz. Ein Minister redet, und du hörst fast nichts.', 'You’re sitting there, back to us, in black. A minister is speaking, and you can hardly hear a thing.', 'neutre', 'reflechit'),
            goal: n('Beschreib, was du von deinem Platz aus siehst, oder wie du dich fühlst.', 'Describe what you can see from your seat, or how you feel.'), help: t('Ma place est au fond de la salle, et je vois surtout des perruques.', 'Mein Platz ist hinten im Saal, und ich sehe vor allem Perücken.', 'My seat is at the back of the hall, and I mostly see wigs.'), extra: ['loin', 'fatigué'],
            hears: [
              { id: 'loin', kw: /(loin|fond|derriere|petit|vois (rien|pas|mal)|entends)/, ok: true, re: [R('Voilà. On les a invités, mais au fond.', 'Eben. Man hat sie eingeladen, aber nach hinten.', 'Exactly. They were invited, but at the back.', 'emu')] },
              { id: 'perruque', kw: /(perruque|chapeau|plume|tete|cheveux|noir|habit)/, ok: true, re: [G('Douze cents perruques, et pas une fenêtre ouverte.', 'Zwölfhundert Perücken, und kein Fenster offen.', 'Twelve hundred wigs, and not one window open.', 'malice')] },
              { id: 'sens', kw: /(fatigue|ennui|content|fier|peur|faim|soif|chaud|colere|impatient|dors|envie)/, ok: true, re: [R('Je te crois. Et après les discours, le vrai problème commence.', 'Das glaube ich dir. Und nach den Reden geht das eigentliche Problem erst los.', 'I believe you. And after the speeches the real problem begins.')] },
              { id: 'voit', kw: /(vois|il y a|regarde|roi|trone|colonne)/, ok: true, re: [R('Bonne place pour un journaliste. Mauvaise place pour un député.', 'Guter Platz für die Presse. Schlechter Platz für einen Abgeordneten.', 'A good seat for a journalist. A bad seat for a deputy.', 'malice')] },
            ],
            other: [R('Commence par « je vois » ou « je suis ».', 'Fang mit «je vois» oder «je suis» an.', 'Start with «je vois» or «je suis».')],
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'vote', sieges: SIEGES, par: 10, depart: { mode: null, masque: 'nombres', question: t('On vérifie les papiers ensemble ?', 'Prüfen wir die Papiere gemeinsam?', 'Shall we check the papers together?') },
        temps: [
          { t: 'dit', line: R('Le roi n’a pas dit comment on compte.', 'Der König hat nicht gesagt, wie gezählt wird.', 'The king didn’t say how the votes are counted.') },
          { t: 'dit', line: R('Douze cents personnes attendent.', 'Zwölfhundert Leute warten.', 'Twelve hundred people are waiting.', 'surprise') },
          {
            t: 'touche', line: R('Première question : on vérifie les papiers des députés tous ensemble, ou chacun chez soi ? Un groupe est presque aussi grand que les deux autres ensemble. Lequel ?', 'Erste Frage: Prüft man die Papiere der Abgeordneten gemeinsam oder jeder für sich? Eine Gruppe ist ungefähr so groß wie die beiden anderen zusammen. Welche?', 'First question: are the deputies’ papers checked all together, or by each group on its own? One group is about as big as the other two put together. Which one?'),
            ask: n('Tippe auf die größte Gruppe.', 'Tap the biggest group.'), ok: 'tiers', parmi: ['tiers', 'clerge', 'noblesse'],
            re: R('Cinq cent soixante-dix-huit, à peu près : les chiffres changent selon les jours.', 'Ungefähr fünfhundertachtundsiebzig: Die Zahlen schwanken von Tag zu Tag.', 'Five hundred and seventy-eight, more or less: the figures change from day to day.'),
            rate: {
              clerge: R('L’Église : moins de trois cents. Cherche plus grand.', 'Die Kirche: weniger als dreihundert. Such eine größere.', 'The Church: fewer than three hundred. Look for a bigger one.'),
              noblesse: R('La noblesse est la plus petite, avec les plus grands chapeaux.', 'Der Adel ist die kleinste Gruppe, mit den größten Hüten.', 'The nobility is the smallest, with the biggest hats.', 'malice'),
            },
          },
          { t: 'dit', avec: { pour: { clerge: 114, noblesse: 47, tiers: 578 } }, line: R('Le 6 mai, l’Église et la noblesse votent. Cent quatorze et quarante-sept disent oui. Le tiers ne vote pas, mais il est pour.', 'Am 6. Mai stimmen Kirche und Adel ab. Hundertvierzehn und siebenundvierzig sagen ja. Der Dritte Stand stimmt nicht ab, ist aber dafür.', 'On 6 May the Church and the nobility vote. A hundred and fourteen and forty-seven say yes. The Third Estate doesn’t vote, but it’s in favour.') },
          {
            t: 'phrase', ok: null, tours: 2, line: R('Les mêmes gens, les mêmes oui. À toi de dire comment on compte.', 'Dieselben Leute, dieselben Ja-Stimmen. Sag du, wie gezählt wird.', 'The same people, the same yes votes. You say how they’re counted.', 'joie', 'montre'),
            ask: n('Probier beides aus: Wer gewinnt?', 'Try both: who wins?'), debut: 'On demande que l’on compte',
            rangs: [[{ id: 'ordre', ...t('un groupe, une voix', 'eine Gruppe, eine Stimme', 'one group, one vote') }, { id: 'tete', ...t('une tête, une voix', 'ein Kopf, eine Stimme', 'one head, one vote') }]], fin: '.',
            re: {
              ordre: [R('Deux contre un. C’est non. Et ce sera toujours deux contre un.', 'Zwei gegen einen. Nein. Und es steht immer zwei gegen einen.', 'Two against one. It’s a no. And it will always be two against one.')],
              tete: [R('Et là, c’est oui. Personne n’a changé d’avis ! On a seulement compté autrement.', 'Und jetzt ist es ein Ja. Niemand hat seine Meinung geändert! Wir haben nur anders gezählt.', 'And now it’s a yes. Nobody has changed their mind! We’ve only counted differently.', 'surprise'), G('J’adore les maths quand elles sont dangereuses.', 'Ich liebe Mathe, wenn sie gefährlich ist.', 'I love maths when it’s dangerous.', 'malice')],
            },
            effet: { ordre: { mode: 'ordre' }, tete: { mode: 'tete' } },
          },
          { t: 'dit', line: R('Compter par tête, c’est notre calcul. Ce jour-là, personne n’a compté comme ça. C’est bien le problème.', 'Nach Köpfen zu zählen ist unsere eigene Rechnung. An dem Tag hat niemand so gezählt. Genau das ist ja das Problem.', 'Counting by head is our own calculation. That day nobody counted like that. Which is exactly the problem.') },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Le tiers exige qu’on travaille tous ensemble.', 'Der Dritte Stand verlangt, dass alle zusammen arbeiten.', 'The Third Estate demands that everybody work together.'), R('Quand on exige quelque chose, le verbe change de forme.', 'Wer etwas verlangt, braucht eine andere Verbform.', 'When you demand something, the verb changes its form.', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-b1', 0],
      lines: [R('On t’élit. Ton quartier, ton école, ton travail : tu choisis.', 'Du bist gewählt. Dein Viertel, deine Schule, deine Arbeit: Such es dir aus.', 'You’ve been elected. Your neighbourhood, your school, your job: you choose.', 'joie'), R('Tu as une voix et une minute. Qu’est-ce que tu demandes ?', 'Du hast eine Stimme und eine Minute. Was verlangst du?', 'You have one vote and one minute. What do you demand?')],
      goal: n('Verlang etwas für dein Viertel, deine Schule oder deine Arbeit.', 'Demand something for your neighbourhood, your school or your job.'),
      help: t('Je voudrais que les bus soient gratuits.', 'Ich möchte, dass die Busse kostenlos sind.', 'I would like buses to be free.'), extra: ['plus de', 'tout le monde'],
      hears: [
        { id: 'indicatif', kw: /\b(?:veux|voudrais|voulons|voudrions|demandons|demande|souhaite|exigeons|exige|aimerais|faut|faudrait) (?:que |qu')(?:(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)|vous (?:(?:ne|me|nous|les?|la|y|en) |[nmts]'){0,2}(?!ayez|soyez)(?:etes|[a-z]+[^i]ez))\b/, lines: [R('L’idée est claire. Mais quand on demande : « que ce soit », « qu’il y ait », « qu’on puisse ».', 'Die Idee ist klar. Aber wer etwas verlangt, sagt: «que ce soit», «qu’il y ait», «qu’on puisse».', 'The idea is clear. But when you’re demanding: «que ce soit», «qu’il y ait», «qu’on puisse».')] },
        { id: 'gratuit', kw: /(gratuit|moins cher|argent|salaire|prix|loyer|payer|paye)/, ok: true, lines: [R('Et tu réponds quoi à celui qui demande : « Qui paie ? » Il vient toujours, celui-là.', 'Und was sagst du dem, der fragt: «Wer zahlt?» Der kommt immer.', 'And what do you say to the one who asks «Who’s paying?» He always turns up.', 'malice')] },
        { id: 'calme', kw: /(arbre|parc\b|vert|velo|voiture|bruit|calme|chien|propre|banc|jardin|bus|train|metro)/, ok: true, lines: [R('Ça, on le verrait tous les matins. Et qui serait contre ? C’est lui qu’il faut convaincre.', 'Das würde man jeden Morgen sehen. Und wer wäre dagegen? Den musst du überzeugen.', 'You’d see that every morning. And who would be against it? That’s who you have to convince.', 'joie')] },
        { id: 'temps', kw: /(pause|vacances|heure|lundi|vendredi|week-end|tard|repos|devoirs|temps)/, ok: true, lines: [G('Une minute, et tu as déjà ma voix.', 'Eine Minute, und schon hast du meine Stimme.', 'One minute, and already you’ve got my vote.', 'joie')] },
        { id: 'demande', kw: /(veux|voudrais|voulons|voudrions|demandons|demande|souhaite|exigeons|exige|aimerais|faut|faudrait) (que |qu')/, ok: true, lines: [R('C’est noté au procès-verbal. Maintenant il te faut des amis : une voix, c’est peu.', 'Steht im Protokoll. Jetzt brauchst du Verbündete: Eine Stimme ist wenig.', 'It’s in the minutes. Now you need friends: one vote isn’t much.', 'neutre')] },
      ],
      other: [R('Une demande, une seule. « Je voudrais que… »', 'Eine Forderung, eine einzige. «Je voudrais que …»', 'One demand, just one. «Je voudrais que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Comme toujours', 'Wie immer', 'As always'), t('Autrement', 'Anders', 'Differently')],
        pieces: [
          { id: 'conseil', vue: [50, 50, 1], an: '1788', nom: t('Le conseil du roi, décembre', 'Der Rat des Königs, Dezember', 'The king’s council, December'), lit: t('« Le nombre des députés du tiers état sera égal à celui des deux autres ordres réunis. »', '«Der Dritte Stand wird so viele Abgeordnete haben wie die beiden anderen Stände zusammen.»', '«The Third Estate shall have as many deputies as the two other orders together.»') },
          { id: 'sieyes', vue: [50, 50, 1], an: '1789', nom: t('Sieyès, un homme d’Église', 'Sieyès, ein Mann der Kirche', 'Sieyès, a man of the Church'), lit: t('« Qu’est-ce que le tiers état ? Tout. Qu’a-t-il été jusqu’à présent […] ? Rien. Que demande-t-il ? À devenir quelque chose. »', '«Was ist der Dritte Stand? Alles. Was war er bisher […]? Nichts. Was verlangt er? Etwas zu werden.»', '«What is the Third Estate? Everything. What has it been until now […]? Nothing. What does it demand? To become something.»') },
          { id: 'femmes', vue: [50, 50, 1], an: '1789', nom: t('Une lettre de femmes au roi', 'Ein Brief von Frauen an den König', 'A letter from women to the king'), lit: t('« […] les femmes […] ne pourraient-elles pas aussi faire entendre leur voix ? »', '«[…] könnten nicht auch die Frauen […] ihre Stimme hören lassen?»', '«[…] could not women […] also make their voices heard?»') },
        ],
        depart: { poids: -1 },
        temps: [
          { t: 'dit', line: R('Avant l’ouverture, on a beaucoup écrit. Voici trois papiers. Gus, tu fais le noble qui ne veut rien changer ?', 'Vor der Eröffnung wurde viel geschrieben. Hier sind drei Papiere. Gus, spielst du den Adligen, der nichts ändern will?', 'A great deal was written before the opening. Here are three papers. Gus, will you play the nobleman who doesn’t want anything to change?', 'malice', 'montre') },
          {
            t: 'plaide', avec: { poids: -2 }, line: G('Le tiers état, c’est qui ? Trois avocats et un notaire. Ce n’est pas la France !', 'Wer ist schon der Dritte Stand? Drei Anwälte und ein Notar. Das ist doch nicht Frankreich!', 'The Third Estate, who’s that? Three lawyers and a notary. That isn’t France!', 'fier'),
            ask: n('Welches Papier antwortet darauf? Öffne sie und leg eins vor.', 'Which paper answers that? Open them and present one.'), parmi: ['conseil', 'sieyes', 'femmes'], ok: 'sieyes',
            re: R('« Tout. » Sieyès vient de l’Église, et il écrit pour le tiers. Son petit livre fait beaucoup de bruit.', '«Alles.» Sieyès kommt aus der Kirche und schreibt für den Dritten Stand. Sein Büchlein macht viel Lärm.', '«Everything.» Sieyès comes from the Church, and he writes for the Third. His little book makes a lot of noise.', 'joie'),
            rate: {
              conseil: R('Là, on parle de combien ils sont à Versailles. Cherche celui qui dit qui ils sont.', 'Da geht es darum, wie viele in Versailles sitzen. Such das, in dem steht, wer sie sind.', 'That’s about how many there are at Versailles. Look for the one that says who they are.'),
              femmes: R('Garde-le, on en aura besoin. Ici, Gus parle des avocats.', 'Heb es auf, das brauchen wir noch. Gus redet gerade von den Anwälten.', 'Keep that one, we’ll need it. Here Gus is talking about the lawyers.'),
            },
            puis: {
              ask: n('Was verlangt Sieyès? Bau den Satz.', 'What does Sieyès demand? Build the sentence.'), debut: 'Il exige que le tiers', rangs: [
                [{ id: 'est', ...t('est', 'ist', 'is') }, { id: 'soit', ...t('soit', 'sei', 'be') }],
                [{ id: 'rien', ...t('au fond de la salle', 'hinten im Saal', 'at the back of the hall') }, { id: 'quelque', ...t('enfin quelque chose', 'endlich etwas', 'something at last') }],
              ],
              ok: ['soit', 'quelque'],
              re: {
                'soit|quelque': [G('« Quelque chose. » Ils sont modestes, pour des gens qui sont tout.', '«Etwas.» Ganz schön bescheiden für Leute, die alles sind.', '«Something.» Rather modest, for people who are everything.', 'malice')],
                est: [R('Il le veut, ce n’est pas encore vrai : « qu’il soit ».', 'Er will es, es ist noch nicht so: «qu’il soit».', 'He wants it, it isn’t true yet: «qu’il soit».')],
                rien: [R('Au fond de la salle, ils y sont déjà.', 'Hinten im Saal sitzen sie schon.', 'They’re already at the back of the hall.', 'malice')],
              },
            },
            poids: 0,
          },
          {
            t: 'plaide', avec: { poids: -1 }, line: G('Le roi n’a rien donné au tiers. Rien, c’est rien !', 'Der König hat dem Dritten Stand nichts gegeben. Nichts ist nichts!', 'The king gave the Third nothing. Nothing is nothing!', 'fier'),
            ask: n('Welches Papier widerspricht ihm?', 'Which paper contradicts him?'), parmi: ['sieyes', 'conseil', 'femmes'], ok: 'conseil',
            re: R('Autant de députés que les deux autres ensemble : c’est écrit. Mais comment on compte leurs voix ? Pas un mot.', 'So viele Abgeordnete wie die beiden anderen zusammen: Da steht es. Aber wie man ihre Stimmen zählt? Kein Wort.', 'As many deputies as the other two together: there it is in writing. But how are their votes counted? Not a word.'),
            rate: {
              sieyes: R('Sieyès n’est pas le roi. Cherche un papier qui vient d’en haut.', 'Sieyès ist nicht der König. Such ein Papier, das von oben kommt.', 'Sieyès isn’t the king. Look for a paper that comes from above.'),
              femmes: R('Ça, c’est une lettre au roi. Il nous faut une lettre du roi.', 'Das ist ein Brief an den König. Wir brauchen einen vom König.', 'That’s a letter to the king. We need one from the king.'),
            },
            puis: {
              ask: n('Was fehlt? Bau den Satz.', 'What is missing? Build the sentence.'), debut: 'Il faudrait que le roi', rangs: [
                [{ id: 'dise', ...t('dise', 'sagt', 'should say') }, { id: 'dit', ...t('dit', 'sagt', 'says') }, { id: 'dira', ...t('dira', 'wird sagen', 'will say') }],
                [{ id: 'dejeuner', ...t('quand on déjeune', 'wann es Mittagessen gibt', 'when lunch is') }, { id: 'compte', ...t('comment on compte', 'wie gezählt wird', 'how to count') }],
              ],
              ok: ['dise', 'compte'],
              re: {
                'dise|compte': [R('Douze cents personnes attendent cette phrase. Elle ne vient pas.', 'Auf diesen Satz warten zwölfhundert Leute. Er kommt nicht.', 'Twelve hundred people are waiting for that sentence. It doesn’t come.')],
                dit: [R('Après « il faudrait que », le subjonctif : « qu’il dise ».', 'Nach «il faudrait que» steht der Subjonctif: «qu’il dise».', 'After «il faudrait que», the subjunctive: «qu’il dise».')],
                dira: [R('Pas de futur ici : « il faudrait qu’il dise ».', 'Hier kein Futur: «il faudrait qu’il dise».', 'No future here: «il faudrait qu’il dise».')],
                dejeuner: [G('Ah, ça aussi, c’est important. Mais ce n’est pas le problème.', 'Ah, das ist auch wichtig. Aber darum geht es nicht.', 'Ah, that matters too. But that’s not the problem.', 'malice')],
              },
            },
            poids: 1,
          },
          {
            t: 'plaide', avec: { poids: 1 }, line: G('Bon, j’ai perdu. Au moins, avec le tiers, tout le monde a une voix.', 'Gut, ich habe verloren. Aber mit dem Dritten Stand hat wenigstens jeder eine Stimme.', 'All right, I’ve lost. At least, with the Third, everybody has a voice.', 'emu'),
            ask: n('Wirklich jeder? Welches Papier zeigt das Gegenteil?', 'Really everybody? Which paper shows otherwise?'), parmi: ['conseil', 'femmes', 'sieyes'], ok: 'femmes',
            re: R('Une lettre imprimée, au nom des « femmes du tiers état ». On ne sait pas qui l’a écrite.', 'Ein gedruckter Brief, im Namen der «Frauen des Dritten Standes». Wer ihn geschrieben hat, weiß man nicht.', 'A printed letter, in the name of the «women of the Third Estate». Nobody knows who wrote it.', 'emu'),
            rate: {
              conseil: R('Celui-là compte les députés. Cherche ceux qu’on ne compte pas.', 'Das hier zählt die Abgeordneten. Such die, die keiner zählt.', 'That one counts the deputies. Look for the people nobody counts.'),
              sieyes: R('Il parle de tout le monde, oui. Mais qui n’est pas dans la salle ?', 'Er redet von allen, ja. Aber wer sitzt nicht im Saal?', 'He talks about everybody, yes. But who isn’t in the hall?'),
            },
            puis: {
              ask: n('Was wünschen sie sich? Bau den Satz.', 'What do they wish for? Build the sentence.'), debut: 'Elles voudraient que le roi', rangs: [
                [{ id: 'entend', ...t('entend', 'hört', 'hears') }, { id: 'entende', ...t('entende', 'höre', 'hear') }],
                [{ id: 'aussi', ...t('aussi leur voix', 'auch ihre Stimme', 'their voices too') }, { id: 'cloche', ...t('la cloche de Gus', 'die Glocke von Gus', 'Gus’s bell') }],
              ],
              ok: ['entende', 'aussi'],
              re: {
                'entende|aussi': [R('Elles ne demandent pas de députées. Elles veulent une instruction, un travail, et qu’on les écoute.', 'Eigene Abgeordnete verlangen sie nicht. Sie wollen Bildung, Arbeit und dass man ihnen zuhört.', 'They’re not asking for deputies of their own. They want education, work, and to be listened to.', 'emu')],
                entend: [R('Un souhait, donc le subjonctif : « qu’il entende ».', 'Ein Wunsch, also der Subjonctif: «qu’il entende».', 'A wish, so the subjunctive: «qu’il entende».')],
                cloche: [G('Merci d’y penser. Mais commençons par elles.', 'Danke, dass du daran denkst. Aber fangen wir mit ihnen an.', 'Thank you for thinking of it. But let’s start with them.', 'joie')],
              },
            },
            poids: 2,
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'serment', depart: [50, 50, 0], endroits: SERMENT,
        temps: [
          { t: 'dit', line: R('Le 17 juin, le tiers en a assez : il devient l’« Assemblée nationale ». Le 20, sa salle est fermée. Il pleut un peu, dit un témoin.', 'Am 17. Juni hat der Dritte Stand genug: Er wird zur «Nationalversammlung». Am 20. ist sein Saal zu. Es regnet ein wenig, sagt ein Zeuge.', 'On 17 June the Third Estate has had enough: it becomes the «National Assembly». On the 20th its hall is shut. It’s raining a little, says one witness.') },
          {
            t: 'cherche', avec: { vue: [45, 55, 1] }, line: G('Alors ils vont dans une salle de sport ! Il reste même le matériel. Trouve-le.', 'Also gehen sie in eine Sporthalle! Die Ausrüstung liegt sogar noch da. Such sie.', 'So they go to a sports hall! The equipment is still lying there. Find it.', 'joie'), ok: 'raquette', parmi: ['raquette', 'rideau', 'bailly', 'parapluie'],
            re: R('Une raquette et des balles. Le jeu de paume, c’est le grand-père du tennis.', 'Ein Schläger und Bälle. Das «jeu de paume» ist der Großvater des Tennis.', 'A racket and some balls. The «jeu de paume» is the grandfather of tennis.'),
            rate: {
              rideau: G('Ça, c’est le vent. Regarde par terre, dans un coin.', 'Das ist der Wind. Schau auf den Boden, in eine Ecke.', 'That’s the wind. Look at the floor, in a corner.'),
              bailly: G('Lui, il ne joue pas du tout. Regarde par terre.', 'Der spielt überhaupt nicht. Schau auf den Boden.', 'He’s not playing at all. Look at the floor.'),
              parapluie: G('Un parapluie malheureux. Cherche ce qu’il faut pour jouer.', 'Ein unglücklicher Schirm. Such, was man zum Spielen braucht.', 'An unhappy umbrella. Look for what you need to play.', 'malice'),
            },
          },
          { t: 'dit', avec: { montre: 'bailly', vue: [50, 56, 1.3] }, line: R('Ils jurent de rester ensemble jusqu’à ce que la France ait une constitution.', 'Sie schwören, zusammenzubleiben, bis Frankreich eine Verfassung hat.', 'They swear to stay together until France has a constitution.', 'emu') },
          {
            t: 'cherche', avec: { vue: [74, 64, 1.1] }, line: R('Tout le monde lève la main. Enfin, presque. Un seul dit non. Le dessinateur l’a mis dans un coin.', 'Alle heben die Hand. Na ja, fast. Ein Einziger sagt nein. Der Zeichner hat ihn in die Ecke gesetzt.', 'Everybody raises their hand. Well, almost. Just one says no. The artist has put him in a corner.'), ok: 'martin', parmi: ['martin', 'bailly', 'trois', 'fenetre'],
            re: R('Martin-Dauch. Derrière son nom, il écrit : « opposant ». Et il signe.', 'Martin-Dauch. Hinter seinen Namen schreibt er: «dagegen». Und unterschreibt.', 'Martin-Dauch. After his name he writes: «opposed». And he signs.', 'surprise'),
            rate: {
              bailly: R('Lui, il lit le texte à tout le monde. Cherche quelqu’un qui croise les bras.', 'Der liest allen den Text vor. Such jemanden, der die Arme verschränkt.', 'He’s reading the text to everybody. Look for somebody with folded arms.'),
              trois: R('Eux, ils s’embrassent. Cherche des bras croisés.', 'Die umarmen sich. Such verschränkte Arme.', 'They’re embracing. Look for folded arms.'),
              fenetre: R('À la fenêtre, on regarde seulement. Cherche en bas, au bord de l’image.', 'Am Fenster schaut man nur zu. Such unten, am Bildrand.', 'At the window they’re only watching. Look down at the edge of the picture.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [88, 74, 1.9] }, line: G('Un contre tous ! On aurait pu effacer son nom. Ils l’ont laissé. Pourquoi, à ton avis ?', 'Einer gegen alle! Man hätte seinen Namen streichen können. Sie haben ihn stehen lassen. Was meinst du, warum?', 'One against everybody! They could have crossed his name out. They left it. Why, do you think?', 'neutre', 'reflechit'),
            goal: n('Sag, warum sie sein Nein stehen lassen.', 'Say why they let his no stand.'), help: t('Ils veulent que chacun puisse dire son opinion.', 'Sie wollen, dass jeder seine Meinung sagen kann.', 'They want everyone to be able to say what they think.'), extra: ['libre', 'même si'],
            hears: [
              { id: 'libre', kw: /(liber|libre|opinion|avis|droit|dire (non|ce)|penser|parler|respect|vote|voix|democrat|chacun|tolera|censure|d'accord|accept|force)/, ok: true, re: [R('C’est presque ce qui est écrit dans le compte rendu : « pour prouver la liberté des opinions ».', 'Fast genau so steht es im Protokoll: «um die Freiheit der Meinungen zu beweisen».', 'That’s almost what the record says: «to prove the freedom of opinions».', 'joie')] },
              { id: 'preuve', kw: /(preuve|prouver|honnete|verite|vrai|montrer|histoire|souvenir)/, ok: true, re: [R('Une liste où tout le monde dit oui, personne n’y croit. Ils le savaient.', 'Einer Liste, auf der alle ja sagen, glaubt niemand. Das wussten sie.', 'Nobody believes a list where everybody says yes. They knew that.', 'malice')] },
              { id: 'honte', kw: /(honte|punir|traitre|montrer du doigt|peur|contre lui|colere)/, ok: true, re: [R('Possible aussi. Sur le dessin, il a l’air bien seul.', 'Auch möglich. Auf der Zeichnung wirkt er ziemlich allein.', 'That’s possible too. In the drawing he looks very much alone.', 'emu')] },
            ],
            other: [R('Qu’est-ce que ça prouve, un « non » au milieu des « oui » ?', 'Was beweist ein Nein zwischen lauter Ja?', 'What does one «no» in the middle of all those «yes» prove?')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'vote', sieges: SIEGES, par: 10, depart: { mode: null, passe: { clerge: 149 }, question: t('Et maintenant ?', 'Und jetzt?', 'And now?') },
        temps: [
          { t: 'dit', line: R('Et puis, ça bouge. Cent quarante-neuf prêtres et évêques viennent s’asseoir avec eux.', 'Und dann kommt Bewegung hinein. Hundertneunundvierzig Geistliche setzen sich zu ihnen.', 'And then things start to move. A hundred and forty-nine priests and bishops come and sit with them.', 'joie') },
          { t: 'dit', avec: { passe: { clerge: 149, noblesse: 47 } }, line: R('Le 25 juin, quarante-sept nobles. Les mêmes quarante-sept qu’au vote du 6 mai ? Je ne sais pas, mais le nombre est joli.', 'Am 25. Juni siebenundvierzig Adlige. Dieselben siebenundvierzig wie am 6. Mai? Das weiß ich nicht, aber die Zahl ist hübsch.', 'On 25 June, forty-seven nobles. The same forty-seven as in the vote of 6 May? I don’t know, but it’s a nice number.', 'malice') },
          {
            t: 'phrase', line: G('Et moi, avec mes plumes, je reste tout seul dans ma belle salle.', 'Und ich sitze mit meinen Federn ganz allein in meinem schönen Saal.', 'And I, with my feathers, am left all alone in my lovely hall.', 'panique'),
            ask: n('Was verlangt der Dritte Stand? Bau den Satz.', 'What does the Third Estate demand? Build the sentence.'), debut: 'Nous voulons que chaque député',
            rangs: [
              [{ id: 'ait', ...t('ait', 'habe', 'have') }, { id: 'a', ...t('a', 'hat', 'has') }, { id: 'aura', ...t('aura', 'wird haben', 'will have') }],
              [{ id: 'une', ...t('une voix', 'eine Stimme', 'one vote') }, { id: 'aucune', ...t('un grand chapeau', 'einen großen Hut', 'a big hat') }],
            ], fin: '.', ok: ['ait', 'une'],
            re: {
              'ait|une': [R('Une tête, une voix. Deux jours plus tard, le roi dit aux autres d’y aller aussi.', 'Ein Kopf, eine Stimme. Zwei Tage später sagt der König den anderen, sie sollen auch hingehen.', 'One head, one vote. Two days later the king tells the others to go too.', 'joie', 'bravo')],
              a: [R('Ce n’est pas encore fait, ils le veulent : « que chaque député ait ».', 'Es ist noch nicht so, sie wollen es: «que chaque député ait».', 'It hasn’t happened yet, they want it: «que chaque député ait».')],
              aura: [R('Après « nous voulons que », pas de futur : « ait ».', 'Nach «nous voulons que» steht kein Futur: «ait».', 'After «nous voulons que», no future: «ait».')],
              aucune: [G('Moi, je voterais pour ! …Ah. Ce n’est pas ce qu’ils demandent ?', 'Ich würde dafür stimmen! … Ah. Das verlangen sie gar nicht?', 'I’d vote for that! …Ah. That’s not what they’re asking for?', 'malice')],
            },
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['voix-b1-gus', 0],
      lines: [G('Silence ! Ici, le président de la noblesse. Un groupe, une voix : c’est simple, et nous gagnons toujours.', 'Ruhe! Hier spricht der Präsident des Adels. Eine Gruppe, eine Stimme: Das ist einfach, und wir gewinnen immer.', 'Silence! This is the president of the nobility. One group, one vote: it’s simple, and we always win.', 'fier'), G('Vous voulez changer ça ? Et pourquoi donc, je vous prie ?', 'Sie wollen das ändern? Und warum, wenn ich bitten darf?', 'You want to change that? And why, pray?', 'malice', 'reflechit')],
      goal: n('Sag dem Präsidenten, was du verlangst und warum.', 'Tell the president what you demand and why.'),
      help: t('Nous demandons que chaque tête compte, parce que nous sommes les plus nombreux.', 'Wir verlangen, dass jeder Kopf zählt, denn wir sind die meisten.', 'We demand that every head should count, because there are more of us.'), extra: ['juste', 'même'],
      hears: [
        { id: 'accord', kw: /(votre systeme est juste|vous avez raison|une voix c'est (toujours )?(bien|simple|juste))/, lines: [G('Alors nous sommes d’accord, et rien ne change. Ce n’est pas ce que vous vouliez, je crois.', 'Dann sind wir uns einig, und nichts ändert sich. Das wollten Sie doch nicht, glaube ich.', 'Then we agree, and nothing changes. That isn’t what you wanted, I think.', 'malice')] },
        { id: 'indicatif', kw: /\b(?:veux|voudrais|voulons|voudrions|demandons|demande|souhaite|exigeons|exige|aimerais|faut|faudrait) (?:que |qu')(?:(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)|vous (?:(?:ne|me|nous|les?|la|y|en) |[nmts]'){0,2}(?!ayez|soyez)(?:etes|[a-z]+[^i]ez))\b/, lines: [G('Un président exige de la grammaire : « que nous ayons », « que ce soit ».', 'Ein Präsident verlangt Grammatik: «que nous ayons», «que ce soit».', 'A president demands grammar: «que nous ayons», «que ce soit».', 'fier')] },
        { id: 'nombre', kw: /(nombreux|plus grand|majorite|beaucoup|cinq cent|six cent|million|tout le monde|le peuple|pays|toute la france)/, ok: true, lines: [G('Plus nombreux ! Les pigeons aussi sont plus nombreux. …Ne notez pas ça.', 'Zahlreicher! Die Tauben sind auch zahlreicher. … Schreiben Sie das nicht auf.', 'More numerous! So are the pigeons. …Don’t write that down.', 'panique')] },
        { id: 'juste', kw: /(juste|injuste|egal|egalite|meme (voix|poids|droit|chose)|droit|normal)/, ok: true, lines: [G('La même voix que mon jardinier ? Il chante mieux que moi, c’est vrai.', 'Dieselbe Stimme wie mein Gärtner? Er singt besser als ich, das stimmt.', 'The same voice as my gardener? He does sing better than I do, it’s true.', 'emu')] },
        { id: 'paie', kw: /(pay|paie|impot|travail|pain)/, ok: true, lines: [G('Vous payez, donc vous voulez parler. Quelle idée moderne. J’ai chaud.', 'Sie zahlen, also wollen Sie mitreden. Was für eine moderne Idee. Mir wird warm.', 'You pay, so you want a say. What a modern idea. I’m feeling hot.', 'panique')] },
        { id: 'gagne', kw: /(gagn|perd|deux contre|toujours|servir a rien|tete|voix|vot|compt|ecout)/, ok: true, lines: [G('Vous avez compté ! Je n’aime pas les gens qui comptent.', 'Sie haben nachgezählt! Ich mag keine Leute, die nachzählen.', 'You’ve done the sums! I don’t like people who do sums.', 'malice')] },
      ],
      other: [G('Le président n’a rien entendu. Vous êtes au fond, et c’est fait exprès. « Nous demandons que… »', 'Der Präsident hat nichts gehört. Sie sitzen ganz hinten, und das ist Absicht. «Nous demandons que …»', 'The president heard nothing. You’re at the back, and that’s on purpose. «Nous demandons que…»', 'fier')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-b1', 1], keep: 'voix.B1',
      lines: [R('L’étiquette parle d’une cloche. Mais à Versailles, le problème n’était pas le bruit.', 'Das Schild redet von einer Glocke. Aber in Versailles war nicht der Lärm das Problem.', 'The label talks about a bell. But at Versailles the problem wasn’t the noise.', 'neutre', 'montre'), R('Pourquoi est-ce qu’ils se disputaient ?', 'Worüber haben sie gestritten?', 'Why were they arguing?')],
      goal: n('Schreib das Schild: Was verlangte der Dritte Stand, und warum?', 'Write the label: what did the Third Estate demand, and why?'),
      help: t('Le tiers demandait que chaque député ait une voix, parce qu’il perdait toujours deux contre un.', 'Der Dritte Stand verlangte, dass jeder Abgeordnete eine Stimme hat, weil er immer zwei gegen einen verlor.', 'The Third Estate demanded that every deputy should have a vote, because it always lost two against one.'), extra: ['compter', 'la noblesse'],
      hears: [
        { id: 'envers', kw: /^(?!.*(contre|refus|ne voul|pas |tete)).*(tiers[a-z' ]* (groupe|ordre)[a-z' ]* une voix|(voul|demand|exig)[a-z]* (de |un |le |que l'on |qu'on )?(vot|compt)[a-z]* (un |le )?par (ordre|groupe))|^(la noblesse|les nobles) (voul|demand|exig)[a-z' ]*(tete|depute)|tiers ne voulait pas voter$/, lines: [R('C’est l’inverse : un groupe, une voix, c’est ce que voulait la noblesse.', 'Umgekehrt: Eine Gruppe, eine Stimme, das wollte der Adel.', 'It’s the other way round: one group, one vote is what the nobility wanted.')] },
        { id: 'indicatif', kw: /\b(?:voulait|voulaient|demandait|demandaient|exigeait|exigeaient) (?:que |qu')(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)\b/, lines: [R('L’idée est juste. Après « voulait que », le subjonctif : « que chacun ait une voix ».', 'Die Idee stimmt. Nach «voulait que» steht der Subjonctif: «que chacun ait une voix».', 'The idea is right. After «voulait que» comes the subjunctive: «que chacun ait une voix».')] },
        { id: 'pain', kw: /^(?!.*(voix|vot|compt|tete))(?=.*(pain|impot|argent|roi))/, lines: [R('Ça viendra. Mais pendant six semaines, ils parlent d’autre chose : de la façon de…', 'Das kommt noch. Aber sechs Wochen lang reden sie über etwas anderes: über die Art, wie man …', 'That comes later. But for six weeks they talk about something else: about how to…')] },
        { id: 'pourquoi', kw: /(?=.*(voix|vot|compt|tete))(?=.*(parce|car\b|sinon|pour que|deux contre|perd|gagn|nombreux|toujours))/, ok: true, lines: [R('La demande et la raison. Une étiquette qui vaut la peine d’être lue.', 'Die Forderung und der Grund. Ein Schild, das sich zu lesen lohnt.', 'The demand and the reason. A label worth reading.', 'joie', 'bravo')] },
        { id: 'voix', kw: /(voix|vot|compt|tete|egalite|meme salle|ensemble|separe)/, ok: true, lines: [R('Six semaines de dispute, et tu le dis en une ligne. J’imprime.', 'Sechs Wochen Streit, und du sagst es in einer Zeile. Das drucke ich.', 'Six weeks of arguing, and you say it in one line. I’ll print it.', 'joie')] },
      ],
      other: [R('Pense au vote : une voix par groupe, ou par tête ? « Le tiers demandait que… »', 'Denk an die Abstimmung: eine Stimme pro Gruppe oder pro Kopf? «Le tiers demandait que …»', 'Think of the vote: one vote per group, or per head? «Le tiers demandait que…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Règle numéro trente : on ne vote pas le ventre vide. Je propose une raclette. Qui est pour ?', 'Regel Nummer dreißig: Mit leerem Magen wird nicht abgestimmt. Ich schlage Raclette vor. Wer ist dafür?', 'Rule number thirty: nobody votes on an empty stomach. I propose raclette. Who’s in favour?', 'joie')],
      goal: n('Sag, dass du für Gus’ Vorschlag stimmst.', 'Say that you’re voting for Gus’s proposal.'),
      options: [
        { ...t('Je suis pour !', 'Ich bin dafür!', 'I’m in favour!'), ok: true, re: [G('Deux contre une. Par ordre, par tête, par estomac : on gagne.', 'Zwei gegen eine. Nach Ständen, nach Köpfen, nach Mägen: Wir gewinnen.', 'Two against one. By order, by head, by stomach: we win.', 'joie')] },
        { ...t('J’ai perdu ma voix !', 'Ich habe keine Stimme mehr!', 'I’ve lost my voice!'), re: [R('Alors, du thé et au lit. Pour voter oui, on dit « pour ».', 'Dann Tee und ab ins Bett. Wer ja stimmt, sagt «pour».', 'Then it’s tea and bed for you. To vote yes, you say «pour».', 'malice')] },
        { ...t('Ma place est au fond !', 'Mein Platz ist ganz hinten!', 'My seat is at the back!'), re: [R('Comme le tiers. Mais le fromage, tu le veux, oui ou non ?', 'Wie der Dritte Stand. Aber willst du den Käse, ja oder nein?', 'Like the Third Estate. But do you want the cheese, yes or no?', 'joie')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'voix.B1', avant: [{ niveau: 'A2', cle: 'voix.A2' }],
        temps: [
          { line: G('Douze cents têtes, douze cents voix. Et une cloche.', 'Zwölfhundert Köpfe, zwölfhundert Stimmen. Und eine Glocke.', 'Twelve hundred heads, twelve hundred votes. And one bell.', 'joie') },
          { line: R('Justement. Elle a une voix de montagne, tu as dit ?', 'Apropos. Eine Stimme aus den Bergen, hast du gesagt?', 'Speaking of which. It’s got a voice from the mountains, you said?', 'malice') },
          { retourne: n('Dreh die Glocke um.', 'Turn the bell over.'), line: R('« Souvenir de Chamonix. » C’est une cloche de vache, Gus.', '«Andenken aus Chamonix.» Das ist eine Kuhglocke, Gus.', '«Souvenir of Chamonix.» It’s a cowbell, Gus.', 'surprise') },
          { line: G('Une vache aussi peut vouloir qu’on l’écoute.', 'Auch eine Kuh kann wollen, dass man ihr zuhört.', 'A cow can also want people to listen to her.', 'emu') },
          { line: R('La cloche ment. La phrase, je l’imprime.', 'Die Glocke lügt. Den Satz drucke ich.', 'The bell is lying. The sentence, I’ll print.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'salle',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et tu l’avais dit : six semaines pour savoir comment voter. Tu connais les réunions, toi.', 'Und du hattest es gesagt: sechs Wochen, um zu klären, wie man abstimmt. Du kennst dich mit Sitzungen aus.', 'And you said so: six weeks to work out how to vote. You know all about meetings.', 'malice', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Ton pari était plus sérieux que la réalité. Six semaines pour savoir comment voter !', 'Deine Wette war ernsthafter als die Wirklichkeit. Sechs Wochen, um zu klären, wie man abstimmt!', 'Your bet was more serious than reality. Six weeks to work out how to vote!', 'malice')] }],
    },
  ],
  hook: R('Le roi dit oui. Et en même temps, il fait venir des soldats autour de Paris. La suite tient à trois clous.', 'Der König sagt ja. Und gleichzeitig lässt er Soldaten nach Paris kommen. Wie es weitergeht, hängt an drei Nägeln.', 'The king says yes. And at the same time he brings soldiers up around Paris. What comes next hangs on three nails.', 'malice'),
};

export const b1: Fassung = {
  day, minutes: 21,
  but: n('Etwas verlangen: «Nous demandons que …»', 'Demanding something: «Nous demandons que …»'),
  neuf: n('Du zählst dieselben Stimmen zweimal und bekommst zwei verschiedene Sieger.', 'You count the same votes twice and get two different winners.'),
  sais: [
    { ...n('sagen, was andere tun sollen', 'say what you want others to do'), fr: 'Nous voulons que chaque député ait une voix.' },
    { ...n('begründen, warum ein Nein stehen bleibt', 'explain why a no is left standing'), fr: 'Ils veulent que chacun puisse dire son opinion.' },
    { ...n('für etwas stimmen', 'vote for something'), fr: 'Je suis pour !' },
  ],
  trouvailles: [
    { id: 'opposant', titre: t('Le seul « non »', 'Das einzige Nein', 'The only «no»'), dit: n('Martin-Dauch schrieb «opposant» hinter seinen Namen. Es blieb stehen, «um die Freiheit der Meinungen zu beweisen».', 'Martin-Dauch wrote «opposant» after his name. It was left there, «to prove the freedom of opinions».'), image: 'serment', vue: [93, 78, 2.6] },
    { id: 'raquette', titre: t('Une salle de sport', 'Eine Sporthalle', 'A sports hall'), dit: n('Der Eid wurde in einer Halle für «jeu de paume» geschworen, den Großvater des Tennis.', 'The oath was sworn in a court for «jeu de paume», the grandfather of tennis.'), image: 'serment', vue: [9, 92, 3] },
  ],
};
