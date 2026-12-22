// «Pourquoi Odile est partie»: five connected days, written by hand (2026-12-22).
//
// One question runs through all five: why did Odile leave in April 2023?
// One deadline: M. Marchand signs the building away on Wednesday at ten.
// Every day the learner wants one thing from one person, and can fail to get it. A day that is won
// is worth one more minute with M. Marchand on Wednesday.
//
// Everything a character says about the plot is written here. The judge (judge.js) only decides
// which of the listed intents the learner's sentence means; it never invents a fact.
//
// A line is say(who, fr, de, en); cap() is the narrator. Lines addressed to Toi never agree
// («Tu le savais ?»), so they are right for every player.

export const say = (who, fr, de, en, more) => ({ who, fr, de, en, ...more });
export const cap = (fr, de, en, more) => ({ who: 'recit', fr, de, en, ...more });
const M = (...a) => say('margaux', ...a);
const H = (...a) => say('marchand', ...a);
const L = (...a) => say('lila', ...a);
const G = (...a) => say('gus', ...a);
const N = (...a) => say('marin', ...a);
const C = (...a) => say('camille', ...a);
const B = (...a) => say('bastien', ...a);

export const NAMES = {
  margaux: 'Margaux', marchand: 'M. Marchand', lila: 'Lila', gus: 'Gus', marin: 'Marin',
  camille: 'Camille', bastien: 'Bastien Roux', odile: 'Odile', toi: 'Toi',
};

/** The cards of the case board. `doc` draws the thing itself, `img` crops a panel. */
export const CLUES = {
  feu: { t: 'Le feu', fr: '14 mars 2023, 23 h', de: 'Das Feuer begann bei Odile.', en: 'The fire started at Odile’s.', hand: 'J’ai oublié. Encore.' },
  calendrier: { t: 'Le calendrier', fr: 'Tous les dimanches : M.', de: 'Wer ist M.?', en: 'Who is M.?', hand: 'Tous les dimanches : M.' },
  depart: { t: 'Le départ', fr: 'Avril 2023', de: 'Odile geht. Niemand weiß, warum.', en: 'Odile leaves. Nobody knows why.', hand: 'Pourquoi ?' },
  page: { t: 'La page coupée', fr: '13 mars 2023', de: 'Jemand hat den Rest abgeschnitten.', en: 'Someone cut off the rest.', hand: 'M. m’a demandé…' },
  ticket46: { t: 'Le 46', fr: 'Un ticket de bus, un dimanche', de: 'Margaux hat es aufgehoben.', en: 'Margaux kept it.', hand: '46' },
  cle: { t: 'La clé neuve', fr: 'Elle n’a jamais servi', de: 'M. Marchand hat sie für Odile machen lassen.', en: 'M. Marchand had it made for Odile.', hand: 'Odile, 4e étage' },
  photo: { t: 'Le lac', fr: 'Une photo d’Odile', de: 'M. ist Monsieur Marchand.', en: 'M. is Monsieur Marchand.', img: 'd2-photo', hand: 'Dimanche. M. rit. Enfin.' },
  lettre: { t: 'L’enveloppe', fr: 'Margaux la garde', de: 'Sie ist für dich. Noch nicht.', en: 'It is for you. Not yet.', hand: 'Pour toi. Quand tu parleras français.' },
  oui: { t: 'La réponse', fr: 'Sous l’encre', de: 'Sie hat das Wort durchgestrichen.', en: 'She crossed the word out.', hand: 'oui' },
};

// ---------------------------------------------------------------------------------------------
// The conversations
// ---------------------------------------------------------------------------------------------

/** What makes someone say «tu» to a person they should call «vous». */
const TU = /\b(tu|toi|te|ton|ta|tes)\b|\bt'(as|es|ai|a)\b/;

