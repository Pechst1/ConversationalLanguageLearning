# Ein Tag aus einem Guss

*Probe vom 31. Dezember 2026, hinter dem Schalter `jourEnsemble`, der **aus** ist. Sie lockert die Entscheidung vom
23. Dezember (Geschichte und Themen getrennt, `themen.md`). Bis der Eigentümer sie gespielt und ja gesagt hat, gilt `themen.md`.*

**In einem Satz.** Wer die App öffnet, drückt einen roten Knopf und bekommt einen ganzen Abend: üben, erleben, spielen. Auswählen
darf man, muss man aber nie.

## Der Tag

| | Tag mit Folge | Freier Tag |
| --- | --- | --- |
| 1 | Üben, etwas kürzer als heute | Üben, etwas kürzer als heute |
| 2 | die Folge | das nächste Kapitel des geöffneten Themas, wenn es zum Niveau passt; sonst die Wiederholung, am zweiten freien Tag Romys Zeitung (sie braucht Netz) |
| 3 | ein Spiel, etwa drei Minuten | ein Spiel, etwa drei Minuten |
| dann | der Abend und der Ausblick auf morgen, wie gebaut | nach Hause |

- **Der rote Knopf** kennt den nächsten Schritt, auch wenn man mittendrin aufgehört hat. Darüber stehen zwei Punkte: Folge, Spiel.
- **Die Einladung.** Nach der Folge steht jemand am Tresen und braucht Hilfe: Marins Koffer haben ihre Wörter verloren, Margaux’ Zeitung
  ist voller Fehler. Darunter steht, was heute wackelig war. «Heute nicht» ist eine gute Antwort, niemand fragt nach. Am nächsten Tag ist die Einladung weg.
- **Welches Spiel?** Es folgt aus den Fehlern des Tages: Wörter → Koffer, Verbformen → Dächer, übersehene Fehler → Druckerei, Lücken →
  Kanal, ein Satz, der nicht kam → Souffleur, nicht verstanden → Service. Nie zweimal hintereinander dasselbe, ohne Ton kein
  Hörspiel, auf A1 nichts zu tippen. Ohne Fehler kommt das am seltensten gespielte.
- **Am Abend läuft keine Uhr.** Das Spiel hat 8 bis 14 Aufgaben statt einer Zeit, keinen Rekord und keine Rangliste. Die gibt es weiter unter «Entdecken».
- **Zeit.** Das Üben gibt etwa eine Minute ab: höchstens sechs Karten, die nur wiederholt werden, und den leichteren von zwei Sätzen
  alter Regeln. Neues, zu Schreibendes, die Regel des Tages und das Bauen von Sätzen bleiben. Der Tag wird damit **etwa zwei Minuten
  länger** als heute (bei normalem Tempo 15 bis 17 Minuten statt 13 bis 15).

## Unten am Bildschirm: Heute, Entdecken, Mein Französisch

**Dafür.** Heute fragen drei gleich große Türen jeden Tag «wohin?». «Heute» ist die Antwort, die App öffnet immer dort. «Entdecken» hält Themen und
Spiele zum Stöbern bereit. «Mein Französisch» zeigt, was sitzt, was wackelt und welche Fehler wiederkommen; bisher liegt das versteckt im Heft.
**Dagegen.** Themen und Spiele rücken einen Tipp weiter weg, und wer nur ihretwegen kommt, sucht kurz. Dafür begegnen sie jetzt allen von
selbst. **Empfehlung: ja.**

**Was getrennt bleibt.** Die Geschichte setzt kein Thema voraus und verrät keins, und umgekehrt. Ein Kapitel kommt nur, wenn man
das Thema selbst geöffnet hat; vor der Geschichte steht nie Gold. Nichts läuft ab.

## Die Entscheidung: Soll das Spiel zählen?

**Entschieden am 31. Dezember 2026: ja, nach einer Woche Probe.** Bis dahin bleibt der Schalter aus.

Heute bewegen Spiele nichts im Lernplan. In der Probe bleibt das so. Die kleinste Änderung wäre:

1. Das Spiel fragt zuerst, was heute schiefging. Das zählt **nicht**, denn der erste Versuch war schon.
2. Danach fragt es, was das Üben abgegeben hat. Hier ist der Versuch im Spiel wirklich der **erste des Tages**, und nur der würde zählen.
3. Er geht an dieselbe Stelle wie jede Übung. Der Server prüft und bezahlt nach den alten Regeln: ein Wort im Koffer wie eine Karte, ein Tor im Kanal oder ein Fehler in der Druckerei wie eine Auswahl.
4. **Kein Wort «sitzt» durch ein Spiel.** Dafür muss man es weiter an drei Tagen schreiben oder sagen. Dächer, Service und Souffleur zählen vorerst nicht.
5. Raten hilft nicht mehr als heute: Ein Tor hat so viele Möglichkeiten wie die Auswahl beim Üben, ein zweiter Versuch zählt nie, und
   ein Fehler holt das Wort früher zurück.

Technisch ist es ein Schalter (`JEU_COMPTE` in `journee.ts`), ohne neue Tabelle. Solange er aus
ist, bleibt fällig, was das Üben abgibt, und kommt am nächsten Tag wieder. Darum gibt es nur wenig ab. Zählt das Spiel, kann es mehr
übernehmen, und der Tag ist wieder so lang wie heute.

## Was dem Konzept noch fehlt

1. **Der Beweis, dass es trägt.** Einmal in der Woche eine kleine, nie gesehene Szene ohne Hilfe: verstehen und selbst antworten.
   Erst das zeigt, ob Gelerntes auch außerhalb der Übung da ist. Das ist die wichtigste Lücke.
2. **Der Tag mit fünf Minuten.** Heute kann man aufhören und weitermachen. Ein ehrlicher kurzer Tag (nur Üben und Spiel) wäre besser als keiner.
3. **Zusammenhängendes Hören und Lesen.** Eine Folge besteht aus kurzen Zeilen. Romys Zeitung ist der Anfang von mehr.

Diese drei sind Vorschläge und nicht gebaut.

## Die Probe ausprobieren

`node web-frontend/scripts/tag-page.mjs <Ordner>` baut sie als eigene Seite ohne Anmeldung, mit vier Tagen zur Auswahl. In der
App auf einem Gerät einschalten: `localStorage.setItem('atelier.jourEnsemble', 'on')`, dann neu laden. Die Stimmen der
Einladungen sind noch nicht aufgenommen; sie stehen nur da.
