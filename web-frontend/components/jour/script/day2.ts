import type { Day } from '../types';
import { G, L, M, V, n, t, tip } from './dire';

/** Sunday. The 46 to the lake, a man with two croissants, a key nobody has used. */
export const day2: Day = {
  n: 2,
  day: t('dimanche', 'Sonntag', 'Sunday'),
  title: t('Deux croissants', 'Zwei Croissants', 'Two croissants'),
  bref: t('Au lac, tu parles avec monsieur Marchand. Il achète toujours deux croissants : un pour lui, un pour Odile.', 'Am See redest du mit Monsieur Marchand. Er kauft immer zwei Croissants: eins für sich, eins für Odile.', 'At the lake you talk to Monsieur Marchand. He always buys two croissants: one for him, one for Odile.'),
  cover: {
    shot: { set: 'arret', cast: [{ who: 'lila', x: 440, face: 'joie' }] },
    line: L('Le bus arrive ! Tu viens ?', 'Der Bus kommt! Kommst du?', 'The bus is coming! Are you coming?', 'joie', 'salut'),
  },
  learn: {
    rules: ['FR2_A21_PC_ETRE', 'FR2_A22_IMPARFAIT', 'FR2_A12_FREQUENCY'],
    words: [
      { fr: 'la clé', de: 'der Schlüssel', en: 'the key', line: 'Tenez. Regardez cette clé.' },
      { fr: 'l’étage', de: 'das Stockwerk', en: 'the floor', line: 'Elle est neuve. Elle ouvre quel étage ?' },
      { fr: 'l’habitude', de: 'die Gewohnheit', en: 'the habit', line: 'J’achète toujours deux croissants. C’est une habitude.' },
      { fr: 'la réponse', de: 'die Antwort', en: 'the answer', line: 'C’est une réponse, non ?' },
      { fr: 'descendre', de: 'aussteigen, hinuntergehen', en: 'to get off, to go down', line: 'Je descends ici. Venez.', form: 'descends' },
      { fr: 'la raison', de: 'der Grund', en: 'the reason', line: 'Donnez-moi une raison. Une seule.' },
    ],
  },
  end: { set: 'mistral', cast: [{ who: 'gus', x: 300 }] },
  steps: [
    {
      do: 'when', key: 'secret', is: 'dire',
      then: [{
        do: 'lines',
        shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
        lines: [
          V('C’est Margaux qui a coupé la page.', 'Margaux hat die Seite herausgeschnitten.', 'It was Margaux who cut out the page.'),
          L('Margaux ! Elle me ment depuis trois ans !', 'Margaux! Sie lügt mich seit drei Jahren an!', 'Margaux! She’s been lying to me for three years!', 'panique'),
          L('…Merci. Toi, au moins, tu me dis la vérité.', '… Danke. Wenigstens du sagst mir die Wahrheit.', '…Thank you. At least you tell me the truth.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
        lines: [
          L('Alors ? Margaux a parlé ?', 'Und? Hat Margaux geredet?', 'Well? Did Margaux talk?', 'joie'),
          V('Non. Rien.', 'Nein. Nichts.', 'No. Nothing.'),
          L('Tu regardes tes chaussures. …Bon.', 'Du siehst auf deine Schuhe. … Na gut.', 'You’re looking at your shoes. …Fine.', 'malice', 'reflechit'),
        ],
      }],
    },
    {
      do: 'say',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 250 }, { who: 'marchand', x: 440, face: 'fatigue' }] },
      lines: [
        L('Regarde ! C’est Monsieur Marchand.', 'Sieh mal! Das ist Monsieur Marchand.', 'Look! It’s Monsieur Marchand.', 'surprise'),
        L('Et il a deux croissants. Deux !', 'Und er hat zwei Croissants. Zwei!', 'And he has two croissants. Two!', 'malice', 'reflechit'),
      ],
      goal: n('Du denkst an das Busticket. Sag es ihr.', 'You’re thinking of the bus ticket. Tell her.'),
      options: [
        { ...t('« M. », c’est peut-être lui.', '„M.“ ist vielleicht er.', 'Maybe he’s “M.”'), ok: true, re: [L('Peut-être ! Va lui parler. Moi, je reste derrière.', 'Vielleicht! Geh und rede mit ihm. Ich bleibe hinten.', 'Maybe! Go and talk to him. I’ll stay at the back.', 'joie', 'bravo')] },
        { ...t('Il a très faim.', 'Er hat großen Hunger.', 'He’s very hungry.'), re: [L('Et toi, tu ne regardes que les croissants !', 'Und du siehst nur die Croissants!', 'And all you see is the croissants!', 'malice')] },
        { ...t('Je rentre chez moi.', 'Ich gehe nach Hause.', 'I’m going home.'), re: [L('Ah non ! Tu restes !', 'Oh nein! Du bleibst!', 'Oh no! You’re staying!', 'surprise')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
      lines: [L('Mais d’abord, on répète. Il n’est pas facile.', 'Aber erst üben wir. Er ist nicht einfach.', 'But first we rehearse. He isn’t easy.', 'malice', 'montre')],
      after: [L('Bien ! Il est tout seul. Vas-y !', 'Gut! Er sitzt ganz allein da. Los!', 'Good! He’s all alone. Go!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true }] },
      lines: [M('Cette place est prise.', 'Dieser Platz ist besetzt.', 'This seat is taken.', 'neutre')],
      goal: n('Frag höflich, ob du dich setzen darfst.', 'Politely ask if you may sit down.'),
      options: [
        { ...t('Je peux m’asseoir ici, monsieur ?', 'Darf ich mich hierher setzen?', 'May I sit here, sir?'), ok: true, re: [M('…Bon. Asseyez-vous. Mais pas sur les croissants.', '… Na gut. Setzen Sie sich. Aber nicht auf die Croissants.', '…Fine. Sit down. But not on the croissants.', 'neutre', 'montre')] },
        { ...t('Tu peux bouger ?', 'Kannst du mal rücken?', 'Can you move?'), re: [M('« Tu » ? On se connaît ?', '„Du“? Kennen wir uns?', '“Tu”? Do we know each other?', 'surprise')] },
        { ...t('C’est mon bus.', 'Das ist mein Bus.', 'This is my bus.'), re: [M('Non. C’est le bus de la ville de Paris.', 'Nein. Es ist der Bus der Stadt Paris.', 'No. It’s the City of Paris’s bus.', 'fatigue')] },
      ],
    },
    {
      do: 'hear',
      line: M('J’achète toujours deux croissants. C’est une habitude.', 'Ich kaufe immer zwei Croissants. Aus Gewohnheit.', 'I always buy two croissants. It’s a habit.', 'neutre'),
      ok: n('Er kauft immer zwei Croissants, aus Gewohnheit.', 'He always buys two croissants, out of habit.'),
      not: [n('Er kauft heute zwei Croissants, weil er Hunger hat.', 'He’s buying two croissants today because he’s hungry.'), n('Er isst nie Croissants im Bus.', 'He never eats croissants on the bus.')],
    },
    {
      do: 'say',
      goal: n('Frag, für wen das zweite ist.', 'Ask who the second one is for.'),
      options: [
        { ...t('L’autre, c’est pour qui ?', 'Für wen ist das andere?', 'Who’s the other one for?'), ok: true, re: [M('Pour personne. Depuis trois ans.', 'Für niemanden. Seit drei Jahren.', 'For nobody. For three years now.', 'emu')] },
        { ...t('L’autre, c’est combien ?', 'Wie viel kostet das andere?', 'How much is the other one?'), re: [M('Un euro trente. Vous êtes de la police ?', 'Einen Euro dreißig. Sind Sie von der Polizei?', 'One euro thirty. Are you from the police?', 'surprise')] },
        { ...t('L’autre, c’est pour moi ?', 'Ist das andere für mich?', 'Is the other one for me?'), re: [M('Non !', 'Nein!', 'No!', 'panique', 'oups')] },
      ],
    },
    {
      do: 'gap',
      a: 'Avant, vous', w: 'veniez', b: 'avec Odile ?', not: ['venez', 'venir'],
      tr: n('Früher sind Sie mit Odile gekommen?', 'You used to come with Odile?'),
      tip: tip('vous *veniez*', 'So war es früher immer: Imparfait. venez = Sie kommen (jetzt).', 'How it used to be: imperfect. venez = you come (now).'),
      after: [
        M('Odile… Vous la connaissez ?', 'Odile … Sie kennen sie?', 'Odile… You know her?', 'surprise'),
        M('On prenait ce bus tous les dimanches.', 'Wir haben jeden Sonntag diesen Bus genommen.', 'We took this bus every Sunday.', 'emu'),
      ],
    },
    {
      do: 'write',
      line: M('Je n’ai jamais eu la fenêtre.', 'Den Fensterplatz habe ich nie bekommen.', 'I never got the window seat.', 'malice'),
      extra: ['toujours', 'porte'],
      tip: tip('je n’ai *jamais* eu', 'jamais = nie, toujours = immer.', 'jamais = never, toujours = always.'),
    },
    {
      do: 'build',
      goal: n('Frag ihn: Fehlt sie Ihnen?', 'Ask him: do you miss her?'),
      fr: 'Elle vous manque ?', extra: ['manquez', 'te'],
      tip: tip('*Elle* vous *manque* ?', 'Wie im Deutschen: Sie fehlt Ihnen. Das Verb richtet sich nach „elle“.', 'Literally “she is missing to you”. The verb goes with “elle”.'),
      after: [
        M('Le dimanche, surtout.', 'Vor allem sonntags.', 'On Sundays, mostly.', 'emu'),
        M('Tenez. Regardez cette clé.', 'Hier. Sehen Sie sich diesen Schlüssel an.', 'Here. Look at this key.', 'neutre', 'signature'),
      ],
    },
    {
      do: 'find', obj: 'cle',
      ask: M('Elle est neuve. Elle ouvre quel étage ?', 'Er ist neu. Welches Stockwerk schließt er auf?', 'It’s new. Which floor does it open?', 'emu'),
      ok: 'etage',
      miss: {
        nom: M('Oui, c’est son nom. Et l’étage ?', 'Ja, das ist ihr Name. Und das Stockwerk?', 'Yes, that’s her name. And the floor?', 'neutre'),
        cle: M('Oui, c’est une clé. Lisez l’étiquette.', 'Ja, das ist ein Schlüssel. Lesen Sie das Schild.', 'Yes, it’s a key. Read the label.', 'fatigue'),
      },
      after: [M('Le quatrième. C’est chez moi.', 'Der vierte Stock. Da wohne ich.', 'The fourth floor. That’s where I live.', 'neutre'), M('Un dimanche, j’ai demandé à Odile :', 'An einem Sonntag habe ich Odile gefragt:', 'One Sunday I asked Odile:', 'emu')],
    },
    {
      do: 'write', obj: null,
      line: M('Venez vivre chez moi.', 'Ziehen Sie zu mir.', 'Come and live with me.', 'amour'),
      extra: ['rire', 'moins'],
      tip: tip('Venez *vivre* chez moi.', 'vivre = leben, wohnen. rire = lachen.', 'vivre = to live. rire = to laugh.'),
    },
    {
      do: 'lines',
      lines: [V('Et elle a dit quoi ?', 'Und was hat sie gesagt?', 'And what did she say?'), M('Elle a dit : « Je vais réfléchir. »', 'Sie sagte: „Ich denke darüber nach.“', 'She said: “I’ll think about it.”', 'emu')],
    },
    {
      do: 'gap', who: 'marchand',
      a: 'Trois semaines après, elle est', w: 'partie', b: '.', not: ['parti', 'partir'],
      tr: n('Drei Wochen später ist sie weggegangen.', 'Three weeks later she left.'),
      tip: tip('elle est parti*e*', 'Mit être richtet sich das Partizip nach ihr: noch ein -e.', 'With être the participle agrees with her: add -e.'),
      after: [M('C’est une réponse, non ?', 'Das ist auch eine Antwort, oder?', 'That’s an answer, isn’t it?', 'fatigue'), M('Je descends ici. Venez.', 'Ich steige hier aus. Kommen Sie.', 'This is my stop. Come along.', 'neutre')],
    },
    {
      do: 'find',
      shot: { set: 'lac', cast: [{ who: 'marchand', x: 290 }] },
      ask: M('Vous voyez le canard ? Odile l’appelait Napoléon.', 'Sehen Sie die Ente? Odile nannte sie Napoleon.', 'Do you see the duck? Odile called him Napoléon.', 'joie'),
      ok: 'canard',
      miss: {
        banc: M('Ça, c’est un banc.', 'Das ist eine Bank.', 'That’s a bench.', 'neutre'),
        arbre: M('Ça, c’est un arbre. Où sont vos lunettes ?', 'Das ist ein Baum. Wo ist Ihre Brille?', 'That’s a tree. Where are your glasses?', 'surprise'),
      },
      after: [M('Il est petit et il crie beaucoup.', 'Er ist klein und schreit viel.', 'He’s small and he shouts a lot.', 'joie')],
    },
    {
      do: 'hear',
      line: M('Mercredi, je vends. Je ne veux plus passer devant sa porte.', 'Am Mittwoch verkaufe ich. Ich will nicht mehr an ihrer Tür vorbeigehen.', 'On Wednesday I’m selling. I don’t want to walk past her door any more.', 'fatigue'),
      ok: n('Er verkauft, weil er nicht mehr an ihrer Tür vorbeigehen will.', 'He’s selling because he no longer wants to walk past her door.'),
      not: [n('Er verkauft, weil ihre Tür kaputt ist.', 'He’s selling because her door is broken.'), n('Er verkauft nicht, weil er auf sie warten will.', 'He isn’t selling, because he wants to wait for her.')],
    },
    {
      do: 'free', talk: ['marchand-2', 0],
      goal: n('Bitte ihn, mit dem Verkauf noch zu warten.', 'Ask him to wait before he sells.'),
      help: t('Attendez un peu, s’il vous plaît.', 'Warten Sie noch ein wenig, bitte.', 'Wait a little, please.'), extra: ['mangez'],
      hears: [
        { id: 'retour', kw: /revien|revenir|retour|reponse|verite|carnet|la page|peut-etre/, ok: true, lines: [M('Vous savez quelque chose, vous.', 'Sie wissen etwas.', 'You know something.', 'surprise', 'reflechit')] },
        { id: 'attendre', kw: /atten|patien|plus tard|pas encore|pas mercredi|pas maintenant|pas tout de suite/, ok: true, lines: [M('J’attends depuis trois ans, vous savez.', 'Ich warte schon seit drei Jahren, wissen Sie.', 'I’ve been waiting for three years, you know.', 'emu')] },
        { id: 'vendre', kw: /vend|signe|gardez/, ok: true, lines: [M('C’est facile à dire.', 'Das sagt sich leicht.', 'That’s easy to say.', 'fatigue')] },
        { id: 'triste', kw: /triste|desole|comprend|courage|dommage/, ok: true, lines: [M('C’est gentil. Vraiment.', 'Das ist nett. Wirklich.', 'That’s kind. Really.', 'emu')] },
      ],
      other: [M('Il y a du vent. Vous pouvez répéter ?', 'Es ist windig. Können Sie das wiederholen?', 'It’s windy. Could you say that again?', 'surprise')],
    },
    {
      do: 'free', talk: ['marchand-2', 1],
      lines: [M('Donnez-moi une raison. Une seule.', 'Nennen Sie mir einen Grund. Nur einen.', 'Give me a reason. Just one.', 'neutre')],
      goal: n('Nenn ihm einen Grund, nicht zu verkaufen.', 'Give him a reason not to sell.'),
      // who has given him one already is not asked for «a reason»
      deja: {
        kw: /\bparce qu|\bparcequ|\bpar ce qu|\bcar (on|il|elle|je|j'|les|la|le|odile|vous)|puisqu|\ba cause d|\bsinon\b|regrett|\b(odile|elle)\b.*(revien|revenir|reviendr|rentr|va venir|viendra)|retour d'odile|carnet|la page|la verite|lettre|\b(j'|on |nous |gens |amis |lila |gus |marin |margaux |monde |odile |elle )(vous |l'|la |les )?aim(e|ent|ons)\b|\b(gens|gus|lila|marin|margaux|voisins?|amis?|famille|nous|monde|on|je|j')\b.*(habit|\bviv|\bvit\b)|\b(gens|gus|lila|marin|margaux|voisins?|amis?|famille|nous)\b.*(perd|travaill|besoin)|\bperd\w* (vos|des|tes) |\bc'est (chez|la maison d|leur|notre|ma |mon )|\b(maison|cafe|immeuble|mistral) est (?!a vendre|vendu)/,
        goal: n('Er zögert noch. Nenn ihm noch einen Grund, nicht zu verkaufen.', 'He’s still hesitating. Give him one more reason not to sell.'),
        help: t('J’aime beaucoup cette maison.', 'Ich mag dieses Haus sehr.', 'I like this house a lot.'), extra: ['aimer'],
      },
      help: t('Odile va peut-être revenir.', 'Odile kommt vielleicht zurück.', 'Odile may come back.'), extra: ['venir'],
      hears: [
        { id: 'odile', kw: /odile|revien|revenir|retour|\belle|aim(?!.*(maison|cafe|immeuble|quartier))|souvenir|carnet|page|reponse/, ok: true, lines: [M('Vous parlez d’elle comme si elle était là.', 'Sie sprechen von ihr, als wäre sie hier.', 'You talk about her as if she were here.', 'emu')] },
        { id: 'gens', kw: /gens|gus|marin|lila|margaux|habit|travail|voisin|famille|ami/, ok: true, lines: [M('Les gens… Ils me disent bonjour, c’est vrai.', 'Die Leute … Sie grüßen mich, das stimmt.', 'The people… They do say hello to me, that’s true.', 'neutre')] },
        { id: 'maison', kw: /maison|immeuble|cafe|mistral|bar\b|belle?|beau|vieux|vieille|quartier/, ok: true, lines: [M('Le café est bon, en bas. Je le reconnais.', 'Der Kaffee unten ist gut. Das gebe ich zu.', 'The coffee downstairs is good. I admit it.', 'malice')] },
        { id: 'autre', kw: /\b(je|parce|pour|c'est|il|on|vous|un|une)\b|\bj'/, ok: true, lines: [M('Ce n’est pas une raison. Mais c’est gentil.', 'Das ist kein Grund. Aber es ist nett.', 'That isn’t a reason. But it’s kind.', 'emu')] },
      ],
      other: [M('Pardon ? Une raison, s’il vous plaît. En français.', 'Wie bitte? Einen Grund, bitte. Auf Französisch.', 'Pardon? A reason, please. In French.', 'surprise')],
    },
    {
      do: 'free', talk: ['marchand-2', 2],
      lines: [M('Et vous ? Quelqu’un vous manque ?', 'Und Sie? Fehlt Ihnen jemand?', 'And you? Do you miss someone?', 'emu', 'reflechit')],
      goal: n('Erzähl ihm, wer dir fehlt. Oder dass dir niemand fehlt.', 'Tell him who you miss. Or that you miss no one.'),
      help: t('Ma famille me manque un peu.', 'Meine Familie fehlt mir ein wenig.', 'I miss my family a little.'), extra: ['manquent'],
      hears: [
        { id: 'mort', kw: /\bmort|decede|n'est plus la|(pas|plus|sans) (de |d')?(famille|parents|amis?|mere|pere)\b|n'ai plus (mon|ma|mes) (famille|parents|amis?|mere|pere|soeur|frere|maman|papa)/, ok: true, lines: [M('Je suis désolé. Le dimanche, c’est long.', 'Das tut mir leid. Der Sonntag ist lang.', 'I’m sorry. Sundays are long.', 'emu')] },
        { id: 'proche', kw: /famille|mere|pere|soeur|frere|parents|maman|papa|ami|copain|copine|fille|fils|enfant|mari|femme|grand/, ok: true, lines: [M('Alors, appelez. Ce soir, pas dimanche prochain.', 'Dann rufen Sie an. Heute Abend, nicht nächsten Sonntag.', 'Then call. Tonight, not next Sunday.', 'joie')] },
        { id: 'pays', kw: /ville|pays|maison|allemagne|angleterre|chien|chat|mer\b|montagne/, ok: true, lines: [M('On emporte toujours un peu de chez soi.', 'Man nimmt immer ein Stück Zuhause mit.', 'One always takes a little bit of home along.', 'neutre')] },
        { id: 'personne', kw: /\bnon\b|personne|\bpas\b/, ok: true, lines: [M('Vous avez de la chance.', 'Da haben Sie Glück.', 'You’re lucky.', 'neutre')] },
        { id: 'autre', kw: /manque|\b(je|oui|mon|ma|mes|il|elle)\b|\bj'/, ok: true, lines: [M('Je comprends. Vraiment.', 'Ich verstehe. Wirklich.', 'I understand. I really do.', 'emu')] },
      ],
      other: [M('Il y a du vent. Vous pouvez répéter ?', 'Es ist windig. Können Sie das wiederholen?', 'It’s windy. Could you say that again?', 'surprise')],
    },
    {
      do: 'choice', key: 'promesse',
      lines: [M('Vous cherchez sa réponse, n’est-ce pas ?', 'Sie suchen ihre Antwort, nicht wahr?', 'You’re looking for her answer, aren’t you?', 'surprise', 'reflechit')],
      ask: n('Er wartet auf diese Antwort. Versprichst du sie ihm?', 'He’s waiting for that answer. Do you promise it to him?'),
      options: [
        { id: 'oui', ...t('Je vais la trouver. Promis.', 'Ich werde sie finden. Versprochen.', 'I’ll find it. I promise.'), re: [M('Promis… Odile disait ça aussi.', 'Versprochen … Das hat Odile auch immer gesagt.', 'You promise… Odile used to say that too.', 'emu')] },
        { id: 'non', ...t('Je ne peux rien promettre.', 'Ich kann nichts versprechen.', 'I can’t promise anything.'), re: [M('Enfin quelqu’un d’honnête.', 'Endlich jemand Ehrliches.', 'At last, someone honest.', 'joie')] },
      ],
      after: [M('Bon dimanche. Et… merci.', 'Schönen Sonntag. Und … danke.', 'Have a nice Sunday. And… thank you.', 'joie', 'salut')],
    },
    {
      do: 'find', obj: 'polaroid',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 440 }] },
      lines: [L('Regarde ! Une photo d’Odile !', 'Sieh mal! Ein Foto von Odile!', 'Look! One of Odile’s photos!', 'surprise', 'montre')],
      ask: L('Elle a écrit quelque chose. Où ?', 'Sie hat etwas geschrieben. Wo?', 'She wrote something. Where?', 'joie'),
      ok: 'texte',
      miss: { photo: L('Oui, il rit ! Mais qu’est-ce qu’elle a écrit ?', 'Ja, er lacht! Aber was hat sie geschrieben?', 'Yes, he’s laughing! But what did she write?', 'joie') },
    },
    {
      do: 'who', obj: null,
      ask: n('„Dimanche. M. rit. Enfin.“ Also: Wer ist M.?', '“Dimanche. M. rit. Enfin.” So who is M.?'),
      ok: 'marchand', not: ['marin', 'margaux'],
      miss: L('Mais non ! Regarde la photo !', 'Aber nein! Sieh dir das Foto an!', 'No, no! Look at the photo!', 'malice'),
    },
    {
      do: 'when', key: 'm', is: 'marchand',
      then: [{ do: 'lines', lines: [L('Tu avais raison ! M., c’est lui !', 'Du hattest recht! M. ist er!', 'You were right! He’s M.!', 'joie', 'bravo')] }],
      else: [{ do: 'lines', lines: [L('Monsieur Marchand ! Et moi, je n’ai rien vu !', 'Monsieur Marchand! Und ich habe nichts gemerkt!', 'Monsieur Marchand! And I never noticed!', 'surprise')] }],
    },
    { do: 'clue', obj: 'polaroid', name: t('M., c’est lui', 'Monsieur Marchand hat Odile gefragt, ob sie zu ihm zieht.', 'Monsieur Marchand asked Odile to come and live with him.') },
    {
      do: 'bet', key: 'reponse', obj: null,
      ask: n('Auf der fehlenden Seite steht Odiles Antwort. Welche?', 'Odile’s answer is on the missing page. What is it?'),
      options: [
        { id: 'oui', ...t('« Oui. »', 'Ja.', 'Yes.') },
        { id: 'non', ...t('« Non. »', 'Nein.', 'No.') },
        { id: 'sais', ...t('« Je ne sais pas. »', 'Ich weiß es nicht.', 'I don’t know.') },
      ],
    },
  ],
  hook: G('Demain soir, on prend la page. J’ai un plan. Il est magnifique.', 'Morgen Abend holen wir uns die Seite. Ich habe einen Plan. Er ist großartig.', 'Tomorrow night we take the page. I have a plan. It’s magnificent.', 'fier', 'signature'),
};