export const TALKS = {
  // ----- samedi: Margaux
  margaux: {
    who: 'margaux', img: 'd1-margaux', turns: 5, clock: 'gus',
    goal: { fr: 'Fais parler Margaux de la page, avant l’arrivée de Gus.',
      de: 'Bring Margaux dazu, über die Seite zu reden, bevor Gus kommt.',
      en: 'Get Margaux to talk about the page before Gus arrives.' },
    open: [M('C’est fermé.', 'Es ist geschlossen.', 'We’re closed.'),
      M('Bon. Un café ?', 'Na gut. Einen Kaffee?', 'Fine. A coffee?')],
    objects: { ticket: { label: 'Le ticket de caisse', lines: [
      cap('Tu poses le ticket sur le zinc. Six heures douze.', 'Du legst den Bon auf den Tresen. Sechs Uhr zwölf.', 'You put the receipt on the counter. Twelve past six.'),
      M('…Où tu as trouvé ça ?', '…Wo hast du das gefunden?', '…Where did you find that?', { img: 'd1-margaux-touchee' })] } },
    situation: 'Early morning in the closed café. Margaux, the owner, late fifties, dry, uses very few words, says tu. '
      + 'On 6 December at 6:12 she went up and cut a page out of the notebook of Odile, the learner’s dead grandmother. '
      + 'She promised Odile that a certain man would never know what the page says. She will not say his name.',
    secret: 'Never reveal in "line": who the man is, what the page says, that she has the page.',
    win: (c) => c.score >= 2 && c.used >= 2,
    hint: cap('(Elle t’écoute quand tu parles d’Odile, pas de la page.)', '(Sie hört zu, wenn du von Odile sprichst, nicht von der Seite.)', '(She listens when you talk about Odile, not about the page.)'),
    intents: [
      { id: 'promesse', score: 1, desc: 'promises to keep it secret, to tell nobody, says it stays between us, says she can trust me',
        kw: [/\b(promet|promis|jure)/, /secret/, /entre nous/, /(dis|dirai|parle|parlerai|dire) (rien|pas|a personne)/, /personne ne/, /confiance/],
        lines: [M('Tu as déjà gardé le 31 mars pour toi.', 'Den 31. März hast du schon für dich behalten.', 'You already kept the 31st of March to yourself.'),
          cap('Elle s’en souvient. Elle a arrêté d’essuyer.', 'Sie erinnert sich. Sie hat aufgehört abzutrocknen.', 'She remembers. She has stopped drying.')] },
      { id: 'grandmere', score: 1, desc: 'says Odile is my grandmother, that I want to understand / know her, that I need to know, that it matters to me, that I miss her',
        kw: [/grand.?mere/, /comprendre/, /(je veux|j'aimerais|je voudrais|besoin de) savoir/, /connai(tre|ssais)/, /ma famille/, /pour (elle|odile|moi)\b/, /important/],
        lines: [M('« Je veux comprendre. » Elle disait ça aussi.', '„Ich will verstehen.“ Das hat sie auch immer gesagt.', '“I want to understand.” She used to say that too.'),
          M('Elle avait ta tête, quand elle disait ça.', 'Sie hatte dabei deinen Gesichtsausdruck.', 'She had your face when she said it.')] },
      { id: 'merci', score: 1, desc: 'thanks Margaux, or says she protected Odile, was a good friend, comforts her, says I am not angry',
        kw: [/merci/, /protege/, /(bonne|vraie) amie/, /pas (en colere|fache)/, /tu l'(as )?aim/, /pardon/, /desole/],
        lines: [cap('Elle ne répond pas tout de suite.', 'Sie antwortet nicht sofort.', 'She doesn’t answer at once.'),
          M('C’est la première fois qu’on me dit ça.', 'Das sagt mir zum ersten Mal jemand.', 'Nobody has ever said that to me.')] },
      { id: 'accuse', score: 1, needs: (c) => c.shown.ticket, desc: 'says she cut / took / stole the page, that it was her, that she was up there',
        kw: [/c'(est|etait) toi/, /tu (as|a|es) (pris|coupe|vole|monte|cache|alle)/, /tu l'as (prise|pris|coupe|cache)/, /tu avais/],
        lines: [M('Six heures douze. Évidemment.', 'Sechs Uhr zwölf. Natürlich.', 'Twelve past six. Of course.'),
          M('Je fais un crème, le matin. Pour elle. Par habitude.', 'Morgens mache ich einen Crème. Für sie. Aus Gewohnheit.', 'I make a crème in the morning. For her. Out of habit.')],
        otherwise: [M('Quelle page ?', 'Welche Seite?', 'What page?'),
          cap('Tu n’as rien pour le prouver. Pas encore.', 'Du hast keinen Beweis. Noch nicht.', 'You have no proof. Not yet.')] },
      { id: 'page', score: 0, desc: 'asks about the notebook or the page: where it is, who cut it, says a page is missing',
        kw: [/page/, /carnet/, /cahier/, /coupe/, /manque/],
        lines: [M('Les vieux carnets, ça perd ses pages.', 'Alte Notizbücher verlieren ihre Seiten.', 'Old notebooks lose their pages.'),
          cap('Elle essuie un verre. Il est déjà sec.', 'Sie trocknet ein Glas ab. Es ist schon trocken.', 'She dries a glass. It is already dry.')],
        again: [M('Tu insistes.', 'Du lässt nicht locker.', 'You don’t give up.')] },
      { id: 'heure', score: 1, needs: (c) => c.shown.ticket, desc: 'mentions 6:12, six o’clock, the receipt, that the café opens at seven, the morning after the party',
        kw: [/six heures/, /6 ?h/, /6:12/, /ticket/, /ouvre a/, /sept heures/, /7 ?h/, /lendemain/, /(le )?6 decembre/],
        lines: [M('Tu sais lire l’heure. Bravo.', 'Du kannst die Uhr lesen. Bravo.', 'You can tell the time. Well done.'),
          cap('Mais elle regarde ses mains.', 'Aber sie schaut auf ihre Hände.', 'But she is looking at her hands.')],
        otherwise: [M('À sept heures, j’ouvre. Et là, il est sept heures quarante.', 'Um sieben mache ich auf. Und jetzt ist es sieben Uhr vierzig.', 'I open at seven. And it’s now seven forty.')] },
      { id: 'quiM', score: 0, desc: 'asks who M. is, or who asked Odile something, or what happened on 13 March',
        kw: [/qui est m\b/, /c'est qui/, /\bm\. ?\?/, /13 mars/, /treize mars/, /a demande/, /qui a/],
        lines: [M('« M. », c’est une lettre. Il y en a vingt-six.', '„M.“ ist ein Buchstabe. Davon gibt es sechsundzwanzig.', '“M.” is a letter. There are twenty-six of them.')] },
      { id: 'vente', score: 0, desc: 'talks about the sale, Marchand, the notice on the door, the café closing, Wednesday',
        kw: [/vend/, /vente/, /marchand/, /mercredi/, /ferm(e|er)/, /hotel/, /affiche/, /31 mars/, /bail/],
        lines: [M('J’ai lu la porte. C’est ma porte.', 'Ich habe die Tür gelesen. Es ist meine Tür.', 'I’ve read the door. It’s my door.')] },
      { id: 'colere', score: -1, desc: 'shouts, threatens, insults her, calls her a liar, orders her to tell the truth',
        kw: [/ment(i|eu|s)/, /la verite/, /police/, /parle !/, /dis.?(le|moi) !/, /honte/],
        lines: [M('J’ai menti trois ans. J’ai de l’entraînement.', 'Ich habe drei Jahre gelogen. Ich bin in Übung.', 'I lied for three years. I’m in practice.')] },
      { id: 'cafe', score: 0, desc: 'accepts or orders a coffee or drink, small talk, greeting, how are you',
        kw: [/\bcafe\b/, /creme/, /s'il te plait/, /bonjour/, /salut/, /ca va/, /^oui\b/, /volontiers/, /avec plaisir/],
        lines: [cap('Elle pose un café devant toi.', 'Sie stellt dir einen Kaffee hin.', 'She puts a coffee in front of you.'),
          M('Trois euros vingt. Et tu n’es pas là pour le café.', 'Drei Euro zwanzig. Und du bist nicht wegen des Kaffees hier.', 'Three euros twenty. And you’re not here for the coffee.')],
        again: [M('Bois. Et parle.', 'Trink. Und rede.', 'Drink. And talk.')] },
    ],
    other: [M('Hm. Et la vraie question ?', 'Hm. Und die eigentliche Frage?', 'Hm. And the real question?'),
      M('Tu tournes autour du verre.', 'Du redest um den heißen Brei herum.', 'You’re going round in circles.')],
    lost: [M('Doucement. Redis.', 'Langsam. Noch mal.', 'Slowly. Say it again.')],
  },

  // ----- dimanche: M. Marchand
  marchand: {
    who: 'marchand', img: 'd2-bus', turns: 6, clock: 'bus', vous: true,
    goal: { fr: 'Fais parler M. Marchand d’Odile, avant le parc zoologique.',
      de: 'Bring Monsieur Marchand dazu, von Odile zu erzählen, bevor er am Zoo aussteigt.',
      en: 'Get Monsieur Marchand to talk about Odile before he gets off at the zoo.' },
    open: [H('Cette place est prise.', 'Dieser Platz ist besetzt.', 'This seat is taken.'),
      cap('Sur la place, il y a le petit sac.', 'Auf dem Platz liegt die kleine Tüte.', 'The little bag is on the seat.')],
    situation: 'On the 46 bus, Sunday morning. M. Marchand, 74, landlord, formal, says vous, dry and lonely. '
      + 'For six years he and Odile, the learner’s grandmother, took this bus every Sunday to the lake with two croissants. He still does it alone, with two croissants. '
      + 'On 13 March 2023 he asked her a question; three weeks later she left without answering. He is selling the building on Wednesday.',
    secret: 'Never reveal in "line": what he asked her on 13 March, the key, that he loved her.',
    win: (c) => c.score >= 3,
    hint: cap('(Il regarde le sac. Il y a deux croissants dedans.)', '(Er schaut auf die Tüte. Darin sind zwei Croissants.)', '(He is looking at the bag. There are two croissants in it.)'),
    tu: { test: TU, lines: [H('« Tu » ? On a gardé les vaches ensemble ?', '„Du“? Haben wir zusammen Kühe gehütet?', '“Tu”? Did we herd cows together?'),
      cap('(Avec M. Marchand, on dit « vous ».)', '(Zu Monsieur Marchand sagt man „vous“.)', '(With Monsieur Marchand it’s “vous”.)')] },
    intents: [
      { id: 'croissants', score: 1, desc: 'asks about the bag or the croissants, why two, who the second one is for',
        kw: [/croissant/, /\bsac\b/, /pour qui/, /deux\b/, /boulangerie/],
        lines: [H('Un pour moi.', 'Eins für mich.', 'One for me.'),
          H('L’autre, c’est une habitude.', 'Das andere ist eine Gewohnheit.', 'The other one is a habit.')] },
      { id: 'place', score: 1, desc: 'politely asks to sit down, apologises for disturbing, polite greeting asking permission',
        kw: [/asseoir/, /assoir/, /je peux/, /puis.?je/, /place/, /excusez/, /derange/, /permettez/],
        lines: [cap('Il prend le sac sur ses genoux.', 'Er nimmt die Tüte auf den Schoß.', 'He takes the bag on his knees.'),
          H('Asseyez-vous. Mais ne touchez pas au sac.', 'Setzen Sie sich. Aber fassen Sie die Tüte nicht an.', 'Sit down. But don’t touch the bag.')],
        again: [H('Vous êtes déjà sur la place.', 'Sie sitzen doch schon.', 'You’re already in the seat.')] },
      { id: 'odile', score: 1, desc: 'asks whether he knew Odile / my grandmother, how, or says I am her grandchild, asks what she was like',
        kw: [/odile/, /grand.?mere/, /connaiss/, /connu/],
        lines: [H('Six ans de dimanches. Oui, je crois que je la connaissais.', 'Sechs Jahre voller Sonntage. Ja, ich glaube, ich kannte sie.', 'Six years of Sundays. Yes, I believe I knew her.')],
        again: [H('Elle prenait la fenêtre. Je n’ai jamais eu la fenêtre.', 'Sie nahm immer den Fensterplatz. Ich hatte nie das Fenster.', 'She took the window. I never got the window.')] },
      { id: 'manque', score: 1, desc: 'shows sympathy: asks if he misses her, says it must be hard, says sorry, says I miss her too',
        kw: [/manque/, /triste/, /desole/, /difficile/, /\bdur\b/, /seul\b/, /aim(iez|ez|ait)/],
        lines: [H('Le dimanche, surtout.', 'Sonntags vor allem.', 'On Sundays, mostly.'),
          cap('Il regarde par la fenêtre. Il a la fenêtre, maintenant.', 'Er schaut aus dem Fenster. Den Fensterplatz hat er jetzt.', 'He looks out of the window. He has the window now.')] },
      { id: 'dimanche', score: 1, desc: 'asks what he does on Sundays, where he is going, where they went together, talks about the lake or the park or line 46',
        kw: [/dimanche/, /ou allez/, /vous allez/, /\blac\b/, /parc/, /ensemble/, /46/, /\bbus\b/],
        lines: [H('Au lac. Il y a un banc. Il est vert.', 'Zum See. Da steht eine Bank. Sie ist grün.', 'To the lake. There’s a bench. It’s green.'),
          H('Elle disait qu’il était bleu.', 'Sie sagte, sie sei blau.', 'She used to say it was blue.')] },
      { id: 'mars', score: 1, needs: (c) => c.score >= 1, desc: 'asks about 13 March, what he asked her, whether he is M., what happened between them, why she left',
        kw: [/13 mars/, /treize mars/, /demande/, /question/, /pourquoi elle est part/, /elle est partie ?\?/, /pourquoi est.?elle/, /vous etes m\b/],
        lines: [cap('Sa main se ferme sur les clés.', 'Seine Hand schließt sich um die Schlüssel.', 'His hand closes on the keys.'),
          H('Je lui ai posé une question. Une seule.', 'Ich habe ihr eine Frage gestellt. Eine einzige.', 'I asked her one question. Only one.')],
        otherwise: [H('On ne se connaît pas assez pour cette question.', 'Für diese Frage kennen wir uns nicht gut genug.', 'We don’t know each other well enough for that question.')] },
      { id: 'vente', score: -1, desc: 'asks him not to sell, asks why he sells, talks about the café, Solvel, Wednesday, the notary or money',
        kw: [/vend/, /vente/, /mistral/, /solvel/, /mercredi/, /notaire/, /signe/, /immeuble/, /argent/, /margaux/],
        lines: [H('Le dimanche, je ne vends rien.', 'Sonntags verkaufe ich nichts.', 'On Sundays I sell nothing.'),
          H('Pour les affaires, voyez Camille.', 'Fürs Geschäftliche wenden Sie sich an Camille.', 'For business, see Camille.')],
        again: [H('Vous insistez. C’est de famille.', 'Sie sind hartnäckig. Das liegt in der Familie.', 'You insist. It runs in the family.')] },
      { id: 'accuse', score: -1, desc: 'accuses him: it is his fault, he chased her away, he is a bad man',
        kw: [/votre faute/, /a cause de vous/, /chasse/, /mechant/, /honte/, /c'est vous qui/],
        lines: [cap('Il ne se défend pas.', 'Er verteidigt sich nicht.', 'He doesn’t defend himself.'),
          H('Vous aussi, vous le pensez.', 'Sie denken das also auch.', 'So you think so too.')] },
      { id: 'temps', score: 0, desc: 'small talk: weather, cold, hello, how are you, Christmas',
        kw: [/bonjour/, /froid/, /\btemps\b/, /soleil/, /neige/, /ca va/, /allez.?vous bien/, /comment allez/, /noel/],
        lines: [H('Il fait froid. C’est décembre. Autre chose ?', 'Es ist kalt. Es ist Dezember. Sonst noch etwas?', 'It’s cold. It’s December. Anything else?')] },
    ],
    other: [H('C’est une conversation, ou un formulaire ?', 'Ist das ein Gespräch oder ein Formular?', 'Is this a conversation or a form?'),
      H('Hm. Le bus est long.', 'Hm. Die Busfahrt ist lang.', 'Hm. It’s a long bus ride.')],
    lost: [H('Articulez. Je suis vieux, pas sourd.', 'Sprechen Sie deutlich. Ich bin alt, nicht taub.', 'Speak clearly. I’m old, not deaf.')],
  },

  // ----- lundi: occuper Margaux
  bavarde: {
    who: 'margaux', img: 'd3-bar', turns: 5, clock: 'mots', need: 45, mid: { at: 22, img: 'd3-bar-2' },
    goal: { fr: 'Occupe Margaux. Gus a besoin de 45 secondes.',
      de: 'Lenk Margaux ab. Gus braucht 45 Sekunden. Jedes neue Wort ist eine Sekunde. Stellst du ihr eine Frage, redet sie: plus 10.',
      en: 'Keep Margaux busy. Gus needs 45 seconds. Every new word is one second. Ask her a question and she talks: plus 10.' },
    open: [M('Tu ne dis jamais bonsoir et tu dis bonsoir. Qu’est-ce qui se passe ?', 'Du sagst nie Guten Abend, und jetzt sagst du Guten Abend. Was ist los?', 'You never say good evening, and now you say good evening. What’s going on?')],
    situation: 'Evening in the café. Margaux, the owner, dry, few words, says tu, leans on the counter. The learner is chatting to distract her while Gus, unseen, '
      + 'searches the till behind her. The learner may tell any story, true or not. She answers what was actually said: curious, teasing, sceptical. She does not know about Gus.',
    secret: 'Never let her notice Gus. Never mention the page or the envelope.',
    danger: { test: /\bgus\b|caisse|tiroir|\bpage\b|derriere|boite/, cost: 10, lines: [
      M('Pourquoi tu parles de ça ?', 'Warum redest du davon?', 'Why bring that up?'),
      cap('Elle commence à se retourner. Gus ne respire plus.', 'Sie beginnt sich umzudrehen. Gus hält den Atem an.', 'She starts to turn round. Gus has stopped breathing.')] },
    intents: [
      { id: 'elle', desc: 'asks what Margaux did before the café, about her past job or how she came to own the bar',
        kw: [/\b(tu|toi)\b.*\?/, /avant le mistral/, /ta vie/, /tu as deja/, /\bmer\b/, /amour/, /vacances/],
        lines: [M('Moi ? J’étais coiffeuse. Trois semaines.', 'Ich? Ich war Friseurin. Drei Wochen lang.', 'Me? I was a hairdresser. For three weeks.'),
          M('Les gens parlent trop. Alors j’ai acheté un bar.', 'Die Leute reden zu viel. Also habe ich eine Bar gekauft.', 'People talk too much. So I bought a bar.')],
        again: [M('J’ai vu la mer une fois. Elle était fermée.', 'Ich habe einmal das Meer gesehen. Es war geschlossen.', 'I saw the sea once. It was closed.')] },
      { id: 'histoire', desc: 'tells a story about what happened to me: bus, rain, yesterday, a dream, my job, a mishap',
        kw: [/hier/, /ce matin/, /j'ai (rate|perdu|vu|trouve|mange|fait|reve)/, /et puis/, /d'abord/, /ensuite/, /\bbus\b/, /pluie|plu\b/],
        lines: [M('Et après ?', 'Und dann?', 'And then?'),
          cap('Elle pose son verre. Elle veut la fin.', 'Sie stellt ihr Glas ab. Sie will das Ende hören.', 'She puts her glass down. She wants the ending.')],
        again: [M('C’est faux. Mais c’est bien raconté.', 'Das stimmt nicht. Aber es ist gut erzählt.', 'That’s not true. But it’s well told.')] },
      { id: 'boire', desc: 'orders a drink, asks for a recommendation, talks about food, wine, coffee, cooking',
        kw: [/\bvin\b/, /cafe/, /\bbiere\b/, /verre/, /manger/, /cuisine/, /soupe/, /rhum/, /boire/],
        lines: [M('Le vin blanc est froid. Comme Marchand.', 'Der Weißwein ist kalt. Wie Marchand.', 'The white wine is cold. Like Marchand.')],
        again: [M('Tu as toujours soif, ce soir.', 'Du hast heute Abend ständig Durst.', 'You’re always thirsty tonight.')] },
      { id: 'amis', desc: 'talks about Lila, Berlin, Marin, Romy, friends, the neighbourhood',
        kw: [/lila/, /berlin/, /marin/, /romy/, /ami/, /quartier/],
        lines: [M('Lila part le 8. Marin pleure depuis le 13. Il prend de l’avance.', 'Lila fährt am 8. Marin weint seit dem 13. Er arbeitet vor.', 'Lila leaves on the 8th. Marin has been crying since the 13th. He’s ahead of schedule.')] },
      { id: 'odile', desc: 'talks about Odile, my grandmother, memories',
        kw: [/odile/, /grand.?mere/],
        lines: [M('Elle chantait faux. Tous les matins. Le quartier se levait plus tôt.', 'Sie sang falsch. Jeden Morgen. Das Viertel stand früher auf.', 'She sang out of tune. Every morning. The whole quarter got up earlier.')] },
      { id: 'noel', desc: 'talks about Christmas, presents, winter, weather, snow',
        kw: [/noel/, /cadeau/, /neige/, /froid/, /hiver/, /reveillon/],
        lines: [M('À Noël, j’offre des verres. Vides.', 'Zu Weihnachten verschenke ich Gläser. Leere.', 'At Christmas I give people glasses. Empty ones.')] },
      { id: 'compliment', desc: 'pays Margaux or the café a compliment',
        kw: [/\bbeau\b|\bbelle\b/, /j'aime (bien )?(ton|ta|tes|le|ce)/, /magnifique/, /cheveux/, /super/],
        lines: [M('Tu veux de l’argent ?', 'Willst du Geld?', 'Do you want money?')] },
    ],
    other: [M('Ah bon.', 'Ach so.', 'Is that so.'), M('Continue. C’est presque intéressant.', 'Weiter. Das ist fast interessant.', 'Go on. It’s almost interesting.'),
      M('Et tu me racontes ça pourquoi ?', 'Und warum erzählst du mir das?', 'And why are you telling me this?')],
    lost: [M('Pardon ? En français.', 'Wie bitte? Auf Französisch.', 'Sorry? In French.')],
  },

  // ----- mardi: Camille
  camille: {
    who: 'camille', img: 'd4-camille', turns: 5, clock: 'lampe', vous: true,
    goal: { fr: 'Obtiens cinq minutes avec M. Marchand, demain, avant la signature.',
      de: 'Hol dir fünf Minuten mit Monsieur Marchand, morgen, vor der Unterschrift.',
      en: 'Get five minutes with Monsieur Marchand tomorrow, before he signs.' },
    open: [C('Mon grand-père dort. Il signe demain.', 'Mein Großvater schläft. Er unterschreibt morgen.', 'My grandfather is asleep. He signs tomorrow.'),
      C('Donnez-moi une bonne raison de le réveiller.', 'Geben Sie mir einen guten Grund, ihn zu wecken.', 'Give me one good reason to wake him.')],
    objects: { page: { label: 'La page d’Odile', lines: [
      cap('Tu lui montres la page, de loin.', 'Du zeigst ihm die Seite, aus der Entfernung.', 'You show him the page, from a distance.'),
      C('C’est l’écriture d’Odile. Et ça dit quoi ?', 'Das ist Odiles Schrift. Und was steht da?', 'That’s Odile’s handwriting. And what does it say?')] } },
    situation: 'Night, on the second-floor landing. Camille, about thirty, M. Marchand’s grandson, urban planner, precise, polite, says vous, guards his door. '
      + 'The sale would pay for a flat without stairs. The learner has a page proving that Odile wanted to say yes to M. Marchand and left because she was losing her memory. '
      + 'Camille respects arguments and honesty, dislikes pressure.',
    secret: 'Never reveal in "line": that his grandfather sleeps on a camp bed in the office.',
    win: (c) => c.score >= 3,
    hint: cap('(Il ne veut pas de chiffres. Il veut savoir ce que ça change pour son grand-père.)', '(Er will keine Zahlen. Er will wissen, was es für seinen Großvater ändert.)', '(He doesn’t want numbers. He wants to know what it changes for his grandfather.)'),
    tu: { test: TU, lines: [C('On se tutoie, maintenant ?', 'Duzen wir uns jetzt?', 'Are we on “tu” terms now?'),
      cap('(Avec Camille, c’est encore « vous ».)', '(Mit Camille ist es noch „vous“.)', '(With Camille it’s still “vous”.)')] },
    intents: [
      { id: 'oui', score: 2, desc: 'says Odile’s answer was yes, she wanted to live with him, she loved him, he believes it was no and is wrong',
        kw: [/c'(est|etait) oui/, /(voulai[st]|allai[st]|a) (dire|dit|repondre|repondu) oui/, /elle l'aimait/, /aimait/, /vivre (avec|chez)/, /il croit/, /il pense/, /il se trompe/],
        lines: [cap('Camille ne dit rien. La lampe fait un petit bruit.', 'Camille sagt nichts. Die Lampe summt leise.', 'Camille says nothing. The lamp hums.'),
          C('Il m’a parlé de cette question. Une fois. En trois ans.', 'Er hat mir von dieser Frage erzählt. Ein Mal. In drei Jahren.', 'He told me about that question. Once. In three years.')] },
      { id: 'oubli', score: 1, desc: 'says Odile was ill, was forgetting, was losing her memory, was ashamed or afraid',
        kw: [/oubli/, /malade/, /memoire/, /honte/, /peur/],
        lines: [C('Et elle ne lui a rien dit.', 'Und sie hat ihm nichts gesagt.', 'And she never told him.'),
          C('C’est exactement ce que lui ferait.', 'Genau das würde er auch tun.', 'It’s exactly what he would do.')] },
      { id: 'page', score: 1, desc: 'says there is a page / letter / message from Odile for him, she wrote something to or about him',
        kw: [/page/, /lettre/, /ecrit/, /carnet/, /message/, /mot d'odile/, /trouve/],
        lines: [C('Odile a écrit quelque chose sur lui ?', 'Odile hat etwas über ihn geschrieben?', 'Odile wrote something about him?'),
          cap('Son bras descend un peu.', 'Sein Arm sinkt ein wenig.', 'His arm comes down a little.')] },
      { id: 'secret', score: 1, desc: 'says I cannot tell you what it is, it is for him only, it is private, trust me',
        kw: [/peux pas (vous )?(le )?(dire|expliquer)/, /(c'est|juste|que) pour lui/, /seulement (a )?lui/, /prive/, /confiance/, /secret/, /croyez/],
        lines: [C('Vous me demandez de vous croire. Sans un chiffre.', 'Sie verlangen, dass ich Ihnen glaube. Ohne eine einzige Zahl.', 'You’re asking me to believe you. Without a single number.'),
          C('…C’est honnête, au moins.', '…Das ist wenigstens ehrlich.', '…That’s honest, at least.')] },
      { id: 'lui', score: 1, desc: 'cares about the grandfather: he is sad, alone, tired, deserves to know, will regret it, it is important for him',
        kw: [/triste/, /seul/, /fatigue/, /regrett/, /important/, /merite/, /pour votre grand/, /heureux/, /il (va|dort|mange)/],
        lines: [C('Vous croyez que je ne le vois pas ?', 'Glauben Sie, ich sehe das nicht?', 'Do you think I don’t see it?'),
          C('Il met deux tasses, le matin. Deux.', 'Morgens stellt er zwei Tassen hin. Zwei.', 'He puts out two cups in the morning. Two.')] },
      { id: 'enfance', score: 1, desc: 'talks about the café as a place that matters, people, memories, Camille’s hot chocolate as a child',
        kw: [/mistral/, /cafe/, /chocolat/, /margaux/, /quartier/, /enfan(t|ce)/, /souvenir/],
        lines: [C('Un café, ça se trouve ailleurs.', 'Ein Café findet man auch anderswo.', 'You can find a café anywhere.'),
          C('…J’y buvais un chocolat, le mercredi. Ce n’est pas un argument.', '…Mittwochs habe ich dort Kakao getrunken. Das ist kein Argument.', '…I used to have hot chocolate there on Wednesdays. That’s not an argument.')] },
      { id: 'argent', score: 0, desc: 'argues about money, the price, Solvel, the building, selling is wrong',
        kw: [/argent/, /euro/, /solvel/, /vend/, /vente/, /immeuble/, /prix/, /hotel/, /signe/],
        lines: [C('La façade : quatre cent mille euros. Vous les avez ?', 'Die Fassade: vierhunderttausend Euro. Haben Sie die?', 'The façade: four hundred thousand euros. Do you have it?')],
        again: [C('Avec les chiffres, vous perdez. Essayez autre chose.', 'Mit Zahlen verlieren Sie. Versuchen Sie etwas anderes.', 'On numbers you lose. Try something else.')] },
      { id: 'minutes', score: 0, desc: 'asks for five minutes / to see him / to talk to him, without giving a reason',
        kw: [/minute/, /parler (avec|a) (lui|votre)/, /lui parler/, /le voir/, /s'il vous plait/, /ouvrez/],
        lines: [C('Cinq minutes pour lui dire quoi ?', 'Fünf Minuten, um ihm was zu sagen?', 'Five minutes to tell him what?')],
        again: [C('« S’il vous plaît », c’est poli. Ce n’est pas une raison.', '„Bitte“ ist höflich. Ein Grund ist es nicht.', '“Please” is polite. It isn’t a reason.')] },
      { id: 'dur', score: -1, desc: 'insults, threatens or accuses Camille of greed or of not caring',
        kw: [/honte/, /egoiste/, /mechant/, /voleur/, /vous mentez/, /police/, /tant pis/],
        lines: [C('Bonne nuit.', 'Gute Nacht.', 'Good night.'),
          cap('Mais il ne ferme pas la porte. Pas encore.', 'Aber er schließt die Tür nicht. Noch nicht.', 'But he doesn’t close the door. Not yet.')] },
    ],
    other: [C('Je comprends les mots. Pas la raison.', 'Ich verstehe die Wörter. Den Grund nicht.', 'I understand the words. Not the reason.'),
      C('Et qu’est-ce que ça change pour lui ?', 'Und was ändert das für ihn?', 'And what does that change for him?')],
    lost: [C('Pardon ? Dites-le autrement.', 'Wie bitte? Sagen Sie es anders.', 'Sorry? Say it another way.')],
  },

  // ----- mercredi: dix heures
  notaire: {
    who: 'marchand', img: 'd5-marchand', turns: 3, clock: 'dix', vous: true, minutes: true,
    goal: { fr: 'Dis-lui pourquoi Odile est partie. Avec tes mots.',
      de: 'Sag ihm, warum Odile gegangen ist. Mit deinen Worten. Drei Dinge muss er verstehen.',
      en: 'Tell him why Odile left. In your own words. There are three things he must understand.' },
    open: [H('Je vous écoute. Vite.', 'Ich höre. Machen Sie schnell.', 'I’m listening. Be quick.')],
    objects: { page: { label: 'La page d’Odile', lines: [
      cap('Il reconnaît l’écriture. Il ne prend pas la page.', 'Er erkennt die Schrift. Er nimmt die Seite nicht.', 'He knows the handwriting. He doesn’t take the page.'),
      H('Non. Je ne peux pas. Dites-moi, vous. Avec vos mots.', 'Nein. Ich kann nicht. Sagen Sie es mir. Mit Ihren Worten.', 'No. I can’t. You tell me. In your own words.', { img: 'd5-marchand-2' })] } },
    situation: 'At the notary’s, M. Marchand, 74, formal, says vous, holds the pen over the deed of sale. He believes Odile left in April 2023 because he had asked her to live with him, and that leaving was her no. '
      + 'The truth, which the learner must tell him: (1) she was losing her memory, (2) she wanted to say yes, (3) she left to spare him, it was not his fault.',
    secret: 'In "line" he may only react and ask; he must never state one of the three facts before the learner has said it.',
    facts: ['oubli', 'oui', 'proteger'],
    win: (c) => c.facts.size >= 3,
    hint: cap('(Il attend une réponse depuis trois ans. Donne-la-lui.)', '(Er wartet seit drei Jahren auf eine Antwort. Gib sie ihm.)', '(He has waited three years for an answer. Give it to him.)'),
    tu: { test: TU, lines: [cap('(« Vous ». Même maintenant.)', '(„Vous“. Auch jetzt.)', '(“Vous”. Even now.)')] },
    events: [
      { at: 2, lines: [B('Monsieur Marchand, il est dix heures.', 'Monsieur Marchand, es ist zehn Uhr.', 'Monsieur Marchand, it’s ten o’clock.'),
        H('Je sais lire l’heure, monsieur.', 'Ich kann die Uhr lesen, mein Herr.', 'I can tell the time, sir.')] },
      { at: 3, if: (s) => s.ally, lines: [M('J’ai promis de me taire. Alors écoutez.', 'Ich habe versprochen zu schweigen. Also hören Sie zu.', 'I promised to keep quiet. So listen.', { img: 'd5-margaux' }),
        cap('Margaux reste près de la porte. Elle te regarde.', 'Margaux bleibt an der Tür stehen. Sie schaut dich an.', 'Margaux stays by the door. She is looking at you.')] },
    ],
    intents: [
      { id: 'oui', fact: true, desc: 'says her answer was yes, she wanted to say yes, she wanted to live with him, she loved him',
        kw: [/c'(est|etait) (un )?oui/, /(voulait|allait|a|avait) (vous )?(dire|dit|repondre|repondu|ecrit) (un )?["«]? ?oui/, /vous aimait/, /elle aimait/, /voulait (vivre|venir|habiter)/, /\boui\b.*(reponse|carnet|page)/, /reponse.*\boui\b/],
        lines: [H('Oui ?', 'Ja?', 'Yes?', { img: 'd5-marchand-2' })],
        next: { oubli: [H('Alors pourquoi partir ?', 'Warum ist sie dann gegangen?', 'Then why leave?')],
          proteger: [H('Et de quoi elle me protégeait ?', 'Und wovor wollte sie mich schützen?', 'And what was she protecting me from?')] } },
      { id: 'oubli', fact: true, desc: 'says she was forgetting, losing her memory, was ill, could not remember names or words',
        kw: [/oubli/, /memoire/, /malade/, /maladie/, /perdait/, /alzheimer/, /ne se souv/, /se rappel/],
        lines: [H('Elle oubliait…', 'Sie vergaß…', 'She was forgetting…', { img: 'd5-marchand-2' }),
          H('Le dimanche, elle me demandait deux fois l’heure. Je pensais qu’elle s’ennuyait.', 'Sonntags hat sie mich zweimal nach der Uhrzeit gefragt. Ich dachte, sie langweilt sich.', 'On Sundays she’d ask me the time twice. I thought she was bored.')],
        next: { oui: [H('Et ma question ? Elle l’a oubliée aussi ?', 'Und meine Frage? Hat sie die auch vergessen?', 'And my question? Did she forget that too?')],
          proteger: [H('Pourquoi elle ne m’a rien dit ? À moi ?', 'Warum hat sie mir nichts gesagt? Mir?', 'Why didn’t she tell me? Me?')] } },
      { id: 'proteger', fact: true, desc: 'says it was not his fault / not because of his question, she wanted to protect or spare him, was ashamed or afraid, did not want him to see it or be sad',
        kw: [/pas (de )?votre (faute|question)/, /pas a cause/, /protege/, /honte/, /peur/, /triste/, /souffr/, /faire du mal/, /voulait pas (que|vous)/, /pour vous\b/, /que vous (voyiez|voyez|voir)/],
        lines: [cap('Il pose la main à plat sur la table.', 'Er legt die Hand flach auf den Tisch.', 'He lays his hand flat on the table.'),
          H('Trois ans, j’ai cherché ce que j’avais fait de mal.', 'Drei Jahre lang habe ich gesucht, was ich falsch gemacht habe.', 'For three years I’ve wondered what I did wrong.', { img: 'd5-marchand-2' })],
        next: { oui: [H('Alors… sa réponse, c’était quoi ?', 'Dann… was war ihre Antwort?', 'Then… what was her answer?')],
          oubli: [H('Mais qu’est-ce qui lui arrivait ?', 'Aber was war mit ihr?', 'But what was happening to her?')] } },
      { id: 'signez', desc: 'asks him not to sign, to wait, talks about the café, the sale, Solvel, money',
        kw: [/sign/, /vend/, /attend/, /mistral/, /cafe/, /solvel/, /immeuble/, /margaux/],
        lines: [H('Tout le monde me parle de murs.', 'Alle reden mit mir über Mauern.', 'Everybody talks to me about walls.'),
          H('Je vous ai demandé pourquoi elle est partie.', 'Ich habe Sie gefragt, warum sie gegangen ist.', 'I asked you why she left.')] },
      { id: 'page', desc: 'says I have found a page, a letter, the notebook, that she wrote something',
        kw: [/page/, /carnet/, /ecrit/, /lettre/, /trouve/, /lisez/],
        lines: [H('Et qu’est-ce qu’elle dit, cette page ?', 'Und was steht auf dieser Seite?', 'And what does this page say?')] },
      { id: 'dimanche', desc: 'mentions the Sundays, the bench, the lake, the croissant, the key, the photo',
        kw: [/dimanche/, /croissant/, /\blac\b/, /banc/, /\bcle\b/, /photo/, /quatrieme/],
        lines: [cap('Ses doigts trouvent la petite clé, sans la regarder.', 'Seine Finger finden den kleinen Schlüssel, ohne hinzusehen.', 'His fingers find the little key without looking.'),
          H('J’y étais. Dites-moi ce que je ne sais pas.', 'Ich war dabei. Sagen Sie mir, was ich nicht weiß.', 'I was there. Tell me what I don’t know.')] },
      { id: 'bonjour', desc: 'greeting, apology, politeness, asks permission',
        kw: [/bonjour/, /excusez/, /pardon/, /desole/, /merci/, /monsieur$/],
        lines: [H('Vous perdez une minute. Pourquoi est-elle partie ?', 'Sie verlieren eine Minute. Warum ist sie gegangen?', 'You’re wasting a minute. Why did she leave?')] },
    ],
    other: [H('Ce n’est pas ma question.', 'Das war nicht meine Frage.', 'That wasn’t my question.'),
      H('Je ne vous suis pas. Pourquoi est-elle partie ?', 'Ich kann Ihnen nicht folgen. Warum ist sie gegangen?', 'I don’t follow. Why did she leave?')],
    lost: [H('Prenez votre temps. Non. Ne le prenez pas.', 'Nehmen Sie sich Zeit. Nein. Lieber nicht.', 'Take your time. No. Don’t.')],
  },
};

// ---------------------------------------------------------------------------------------------
// The five days
// ---------------------------------------------------------------------------------------------

const scene = (img, ...lines) => ({ t: 'scene', img, lines });
const won = (day) => (s) => s.won[day] === true;
const minute = (day) => ({ t: 'minute', day });

export const DAYS = [
  {
    n: 1, day: 'Samedi', date: '19 décembre', title: 'La page qui manque', cover: 'd1-lila',
    teaser: { de: 'Jemand hat eine Seite aus Odiles Notizbuch geschnitten.', en: 'Someone has cut a page out of Odile’s notebook.' },
    steps: [
      { t: 'board', intro: true, add: ['feu', 'calendrier', 'depart'] },
      scene('d1-affiche',
        cap('Samedi, sept heures. Il y a une feuille sur la porte du Mistral.', 'Samstag, sieben Uhr. An der Tür des Mistral hängt ein Blatt.', 'Saturday, seven o’clock. There’s a sheet of paper on the Mistral’s door.')),
      { t: 'doc', img: 'd1-affiche', doc: 'affiche' },
      scene('d1-affiche',
        G('Il vend. Mercredi. Tout l’immeuble !', 'Er verkauft. Am Mittwoch. Das ganze Haus!', 'He’s selling. On Wednesday. The whole building!'),
        N('Le Mistral aussi ?', 'Das Mistral auch?', 'The Mistral too?'),
        G('Surtout le Mistral. Au printemps, ici, c’est un hôtel.', 'Vor allem das Mistral. Im Frühling ist hier ein Hotel.', 'The Mistral most of all. By spring this will be a hotel.'),
        N('On a quatre jours. C’est un signe.', 'Wir haben vier Tage. Das ist ein Zeichen.', 'We’ve got four days. It’s a sign.'),
        G('C’est quatre jours, Marin. C’est tout.', 'Das sind vier Tage, Marin. Mehr nicht.', 'It’s four days, Marin. That’s all.'),
        cap('Ton téléphone sonne. Lila est en haut, chez Odile.', 'Dein Handy klingelt. Lila ist oben, in Odiles Wohnung.', 'Your phone rings. Lila is upstairs, in Odile’s flat.')),
      scene('d1-lila',
        L('Viens voir. Vite.', 'Komm und sieh dir das an. Schnell.', 'Come and look. Quick.'),
        L('Le carnet est tombé. Regarde la fin.', 'Das Notizbuch ist runtergefallen. Schau dir das Ende an.', 'The notebook fell. Look at the end.')),
      { t: 'doc', img: 'd1-carnet', doc: 'coupee' },
      scene('d1-carnet',
        L('Et après, rien. Quelqu’un a coupé la page.', 'Und danach nichts. Jemand hat die Seite herausgeschnitten.', 'And then nothing. Someone cut the page out.'),
        L('Et il y avait ça, dedans.', 'Und das hier lag darin.', 'And this was inside.')),
      { t: 'look', img: 'd1-carnet', doc: 'caisse',
        ask: { fr: 'Qui a coupé la page ? Touche ce qui le montre.', de: 'Wer hat die Seite herausgeschnitten? Tippe auf das, was es verrät.', en: 'Who cut the page out? Tap the thing that gives it away.' },
        spots: {
          nom: [L('Oui, ça vient d’en bas. Mais tout le monde va au Mistral.', 'Ja, das ist von unten. Aber ins Mistral geht jeder.', 'Yes, it’s from downstairs. But everyone goes to the Mistral.')],
          date: [L('Le 6 décembre. Le lendemain de la fête. Et l’heure ?', 'Der 6. Dezember. Der Tag nach dem Fest. Und die Uhrzeit?', 'The 6th of December. The day after the party. And the time?')],
          creme: [L('Un crème… C’était le café d’Odile.', 'Ein Crème… Das war Odiles Kaffee.', 'A crème… That was Odile’s coffee.')],
          heure: [L('Six heures douze. Et le Mistral ouvre à quelle heure ?', 'Sechs Uhr zwölf. Und wann macht das Mistral auf?', 'Twelve past six. And what time does the Mistral open?'),
            L('À sept heures. C’est sur la porte.', 'Um sieben. Es steht an der Tür.', 'At seven. It’s on the door.')],
        }, ok: 'heure' },
      scene('d1-lila',
        L('À six heures, il y a une seule personne au Mistral.', 'Um sechs ist im Mistral nur ein einziger Mensch.', 'At six there’s only one person in the Mistral.'),
        L('Margaux.', 'Margaux.', 'Margaux.'),
        L('Vas-y. Elle ne parle jamais devant Gus, et Gus arrive à huit heures.', 'Geh hin. Vor Gus redet sie nie, und Gus kommt um acht.', 'Go on. She never talks in front of Gus, and Gus gets there at eight.')),
      { t: 'talk', id: 'margaux' },
      { t: 'when', if: won(1), then: [
        scene('d1-margaux-touchee',
          M('Oui. C’est moi.', 'Ja. Ich war’s.', 'Yes. It was me.'),
          M('Elle m’a fait promettre. Lui, il ne doit jamais savoir.', 'Sie hat mir ein Versprechen abgenommen. Er darf es nie erfahren.', 'She made me promise. He must never know.'),
          cap('Lui ? Elle n’a pas dit qui.', 'Er? Sie hat nicht gesagt, wer.', 'He? She didn’t say who.'),
          M('Je ne dis pas son nom. J’ai promis.', 'Den Namen sage ich nicht. Ich habe es versprochen.', 'I won’t say his name. I promised.')),
        scene('d1-ticket',
          cap('Elle enlève un petit papier du mur et le pose devant toi.', 'Sie nimmt ein kleines Papier von der Wand und legt es vor dich hin.', 'She takes a scrap of paper off the wall and puts it in front of you.'),
          M('Mais personne ne m’a demandé de cacher un ticket de bus.', 'Aber niemand hat mich gebeten, ein Busticket zu verstecken.', 'But nobody asked me to hide a bus ticket.')),
      ], else: [
        scene('d1-gus',
          G('Margaux ! Un double ! C’est la guerre !', 'Margaux! Einen Doppelten! Es ist Krieg!', 'Margaux! A double! This is war!'),
          M('Voilà le client.', 'Da ist die Kundschaft.', 'Here’s the customer.'),
          cap('C’est fini. Elle a repris son verre.', 'Es ist vorbei. Sie hat wieder nach ihrem Glas gegriffen.', 'It’s over. She has picked up her glass again.')),
        scene('d1-ticket',
          cap('Mais derrière la caisse, à côté d’une photo d’Odile, il y a un ticket.', 'Aber hinter der Kasse, neben einem Foto von Odile, hängt ein Ticket.', 'But behind the till, next to a photo of Odile, there’s a ticket.')),
      ] },
      { t: 'doc', img: 'd1-ticket', doc: 'bus' },
      { t: 'board', add: ['page', 'ticket46'], link: ['page', 'feu'],
        ask: { fr: 'Deux dates se touchent. Relie-les.', de: 'Zwei Daten liegen direkt nebeneinander. Verbinde die Karten.', en: 'Two dates are right next to each other. Link the cards.' },
        says: [L('Le 13 mars. Et le feu, c’est le 14. La veille !', 'Der 13. März. Und das Feuer war am 14. Am Tag davor!', 'The 13th of March. And the fire was the 14th. The day before!'),
          L('M. lui demande quelque chose. Trois semaines après, elle part.', 'M. fragt sie etwas. Drei Wochen später geht sie.', 'M. asks her something. Three weeks later, she leaves.')],
        wrong: L('Non… Regarde les dates.', 'Nein… Schau auf die Daten.', 'No… Look at the dates.') },
      { t: 'bet', id: 'demande', ask: { fr: 'Le 13 mars, qu’est-ce que M. a demandé à Odile ?', de: 'Was hat M. am 13. März von Odile gewollt?', en: 'On 13 March, what did M. ask Odile?' },
        options: [['argent', 'De l’argent', 'Geld', 'For money'], ['vendre', 'De vendre son appartement', 'Ihre Wohnung zu verkaufen', 'To sell her flat'],
          ['vivre', 'De vivre avec lui', 'Mit ihm zu leben', 'To live with him'], ['mentir', 'De mentir pour lui', 'Für ihn zu lügen', 'To lie for him']] },
      minute(1),
      { t: 'phrases' },
      { t: 'prep', why: { fr: 'Demain : le bus 46. Et quelqu’un à qui on dit « vous ».', de: 'Morgen: der Bus 46. Und jemand, den man siezt.', en: 'Tomorrow: the 46 bus. And someone you call “vous”.' },
        items: [
          ['Je peux m’asseoir ici ?', 'Kann ich mich hier hinsetzen?', 'Can I sit here?'],
          ['Vous connaissiez ma grand-mère ?', 'Kannten Sie meine Großmutter?', 'Did you know my grandmother?'],
          ['C’est pour qui, ce sac ?', 'Für wen ist diese Tüte?', 'Who is this bag for?'],
          ['Elle vous manque ?', 'Fehlt sie Ihnen?', 'Do you miss her?', { de: 'Wie im Deutschen: „Sie fehlt Ihnen.“ Die Person, die fehlt, ist das Subjekt.', en: 'The person who is missed is the subject: “she is missing to you”.' }],
          ['Qu’est-ce que vous lui avez demandé ?', 'Was haben Sie sie gefragt?', 'What did you ask her?', { de: 'demander à quelqu’un: darum „lui“, nicht „la“.', en: 'demander à quelqu’un: so “lui”, not “la”.' }],
        ] },
      { t: 'end', img: 'd2-arret', line: cap('Demain, c’est dimanche. Le 46 part de la gare de l’Est à dix heures.', 'Morgen ist Sonntag. Der 46er fährt um zehn an der Gare de l’Est ab.', 'Tomorrow is Sunday. The 46 leaves Gare de l’Est at ten.') },
    ],
  },
  {
    n: 2, day: 'Dimanche', date: '20 décembre', title: 'Le 46', cover: 'd2-arret',
    teaser: { de: 'Wer fuhr jeden Sonntag mit Odile im Bus?', en: 'Who rode the bus with Odile every Sunday?' },
    steps: [
      scene('d2-arret',
        cap('Dimanche, dix heures. Gare de l’Est.', 'Sonntag, zehn Uhr. Gare de l’Est.', 'Sunday, ten o’clock. Gare de l’Est.'),
        cap('À l’arrêt du 46, il y a une seule personne.', 'An der Haltestelle des 46ers steht nur ein Mensch.', 'There’s only one person at the 46 stop.'),
        cap('Monsieur Marchand. L’homme qui vend tout mercredi.', 'Monsieur Marchand. Der Mann, der am Mittwoch alles verkauft.', 'Monsieur Marchand. The man who sells everything on Wednesday.'),
        cap('Il a un petit sac de la boulangerie. Il le tient comme un oiseau.', 'Er hat eine kleine Bäckertüte. Er hält sie wie einen Vogel.', 'He has a little bakery bag. He holds it like a bird.'),
        cap('Il monte. Tu montes aussi.', 'Er steigt ein. Du auch.', 'He gets on. So do you.')),
      { t: 'talk', id: 'marchand' },
      { t: 'when', if: won(2), then: [
        scene('d2-cle',
          H('Vous voyez cette clé ? Elle n’a jamais servi.', 'Sehen Sie diesen Schlüssel? Er wurde nie benutzt.', 'You see this key? It has never been used.')),
        { t: 'doc', img: 'd2-cle', doc: 'cle' },
        scene('d2-cle',
          H('Le 13 mars, je lui ai demandé : « Venez vivre chez moi. »', 'Am 13. März habe ich sie gefragt: „Ziehen Sie zu mir.“', 'On the 13th of March I asked her: “Come and live with me.”'),
          H('Elle a dit : « Je vais réfléchir. »', 'Sie sagte: „Ich denke darüber nach.“', 'She said: “I’ll think about it.”'),
          H('Trois semaines après, elle est partie. C’est une réponse, non ?', 'Drei Wochen später war sie weg. Das ist auch eine Antwort, oder?', 'Three weeks later she was gone. That’s an answer, isn’t it?')),
      ], else: [
        scene('d2-descend',
          H('Je descends ici. Bon dimanche.', 'Ich steige hier aus. Schönen Sonntag.', 'I’m getting off here. Enjoy your Sunday.'),
          cap('Quelque chose tombe de sa poche.', 'Etwas fällt aus seiner Tasche.', 'Something falls out of his pocket.')),
        { t: 'doc', img: 'd2-descend', doc: 'cle' },
        scene('d2-descend',
          cap('Une clé toute neuve. Au quatrième étage, c’est chez lui.', 'Ein nagelneuer Schlüssel. Im vierten Stock wohnt er.', 'A brand-new key. The fourth floor is his place.'),
          H('Laissez. Elle ne sert à rien.', 'Lassen Sie nur. Er ist zu nichts nütze.', 'Leave it. It’s no use to anyone.')),
      ] },
      scene('d2-banc',
        cap('Au bord du lac, il s’assied à gauche. À droite, il pose un croissant.', 'Am See setzt er sich nach links. Rechts legt er ein Croissant hin.', 'By the lake he sits on the left. On the right he puts a croissant.'),
        cap('Son téléphone sonne. C’est Camille.', 'Sein Handy klingelt. Es ist Camille.', 'His phone rings. It’s Camille.'),
        H('Oui, mercredi. Je signe.', 'Ja, am Mittwoch. Ich unterschreibe.', 'Yes, Wednesday. I’ll sign.'),
        H('Non. Je ne veux plus passer devant sa porte.', 'Nein. Ich will nicht mehr an ihrer Tür vorbeigehen.', 'No. I don’t want to walk past her door any more.')),
      { t: 'polaroid', img: 'd2-photo', hand: 'Dimanche. M. rit. Enfin.',
        lines: [L('Regarde ce que j’ai trouvé dans la boîte de photos.', 'Schau, was ich in der Fotokiste gefunden habe.', 'Look what I found in the box of photos.'),
          L('Tu l’as déjà vu rire, toi ?', 'Hast du ihn schon mal lachen sehen?', 'Have you ever seen him laugh?')] },
      { t: 'board', add: ['cle', 'photo'], link: ['page', 'cle'],
        ask: { fr: 'Qu’est-ce que M. a demandé ? Relie la question à l’objet.', de: 'Was hat M. gefragt? Verbinde die Frage mit dem Gegenstand.', en: 'What did M. ask? Link the question to the object.' },
        says: [L('« M. m’a demandé… » de venir vivre chez lui. Au quatrième.', '„M. hat mich gebeten…“ zu ihm zu ziehen. In den vierten Stock.', '“M. asked me…” to come and live with him. On the fourth floor.'),
          L('Il a même fait faire la clé.', 'Er hat sogar schon den Schlüssel machen lassen.', 'He even had the key made.'),
          L('Et il vend parce qu’il croit que c’est non.', 'Und er verkauft, weil er glaubt, es war ein Nein.', 'And he’s selling because he thinks it was a no.')],
        wrong: L('Non. Cherche l’objet qui répond à la question.', 'Nein. Such den Gegenstand, der die Frage beantwortet.', 'No. Look for the object that answers the question.'), settle: { bet: 'demande', truth: 'vivre' } },
      { t: 'bet', id: 'reponse', ask: { fr: 'Sur la page coupée, quelle est la réponse d’Odile ?', de: 'Was hat Odile auf der fehlenden Seite geantwortet?', en: 'On the missing page, what is Odile’s answer?' },
        options: [['oui', 'Oui', 'Ja', 'Yes'], ['non', 'Non', 'Nein', 'No'], ['sais', 'Elle ne sait pas', 'Sie weiß es nicht', 'She doesn’t know']] },
      minute(2),
      { t: 'phrases' },
      { t: 'prep', why: { fr: 'Demain : il faut parler. Longtemps. De n’importe quoi.', de: 'Morgen musst du reden. Lange. Egal worüber.', en: 'Tomorrow you have to talk. For a long time. About anything.' },
        items: [
          ['Tu sais ce qui m’est arrivé hier ?', 'Weißt du, was mir gestern passiert ist?', 'Do you know what happened to me yesterday?'],
          ['D’abord j’ai raté le bus, et puis il a plu.', 'Erst habe ich den Bus verpasst, und dann hat es geregnet.', 'First I missed the bus, and then it rained.'],
          ['C’est une longue histoire.', 'Das ist eine lange Geschichte.', 'It’s a long story.'],
          ['Tu faisais quoi avant le Mistral ?', 'Was hast du vor dem Mistral gemacht?', 'What did you do before the Mistral?', { de: 'Imparfait: was jemand früher regelmäßig tat.', en: 'Imparfait: what someone used to do.' }],
          ['Et toi, qu’est-ce que tu en penses ?', 'Und du, was hältst du davon?', 'And you, what do you think of it?'],
        ] },
      { t: 'end', img: 'd3-plan', line: G('Demain, dix-neuf heures. J’ai un plan. Il est magnifique.', 'Morgen, neunzehn Uhr. Ich habe einen Plan. Er ist großartig.', 'Tomorrow, seven in the evening. I have a plan. It’s magnificent.') },
    ],
  },
  {
    n: 3, day: 'Lundi', date: '21 décembre', title: 'La Méthode', cover: 'd3-bar',
    teaser: { de: 'Gus hat einen Plan. Du musst reden.', en: 'Gus has a plan. You do the talking.' },
    steps: [
      scene('d3-plan',
        cap('Lundi, dix-neuf heures. Au fond du Mistral.', 'Montag, neunzehn Uhr. Ganz hinten im Mistral.', 'Monday, seven in the evening. At the back of the Mistral.'),
        G('La page est dans une boîte. La boîte est dans la caisse. La caisse est derrière Margaux.', 'Die Seite ist in einer Dose. Die Dose ist in der Kasse. Die Kasse ist hinter Margaux.', 'The page is in a tin. The tin is in the till. The till is behind Margaux.'),
        N('Comment tu le sais ?', 'Woher weißt du das?', 'How do you know?'),
        G('Elle regarde la caisse comme toi, tu regardes un gâteau.', 'Sie schaut die Kasse an wie du einen Kuchen.', 'She looks at that till the way you look at a cake.'),
        G('Règle numéro un de La Méthode : quelqu’un cherche, quelqu’un parle.', 'Regel Nummer eins der Methode: Einer sucht, einer redet.', 'Rule number one of The Method: one searches, one talks.'),
        G('Moi, je cherche. Toi, tu parles.', 'Ich suche. Du redest.', 'I search. You talk.'),
        N('Et moi ?', 'Und ich?', 'And me?'),
        G('Toi, si ça va mal, tu pleures.', 'Du weinst, wenn es schiefgeht.', 'You, if it goes wrong, you cry.'),
        N('Ça, je sais faire.', 'Das kann ich.', 'That I can do.')),
      { t: 'talk', id: 'bavarde' },
      { t: 'when', if: won(3), then: [
        scene('d3-boite',
          cap('Derrière elle, Gus ouvre la boîte. Il y a deux choses.', 'Hinter ihr öffnet Gus die Dose. Darin sind zwei Dinge.', 'Behind her, Gus opens the tin. There are two things in it.'),
          cap('La page. Et une enveloppe.', 'Die Seite. Und ein Umschlag.', 'The page. And an envelope.'),
          cap('Puis ses fiches tombent. Toutes.', 'Dann fallen seine Karteikarten runter. Alle.', 'Then his index cards fall. All of them.')),
      ], else: [
        scene('d3-pris',
          M('Gus. Dehors.', 'Gus. Raus.', 'Gus. Out.'),
          G('Je cherchais… le sucre.', 'Ich habe… den Zucker gesucht.', 'I was looking for… the sugar.'),
          M('Sans chaussures ?', 'Ohne Schuhe?', 'Without shoes?')),
        scene('d3-boite',
          cap('Par terre, une boîte s’est ouverte. La page. Et une enveloppe.', 'Auf dem Boden ist eine Dose aufgegangen. Die Seite. Und ein Umschlag.', 'On the floor a tin has come open. The page. And an envelope.')),
      ] },
      scene('d3-enveloppe',
        M('Pas ça.', 'Das nicht.', 'Not that.'),
        cap('Elle tient l’enveloppe contre elle.', 'Sie drückt den Umschlag an sich.', 'She holds the envelope against her.'),
        M('Ça, c’est pour toi. Mais pas encore.', 'Der ist für dich. Aber noch nicht.', 'This one’s for you. But not yet.')),
      { t: 'doc', img: 'd3-enveloppe', doc: 'enveloppe' },
      { t: 'when', if: won(3), then: [
        scene('d3-enveloppe',
          M('Ce soir, tu as parlé pour cacher Gus. Ça ne compte pas.', 'Heute Abend hast du geredet, um Gus zu decken. Das zählt nicht.', 'Tonight you talked to cover for Gus. That doesn’t count.')),
        scene('d3-dehors',
          G('Règle numéro deux : on prend toujours deux choses, et on en rend une.', 'Regel Nummer zwei: Man nimmt immer zwei Dinge und gibt eins zurück.', 'Rule number two: always take two things, and give one back.'),
          cap('Dans sa manche, il y a la page.', 'In seinem Ärmel steckt die Seite.', 'The page is up his sleeve.'),
          G('Alors ? On fait quoi ?', 'Und? Was machen wir?', 'Well? What do we do?')),
        { t: 'choice', key: 'page', ask: { fr: 'La page est à toi. Ou à Margaux.', de: 'Die Seite gehört dir. Oder Margaux.', en: 'The page is yours. Or Margaux’s.' },
          options: [['seul', 'La lire sans elle', 'Sie ohne Margaux lesen. Sie wird es merken.', 'Read it without her. She’ll find out.'],
            ['margaux', 'La rendre à Margaux', 'Sie Margaux zurückgeben. Sie wird sich daran erinnern.', 'Give it back to Margaux. She’ll remember.']] },
        { t: 'when', if: (s) => s.page === 'margaux', then: [
          scene('d3-enveloppe',
            cap('Tu rentres. Tu poses la page sur le zinc.', 'Du gehst zurück. Du legst die Seite auf den Tresen.', 'You go back in. You put the page on the counter.'),
            cap('Elle te regarde longtemps.', 'Sie schaut dich lange an.', 'She looks at you for a long time.'),
            M('Demain soir. Chez elle. On la lit à deux.', 'Morgen Abend. Bei ihr. Wir lesen sie zu zweit.', 'Tomorrow night. At her place. We’ll read it together.')),
        ], else: [
          scene('d3-dehors',
            G('Ne me dis pas ce qu’il y a dedans. Je ne veux pas savoir.', 'Sag mir nicht, was drinsteht. Ich will es nicht wissen.', 'Don’t tell me what’s in it. I don’t want to know.'),
            G('…Si. Appelle-moi.', '…Doch. Ruf mich an.', '…Yes I do. Call me.')),
        ] },
      ], else: [
        scene('d3-enveloppe',
          M('Si Gus cherche cette page, demain tout le quartier la cherche.', 'Wenn Gus diese Seite sucht, sucht sie morgen das ganze Viertel.', 'If Gus is after that page, tomorrow the whole quarter will be.'),
          M('Alors demain soir. Chez elle. On la lit à deux.', 'Also morgen Abend. Bei ihr. Wir lesen sie zu zweit.', 'So tomorrow night. At her place. We’ll read it together.')),
        { t: 'set', key: 'page', value: 'margaux' },
      ] },
      { t: 'board', add: ['lettre'], link: ['page', 'lettre'],
        ask: { fr: 'Odile a donné deux choses à Margaux. Relie-les.', de: 'Odile hat Margaux zwei Dinge anvertraut. Verbinde sie.', en: 'Odile gave Margaux two things to keep. Link them.' },
        says: [L('Elle a tout laissé à Margaux. La page sur lui. La lettre pour toi.', 'Sie hat Margaux alles anvertraut. Die Seite über ihn. Den Brief an dich.', 'She left it all with Margaux. The page about him. The letter for you.'),
          L('« Quand tu parleras français. » Et c’est Margaux qui décide.', '„Wenn du Französisch sprichst.“ Und Margaux entscheidet, wann.', '“When you speak French.” And Margaux decides when.')],
        wrong: L('Non. Qu’est-ce qu’il y avait dans la boîte ?', 'Nein. Was war in der Dose?', 'No. What was in the tin?') },
      minute(3),
      { t: 'phrases' },
      { t: 'prep', why: { fr: 'Demain : une page difficile, et quelqu’un qui veut des raisons.', de: 'Morgen: eine schwierige Seite und jemand, der Gründe hören will.', en: 'Tomorrow: a difficult page, and someone who wants reasons.' },
        items: [
          ['J’ai oublié le nom de la rue.', 'Ich habe den Namen der Straße vergessen.', 'I’ve forgotten the name of the street.'],
          ['Je ne peux pas vous le dire.', 'Ich kann es Ihnen nicht sagen.', 'I can’t tell you.', { de: 'Reihenfolge: vous vor le.', en: 'Order: vous comes before le.' }],
          ['Il croit que c’est sa faute.', 'Er glaubt, es sei seine Schuld.', 'He thinks it’s his fault.'],
          ['C’est important pour votre grand-père.', 'Es ist wichtig für Ihren Großvater.', 'It matters to your grandfather.'],
          ['J’ai trouvé une page de son carnet.', 'Ich habe eine Seite aus ihrem Notizbuch gefunden.', 'I found a page from her notebook.'],
        ] },
      { t: 'end', img: 'd4-page', recall: 'reponse', line: cap('Demain soir, tu sauras ce qu’Odile a répondu.', 'Morgen Abend erfährst du, was Odile geantwortet hat.', 'Tomorrow night you’ll know what Odile answered.') },
    ],
  },
  {
    n: 4, day: 'Mardi', date: '22 décembre', title: 'Les mots qui manquent', cover: 'd4-page',
    teaser: { de: 'Die Seite hat Löcher. Odile fand ihre Wörter nicht mehr.', en: 'The page has gaps. Odile was losing her words.' },
    steps: [
      { t: 'when', if: (s) => s.page === 'margaux', then: [
        scene('d4-margaux',
          cap('Mardi, vingt-deux heures. La cuisine d’Odile.', 'Dienstag, zweiundzwanzig Uhr. Odiles Küche.', 'Tuesday, ten at night. Odile’s kitchen.'),
          M('Lis, toi. Moi, je la connais par cœur.', 'Lies du. Ich kenne sie auswendig.', 'You read it. I know it by heart.')),
      ], else: [
        scene('d4-page',
          cap('Mardi, vingt-deux heures. La cuisine d’Odile. Il n’y a que toi et la lampe.', 'Dienstag, zweiundzwanzig Uhr. Odiles Küche. Nur du und die Lampe.', 'Tuesday, ten at night. Odile’s kitchen. Just you and the lamp.')),
      ] },
      scene('d4-page',
        cap('L’écriture tremble. Et il y a des trous.', 'Die Schrift zittert. Und es gibt Lücken.', 'The handwriting shakes. And there are gaps.'),
        cap('Ce sont les mots qu’elle ne trouvait plus.', 'Es sind die Wörter, die sie nicht mehr fand.', 'They’re the words she couldn’t find any more.'),
        cap('Elle cherchait ses mots. Comme toi.', 'Sie suchte ihre Wörter. So wie du.', 'She was searching for her words. Like you.')),
      { t: 'holes', img: 'd4-page',
        ask: { fr: 'Trouve les mots à sa place.', de: 'Finde die Wörter für sie.', en: 'Find the words for her.' },
        text: [
          { stub: '13 mars. M. m’a demandé' },
          { a: 'de venir', w: 'vivre', b: 'chez lui.', alt: ['habiter'], tiles: ['vivre', 'manger', 'payer'], de: 'M. hat mich gebeten, zu ihm zu ziehen.', en: 'M. asked me to come and live with him.' },
          { a: 'J’ai dit : je vais réfléchir.', de: 'Ich habe gesagt: Ich denke darüber nach.', en: 'I said: I’ll think about it.' },
          { d: '15 mars' },
          { a: 'Hier soir, il y a eu le', w: 'feu', b: '. C’est ma faute.', tiles: ['feu', 'froid', 'bruit'], de: 'Gestern Abend war das Feuer. Es ist meine Schuld.', en: 'Last night there was the fire. It’s my fault.' },
          { a: 'Ce matin, j’ai cherché le', w: 'nom', b: 'de ma rue. J’habite ici depuis quatorze ans.', tiles: ['nom', 'pain', 'numéro'], de: 'Heute Morgen habe ich nach dem Namen meiner Straße gesucht. Ich wohne hier seit vierzehn Jahren.', en: 'This morning I searched for the name of my street. I’ve lived here for fourteen years.' },
          { a: 'Un jour, je vais l’', w: 'oublier', b: ', lui aussi. Je ne veux pas qu’il voie ça.', tight: true, tiles: ['oublier', 'aimer', 'appeler'], de: 'Eines Tages werde ich auch ihn vergessen. Ich will nicht, dass er das sieht.', en: 'One day I’ll forget him too. I don’t want him to see that.' },
          { a: 'Alors je vais', w: 'partir', b: '. Il va croire que c’est non.', tiles: ['partir', 'rester', 'dormir'], de: 'Also werde ich gehen. Er wird glauben, es sei ein Nein.', en: 'So I’m going to leave. He’ll think it’s a no.' },
        ],
        last: { a: 'Mais c’était', w: 'oui', de: 'Dabei war es ein Ja.', en: 'But it was a yes.' },
        lastAsk: { fr: 'Le dernier mot est barré. Reste dessus, l’encre est fine.', de: 'Das letzte Wort ist durchgestrichen. Halte den Finger darauf, die Tinte ist dünn.', en: 'The last word is crossed out. Hold your finger on it, the ink is thin.' },
        settle: { bet: 'reponse', truth: 'oui' } },
      { t: 'when', if: (s) => s.page === 'margaux', then: [
        scene('d4-margaux',
          M('Elle m’a dit : « Il ne doit pas savoir. »', 'Sie hat gesagt: „Er darf es nicht erfahren.“', 'She said: “He mustn’t know.”'),
          M('Et lui, demain, il signe. Parce qu’il croit que c’est non.', 'Und er unterschreibt morgen. Weil er glaubt, es sei ein Nein.', 'And tomorrow he signs. Because he thinks it was a no.'),
          M('…J’ai peut-être mal promis.', '…Vielleicht habe ich das Falsche versprochen.', '…Maybe I made the wrong promise.')),
      ], else: [
        scene('d4-page',
          cap('Tu appelles Lila. Elle ne dit rien pendant longtemps.', 'Du rufst Lila an. Sie sagt lange nichts.', 'You call Lila. She says nothing for a long time.'),
          L('Il vend tout parce qu’il croit que c’est non.', 'Er verkauft alles, weil er glaubt, es sei ein Nein.', 'He’s selling everything because he thinks it was a no.'),
          L('Il faut lui dire. Avant dix heures.', 'Wir müssen es ihm sagen. Vor zehn Uhr.', 'He has to be told. Before ten.')),
      ] },
      scene('d4-camille',
        cap('Deuxième étage. Gérance Marchand. Camille est devant la porte.', 'Zweiter Stock. Hausverwaltung Marchand. Camille steht vor der Tür.', 'Second floor. Marchand’s office. Camille is at the door.')),
      { t: 'talk', id: 'camille' },
      { t: 'when', if: won(4), then: [
        scene('d4-camille-assis',
          C('Cinq minutes. Demain, avant le stylo.', 'Fünf Minuten. Morgen, vor der Unterschrift.', 'Five minutes. Tomorrow, before the pen.'),
          C('Je ne suis toujours pas d’accord avec vous. Mais cinq minutes.', 'Ich bin immer noch nicht Ihrer Meinung. Aber fünf Minuten.', 'I still don’t agree with you. But five minutes.')),
        scene('d4-lit',
          cap('Derrière lui, la porte est ouverte.', 'Hinter ihm steht die Tür offen.', 'Behind him the door is open.'),
          C('Il ne peut plus monter chez lui. Il dort ici depuis juin.', 'Er schafft es nicht mehr hoch in seine Wohnung. Seit Juni schläft er hier.', 'He can’t get up to his own flat any more. He’s slept here since June.'),
          C('Ne le dites à personne. S’il vous plaît.', 'Sagen Sie es niemandem. Bitte.', 'Don’t tell anyone. Please.')),
      ], else: [
        scene('d4-noir',
          C('Bonne nuit.', 'Gute Nacht.', 'Good night.'),
          cap('La porte se ferme. La lumière s’éteint.', 'Die Tür schließt sich. Das Licht geht aus.', 'The door closes. The light goes out.'),
          cap('Sous la porte, il reste une ligne jaune. Demain, il faudra entrer sans invitation.', 'Unter der Tür bleibt ein gelber Streifen. Morgen musst du ohne Einladung hinein.', 'A yellow line stays under the door. Tomorrow you’ll have to walk in uninvited.')),
      ] },
      { t: 'board', add: ['oui'], link: ['oui', 'cle'],
        ask: { fr: 'Il attend une réponse depuis trois ans. Relie-la à l’objet qui l’attend.', de: 'Er wartet seit drei Jahren auf eine Antwort. Verbinde sie mit dem Gegenstand, der darauf wartet.', en: 'He has waited three years for an answer. Link it to the object that is waiting for it.' },
        says: [L('Voilà. Elle oubliait. Elle voulait dire oui. Et elle est partie pour lui.', 'Da ist es. Sie vergaß. Sie wollte Ja sagen. Und sie ging, um ihn zu schonen.', 'There it is. She was forgetting. She wanted to say yes. And she left for his sake.'),
          L('Trois choses. Demain, il faut les dire toutes les trois.', 'Drei Dinge. Morgen musst du alle drei sagen.', 'Three things. Tomorrow you have to say all three.')],
        wrong: L('Non. Qu’est-ce qui attend au quatrième étage ?', 'Nein. Was wartet im vierten Stock?', 'No. What’s waiting on the fourth floor?') },
      minute(4),
      { t: 'phrases' },
      { t: 'prep', why: { fr: 'Demain, dix heures : trois choses à dire. Prépare-les.', de: 'Morgen um zehn: drei Dinge, die du sagen musst. Bereite sie vor.', en: 'Tomorrow at ten: three things to say. Get them ready.' },
        items: [
          ['Elle oubliait tout.', 'Sie vergaß alles.', 'She was forgetting everything.', { de: 'Imparfait für einen Zustand: oublier → elle oubliait.', en: 'Imparfait for how things were: oublier → elle oubliait.' }],
          ['Elle voulait vous dire oui.', 'Sie wollte Ihnen Ja sagen.', 'She wanted to say yes to you.'],
          ['Ce n’était pas à cause de vous.', 'Es lag nicht an Ihnen.', 'It wasn’t because of you.'],
          ['Elle ne voulait pas vous faire de mal.', 'Sie wollte Ihnen nicht wehtun.', 'She didn’t want to hurt you.'],
          ['Elle est partie parce qu’elle vous aimait.', 'Sie ging, weil sie Sie liebte.', 'She left because she loved you.'],
        ] },
      { t: 'end', img: 'd5-notaire', clock: true, line: cap('Demain, dix heures, chez le notaire.', 'Morgen um zehn beim Notar.', 'Tomorrow, ten o’clock, at the notary’s.') },
    ],
  },
  {
    n: 5, day: 'Mercredi', date: '23 décembre', title: 'Dix heures', cover: 'd5-notaire',
    teaser: { de: 'Er hält den Stift. Du hast die Antwort.', en: 'He has the pen. You have the answer.' },
    steps: [
      scene('d5-notaire',
        cap('Mercredi, neuf heures cinquante-cinq. Chez Maître Vasseur.', 'Mittwoch, neun Uhr fünfundfünfzig. Beim Notar, Maître Vasseur.', 'Wednesday, five to ten. At the notary’s, Maître Vasseur.'),
        B('Une signature ici. Une autre là. Et c’est fini.', 'Eine Unterschrift hier. Eine dort. Und fertig.', 'One signature here. Another there. And it’s done.')),
      { t: 'when', if: won(4), then: [
        scene('d5-notaire',
          C('Grand-père. Avant, quelqu’un veut te parler.', 'Opa. Vorher möchte dich jemand sprechen.', 'Grandpa. Before that, someone wants to talk to you.'),
          B('Ce n’était pas prévu.', 'Das war nicht vorgesehen.', 'That wasn’t planned.'),
          C('Non.', 'Nein.', 'No.')),
      ], else: [
        scene('d5-notaire',
          cap('Personne ne t’attend. Tu entres quand même.', 'Niemand erwartet dich. Du gehst trotzdem hinein.', 'Nobody is expecting you. You walk in anyway.'),
          C('Vous n’avez pas rendez-vous.', 'Sie haben keinen Termin.', 'You don’t have an appointment.'),
          H('Laisse, Camille.', 'Lass gut sein, Camille.', 'Leave it, Camille.')),
      ] },
      { t: 'talk', id: 'notaire' },
      { t: 'when', if: (s) => s.facts >= 3, then: [
        scene('d5-lit',
          cap('Il prend la page. Il lit. Personne ne parle.', 'Er nimmt die Seite. Er liest. Niemand spricht.', 'He takes the page. He reads. Nobody speaks.'),
          H('C’était oui.', 'Es war ein Ja.', 'It was yes.')),
        scene('d5-stylo',
          B('Monsieur Marchand… l’offre finit le 8 janvier.', 'Monsieur Marchand… das Angebot endet am 8. Januar.', 'Monsieur Marchand… the offer ends on the 8th of January.'),
          H('Moi aussi, un jour, je finis. Pas aujourd’hui.', 'Ich ende auch, eines Tages. Nicht heute.', 'So do I, one day. Not today.')),
        scene('d5-creme',
          cap('Midi. Au Mistral, quelqu’un s’assied sur le tabouret d’Odile.', 'Mittag. Im Mistral setzt sich jemand auf Odiles Hocker.', 'Noon. At the Mistral, someone sits down on Odile’s stool.'),
          H('Un crème.', 'Einen Crème.', 'A crème.'),
          cap('C’était son café.', 'Das war ihr Kaffee.', 'It was her coffee.'),
          H('Pour le bail… on va parler.', 'Was den Mietvertrag angeht… wir reden darüber.', 'About the lease… we’ll talk.'),
          M('Après le café.', 'Nach dem Kaffee.', 'After the coffee.')),
      ], else: [{ t: 'when', if: (s) => s.facts === 2, then: [
        scene('d5-stylo',
          H('Je ne comprends pas tout.', 'Ich verstehe nicht alles.', 'I don’t understand all of it.'),
          H('Mais on ne signe pas quand on ne comprend pas.', 'Aber man unterschreibt nicht, wenn man etwas nicht versteht.', 'But you don’t sign when you don’t understand.'),
          B('L’offre finit le 8 janvier.', 'Das Angebot endet am 8. Januar.', 'The offer ends on the 8th of January.')),
        scene('d5-ferme',
          G('Deux semaines ! C’est énorme. C’est rien. C’est énorme.', 'Zwei Wochen! Das ist viel. Das ist nichts. Das ist viel.', 'Two weeks! That’s huge. That’s nothing. That’s huge.'),
          M('Bois.', 'Trink.', 'Drink.')),
      ], else: [
        scene('d5-signe',
          H('Vous avez essayé. C’est gentil.', 'Sie haben es versucht. Das ist nett.', 'You tried. That was kind.'),
          cap('Il signe.', 'Er unterschreibt.', 'He signs.'),
          cap('Mais il garde la page. Il la met dans sa poche, contre son cœur.', 'Aber die Seite behält er. Er steckt sie in die Brusttasche, ans Herz.', 'But he keeps the page. He puts it in his breast pocket, over his heart.')),
        scene('d5-ferme',
          G('Le 31 mars, alors.', 'Also der 31. März.', 'The 31st of March, then.'),
          N('C’est loin, le 31 mars.', 'Der 31. März ist weit weg.', 'The 31st of March is a long way off.'),
          M('Non. Bois.', 'Nein. Trink.', 'No. Drink.')),
      ] }] },
      { t: 'phrases' },
      scene('d5-lettre',
        cap('Le soir. Il n’y a plus que Margaux et toi.', 'Am Abend. Nur noch Margaux und du.', 'Evening. Only Margaux and you are left.'),
        M('Elle m’a dit : « Tu sauras quand. »', 'Sie hat gesagt: „Du wirst wissen, wann.“', 'She told me: “You’ll know when.”'),
        M('Ce matin, un homme t’a demandé pourquoi. Tu as répondu.', 'Heute Morgen hat dich ein Mann gefragt, warum. Du hast geantwortet.', 'This morning a man asked you why. You answered.'),
        M('C’était pas parfait. C’était français.', 'Es war nicht perfekt. Es war Französisch.', 'It wasn’t perfect. It was French.'),
        M('Tiens.', 'Hier.', 'Here.')),
      { t: 'doc', img: 'd5-lettre', doc: 'enveloppe', cta: { fr: 'Ouvrir', de: 'Öffnen', en: 'Open it' } },
      { t: 'letter', img: 'd5-fin', lines: [
        say('odile', 'Si tu lis ça, tu parles français. Bravo.', 'Wenn du das liest, sprichst du Französisch. Bravo.', 'If you are reading this, you speak French. Well done.'),
        say('odile', 'Alors j’ai un service à te demander.', 'Dann habe ich eine Bitte an dich.', 'Then I have a favour to ask you.'),
        say('odile', 'Rue de Lancry, au troisième étage, quelqu’un m’attend.', 'In der Rue de Lancry, im dritten Stock, wartet jemand auf mich.', 'In the rue de Lancry, on the third floor, someone is waiting for me.'),
        say('odile', 'Depuis 1970.', 'Seit 1970.', 'Since 1970.')] },
      { t: 'verdict' },
    ],
  },
];

/** Every spoken line, once, with the first day it is heard: what the voice script records. */
export function spokenLines() {
  const out = new Map(); let day = 0;
  const take = (l) => {
    if (l && l.fr && l.who && l.who !== 'recit' && !out.has(`${l.who}|${l.fr}`)) out.set(`${l.who}|${l.fr}`, { who: l.who, fr: l.fr, day });
  };
  const walk = (x) => {
    if (!x || typeof x !== 'object' || x instanceof RegExp) return;
    if (Array.isArray(x)) { x.forEach(walk); return; }
    take(x);
    if (x.t === 'talk') walk(TALKS[x.id]);
    if (x.t === 'prep') x.items.forEach(([fr]) => take(say('lila', fr)));
    if (x.t === 'holes') take(say('odile', pageText(x)));
    Object.values(x).forEach(walk);
  };
  for (const d of DAYS) { day = d.n; walk(d.steps); }
  return [...out.values()];
}

/** The whole page of the notebook as Odile would read it aloud. */
export function pageText(step) {
  const rows = step.text.map((r) => r.stub ? r.stub : r.d ? `${r.d}.` : `${r.a}${r.w ? (r.tight ? '' : ' ') + r.w : ''}${r.b ? (/^[.,]/.test(r.b) ? '' : ' ') + r.b : ''}`);
  return `${rows.join(' ')} ${step.last.a} ${step.last.w}.`;
}

/** A stable name for a clip: FNV-1a of speaker and text. */
export function clipId(who, fr) {
  let h = 0x811c9dc5;
  for (const ch of `${who}|${fr}`) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `${who}-${h.toString(16).padStart(8, '0')}`;
}
