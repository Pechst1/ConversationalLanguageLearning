# Bewegte Momente

Regel des Besitzers: In jeder Folge bewegt sich mindestens einmal etwas, und Französisch steuert es. Eine Wette muss nicht mehr in jede Folge.

## Woran man einen guten erkennt

- Ohne den französischen Satz geht es nicht, und Durchprobieren hilft nicht. Jede falsche Antwort hat ihre eigene Folge, am besten eine komische.
- Der erste Versuch zählt. Nach dem zweiten Fehler zeigt jemand, wie es geht. Nichts läuft ab, was vorbei ist, kommt wieder.
- Unter 90 Sekunden. Ein Tippen reicht, ziehen muss niemand. Mit «Bewegung reduzieren» steht das Bild und ist genauso lösbar.
- Der Moment erzählt etwas. Fehlt er, fehlt der Folge ein Stück Geschichte.
- Es gibt ihn auf vier Stufen: A1, A2, B1 und B2. Wer einen neuen schreibt, schreibt ihn viermal, bevor etwas aufgenommen wird.

## Die drei Bausteine

| Baustein | Was die Lernenden tun | Im Drehbuch | Probe |
| --- | --- | --- | --- |
| **Fahrt** | aus dem Fenster sehen: antippen, beschreiben, an der richtigen Stelle halten | `do: 'trajet'` | Folge 2, der Fensterplatz |
| **Weg** | einer Wegbeschreibung folgen, dann selbst eine geben | `do: 'chemin'` | Folge 3, der Schrank |
| **Platz** | mit einem Satz sagen, wer wohin geht und was er dort tut | `do: 'marche'` | Folge 5, das Foto |

## Die vier Stufen

Dieselbe Geschichte und derselbe Witz, aber eine andere Aufgabe. Die Texte stehen in `mouvement/paliers.ts` (A2 in `proben.ts`), und die Prüfungen verlangen alle vier.

| | A1 | A2 | B1 | B2 |
| --- | --- | --- | --- | --- |
| Was man hört | höchstens neun Wörter je Satz, die Bedeutung steht darunter | klare Sätze | umschrieben, nicht genannt | Rätsel, Umwege, ein Versprecher |
| Was man tut | tippen, weniger Schritte | Sätze aus Bausteinen | bei Fahrt und Weg eigene Sätze | überall eigene Sätze |
| Fahrt | zwei Aufgaben, langsamer | vier Aufgaben | die Straße selbst beschreiben | dazu sagen, was daran nicht stimmt |
| Weg | eine Ansage, ein Schritt; dann zwei eigene | zwei Ansagen, dann drei eigene | eine lange Ansage, dann frei führen | den ganzen Weg in einem Zug |
| Platz | der Wunsch ist kurz und direkt | der Wunsch deutet es an | zwei Wünsche hängen zusammen | dazu selbst schreiben, wer wohin geht |

- **Eigene Sätze** liest `mouvement/entend.ts` mit festen Regeln, ohne KI und ohne Kosten. Tippfehler, fehlende Akzente und viele Arten, dasselbe zu sagen, gehen durch. Was nicht verstanden wird, ist kein Fehler: Es wird nachgefragt, und nach zwei Mal liegen die Wörter bereit.
- **Wer welche Stufe bekommt:** Die Geschichte wird in A1, A2 und B1 erzählt. Wer darüber ist, hört sie wie B1 und bekommt die Szenen von B2. Wer bei A1 ist, bekommt die A1-Szene auch in Folgen, die noch in A2 erzählt werden.

Dazu für jede normale Szene: `marche: true` an der Einstellung, dann gehen alle zu Fuß, `par: 'gauche'` lässt jemanden von links hereinkommen. Das kostet eine Zeile.

Kosten: **klein** = nur Text und Daten, etwa ein halber Tag. **Mittel** = dazu neue Zeichnungen oder eine neue Regel, ein bis zwei Tage. **Groß** = ein neuer Baustein, drei Tage und mehr. Aufnahmen kommen überall dazu.

## Folge 1 bis 20

