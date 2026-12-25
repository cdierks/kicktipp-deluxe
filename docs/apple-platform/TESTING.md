[Übersicht](README.md) · [Quellen](SOURCES.md)

# Abnahme ohne produktive Daten

**Vorschlag.** [Bestand](../../tests) über Node-Testläufer beibehalten. Die folgenden Tests sind geplant. Die rein dokumentarischen Prüfungen dieser Discovery sind davon getrennt.

## Umgebung und Testpyramide

- Wegwerfbare MariaDB mit eigenem Nutzer und isoliertem Schema pro Lauf. Start bei fehlender expliziter Testkennung, falschem Host, produktiver URL oder geteilten Credentials verweigern. Nur synthetische Seeds, Test-Uhr in UTC, feste IDs, kontrollierter Zufall und rücksetzbarer Provider-Stub. Keine Dumps, echten Benutzer, realen Tokens oder ausgehenden Provideranfragen. [Hilfedatenbank](../hilfe.md) weiterhin ohne Sync. Für Sync-Tests andere isolierte Instanz mit Fake verwenden.
- Unit-Tests für Vorzeichen, Differenz, Joker, Datum, Freigabe, Namenssortierung und Ranggleichheit. Parameterisiert für jedes Tipp-/Ergebnispaar 0–5, Grenzen 99, fehlende Werte, Heim-/Gasttausch und Unentschieden. Für Hilfe und App dieselben erwarteten Beispieldaten, echte Punkte ausschließlich vom Server.
- Integrationsläufe mit zwei getrennten DB-Verbindungen und Synchronisationsbarriere vor Commit. Nach jedem Lauf FK, ein ACTIVE, eindeutige externe IDs, exklusive Farbe, höchstens ein Joker sowie Gleichheit aller gespeicherten Punkte mit finaler Neuberechnung prüfen. Schreibabbruch nach Joker-Reset, drittem Match und vor Outbox-Commit injizieren. Alter Zustand muss vollständig erhalten bleiben.
- Vertragsprüfungen linten 3.1, lösen Referenzen auf und validieren Ein-/Ausgaben für **jede** Operation samt negativen Statuscodes, Nullwerten und Beispielantworten. Rückwärtsvergleich gegen letztes freigegebenes Artefakt. Generierten Swift-Client gegen Mock-Transport kompilieren, unbekannte Ausgabefelder, Enum-Änderung, fehlende Pflichtfelder, UTC mit Millisekunden und leere 204 prüfen.
- Web-Regression gegen dieselbe Testinstanz vor und nach Extraktion. Login, Registrierung an/aus, Tippbogen, Joker, Profile, Hilfesuche, Feedback, Admin-Rollen, Tabellenfehler und Export/Import v1/v2. Nachtrag nach Final und unmittelbar folgender Backup-Export als eigener Regressionsfall. RSC- und API-Projektionen bei gleicher Uhr vergleichen. Lokale Test-, Typ-, Lint- und Buildläufe nur mit isolierter Konfiguration. Kein Produktions-Smoke-Test in dieser Phase.

## Reproduzierbares Spielskript

Fiktive Gruppe d1, Spiele m1 bis m9, 18 unterschiedliche Teams. Erstes Spiel beginnt zum Zeitpunkt T, Frist T−5 min. Zwei Konten A und B mit Tipp 2:1 Joker bzw. 1:1 ohne. Vor m1 betragen die aus anderen bereits gewerteten Partien stammenden Anfangswerte im Rechentest 6/9 am Tag und 40/42 in der Saison. Für die Fristprüfung separat mit leerer Wertung starten. Die Schritte 01–02 prüfen Frist und Status zunächst unabhängig. Vor Schritt 04 für die Ergebnisfolge m2–m9 als bereits gewertet laden, m1 ist dort das letzte laufende Spiel. Den ersten Anstoß für diesen separaten Datensatz entsprechend früher setzen. Zeit über injizierte Uhr vorspulen, keine echten Wartezeiten. Der Adapter sieht immer die gesamte Gruppe außer im expliziten Fehlerfall.

