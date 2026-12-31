/**
 * Le mouvement · the three trial scenes. **None of these lines is recorded**: they are shown for as long as it takes
 * to read them, with the mouth moving. Recorded lines of the episodes are not touched (montage.ts only puts these
 * between them). What the learner says is made from pieces and never calls anybody by name.
 */
import { G, L, M, N, X, t } from '../script/dire';
import type { Chemin, Marche, Mot, Trajet } from './types';

const mot = (id: string, fr: string, de: string, en: string): Mot => ({ id, fr, de, en });

/** Episode 2, on the 46. Odile always had the window and told him the street; today the learner has it. */
export const FENETRE: Trajet = {
  qui: 'marchand', ligne: '46', lent: t('Plus lentement, s’il vous plaît !', 'Langsamer, bitte!', 'Slower, please!'),
  tours: [
    {
      quoi: 'trouver', rue: ['chatdog', 'boulangerie', 'linge', 'fleuriste'], ok: 'chien-balcon',
      line: M('Elle me racontait la rue. Au balcon, il y a un chien. C’est vrai ?', 'Sie hat mir die Straße erzählt. Auf dem Balkon ist ein Hund. Stimmt das?', 'She used to tell me the street. On the balcony there’s a dog. Is that true?', 'neutre', 'reflechit'),
      re: M('Il existe ! Je croyais qu’elle l’inventait.', 'Es gibt ihn! Ich dachte, sie erfindet ihn.', 'He exists! I thought she was making him up.', 'joie', 'bravo'),
      rate: {
        'chat-balcon': M('Ça, c’est un chat. Et il le sait.', 'Das ist eine Katze. Und das weiß sie.', 'That’s a cat. And it knows it.', 'malice'),
        'chien-porte': M('Lui, il est devant la porte. Pas au balcon.', 'Der sitzt vor der Tür. Nicht auf dem Balkon.', 'That one’s outside the door. Not on the balcony.', 'neutre'),
        'dame-fleurs': M('Une dame et ses fleurs. Bonjour, madame. Et le chien ?', 'Eine Dame und ihre Blumen. Guten Tag. Und der Hund?', 'A lady and her flowers. Good morning. And the dog?', 'neutre'),
        'velo-mur': M('Un vélo. Un vélo ne fait pas « ouaf ».', 'Ein Fahrrad. Ein Fahrrad macht nicht „wuff“.', 'A bike. A bike doesn’t go “woof”.', 'fatigue'),
        'dame-velo': M('Une dame avec un vélo. Pas de chien, là.', 'Eine Dame mit einem Fahrrad. Da ist kein Hund.', 'A lady with a bike. No dog there.', 'neutre'),
      },
    },
    {
      quoi: 'trouver', rue: ['boulangerie', 'chatdog', 'fleuriste', 'linge'], ok: 'dame-velo',
      line: M('Et devant les fleurs, une dame attend avec son vélo ?', 'Und wartet vor den Blumen eine Dame mit ihrem Fahrrad?', 'And outside the flower shop, is a lady waiting with her bike?', 'neutre'),
      re: M('Toujours ! Elle attend depuis trois ans. Comme moi.', 'Immer noch! Sie wartet seit drei Jahren. Wie ich.', 'Still! She’s been waiting for three years. Like me.', 'emu'),
      rate: {
        'velo-mur': M('Le vélo est là, oui. Mais la dame ?', 'Das Fahrrad ist da, ja. Aber die Dame?', 'The bike’s there, yes. But the lady?', 'surprise'),
        'dame-fleurs': M('Elle est au balcon. Et son vélo ? Dans la cuisine ?', 'Die ist auf dem Balkon. Und ihr Fahrrad? In der Küche?', 'She’s on the balcony. And her bike? In the kitchen?', 'malice'),
        'chien-porte': M('C’est un chien. Il n’a pas de vélo.', 'Das ist ein Hund. Er hat kein Fahrrad.', 'That’s a dog. He hasn’t got a bike.', 'fatigue'),
        'chat-balcon': M('Le chat, encore. Il est partout, celui-là.', 'Schon wieder die Katze. Die ist überall.', 'The cat again. It’s everywhere, that one.', 'fatigue'),
        'chien-balcon': M('Ça, c’est notre chien. Il va bien, merci.', 'Das ist unser Hund. Dem geht es gut, danke.', 'That’s our dog. He’s fine, thank you.', 'joie'),
      },
    },
    {
      quoi: 'dire', bloc: 'feu', debut: 'Il y a', liens: ['', 'avec', ''],
      line: M('Feu rouge. Je ferme les yeux, et vous me racontez. Qu’est-ce qu’il y a, là ?', 'Rote Ampel. Ich mache die Augen zu, und Sie erzählen. Was ist da?', 'Red light. I’ll close my eyes and you tell me. What’s out there?', 'amour'),
      cases: [
        [mot('monsieur', 'un monsieur', 'ein Herr', 'a gentleman'), mot('dame', 'une dame', 'eine Dame', 'a lady'), mot('chien', 'un chien', 'ein Hund', 'a dog')],
        [mot('ballon', 'un ballon', 'ein Ballon', 'a balloon'), mot('parapluie', 'un parapluie', 'ein Regenschirm', 'an umbrella'), mot('velo', 'un vélo', 'ein Fahrrad', 'a bike')],
        [mot('jaune', 'jaune', 'gelb', 'yellow'), mot('bleu', 'bleu', 'blau', 'blue'), mot('rouge', 'rouge', 'rot', 'red')],
      ],
      ok: ['monsieur', 'parapluie', 'rouge'],
      re: M('Et il ne pleut pas. Ça, je vais le raconter à Odile.', 'Und es regnet gar nicht. Das erzähle ich Odile.', 'And it isn’t even raining. I’m going to tell Odile that.', 'joie'),
      rate: {
        chien: M('Un chien ? Même elle n’a jamais osé.', 'Ein Hund? Das hat nicht einmal sie gewagt.', 'A dog? Even she never dared.', 'malice'),
        qui: M('J’ouvre un œil… Non. Ce n’est pas elle.', 'Ich mache ein Auge auf … Nein. Sie ist das nicht.', 'I’m opening one eye… No. That’s not her.', 'malice'),
        objet: M('J’ouvre un œil… Il n’a pas ça à la main.', 'Ich mache ein Auge auf … Das hat er nicht in der Hand.', 'I’m opening one eye… That’s not what he’s holding.', 'malice'),
        couleur: M('J’ouvre un œil… Ce n’est pas la bonne couleur.', 'Ich mache ein Auge auf … Die Farbe stimmt nicht.', 'I’m opening one eye… That’s the wrong colour.', 'malice'),
      },
    },
    {
      quoi: 'arret', rue: ['ecole', 'pont', 'ecole2', 'piscine', 'travaux'], ok: 'ecole2',
      line: M('On descend devant l’école, juste après le pont. Vous appuyez ?', 'Wir steigen vor der Schule aus, gleich nach der Brücke. Drücken Sie?', 'We get off outside the school, just after the bridge. Will you press it?', 'neutre', 'montre'),
      re: M('Exactement ici. Vous conduisez mieux que le chauffeur.', 'Genau hier. Sie fahren besser als der Fahrer.', 'Exactly here. You drive better than the driver.', 'joie', 'bravo'),
      rate: {
        ecole: M('Une école, oui. Mais avant le pont.', 'Eine Schule, ja. Aber vor der Brücke.', 'A school, yes. But before the bridge.', 'neutre'),
        pont: M('Sous le pont ? Il fait noir, ici.', 'Unter der Brücke? Hier ist es dunkel.', 'Under the bridge? It’s dark in here.', 'surprise'),
        piscine: M('C’est la piscine. Vous avez votre maillot ?', 'Das ist das Schwimmbad. Haben Sie Ihre Badesachen dabei?', 'That’s the swimming pool. Have you got your swimsuit?', 'malice'),
        travaux: M('Ici, il y a un trou. Non, merci.', 'Hier ist ein Loch. Nein, danke.', 'There’s a hole here. No, thank you.', 'panique'),
      },
    },
  ],
};