| Folge | Der Moment | Welches Französisch steuert | Baustein | Kosten |
| --- | --- | --- | --- | --- |
| 1 Die fehlende Seite | Im Mistral reden alle zugleich. Du setzt sie so um, dass Margaux jeden hört. | «à côté de», «loin de», «entre» | Platz | klein |
| 2 Zwei Croissants | Du hast den Fensterplatz, den sonst Odile hatte, und erzählst Monsieur Marchand die Straße. | «il y a … avec», Farben, «devant», «après» | Fahrt | **gebaut** |
| 3 Die Methode | Marin trägt nachts Gus’ Schrank durchs Viertel und sieht nichts. Gus lotst ihn am Telefon, dann du. | «tourne à gauche après …», «jusqu’à» | Weg | **gebaut** |
| 4 Die verlorenen Wörter | Eine Wand mit Zetteln. Lila sagt, was Odile *nicht* mehr wusste, und nur diese Zettel fallen. | Verneinung: «ne … plus», «ne … jamais» | Platz, mit Dingen statt Leuten | mittel |
| 5 Zehn Uhr | Lila macht ein Foto von allen. Jeder sagt, was er möchte, keiner sagt, wo. Einer läuft durchs Bild. | «se met derrière», «s’assoit à la table» | Platz | **gebaut** |
| 6 Die Aufzugsprüfer | Gus und du im Aufzug. Er fährt genau dahin, wo dein Satz ihn hinschickt, auch in den Keller. | «au troisième», «au-dessus de», «en bas» | Weg, senkrecht | mittel |
| 7 Das Gesicht fehlt | Lucien erinnert sich, und das Bild malt sich dazu, Satz für Satz. Dein Satz bestimmt, wo sie steht. | «où», «qui», Imparfait | Platz auf der Leinwand (daneben gibt es den Probefilm) | mittel |
| 8 Zwei Herren, ein Croissant | Ein Teller fährt über die Theke. Du lässt ihn beim Richtigen halten. | «plus … que», «celui de gauche», «celui qui …» | Fahrt, der Tresen ist die Straße | mittel |
| 9 Sie hat deine Hände | Lila geht nachts auf Luciens Haus zu und dreht immer wieder um. Du sagst ihr, was sie als Nächstes tun kann. | «tu peux», «tu dois», «elle vient de …» | Weg | klein |
| 10 Derselbe Fehler | Lila und Lucien zeichnen nach deiner Ansage. Beide machen denselben Fehler, an derselben Stelle. | «plus à gauche», «un peu plus petit», «pourriez-vous» | Platz, mit Strichen | mittel |
| 11 Das falsche Stockwerk | Camilles Hausmodell: Du stellst die kleinen Figuren ins richtige Zimmer. Gus stellt die Ente dazu. | «se trouve», «au-dessous de», reflexives Perfekt | Platz | mittel |
| 12 Das Alibi | Der Abend läuft als Theater ab, wie Margaux ihn erzählt. Du hältst an, wo ihr Satz nicht stimmt. | «pendant que», «avant», «après», Uhrzeiten | Fahrt, die Zeit ist die Straße | mittel |
| 13 Sag nichts | Camille kommt die Treppe hoch. Mit einem Satz holst du Margaux an ihre Seite, oder du setzt dich dazu. Kein Witz hier. | «assieds-toi à côté de», «parce que» | Platz, eine einzige Runde | klein |
| 14 Ein reizender Mann | Roux schiebt dir Dinge über den Tisch: Macarons, Karte, Vertrag. Du sagst, was zurückgeht. | «je voudrais que», «sans», «pas celui-ci» | Fahrt, der Tisch läuft | mittel |
| 15 Der sechste Dezember | Alle stehen, wo sie nach dem Streit nicht stehen wollen. Gus trägt die Sätze hin und her. Du sagst ihm, zu wem. | «dis à … que», «lui», «leur» | Platz | klein |
| 16 Gleis acht | Aus dem Zug: Paris, Felder, Meer. Marin nennt, was kommt, und du siehst es zuerst. Gus winkt erst draußen, dann drinnen. | «dans cinq minutes», «on va voir», «y» | Fahrt | mittel (neue Landschaft) |
| 17 Elf Wörter | Hervés Küche, er sagt höchstens drei Wörter. Du holst, was er meint. Falsch geholt, wird trotzdem gekocht. | «en», «y», Mengen | Weg durch ein Zimmer | mittel |
| 18 Die Tür, das Fenster, die Tasse | Die Zettel sind abgefallen. Du sagst, was wohin gehört, und sie gehen an ihren Platz. | die Wörter, die wirklich sitzen, «sur», «contre» | Platz, mit Dingen | klein (nach Folge 4) |
| 19 Es ist Sonntag | Vier Stühle hintereinander, und der 46er fährt. Du erzählst die Straße, die Odile kennt. Sie stimmt, weil du sie seit Folge 2 kennst. | «il y a», «on passe devant», Zukunft | Fahrt, ohne ein einziges echtes Fenster | klein |
| 20 Der 46er hat Verspätung | Du fragst Fremde am Hafen und gehst, wohin sie dich schicken. Einer schickt dich falsch und kommt dir nach. | «vous avez vu …», «tout droit jusqu’au phare» | Weg | mittel (neuer Plan) |