| Schritt | Simuliertes Ereignis | Erwartung nach Verarbeitung |
|---|---|---|
| 01 | Frist −1 ms, dann exakt Frist | erste Abgabe möglich, zweite gesperrt. Vorher kein fremdes Paar, danach Vergleich |
| 02 | T, kein Ergebnis, false, leere Tore | AWAITING, kein unterstelltes 0:0 |
| 03 | T+2 min, Typ 1 und 2 beide 0:0, false | kein bestätigter Stand, keine Halbzeit ableiten |
| 04 | T+6 min, Typ 1 bleibt 0:0, Typ 2 1:0, false, Tor g1 Minute 1 | synthetische Variante der [Stichprobe](SPORTS-DATA-RESEARCH.md). LIVE, Projektion 12/9, keine Änderung an Tip.points |
| 05 | dieselbe Revision zweimal und g1 doppelt | gleicher Digest nach Deduplizierung, kein zweiter Versand |
| 06 | 1:1 mit g2, ohne Schützenname | 6/13, kein erfundener Name |
| 07 | bestätigte Pause, danach Fortsetzung, g3 zum 2:1 | 14/9, Saison 48/42, A führt |
| 08 | VAR-Rücknahme g3, wieder 1:1 | 6/13, Ereignis als zurückgenommen, B führt |
| 09 | Unterbrechung, API-Timeout, veralteter Stand | keine Fortschreibung, Zeit sichtbar, nach Schwelle Projektion aussetzen |
| 10 | Fortsetzung und Final 1:1 mit finished=true und Typ 2 | feste Werte 6/13 und 40/46, kein Live-Zuschlag |
| 11 | verspätete ältere Antwort mit abgelaufener Lease | kein Zurücksetzen des Endstands |
| 12 | Korrektur 2:2, geprüft und akzeptiert | zunächst REVIEW, danach 6/12 und 40/45. Neuaufbau ergibt dieselben Summen |
| 13 | manuell gesperrt, abweichender Sync | Sperre gewinnt, Abweichung sichtbar, kein stilles Überschreiben |

Weitere Varianten jeweils von sauberem Ausgangspunkt starten. 0:0 final ohne Tore, fehlender Typ 2 bei finished, vertauschte Teams, nur acht Spiele, Fremd-ID mit Tipps, parallele Begegnungen, Abbruch, Neuansetzung nach Offenlegung und Nachholspiel bei neuem ACTIVE. Ein langsamer Tick blockiert keine Tippabgabe über Netzwerkwarten. Nach Neustart übernimmt nur die neue Lease. 429 mit Retry-After und 5xx verändern keine Punkte. Anbieterzähler für fünf parallele Spiele wie bei einem Block.

## Risikobasierte Freigaben

| Bereich | Negativ- und Grenztests | Bestehensbedingung |
|---|---|---|
| Konto | unbekannt, gesperrt, Passwortwechsel, doppelter Refresh, altes Web-JWT, zwei Geräte | alte Familien abgelehnt, kein Rollenzugriff nach Entzug |
| Trennung | fremde Sitzung, fremdes Pushziel, historische Runde, Admin über normale Rolle, fehlendes Step-up | 401/403/404 nach Vertrag, kein fremder Inhalt oder Seiteneffekt |
| Vertraulichkeit | Frist in Sommerzeitwechsel, frühe Anstoßverlegung, alte Browserseite, Nachtrag | eine serverseitige Grenze, keine fremden Werte vor Freigabe, keine erneute Verdeckung |
| Tippbogen | Web und Gerät zugleich, verlorene Antwort, gleiche UUID mit anderem Body, halbes Paar, zwei Joker | genau ein gültiger Commit, Quittung oder sichtbarer Konflikt |
| Apple | Swift Testing mit Testuhr, URLProtocol oder ClientTransport, XCTest UI mit Offline, Abbruch, Szenenwechsel und Keychain-Fehler | kein falsches Gespeichert, keine Daten des vorherigen Kontos |
| Accessibility | VoiceOver, Dynamic Type maximal, Reduce Motion, hoher Kontrast, Tastatur, 2 und 12 Teilnehmer, 1 und 34 Tage | vollständige Navigation, Tabellenalternative, keine abgeschnittenen Aktionen |
| APNs | Testsender und isoliertes Gerät, 410, Tokenwechsel, Ruhezeit über Mitternacht, verspätete Zustellung, Ablehnung | keine sensiblen Inhalte, Ablauf und Sperren respektiert |
| Widgets und Activity | Previews je Größe, geschützter Cache, stale-date, Ende, doppelter Push, Payload über Budget | keine alte Revision, Ersatzansicht und korrekter Ziel-Link |
| Last | 12 parallele Leser, 4 gleichzeitige Writes und Sync im Staging, kalte und warme Starts getrennt | Vorschlag p95 Board <500 ms, Tippcommit <1 s ohne Clientnetz, keine Deadlocks ohne Behandlung, RAM-Reserve messen |
| Wiederherstellung | isolierter Restore und kompatibler Rollback mit deaktiviertem Versand | keine reaktivierten Sitzungen, keine alten Pushes, vollständige Neuberechnung identisch |

Ergebnisse je Commit, Plattform, Vertragsversion und anonymem Fixture-Stand protokollieren. Kein P3-Rollout ohne separaten [Messnachweis](OPERATIONS.md).