/** Episode 3, Monday evening: Gus wants to lie in wait for the page in a wardrobe. Marin carries it. */
export const ARMOIRE: Chemin = {
  porteur: 'marin', guide: 'gus',
  plan: {
    noeuds: [0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c): [number, number] => [c, r])),
    rues: [
      { de: '0,0', a: '1,0' }, { de: '1,0', a: '2,0' },
      { de: '0,1', a: '1,1', lieu: 'boulangerie2' }, { de: '1,1', a: '2,1', lieu: 'boulangerie' },
      { de: '0,2', a: '1,2', lieu: 'fleuriste' }, { de: '1,2', a: '2,2', lieu: 'pharmacie' },
      { de: '0,3', a: '1,3', lieu: 'mistral' }, { de: '1,3', a: '2,3' },
      { de: '0,0', a: '0,1' }, { de: '1,0', a: '1,1', lieu: 'fontaine' }, { de: '2,0', a: '2,1' },
      { de: '0,1', a: '0,2', lieu: 'pont2' }, { de: '2,1', a: '2,2', lieu: 'pont' },
      { de: '0,2', a: '0,3' }, { de: '1,2', a: '1,3', lieu: 'kiosque' }, { de: '2,2', a: '2,3' },
    ],
  },
  depart: { ou: '1,0', sens: 'S' },
  suivre: [
    {
      line: G('Allô ? C’est Gus. Je suis… chez moi. Après la fontaine, tourne à gauche, jusqu’à la boulangerie.', 'Hallo? Hier ist Gus. Ich bin … zu Hause. Nach dem Brunnen biegst du links ab, bis zur Bäckerei.', 'Hello? It’s Gus. I’m… at home. After the fountain turn left, as far as the bakery.', 'malice'),
      ordres: [{ va: 'gauche', repere: 'fontaine' }, { va: 'droit', repere: 'boulangerie' }],
      ok: 'boulangerie', parmi: ['boulangerie', 'boulangerie2', 'pharmacie', 'fleuriste'],
      re: N('Ça sent le pain. Même l’armoire a faim, je l’entends.', 'Es riecht nach Brot. Sogar der Schrank hat Hunger, ich höre es.', 'It smells of bread. Even the wardrobe’s hungry, I can hear it.', 'surprise'),
      rate: N('C’est ici ? Je ne vois que mes pieds. Et ils disent non.', 'Ist es hier? Ich sehe nur meine Füße. Und die sagen Nein.', 'Is it here? I can only see my feet. And they say no.', 'fatigue'),
    },
    {
      line: G('Continue. Au coin, à droite. Tu passes le pont, et encore à droite. La première porte !', 'Geh weiter. An der Ecke rechts. Du gehst über die Brücke, und noch mal rechts. Die erste Tür!', 'Keep going. Right at the corner. You cross the bridge, and right again. The first door!', 'fier'),
      ordres: [{ va: 'droite', repere: 'boulangerie' }, { va: 'droite', repere: 'pont' }, { va: 'droit', repere: 'pharmacie' }],
      ok: 'pharmacie', parmi: ['boulangerie2', 'pharmacie', 'fleuriste'],
      re: N('J’y suis ! Elle est lourde, ton armoire. Tu as mis quoi, dedans ?', 'Ich bin da! Dein Schrank ist schwer. Was hast du da reingetan?', 'I’m here! Your wardrobe’s heavy. What did you put in it?', 'fatigue'),
      rate: N('Ici ? Mes pieds ne sont pas d’accord.', 'Hier? Meine Füße sind nicht einverstanden.', 'Here? My feet don’t agree.', 'neutre'),
    },
  ],
  passage: [
    G('Rien. Des vêtements. …Je ferme les yeux deux minutes.', 'Nichts. Kleider. … Ich mache zwei Minuten die Augen zu.', 'Nothing. Clothes. …I’m closing my eyes for two minutes.', 'fatigue'),
    N('Gus dort. Toi, tu vois la rue. Je fais exactement ce que tu dis.', 'Gus schläft. Du siehst die Straße. Ich mache genau, was du sagst.', 'Gus is asleep. You can see the street. I’ll do exactly what you say.', 'neutre'),
  ],
  but: 'mistral', reperes: ['pharmacie', 'kiosque', 'pont', 'fleuriste', 'mistral'],
  perdu: {
    introuvable: N('Je ne l’ai pas trouvé. Mais j’ai bien marché.', 'Ich habe es nicht gefunden. Aber ich bin schön gelaufen.', 'I didn’t find it. But I had a nice walk.', 'joie'),
    mur: N('Ça, c’est un mur. Je le sens avec le nez.', 'Das ist eine Wand. Das merke ich an der Nase.', 'That’s a wall. My nose tells me so.', 'emu'),
    loin: [N('C’est encore loin ? Mes bras sont déjà plus longs.', 'Ist es noch weit? Meine Arme sind schon länger.', 'Is it much further? My arms are longer already.', 'fatigue'), N('Je suis déjà passé ici, non ? Bonjour, madame.', 'Hier war ich doch schon, oder? Guten Tag.', 'I’ve been here before, haven’t I? Good evening.', 'neutre')],
  },
  butin: { '0,1': 'baguette', '0,1-1,1': 'baguette', '0,0': 'chat', '0,1-0,2': 'canard', '2,1-2,2': 'canard', '0,2-1,2': 'fleurs', '2,3': 'journal' },
  arrive: N('Ça sent le café. On est arrivés !', 'Es riecht nach Kaffee. Wir sind da!', 'It smells of coffee. We’re there!', 'joie'),
  fin: [
    G('Déjà ?', 'Schon da?', 'Already?', 'surprise', 'salut'),
    N('Tu étais dedans ? Et le téléphone ?', 'Du warst da drin? Und das Telefon?', 'You were inside? And the phone?', 'surprise', 'oups'),
    G('Je vérifiais. On est très bien, dedans.', 'Ich habe nachgesehen. Man hat es sehr gut da drin.', 'I was checking. It’s very comfortable in there.', 'fier', 'signature'),
    N('Et la porte ? Ton armoire est trop grande.', 'Und die Tür? Dein Schrank ist zu groß.', 'And the door? Your wardrobe’s too big.', 'neutre'),
    G('…Bon. Alors, le comptoir.', '… Na gut. Dann eben die Theke.', '…Right. The counter, then.', 'neutre'),
  ],
};

