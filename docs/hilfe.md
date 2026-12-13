# Hilfe und Spielregeln pflegen

## Artikel und Verweise

1. Titel und dauerhaften Slug in `src/lib/help-links.ts` ergänzen. Dort stehen auch die alten Lesezeichen, die Kurzinfos und ihre Abschnittsziele.
2. In `src/lib/help.ts` einen Artikel mit Kategorie, Einleitung, Abschnitten, verwandten Seiten und gegebenenfalls einem App-Link eintragen. Die Reihenfolge bestimmt die Übersicht. Die FAQ verweist über `slug#abschnitt` auf die Antwort im Artikel.
3. Bestehende Slugs und Abschnittskennungen beibehalten, wenn sich der Wortlaut ändert. Unter `keywords` Synonyme und Begriffe aus dem Sprachgebrauch der Runde ergänzen. Die Suche verknüpft mehrere Wörter innerhalb eines Abschnitts.
4. Eine Kurzinfo mit `HelpHint` direkt neben der betroffenen Funktion einbauen. Auf kleinen Bildschirmen öffnet sie ein Sheet. Das Ziel steht in `destinations`.
5. Neue Beispiele als `Figure` anlegen und im Artikelrenderer zuordnen. Nur den benötigten Ausschnitt an interaktive Komponenten übergeben. Weder Serveraktionen noch Verweise auf fiktive Spieler in die Abbildung einbauen.

Die Spielleiterhilfe steht in `src/app/(app)/hilfe/guide.ts`. Die Übersichtsseite lädt den Eintrag nur für verifizierte Admins in die Suche. Der Direktaufruf prüft die Rolle zusätzlich auf dem Server. Verwaltungsinhalte gehören nicht in die allgemeine Artikelliste.

## Beispielrunde

Die Artikel lesen die fiktive Saison aus `src/lib/help-season.ts`. Die Datenbank ist nur für Aufnahmen und Tests der angemeldeten App nötig. Zwölf Spieltage mit je neun Begegnungen bilden die Ausgangslage. Der achte zeigt die geteilte Führung, der zehnte bis zwölfte Alex’ Aufholjagd. Bei Änderungen zuerst die gewünschten Spieltagswerte und Joker anpassen, danach die berechneten Ergebnisse mit `npm test` überprüfen. Alle Werte beruhen auf `calculatePoints`.

### Lokale Datenbank vorbereiten

Eine leere lokale MySQL- oder MariaDB-Datenbank namens `kicktipp_hilfe` auf 127.0.0.1 einrichten. Dem eigenen Benutzer `hilfe` ausschließlich Rechte auf diese Datenbank geben. Für diese Instanz keine Synchronisationsjobs starten. Die OpenLigaDB-Anbindung blockiert Spielimporte für diese Datenbank und liefert eine lokale Beispieltabelle.

In einer separaten PowerShell die Umgebungsvariablen `HELP_DATABASE_URL` (Format `mysql://hilfe:PASSWORT@127.0.0.1:PORT/kicktipp_hilfe`) und `HELP_PASSWORD` (eigenes Testpasswort mit mindestens zwölf Zeichen) setzen. Zugangsdaten nicht einchecken. Der normale Wert von `DATABASE_URL` bleibt beim Aufruf von `db:help` unverändert.

```powershell
if (!$env:HELP_DATABASE_URL -or !$env:HELP_PASSWORD) { throw 'Testzugang fehlt' }
$url = [uri]$env:HELP_DATABASE_URL
if ($url.Host -ne '127.0.0.1' -or $url.AbsolutePath -ne '/kicktipp_hilfe' -or $url.UserInfo -notlike 'hilfe:*') { throw 'Testdatenbank prüfen' }
$previous = $env:DATABASE_URL
try {
    $env:DATABASE_URL = $env:HELP_DATABASE_URL
    npm.cmd run db:migrate
    if ($LASTEXITCODE) { throw 'Migration fehlgeschlagen' }
} finally { $env:DATABASE_URL = $previous }
npm.cmd run db:help -- 1
```

Der Befehl erzeugt acht Testkonten. Er ersetzt bei erneutem Aufruf die Begegnungen und Tipps der Beispielsaison, setzt die Kontoangaben zurück und lässt vorhandene Rückmeldungen stehen. Fremde Konten und Saisons führen zum Abbruch. Die normale Initialisierung und der Produktivstart rufen ihn nie auf.

| Phase | Stand am 13. Spieltag |
|---|---|
| 0 | Alle Tipps abgegeben, Frist läuft |
| 1 | Eine Stunde vor der Frist, Alex fehlt ein Tipp und der Joker |
| 2 | Frist abgelaufen, noch kein gewertetes Spiel |
| 3 | Eine Partie beendet, eine live |
| 4 | Alle Spiele beendet |
| 5 | Nachträgliche Eingabe freigegeben |
| 6 | Die zweite Begegnung wird nachgeholt |

Für exakte Wiederholungen kann `HELP_NOW` als ISO-Zeitpunkt mit Zeitzone vorgegeben werden. Die App selbst verwendet die aktuelle Uhrzeit. Für die interaktive Prüfung einer Frist `HELP_NOW` weglassen und die Phase kurz vor dem Test neu einspielen.

### Aufnahmen erstellen

```powershell
try {
    $env:DATABASE_URL = $env:HELP_DATABASE_URL
    $env:NEXTAUTH_URL = 'http://127.0.0.1:3437'
    node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3437
} finally { $env:DATABASE_URL = $previous }
```

Mit `alex@example.test` und dem Testpasswort anmelden. Als Kontrolle muss Alex nach Spieltag 12 bei 181 Punkten stehen, Jonas bei 184. Vor Aufnahmen prüfen, dass nur die Beispielrunde sichtbar ist. Entwicklungsindikatoren ausblenden, auf geladene Schriften und Wappen warten.

- Bei Änderungen an der mobilen Kopfzeile oder Navigation auf `/dashboard/12` mit 390 × 540 CSS-Pixeln und doppelter Pixeldichte aufnehmen.
- Bei Änderungen am Desktop-Kontomenü dieselbe Seite mit 1280 × 840 CSS-Pixeln öffnen, unten links Alex auswählen und den Bereich ab (0, 530) mit 552 × 310 CSS-Pixeln aufnehmen.
- Jeweils in Hell und Dunkel als WebP in `public/hilfe` ablegen. Die Namen beginnen mit `mobile-` oder `menu-` und enden auf `light.webp` oder `dark.webp`. Bildbeschreibung und Vergrößerung im Smartphone- und Kontoartikel prüfen.
- Nach Abschluss den Testserver beenden. Für eine neue Runde dieselbe Testdatenbank mit `npm.cmd run db:help -- 1` zurücksetzen.

## Abnahme

`npm test`, `npm run typecheck` und `npm run build` ausführen. In der angemeldeten App alte Lesezeichen, Suche und Zurücknavigation, Eingabe per Tastatur, mobile Kurzinfos, Farbauswahl und Jokerwechsel überprüfen. Die Beispiele dürfen keinerlei Speichervorgänge auslösen. Bei Änderungen am Layout mit 320, 375, 390, 430, 768, 1024, 1280 und 1440 Pixeln prüfen.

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
