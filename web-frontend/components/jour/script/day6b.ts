import type { Day } from '../types';
import { TABLEAUX, day6 } from './day6';
import { G, O, U, V, entend, n, pareil, t, tip } from './dire';

const CHEZ_LUI = { set: 'peintre' as const, cast: [{ who: 'gus' as const, x: 150 }, { who: 'lucien' as const, x: 330 }] };

/** Saturday at B1: two inspectors, no lift, and a man who has understood at once. */
export const day6b: Day = {
  n: 6, voix: 306, day: day6.day, title: day6.title, bref: day6.bref,
  cover: {
    shot: day6.cover.shot,
    line: G('J’ai un plan, deux casquettes et aucune autorisation. On y va ?', 'Ich habe einen Plan, zwei Mützen und keinerlei Genehmigung. Gehen wir?', 'I’ve got a plan, two caps and no permission whatsoever. Shall we?', 'fier', 'signature'),
  },
  learn: {
    rules: ['FR2_B11_INDIRECT_QUESTIONS', 'FR2_B12_MISE_EN_RELIEF', 'FR2_A21_POLITE_CONDITIONAL'],
    words: [
      { fr: 'se méfier', de: 'misstrauisch sein', en: 'to be suspicious', line: 'Personne ne se méfie d’un homme qui porte une casquette.', form: 'méfie' },
      { fr: 'la panne', de: 'die Panne, der Ausfall', en: 'the breakdown', line: 'Bonjour, c’est pour la panne. Il y en a toujours une quelque part.', form: 'panne' },
      { fr: 'proposer', de: 'anbieten, vorschlagen', en: 'to offer', line: 'Asseyez-vous donc. Je vous proposerais bien un café, mais je n’en ai jamais eu.', form: 'proposerais' },
      { fr: 'le modèle', de: 'das Modell', en: 'the model', line: 'Un modèle qui ne se retourne jamais, c’est quand même gênant.' },
      { fr: 'gênant', de: 'unangenehm, peinlich', en: 'awkward', line: 'C’est le moment le plus gênant de ma carrière d’inspecteur.' },
      { fr: 'deviner', de: 'erraten', en: 'to guess', line: 'Vous l’avez deviné tout de suite, pour l’ascenseur ?', form: 'deviné' },
    ],
  },
  end: day6.end,
  steps: [
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [{
        do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
        lines: [G('Monsieur Marchand est rentré du terminus sans elle. Mais le chauffeur lui a promis de lui garder la fenêtre.', 'Monsieur Marchand ist ohne sie von der Endstation zurück. Aber der Fahrer hat versprochen, ihm den Fensterplatz freizuhalten.', 'Monsieur Marchand came back from the terminus without her. But the driver has promised to keep the window seat for him.', 'emu')],
      }],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [{
          do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
          lines: [G('Monsieur Marchand guette le facteur depuis l’aube. Le pauvre homme passe maintenant par la cour.', 'Monsieur Marchand lauert dem Briefträger seit dem Morgengrauen auf. Der Ärmste geht jetzt durch den Hof.', 'Monsieur Marchand has been watching for the postman since dawn. The poor man now comes through the courtyard.', 'malice')],
        }],
        else: [{
          do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
          lines: [G('Monsieur Marchand a commandé deux cafés. Il a posé son chapeau sur le deuxième pour qu’il reste chaud.', 'Monsieur Marchand hat zwei Kaffee bestellt. Auf den zweiten hat er seinen Hut gelegt, damit er warm bleibt.', 'Monsieur Marchand ordered two coffees. He’s put his hat over the second one to keep it warm.', 'emu')],
        }],
      }],
    },
    {
      do: 'say',
      lines: [
        G('Bon. Rue de Lancry, troisième étage. On ne peut pas sonner et dire : « Bonjour, qui attendez-vous depuis 1970 ? »', 'Gut. Rue de Lancry, dritter Stock. Wir können nicht klingeln und sagen: „Guten Tag, auf wen warten Sie seit 1970?“', 'Right. Rue de Lancry, third floor. We can’t ring and say: “Hello, who have you been waiting for since 1970?”', 'neutre', 'reflechit'),
        G('Personne ne se méfie d’un homme qui porte une casquette.', 'Niemand misstraut einem Mann, der eine Mütze trägt.', 'Nobody is suspicious of a man who wears a cap.', 'fier', 'montre'),
      ],
      goal: n('Frag, was passiert, wenn euch jemand Fragen stellt.', 'Ask what happens if somebody asks you questions.'),
      options: [
        { ...t('Et si on nous demande nos papiers ?', 'Und wenn jemand unsere Papiere sehen will?', 'And what if somebody asks for our papers?'), ok: true, re: [G('J’en ai fabriqué. J’ai même imité un tampon.', 'Ich habe welche gebastelt. Ich habe sogar einen Stempel gefälscht.', 'I’ve made some. I even forged a stamp.', 'fier', 'bravo')] },
        { ...t('Et si on disait simplement la vérité ?', 'Und wenn wir einfach die Wahrheit sagen?', 'What if we simply told the truth?'), re: [G('Je la garde pour les urgences.', 'Die hebe ich mir für Notfälle auf.', 'I’m saving that for emergencies.', 'malice')] },
        { ...t('Tu as déjà réparé un ascenseur ?', 'Hast du schon mal einen Aufzug repariert?', 'Have you ever repaired a lift?'), re: [G('J’en ai pris beaucoup. C’est presque pareil.', 'Ich bin mit vielen gefahren. Das ist fast dasselbe.', 'I’ve ridden in plenty. It’s almost the same.', 'malice')] },
      ],
    },
    {
      do: 'find', obj: 'badge',
      ask: G('Voilà ton badge. Vérifie : qu’est-ce qu’on est, officiellement ?', 'Hier, dein Ausweis. Sieh nach: Was sind wir offiziell?', 'Here’s your badge. Check it: what are we, officially?', 'joie'),
      ok: 'metier',
      miss: {
        photo: G('Il n’y avait plus de place pour ta tête. La mienne est plus rassurante.', 'Für deinen Kopf war kein Platz mehr. Meiner wirkt vertrauenswürdiger.', 'There was no room left for your head. Mine is more reassuring.', 'fier'),
        tampon: G('Ne regarde pas de trop près. Ça sent encore le café.', 'Sieh nicht zu genau hin. Es riecht noch nach Kaffee.', 'Don’t look too closely. It still smells of coffee.', 'malice'),
      },
      after: [G('Bonjour, c’est pour la panne. Il y en a toujours une quelque part.', 'Guten Tag, wir kommen wegen der Störung. Irgendwo ist immer etwas kaputt.', 'Hello, we’re here about the breakdown. There’s always a breakdown somewhere.', 'fier', 'salut')],
    },
    {
      do: 'prep', coach: 'gus', obj: null,
      lines: [G('Avant de partir, on révise. Un faux inspecteur doit parler mieux qu’un vrai.', 'Bevor wir losgehen, wird geübt. Ein falscher Prüfer muss besser reden als ein echter.', 'Before we go, we practise. A fake inspector has to speak better than a real one.', 'neutre', 'reflechit')],
      after: [G('Je t’engagerais tout de suite. Si j’avais une entreprise.', 'Dich würde ich sofort einstellen. Wenn ich eine Firma hätte.', 'I’d hire you at once. If I had a company.', 'joie', 'bravo')],
    },
    {
      do: 'gap', who: 'gus',
      shot: { set: 'lancry', cast: [{ who: 'gus', x: 330 }] },
      lines: [G('Numéro 31. Il y a quatre sonnettes et un seul nom qu’on arrive à lire : L. Aubry.', 'Nummer 31. Es gibt vier Klingeln und nur einen Namen, den man lesen kann: L. Aubry.', 'Number 31. There are four bells and only one name you can read: L. Aubry.', 'surprise', 'montre')],
      a: 'Je me demande', w: 'si', b: 'c’est lui, notre fameux « L. ».', not: ['que', 'quand'],
      tr: n('Ich frage mich, ob er unser berühmter „L.“ ist.', 'I wonder whether he’s our famous “L.”'),
      tip: tip('Je me demande *si* c’est lui', 'Eine Ja/Nein-Frage im Satz: si = ob. Kein est-ce que mehr.', 'A yes/no question inside a sentence: si = whether. No est-ce que any more.'),
      after: [G('Tiens, la porte n’est même pas fermée. Comme si quelqu’un devait rentrer.', 'Sieh an, die Tür ist nicht mal zu. Als ob jemand nach Hause kommen sollte.', 'Look, the door isn’t even shut. As if somebody was due home.', 'surprise')],
    },
    {
      do: 'hear',
      shot: { set: 'palier', cast: [{ who: 'gus', x: 300 }] },
      line: G('J’ai cherché partout : on vient réparer un ascenseur qui n’existe pas.', 'Ich habe überall gesucht: Wir wollen einen Aufzug reparieren, den es nicht gibt.', 'I’ve looked everywhere: we’ve come to repair a lift that doesn’t exist.', 'panique'),
      ok: n('In diesem Haus gibt es gar keinen Aufzug.', 'There is no lift in this building.'),
      not: [n('Der Aufzug ist schon repariert worden.', 'The lift has already been repaired.'), n('Er hat den Schlüssel für den Aufzug vergessen.', 'He’s forgotten the key to the lift.')],
      after: [
        G('C’est le moment le plus gênant de ma carrière d’inspecteur.', 'Das ist der peinlichste Moment meiner Laufbahn als Prüfer.', 'This is the most awkward moment of my career as an inspector.', 'fatigue'),
        V('Elle a commencé il y a une heure.', 'Sie hat vor einer Stunde angefangen.', 'It began an hour ago.'),
      ],
    },
    {
      do: 'build',
      goal: n('Mach ihm Mut: Es sind nur drei Stockwerke.', 'Encourage him: it’s only three floors.'),
      fr: 'Courage, il n’y a que trois étages.', extra: ['pas', 'seulement'], alt: ['Il n’y a que trois étages, courage !'],
      tip: tip('il *n’*y a *que* trois étages', 'ne … que = nur. Das ist keine Verneinung.', 'ne … que = only. It isn’t a negation.'),
      after: [G('Si je tombe avant le dernier palier, tu gardes ma casquette.', 'Wenn ich vor dem letzten Treppenabsatz umfalle, behältst du meine Mütze.', 'If I collapse before the last landing, you keep my cap.', 'fatigue')],
    },
    {
      do: 'write', obj: 'lettre',
      lines: [V('Attends. J’ai retourné la photo d’Odile. Il y a un service, au dos.', 'Warte. Ich habe Odiles Foto umgedreht. Hinten steht eine Bitte.', 'Wait. I turned Odile’s photo over. There’s a favour on the back.')],
      line: O('Dites-lui qu’il a le droit de ne plus m’attendre.', 'Sagen Sie ihm, dass er nicht mehr auf mich warten muss.', 'Tell him he’s allowed to stop waiting for me.', 'emu'),
      extra: ['pas', 'l’attendre'],
      tip: tip('de *ne plus* m’attendre', 'Vor einem Infinitiv bleiben ne und plus zusammen.', 'Before an infinitive, ne and plus stay together.'),
      after: [G('Et c’est nous qui devons monter lui dire ça ? Avec ces casquettes ?', 'Und wir sollen hochgehen und ihm das sagen? Mit diesen Mützen?', 'And we’re the ones who have to go up and tell him that? In these caps?', 'emu')],
    },
    {
      do: 'find', obj: null,
      shot: { set: 'peintre', cast: [{ who: 'gus', x: 330 }] },
      ask: G('Il y a quelqu’un ? …Personne. Qu’est-ce qui te frappe, ici ?', 'Ist jemand da? … Niemand. Was fällt dir hier auf?', 'Anybody home? …Nobody. What strikes you in here?', 'surprise', 'reflechit'),
      ok: 'tableaux',
      miss: {
        fenetre: G('La vue ? Elle est belle. Mais regarde ce qu’il y a autour.', 'Die Aussicht? Schön. Aber sieh dir an, was drumherum hängt.', 'The view? Lovely. But look at what’s hanging around it.', 'neutre'),
        theiere: G('Deux tasses pour un seul homme. Je note.', 'Zwei Tassen für einen einzigen Mann. Das merke ich mir.', 'Two cups for one man. I’m making a note.', 'malice'),
        chevalet: G('Pas de visage… Moi, je dormirais mal. Et les autres ?', 'Kein Gesicht … Da würde ich schlecht schlafen. Und die anderen?', 'No face… I’d sleep badly. And the others?', 'panique'),
      },
      after: [
        G('Partout la même femme, et pas une seule fois son visage.', 'Überall dieselbe Frau, und nicht ein einziges Mal ihr Gesicht.', 'The same woman everywhere, and not once her face.', 'surprise'),
        G('Un modèle qui ne se retourne jamais, c’est quand même gênant.', 'Ein Modell, das sich nie umdreht, ist schon ein bisschen unangenehm.', 'A model who never turns round, that’s a bit awkward.', 'malice'),
      ],
    },
    {
      do: 'say', shot: CHEZ_LUI,
      lines: [U('Si vous cherchez l’ascenseur, on l’a promis en 1968.', 'Falls Sie den Aufzug suchen: Der wurde 1968 versprochen.', 'If you’re looking for the lift, it was promised in 1968.', 'malice', 'salut')],
      goal: n('Er hat euch ertappt. Gib es zu und sag, wer euch schickt.', 'He’s caught you out. Admit it and say who sent you.'),
      options: [
        { ...t('En fait, c’est Odile qui nous envoie.', 'Eigentlich schickt uns Odile.', 'Actually, it’s Odile who sent us.'), ok: true, re: [U('Odile. …Ça faisait longtemps que quelqu’un d’autre n’avait pas dit ce nom.', 'Odile. … Diesen Namen hat schon lange niemand mehr außer mir gesagt.', 'Odile. …It’s been a long time since anyone but me said that name.', 'emu')] },
        { ...t('Pas du tout, on vérifie les escaliers.', 'Keineswegs, wir prüfen die Treppen.', 'Not at all, we’re checking the stairs.'), re: [U('Ils sont au même endroit depuis 1890. Autre chose ?', 'Die sind seit 1890 an derselben Stelle. Sonst noch etwas?', 'They’ve been in the same place since 1890. Anything else?', 'malice')] },
        { ...t('Vous l’avez deviné tout de suite, pour l’ascenseur ?', 'Haben Sie das mit dem Aufzug gleich erraten?', 'Did you guess about the lift right away?'), re: [U('Votre collègue respire comme quelqu’un qui n’a jamais vu un escalier.', 'Ihr Kollege atmet wie jemand, der noch nie eine Treppe gesehen hat.', 'Your colleague breathes like someone who has never seen a staircase.', 'malice')] },
      ],
      after: [
        U('Asseyez-vous donc. Je vous proposerais bien un café, mais je n’en ai jamais eu.', 'Setzen Sie sich doch. Ich würde Ihnen gern Kaffee anbieten, aber ich hatte noch nie welchen.', 'Do sit down. I’d offer you a coffee, but I’ve never had any.', 'joie'),
        G('Cinquante ans à cinq minutes du Mistral, et jamais un café !', 'Fünfzig Jahre fünf Minuten vom Mistral, und nie ein Kaffee!', 'Fifty years five minutes from the Mistral, and never a coffee!', 'surprise'),
      ],
    },
    {
      do: 'free', talk: ['lucien-6b', 0],
      lines: [U('J’aimerais bien savoir à qui j’ai l’honneur.', 'Ich wüsste gern, mit wem ich die Ehre habe.', 'I’d very much like to know whom I have the honour of meeting.', 'neutre', 'reflechit')],
      goal: n('Stell dich vor und erklär, was dich mit Odile verbindet.', 'Introduce yourself and explain what connects you with Odile.'),
      help: t('Je viens d’emménager dans la maison où elle habitait.', 'Ich bin gerade in das Haus gezogen, in dem sie gewohnt hat.', 'I’ve just moved into the house where she used to live.'), extra: ['que'],
      ...entend(day6, 'lucien-6', 0),
    },
    {
      do: 'free', talk: ['lucien-6b', 1], shot: TABLEAUX,
      lines: [U('Regardez-les tranquillement. Qu’est-ce que vous diriez de cette femme ?', 'Sehen Sie sie sich in Ruhe an. Was würden Sie über diese Frau sagen?', 'Take your time looking at them. What would you say about this woman?', 'fier', 'montre')],
      goal: n('Beschreib sie und sag, was du vermutest.', 'Describe her and say what you suspect.'),
      help: t('On dirait qu’elle est toujours en train de partir.', 'Es sieht aus, als wäre sie immer gerade dabei zu gehen.', 'It looks as if she’s always about to leave.'), extra: ['partie'],
      ...entend(day6, 'lucien-6', 1),
    },
    {
      do: 'free', talk: ['lucien-6b', 2], shot: CHEZ_LUI,
      lines: [U('Et maintenant ? Qu’est-ce qu’elle est devenue ?', 'Und jetzt? Was ist aus ihr geworden?', 'And now? What has become of her?', 'emu')],
      goal: n('Erzähl ihm, was du über ihr Leben weißt.', 'Tell him what you know about her life.'),
      help: t('Elle a quitté la maison il y a trois ans, sans rien dire.', 'Sie hat das Haus vor drei Jahren verlassen, ohne etwas zu sagen.', 'She left the house three years ago without a word.'), extra: ['depuis'],
      ...entend(day6, 'lucien-6', 2),
    },
    {
      do: 'choice', key: 'attente',
      lines: [U('Vous tournez cette photo dans vos mains depuis que vous êtes là. Il y a un message, n’est-ce pas ?', 'Sie drehen dieses Foto in den Händen, seit Sie hier sind. Es gibt eine Nachricht, nicht wahr?', 'You’ve been turning that photo over in your hands since you got here. There’s a message, isn’t there?', 'emu')],
      ask: n('Odile bittet dich: Er soll nicht mehr warten. Richtest du es ihm aus?', 'Odile asks you: he should stop waiting. Do you pass it on?'),
      options: [
        { id: 'dire', ...t('Elle voudrait que vous arrêtiez de l’attendre.', 'Sie möchte, dass Sie aufhören, auf sie zu warten.', 'She’d like you to stop waiting for her.'), re: [U('Elle a toujours donné des ordres par écrit. Pour qu’on ne puisse pas répondre.', 'Befehle hat sie schon immer schriftlich gegeben. Damit man nicht antworten kann.', 'She always gave her orders in writing. So that you couldn’t answer back.', 'emu')] },
        { id: 'garder', ...t('Oui, mais ce n’est pas le bon jour.', 'Ja, aber heute ist nicht der richtige Tag.', 'Yes, but today isn’t the day for it.'), re: [U('Alors gardez-le. J’ai appris à ne pas ouvrir les lettres trop vite.', 'Dann behalten Sie sie. Ich habe gelernt, Briefe nicht zu schnell zu öffnen.', 'Then keep it. I’ve learned not to open letters too quickly.', 'malice')] },
      ],
    },
    pareil(day6, 'clue'),
    pareil(day6, 'bet'),
  ],
  hook: U('Elle avait dit : « Je reviens dans cinq minutes. » Asseyez-vous, elle est un peu en retard.', 'Sie hatte gesagt: „Ich bin in fünf Minuten zurück.“ Setzen Sie sich, sie ist ein bisschen spät dran.', 'She had said: “I’ll be back in five minutes.” Sit down, she’s running a little late.', 'emu', 'salut'),
};
