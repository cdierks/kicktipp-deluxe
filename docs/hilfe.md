# Hilfe und Spielregeln pflegen

Die Texte für die Runde stehen in `src/lib/help.ts`, die Anleitung für Spielleiter auf der geschützten Seite `/hilfe/spielleiter`. Jeder Abschnitt hat eine dauerhafte Kennung. Ändere bei einer neuen Überschrift nur den Titel, damit gespeicherte Links weiterhin funktionieren. Pflege kurze Erklärungen für mehrere Stellen einmal unter `notes`.

## Sprache

Schreibe so, wie du einem Mitspieler aus der Runde eine Frage beantworten würdest. Sprich ihn mit „du“ an. Verwende die Bezeichnungen aus der App. Fußballkenntnisse kannst du voraussetzen. Bei einer Frage zur Wertung hilft meist ein konkreter Tipp mit dem zugehörigen Ergebnis.

„Auch für ein Unentschieden gibt es drei Punkte, wenn du das genaue Ergebnis verfehlt hast. Das ist beispielsweise der Fall, wenn du ein 1:1 getippt hast und das Spiel 2:2 endet.“

Lies die Texte vor dem Veröffentlichen am Stück. Streiche Floskeln, Werbung, erzwungene Witze, dekorative Emojis und Zusammenfassungen, die nur die Antwort wiederholen. Prüfe, ob Satzbau und Länge zur jeweiligen Frage passen. Orientiere dich auch an den [Hinweisen der Wikipedia](https://de.wikipedia.org/wiki/Wikipedia:Anzeichen_f%C3%BCr_KI-generierte_Inhalte).

## Bei einem Update

Prüfe bei Änderungen an der Wertung, der Abgabefrist oder der Oberfläche die zugehörigen Hilfetexte, Kurzinfos, FAQ und die Einführung im selben Arbeitsschritt. Die Beispiele im Punkterechner nutzen die Wertung der App. Ergänze bei Bedarf die Tests.

Trage unter „Was ist neu?“ den jüngsten Eintrag oben mit dem tatsächlichen Veröffentlichungsdatum und der App-Version ein. Beschreibe, was sich für die Runde ändert. Prüfe die Anleitung für Mobilgeräte bei Änderungen in Safari oder Chrome.

## Einführung und Datensicherung

Vor dem ersten Start der Version 6.2.0 die Daten sichern und die Prisma-Migration mit dem regulären Deployment ausführen. Bestehende Konten überspringen die Einführung. Neue Konten behalten nach dem Abschluss oder Überspringen ihren Status auf allen Geräten.

Sicherungen im Format 2 enthalten auch den Posteingang. Ein Import ersetzt alle Daten. Beim Einlesen von Format 1 wird der Posteingang geleert und die Einführung für alle wiederhergestellten Konten als abgeschlossen markiert.