/** Episode 5, he has not signed: a photograph with everybody on it. The one who walks through it orders two coffees in the next line. */
export const PHOTO: Marche = {
  pres: 'gus',
  debut: [L('Il n’a pas signé ! On fait une photo. Tout le monde dehors : vous entrez un par un !', 'Er hat nicht unterschrieben! Wir machen ein Foto. Alle raus: Ihr kommt einzeln rein!', 'He didn’t sign! Let’s take a photo. Everybody out: you come in one by one!', 'joie', 'bravo')],
  tours: [
    {
      who: 'margaux', places: ['milieu', 'table', 'comptoir', 'fenetre'], ok: [['met', 'comptoir']],
      voeu: X('Devant, je suis une cliente. Derrière, je suis la patronne.', 'Davor bin ich Gast. Dahinter bin ich die Chefin.', 'In front of it I’m a customer. Behind it I’m the boss.', 'fier'),
      re: X('Voilà. Je ne bouge plus. Depuis vingt-deux ans.', 'So. Ich rühre mich nicht mehr. Seit zweiundzwanzig Jahren.', 'There. I’m not moving. I haven’t for twenty-two years.', 'fier', 'bravo'),
      rate: {
        milieu: X('Au milieu ? Et qui fait le café ?', 'In der Mitte? Und wer macht den Kaffee?', 'In the middle? And who’s making the coffee?', 'surprise'),
        table: X('À la table ? On va m’apporter la carte.', 'Am Tisch? Gleich bringt man mir die Karte.', 'At the table? They’ll be bringing me the menu.', 'malice'),
        fenetre: X('D’ici, je ne vois plus ma caisse. Je n’aime pas ça.', 'Von hier sehe ich meine Kasse nicht. Das mag ich nicht.', 'I can’t see my till from here. I don’t like that.', 'neutre'),
        assis: X('Assise ? On voit seulement mes cheveux.', 'Im Sitzen? Man sieht nur meine Haare.', 'Sitting? All you can see is my hair.', 'fatigue'),
        autre: X('Non. Pas ici.', 'Nein. Nicht hier.', 'No. Not here.', 'neutre'),
      },
    },
    {
      who: 'marin', places: ['comptoir', 'milieu', 'fenetre', 'table'], ok: [['assoit', 'table'], ['assoit', 'fenetre']],
      voeu: N('J’ai dansé toute la matinée. Je n’ai plus de jambes.', 'Ich habe den ganzen Vormittag getanzt. Ich spüre meine Beine nicht mehr.', 'I’ve been dancing all morning. I can’t feel my legs.', 'fatigue'),
      re: N('Merci. Si je pleure, c’est de joie.', 'Danke. Wenn ich weine, dann vor Freude.', 'Thank you. If I cry, it’s for joy.', 'emu', 'bravo'),
      rate: {
        assis: N('Par terre ? D’accord. Mais je ne me relève plus.', 'Auf den Boden? Gut. Aber ich stehe nie wieder auf.', 'On the floor? All right. But I’m never getting up again.', 'neutre'),
        autre: N('Debout ? Mes jambes disent non.', 'Im Stehen? Meine Beine sagen Nein.', 'Standing? My legs say no.', 'fatigue'),
      },
    },
    {
      who: 'gus', places: ['table', 'comptoir', 'milieu', 'fenetre'], ok: [['met', 'milieu']],
      voeu: G('Pas au bord ! Au bord, on coupe toujours les gens.', 'Nicht an den Rand! Am Rand werden die Leute immer abgeschnitten.', 'Not at the edge! People at the edge always get cut off.', 'panique'),
      re: G('Là ! Tout le monde me voit. C’est pratique, pour eux.', 'Da! Alle sehen mich. Das ist praktisch für sie.', 'There! Everybody can see me. That’s handy for them.', 'fier', 'signature'),
      rate: {
        comptoir: G('Derrière ? Un artiste, derrière ?', 'Dahinter? Ein Künstler, dahinter?', 'Behind? An artist, behind?', 'surprise'),
        fenetre: G('C’est le bord, ça ! Adieu, mon bras gauche.', 'Das ist doch der Rand! Leb wohl, linker Arm.', 'That’s the edge! Farewell, left arm.', 'panique'),
        table: G('Ici ? Je suis presque au bord. Presque coupé.', 'Hier? Da bin ich fast am Rand. Fast abgeschnitten.', 'Here? I’m nearly at the edge. Nearly cut off.', 'panique'),
        assis: G('Par terre ? Avec ce pantalon ?', 'Auf den Boden? Mit dieser Hose?', 'On the floor? In these trousers?', 'surprise'),
        autre: G('Non, non, non.', 'Nein, nein, nein.', 'No, no, no.', 'neutre'),
      },
    },
    {
      who: 'lila', places: ['table', 'pres', 'comptoir', 'fenetre'], ok: [['met', 'pres']],
      voeu: L('Et moi ? Gus sourit seulement quand je lui marche sur le pied.', 'Und ich? Gus lächelt nur, wenn ich ihm auf den Fuß trete.', 'And me? Gus only smiles when I step on his foot.', 'malice'),
      re: L('Parfait. Le retardateur est mis. On ne bouge plus !', 'Perfekt. Der Selbstauslöser läuft. Keiner bewegt sich!', 'Perfect. The self-timer’s on. Nobody move!', 'joie', 'bravo'),
      rate: {
        assis: L('Assise, je n’arrive pas à son pied.', 'Im Sitzen komme ich nicht an seinen Fuß.', 'Sitting down I can’t reach his foot.', 'neutre'),
        autre: L('D’ici ? Son pied est trop loin.', 'Von hier? Sein Fuß ist zu weit weg.', 'From here? His foot’s too far away.', 'malice'),
      },
    },
  ],
  passant: { who: 'marchand', line: M('Pardon. Je passe.', 'Verzeihung. Ich gehe nur durch.', 'Excuse me. Just passing.', 'neutre') },
  fin: [
    L('Tout le monde est net. Sauf un.', 'Alle sind scharf. Bis auf einen.', 'Everybody’s in focus. Except one.', 'malice'),
    G('C’est sa meilleure photo.', 'Das ist sein bestes Foto.', 'It’s the best photo of him there is.', 'joie'),
  ],
};
