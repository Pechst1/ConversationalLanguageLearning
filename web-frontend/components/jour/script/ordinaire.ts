/**
 * The days after the story: a short scene, the learner's own words and the next rule, a talk with
 * whoever is there, and then Romy's true story. They go round; the news and the exercises are new every day.
 */
import { ENTRE } from '../carnet';
import type { Day, Native, Say, SetId, Step, T, Who } from '../types';
import { C, G, L, M, N, X, n, t } from './dire';

/** One turn of the talk after the exercises: the question, what to do, one thing to say, and what is said to it where nobody can answer live. */
type Tour = [question: Say, goal: Native, help: T, re: Say, extra?: string[]];
/** Anything that is a sentence at all: the live answer (`talks.json`) reads what it means. */
const PHRASE = /\b(je|tu|on|nous|vous|ils?|elles?|oui|non|c'est|avec|les?|la|une?|des?|mon|ma|mes|rien|pas)\b|\b[jldnm]'/;

type Petit = { title: T; day: T; set: SetId; who: Who; /** who else is there */ avec?: Who; dit: Say[]; apres: Say; /** where the talk is in `talks.json` */ cle: string; parle: [Tour, Tour, Tour]; pardon: Say; demain: Say };

const mistral = t('Au Mistral', 'Im Mistral', 'At the Mistral');
const PETITS: Petit[] = [
  {
    title: t('L’idée de Gus', 'Die Idee von Gus', 'Gus’s idea'), day: mistral, set: 'mistral', who: 'gus', avec: 'margaux',
    dit: [
      G('J’ai une idée. Elle est énorme !', 'Ich habe eine Idee. Sie ist riesig!', 'I have an idea. It’s huge!', 'malice', 'signature'),
      X('Ta dernière idée a coûté deux chaises.', 'Deine letzte Idee hat zwei Stühle gekostet.', 'Your last idea cost us two chairs.', 'fatigue'),
      G('Aide-moi d’abord avec les mots.', 'Hilf mir erst mal mit den Wörtern.', 'First help me with the words.', 'fier'),
    ],
    apres: G('Parfait ! Et mon idée… je l’ai oubliée.', 'Perfekt! Und meine Idee … die habe ich vergessen.', 'Perfect! And my idea… I’ve forgotten it.', 'surprise', 'oups'),
    cle: 'gus-6', pardon: G('Hein ? En français, s’il te plaît !', 'Hä? Auf Französisch, bitte!', 'Huh? In French, please!', 'surprise'),
    parle: [
      [G('Dis-moi : ton café idéal, il est comment ?', 'Sag mal: Wie ist dein ideales Café?', 'Tell me: what’s your ideal café like?', 'malice'), n('Beschreib Gus dein ideales Café.', 'Describe your ideal café to Gus.'), t('Il y a de la musique et des gâteaux.', 'Es gibt Musik und Kuchen.', 'There’s music and there are cakes.'), G('J’adore. Je note tout sur ma main.', 'Ich liebe es. Ich schreibe alles auf meine Hand.', 'I love it. I’m writing it all on my hand.', 'joie'), ['avait']],
      [G('Et on mange quoi, chez toi ?', 'Und was isst man bei dir?', 'And what do people eat at your place?', 'joie'), n('Was gibt es bei dir zu essen?', 'What’s on your menu?'), t('On mange des crêpes au chocolat.', 'Man isst Crêpes mit Schokolade.', 'You eat chocolate crêpes.'), G('J’ai faim, maintenant. C’est ta faute.', 'Jetzt habe ich Hunger. Deine Schuld.', 'Now I’m hungry. That’s your fault.', 'malice'), ['mangent']],
      [G('Et moi, je fais quoi dans ton café ?', 'Und ich, was mache ich in deinem Café?', 'And me, what do I do in your café?', 'fier'), n('Gib Gus eine Arbeit.', 'Give Gus a job.'), t('Toi, tu laves les verres.', 'Du spülst die Gläser.', 'You wash the glasses.'), G('Moi ? Je pensais plutôt au directeur.', 'Ich? Ich dachte eher an den Direktor.', 'Me? I was thinking more of the manager.', 'surprise', 'oups'), ['lave']],
    ],
    demain: G('Demain, j’ai une autre idée !', 'Morgen habe ich eine andere Idee!', 'Tomorrow I’ll have another idea!', 'malice'),
  },
  {
    title: t('Un poème très court', 'Ein sehr kurzes Gedicht', 'A very short poem'), day: mistral, set: 'mistral', who: 'marin', avec: 'margaux',
    dit: [
      N('J’ai écrit un poème. Il a un seul mot.', 'Ich habe ein Gedicht geschrieben. Es hat ein einziges Wort.', 'I wrote a poem. It has one word.', 'fier'),
      X('Je l’aime déjà.', 'Ich mag es jetzt schon.', 'I like it already.', 'malice'),
      N('Il me faut plus de mots. Tu en as ?', 'Ich brauche mehr Wörter. Hast du welche?', 'I need more words. Do you have any?', 'emu'),
    ],
    apres: N('Merci. Mon poème a deux mots, maintenant.', 'Danke. Mein Gedicht hat jetzt zwei Wörter.', 'Thank you. My poem has two words now.', 'joie'),
    cle: 'marin-7', pardon: N('C’est beau. Mais en français ?', 'Das klingt schön. Aber auf Französisch?', 'That sounds lovely. But in French?', 'surprise'),
    parle: [
      [N('Pour mon poème : qu’est-ce que tu aimes, le matin ?', 'Für mein Gedicht: Was magst du am Morgen?', 'For my poem: what do you like in the morning?', 'emu'), n('Sag Marin, was du am Morgen magst.', 'Tell Marin what you like in the morning.'), t('J’aime le silence et le café.', 'Ich mag die Stille und den Kaffee.', 'I like the silence and the coffee.'), N('C’est beau. Je pleure un peu, c’est normal.', 'Das ist schön. Ich weine ein bisschen, das ist normal.', 'That’s beautiful. I’m crying a little, it’s normal.', 'emu'), ['aimes']],
      [N('Et qu’est-ce que tu n’aimes pas du tout ?', 'Und was magst du überhaupt nicht?', 'And what don’t you like at all?', 'neutre', 'reflechit'), n('Was magst du gar nicht?', 'What do you really dislike?'), t('Je n’aime pas les lundis.', 'Ich mag keine Montage.', 'I don’t like Mondays.'), N('Je vais l’écrire tout petit, alors.', 'Dann schreibe ich es ganz klein.', 'I’ll write it very small, then.', 'malice'), ['aime']],
      [N('Le dernier mot est pour quelqu’un. Tu penses à qui ?', 'Das letzte Wort ist für jemanden. An wen denkst du?', 'The last word is for somebody. Who are you thinking of?', 'emu'), n('Sag ihm, an wen du denkst.', 'Tell him who you’re thinking of.'), t('Je pense à ma grand-mère.', 'Ich denke an meine Großmutter.', 'I’m thinking of my grandmother.'), N('Cette personne a de la chance.', 'Diese Person hat Glück.', 'That person is lucky.', 'emu'), ['mon']],
    ],
    demain: N('Demain, le troisième mot. Peut-être.', 'Morgen das dritte Wort. Vielleicht.', 'Tomorrow, the third word. Maybe.', 'malice'),
  },
  {
    title: t('Lila à l’école', 'Lila in der Schule', 'Lila goes to school'), day: mistral, set: 'mistral', who: 'lila', avec: 'gus',
    dit: [
      L('Aujourd’hui, c’est toi qui fais le cours !', 'Heute hältst du den Unterricht!', 'Today you’re giving the lesson!', 'joie', 'signature'),
      G('Et moi, je suis le directeur.', 'Und ich bin der Direktor.', 'And I’m the headmaster.', 'fier'),
      L('Toi, tu ranges les chaises. On commence !', 'Du räumst die Stühle auf. Wir fangen an!', 'You put the chairs away. Let’s begin!', 'malice'),
    ],
    apres: L('Tu as tout. Moi, j’ai eu deux sur vingt.', 'Du kannst alles. Ich hatte zwei von zwanzig Punkten.', 'You know it all. I got two out of twenty.', 'surprise', 'bravo'),
    cle: 'lila-8', pardon: L('Tu triches ! En français !', 'Du schummelst! Auf Französisch!', 'You’re cheating! In French!', 'malice'),
    parle: [
      [L('Et toi, à l’école, tu étais comment ?', 'Und du, wie warst du in der Schule?', 'And you, what were you like at school?', 'malice'), n('Erzähl Lila, wie du in der Schule warst.', 'Tell Lila what you were like at school.'), t('J’étais très calme.', 'Ich war sehr ruhig.', 'I was very quiet.'), L('Moi, je dessinais sur les tables.', 'Ich habe auf die Tische gemalt.', 'I used to draw on the tables.', 'malice'), ['suis']],
      [L('Et le meilleur prof, il faisait quoi ?', 'Und der beste Lehrer, was hat der gemacht?', 'And the best teacher, what did they do?', 'joie'), n('Erzähl von einem guten Lehrer.', 'Tell her about a good teacher.'), t('Il racontait des histoires.', 'Er hat Geschichten erzählt.', 'He used to tell stories.'), L('Le mien dormait. Surtout le lundi.', 'Meiner hat geschlafen. Vor allem montags.', 'Mine used to sleep. Mostly on Mondays.', 'surprise'), ['raconte']],
      [L('Et maintenant, tu veux apprendre quoi ?', 'Und was willst du jetzt lernen?', 'And now, what do you want to learn?', 'joie'), n('Was willst du noch lernen?', 'What else do you want to learn?'), t('Je veux apprendre à cuisiner.', 'Ich will kochen lernen.', 'I want to learn to cook.'), L('Bonne idée. On commence demain !', 'Gute Idee. Wir fangen morgen an!', 'Good idea. We start tomorrow!', 'joie', 'bravo'), ['apprends']],
    ],
    demain: L('Demain, je révise. Promis !', 'Morgen lerne ich. Versprochen!', 'Tomorrow I’ll study. Promise!', 'joie'),
  },
  {
    title: t('La machine fait grève', 'Die Maschine streikt', 'The machine is on strike'), day: mistral, set: 'mistral', who: 'margaux', avec: 'gus',
    dit: [
      X('La machine à café fait grève.', 'Die Kaffeemaschine streikt.', 'The coffee machine is on strike.', 'fatigue'),
      G('Je la comprends. Moi, le lundi…', 'Ich verstehe sie. Ich, montags …', 'I understand her. Me, on Mondays…', 'malice'),
      X('Toi, c’est toute la semaine. Bon, on travaille !', 'Bei dir ist das die ganze Woche. Also, an die Arbeit!', 'With you it’s all week. Right, let’s work!', 'malice'),
    ],
    apres: X('Écoute ! Elle marche. Elle t’attendait.', 'Hör mal! Sie läuft. Sie hat auf dich gewartet.', 'Listen! It works. It was waiting for you.', 'joie'),
    cle: 'margaux-9', pardon: X('En français. Même avec des fautes.', 'Auf Französisch. Auch mit Fehlern.', 'In French. Mistakes are fine.', 'neutre'),
    parle: [
      [X('Assieds-toi. Ta semaine, c’était comment ?', 'Setz dich. Wie war deine Woche?', 'Sit down. How was your week?', 'neutre'), n('Erzähl Margaux von deiner Woche.', 'Tell Margaux about your week.'), t('J’ai beaucoup travaillé.', 'Ich habe viel gearbeitet.', 'I worked a lot.'), X('Et tu es encore debout. Bravo.', 'Und du stehst noch. Bravo.', 'And you’re still standing. Well done.', 'malice'), ['travailler']],
      [X('Il y a eu quelque chose de bien, quand même ?', 'Gab es trotzdem etwas Schönes?', 'Was there something good, all the same?', 'neutre'), n('Was war schön diese Woche?', 'What was good this week?'), t('J’ai vu une amie hier.', 'Ich habe gestern eine Freundin gesehen.', 'I saw a friend yesterday.'), X('Voilà. Le reste, on l’oublie.', 'Na also. Den Rest vergessen wir.', 'There. Let’s forget the rest.', 'joie'), ['vois']],
      [X('Et ce week-end ?', 'Und am Wochenende?', 'And this weekend?', 'neutre'), n('Was machst du am Wochenende?', 'What are you doing this weekend?'), t('Je vais dormir très tard.', 'Ich werde sehr lange schlafen.', 'I’m going to sleep very late.'), X('Excellent projet. Je te garde une table.', 'Ausgezeichneter Plan. Ich halte dir einen Tisch frei.', 'Excellent plan. I’ll keep a table for you.', 'malice'), ['vas']],
    ],
    demain: X('Demain, il y a du café. Si elle veut.', 'Morgen gibt es Kaffee. Wenn sie will.', 'Tomorrow there’s coffee. If she feels like it.', 'malice'),
  },
  {
    title: t('Napoléon écoute', 'Napoléon hört zu', 'Napoléon is listening'), day: t('Au lac', 'Am See', 'By the lake'), set: 'lac', who: 'marchand',
    dit: [
      M('Napoléon ne mange plus. Il écoute.', 'Napoléon frisst nicht mehr. Er hört zu.', 'Napoléon has stopped eating. He’s listening.', 'surprise'),
      M('Parlez-lui français. Il est difficile.', 'Sprechen Sie Französisch mit ihm. Er ist anspruchsvoll.', 'Speak French to him. He’s hard to please.', 'neutre'),
    ],
    apres: M('Il a tout mangé ! Il aime votre accent.', 'Er hat alles gefressen! Er mag Ihren Akzent.', 'He ate everything! He likes your accent.', 'joie'),
    cle: 'marchand-10', pardon: M('Pardon ? En français, s’il vous plaît.', 'Wie bitte? Auf Französisch, bitte.', 'Pardon? In French, please.', 'neutre'),
    parle: [
      [M('Dites-moi, vous venez d’où ?', 'Sagen Sie, woher kommen Sie?', 'Tell me, where do you come from?', 'neutre'), n('Sag ihm, woher du kommst.', 'Tell him where you come from.'), t('Je viens d’une petite ville.', 'Ich komme aus einer kleinen Stadt.', 'I come from a small town.'), M('Napoléon vient de l’autre côté du lac.', 'Napoléon kommt von der anderen Seite des Sees.', 'Napoléon comes from the other side of the lake.', 'fier'), ['viennent']],
      [M('C’est comment, là-bas ?', 'Wie ist es dort?', 'What is it like there?', 'neutre', 'reflechit'), n('Beschreib ihm den Ort.', 'Describe the place to him.'), t('C’est calme et il y a un parc.', 'Es ist ruhig, und es gibt einen Park.', 'It’s quiet and there’s a park.'), M('Et les canards ? Personne ne parle des canards.', 'Und die Enten? Niemand spricht von den Enten.', 'And the ducks? Nobody ever mentions the ducks.', 'surprise'), ['était']],
      [M('Et qu’est-ce qui vous manque, ici ?', 'Und was fehlt Ihnen hier?', 'And what do you miss, here?', 'emu'), n('Sag ihm, was dir hier fehlt.', 'Tell him what you miss here.'), t('Le pain de mon père me manque.', 'Das Brot meines Vaters fehlt mir.', 'I miss my father’s bread.'), M('Je comprends. Prenez un croissant. Il aide.', 'Das verstehe ich. Nehmen Sie ein Croissant. Es hilft.', 'I understand. Have a croissant. It helps.', 'emu'), ['manques']],
    ],
    demain: M('Revenez demain. Il vous attend.', 'Kommen Sie morgen wieder. Er wartet auf Sie.', 'Come back tomorrow. He’ll be waiting for you.', 'joie'),
  },
  {
    title: t('Les comptes de Camille', 'Camilles Abrechnung', 'Camille’s accounts'), day: mistral, set: 'mistral', who: 'camille', avec: 'margaux',
    dit: [
      C('Aujourd’hui, je compte les mots, pas les euros.', 'Heute zähle ich Wörter, keine Euros.', 'Today I count words, not euros.', 'malice'),
      X('Enfin des comptes honnêtes !', 'Endlich eine ehrliche Abrechnung!', 'Honest accounts at last!', 'malice'),
      C('Vous avez des dettes ? On va voir.', 'Haben Sie Schulden? Das sehen wir gleich.', 'Do you have debts? We’ll see.', 'neutre'),
    ],
    apres: C('Zéro dette. C’est rare !', 'Null Schulden. Das ist selten!', 'No debts. That’s rare!', 'joie'),
    cle: 'camille-11', pardon: C('Je ne comprends pas. En français, s’il vous plaît.', 'Ich verstehe nicht. Auf Französisch, bitte.', 'I don’t understand. In French, please.', 'neutre'),
    parle: [
      [C('Une question de chiffres : vous vous levez à quelle heure ?', 'Eine Frage zu Zahlen: Um wie viel Uhr stehen Sie auf?', 'A question about numbers: what time do you get up?', 'neutre'), n('Sag, wann du aufstehst.', 'Say when you get up.'), t('Je me lève à sept heures.', 'Ich stehe um sieben Uhr auf.', 'I get up at seven.'), C('Moi, à cinq heures. Le café est froid, mais il est à moi.', 'Ich um fünf. Der Kaffee ist kalt, aber er gehört mir.', 'Me, at five. The coffee is cold, but it’s mine.', 'fatigue'), ['levez']],
      [C('Et après, vous faites quoi ?', 'Und was machen Sie danach?', 'And then what do you do?', 'neutre'), n('Erzähl von deinem Morgen.', 'Talk about your morning.'), t('Je prends un café et je pars.', 'Ich trinke einen Kaffee und gehe los.', 'I have a coffee and leave.'), C('C’est efficace. J’aime bien.', 'Das ist effizient. Das gefällt mir.', 'That’s efficient. I like it.', 'joie'), ['prend']],
      [C('Et le soir, vous dormez assez ?', 'Und abends, schlafen Sie genug?', 'And in the evening, do you sleep enough?', 'neutre'), n('Schläfst du genug? Sag die Wahrheit.', 'Do you sleep enough? Be honest.'), t('Non, je me couche trop tard.', 'Nein, ich gehe zu spät ins Bett.', 'No, I go to bed too late.'), C('Je note : une dette de sommeil. Comme moi.', 'Ich notiere: Schlafschulden. Wie bei mir.', 'I’m noting: a sleep debt. Same as me.', 'malice'), ['couchez']],
    ],
    demain: C('Demain, on compte encore. J’aime ça.', 'Morgen zählen wir wieder. Ich mag das.', 'Tomorrow we count again. I like it.', 'malice'),
  },
  {
    title: t('Le grand ménage', 'Der große Hausputz', 'The big clean'), day: mistral, set: 'mistral', who: 'margaux', avec: 'gus',
    dit: [
      X('On nettoie ! Moi le comptoir, toi les mots.', 'Wir putzen! Ich die Theke, du die Wörter.', 'We’re cleaning! Me the counter, you the words.', 'joie'),
      G('Et moi, je garde la chaise.', 'Und ich bewache den Stuhl.', 'And I’ll guard the chair.', 'fier'),
    ],
    apres: X('Tout est propre. Sauf Gus.', 'Alles ist sauber. Außer Gus.', 'Everything is clean. Except Gus.', 'malice', 'bravo'),
    cle: 'margaux-12', pardon: X('En français. Même avec des fautes.', 'Auf Französisch. Auch mit Fehlern.', 'In French. Mistakes are fine.', 'neutre'),
    parle: [
      [X('Et chez toi, qui fait le ménage ?', 'Und bei dir, wer putzt da?', 'And at your place, who does the cleaning?', 'malice'), n('Sag Margaux, wer bei dir putzt.', 'Tell Margaux who cleans at your place.'), t('C’est moi, le dimanche.', 'Ich, am Sonntag.', 'I do, on Sundays.'), X('Hm. Je vais demander à tes voisins.', 'Hm. Ich frage mal deine Nachbarn.', 'Hm. I’ll ask your neighbours.', 'malice'), ['toi']],
      [X('Et la cuisine ? Tu sais faire quoi ?', 'Und Kochen? Was kannst du machen?', 'And cooking? What can you make?', 'neutre'), n('Was kannst du kochen?', 'What can you cook?'), t('Je sais faire une bonne soupe.', 'Ich kann eine gute Suppe kochen.', 'I can make a good soup.'), X('Gus a entendu. C’est trop tard.', 'Gus hat es gehört. Zu spät.', 'Gus heard that. It’s too late.', 'surprise'), ['sait']],
      [X('Alors, tu nous invites quand ?', 'Also, wann lädst du uns ein?', 'So, when are you inviting us?', 'malice'), n('Lad sie ein. Oder rede dich heraus.', 'Invite them. Or find an excuse.'), t('Venez samedi soir !', 'Kommt am Samstagabend!', 'Come on Saturday evening!'), X('On apporte le pain. Et Gus, malheureusement.', 'Wir bringen Brot mit. Und Gus, leider.', 'We’ll bring bread. And Gus, unfortunately.', 'joie'), ['viens']],
    ],
    demain: X('Demain, ce sera encore sale. Reviens !', 'Morgen ist es wieder schmutzig. Komm wieder!', 'Tomorrow it’ll be dirty again. Come back!', 'joie'),
  },
];

const at = (who: Who, x: number) => (who === 'margaux' ? { who, x: 480, behind: true } : { who, x });

function jour({ title, day, set, who, avec, dit, apres, cle, parle, pardon, demain }: Petit, n: number): Day {
  const cast = set === 'lac' ? [{ who, x: 360 }] : [at(who, avec === 'margaux' ? 320 : who === 'margaux' ? 480 : 290), ...(avec ? [at(avec, who === 'margaux' ? 320 : 440)] : [])];
  const shot = { set, cast };
  const causerie = parle.map(([question, goal, help, re, extra], i): Step => ({
    do: 'free', talk: [cle, i], follow: i > 0, shot, lines: [question], goal, help, extra, hears: [{ id: 'phrase', kw: PHRASE, ok: true, lines: [re] }], other: [pardon],
  }));
  const steps: Step[] = [{ do: 'lines', shot, lines: dit }, { do: 'prep', coach: who }, { do: 'lines', shot, lines: [apres] }, ...causerie, { do: 'nouvelle' }];
  return { n, day, title, cover: { shot, line: dit[0] }, learn: { rules: [], words: [] }, steps, end: shot, hook: demain };
}

/** One of each, for the recordings and the tests. */
export const ORDINAIRES: Day[] = PETITS.map((p, i) => jour(p, ENTRE + 1 + i));
const faits = new Map<number, Day>();
/** Always the same object for the same day: the screen starts a day again when it gets another one. */
export const ordinaire = (n: number): Day => {
  const day = faits.get(n) ?? jour(PETITS[(n - ENTRE - 1) % PETITS.length], n);
  faits.set(n, day);
  return day;
};