Die schönste Linie: Fahrt 2 wird Fahrt 19. In 2 siehst du für Odile hinaus, in 19 fährst du mit ihr, ohne dass sich etwas bewegt außer den Leuten auf den Stühlen.

## Mehr Leben

Der Besitzer, 31. Dezember 2026, nachdem er die drei Szenen gespielt hat: Sie sind gut und kommen hinein. Die nächsten sollen lebendiger sein, mit mehr, was außenherum
passiert, mehr Details, Geräuschen und Musik. Kein Videospiel. Das ist die Richtung für neue Folgen, gebaut ist davon noch nichts.

- **Im Hintergrund hat jemand oder etwas ein eigenes kleines Leben.** Eine Katze sucht sich einen Platz, jemand gießt Blumen, eine Kundin zählt ihr Kleingeld. Es geht weiter, ob man hinsieht oder nicht.
- **Die Welt antwortet.** Auf das Antippen: Die Glocke klingelt, die Katze schaut hoch. Und auf den Satz: Wer zu weit geschickt wird, scheucht unterwegs die Tauben auf.
- **Der Ort klingt.** Tassen im Mistral, der Bus, Regen, Schritte im Treppenhaus. Dazu eine kurze Musik für einen Ort oder eine Figur.
- **Stille bleibt an den ernsten Stellen.** Wenn es um Odile geht, hört auch der Hintergrund zu.

Was dabei immer gilt:

- Alles liegt leise unter den Stimmen und geht mit «Töne» in den Einstellungen aus.
- Ohne Ton und mit «Bewegung reduzieren» ist jede Aufgabe genauso lösbar. Was man wissen muss, steht im Satz, nie nur im Geräusch.
- Nichts lenkt vom Satz ab: Solange man zuhört oder schreibt, wird es außenherum ruhiger. Nichts muss schnell gehen.
- Keine Jahreszeit, kein Fest, kein Datum, wie in der ganzen Geschichte.

## Weitere Ideen

- **Ohren statt Augen** (mittel): Es ist dunkel, das Licht geht im Treppenhaus alle drei Minuten aus (Folge 21). Du hörst nur, wer wo steht, und tippst ins Schwarze. Dann geht das Licht an.
- **Dolmetschen im Gehen** (groß): Zwei gehen nebeneinander, einer kann kein Französisch. Sie bleiben stehen, bis dein Satz drüben ankommt.
- **Der Spiegel** (mittel): Gus macht nach, was du beschreibst, mit dem ganzen Körper: «lève le bras gauche». Gut für Körperteile und Befehle.
- **Die Kettenreaktion** (groß): Ein Satz mit «quand … alors …» stößt etwas an: Die Tür geht auf, der Hund läuft los, der Kaffee fällt. Du setzt die Reihenfolge.
- **Das Diktat für den Maler** (mittel): Lucien malt genau, was du sagst. Das Bild hängt danach in deinem Zimmer.
- **Verkehrt herum** (klein): Eine Fahrt zurück. Dieselbe Straße, aber jetzt heißt es «avant» statt «après».
- **Der Statist** (klein): Im Hintergrund jeder Szene geht eine Person ihren eigenen Weg. Wer sie anspricht, erfährt am Ende der Woche ihre Geschichte.

## Reihenfolge, die sich lohnt

1. Folge 1, 9, 13, 15 und 19: Sie brauchen nur Text.
2. Dinge statt Leute auf dem Platz (Folge 4). Das trägt danach auch 10, 11 und 18.
3. Neue Landschaft für die Fahrt (Folge 16) und der Hafenplan (Folge 20).
4. Erst dann ein neuer Baustein.
