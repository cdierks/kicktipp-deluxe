[Übersicht](README.md) · [Quellen](SOURCES.md)

# Abschlussbericht zur Apple-Discovery

**13.12.2026 · Repository 7b7e388 · Freigabe offen**

## Entscheidung in Kürze

Eine native Apple-App kann Konten, Spieldaten und Regeln mit der bestehenden Web-App teilen. Ein separater Backend-Betrieb ist für die private Runde derzeit nicht begründet. Der wesentliche Aufwand liegt im Vereinheitlichen der Regeln und Sitzungen, im sicheren Umgang mit unvollständigen Sportdaten und in der selbstständigen Pflege zweier Oberflächen.

**Kostenlose Live-Daten wurden während einer Bundesliga-Begegnung tatsächlich beobachtet.** Der [öffentliche Gruppenabruf](https://api.openligadb.de/getmatchdata/bl1/2026/13) enthielt für ID 83267 um 14:36:26 UTC ein 1:0, das Tor mit Spielminute 1 und den noch offenen Spielstatus `matchIsFinished=false`. Schon vorher existierten zwei Ergebnisobjekte ohne Tor. Der Typ des Ergebnisobjekts allein trennt Zwischen- und Endstand daher nicht. Das [Messprotokoll](SPORTS-DATA-RESEARCH.md) enthält die betreffenden Zeitpunkte. Die Werte der URL ändern sich laufend.

**Ein Pilot ohne zusätzliche Feed- oder Servergebühr erscheint machbar.** Das vorhandene Hosting-Modell unterstützt grundsätzlich Cron und Serverprozesse. Regelmäßige automatische Endstände und ein belastbarer Live-Dienst haben unterschiedliche Voraussetzungen. Für eine Zusage fehlen Hostprüfung, Reserven und Mehrspielmessung. Eine Aktualisierung wenige Sekunden nach jedem Tor lässt sich nicht versprechen.

## Technische Beurteilung

| Bereich | Ergebnis und Empfehlung |
|---|---|
| Webbestand | 17 Seiten, 25 Server Actions und zwei Route Handler. Gute Grundlage durch Prisma-Transaktionen, Fristfunktion, Tipp-Revision, Punktefunktion und Providerprüfung. Dashboard und historische Route wiederholen Leseaufbau, Statistik und Profil rechnen teils separat. |
| Datenkonsistenz | Nachträge können Punkte auf null setzen und damit den validierten App-Export blockieren. Terminverschiebungen können eine dynamische Frist beeinflussen. Saison und aktiver Spieltag werden unabhängig gewählt. Diese Fälle zuerst ohne Produktionsdaten absichern. |
| System | Next.js mit gemeinsamen Anwendungsdiensten, zwei Transportwegen und einer MariaDB. Der Browser behält NextAuth und Actions. Apple verwendet ausschließlich v1. Versionierte DTOs, Serveruhr und aktuelle Rollen bilden die Grenze. |
| SwiftUI | Features mit kleinen beobachtbaren Modellen, async/await und Actors, URLSession, Keychain und flüchtigen Entwürfen. Generierten Swift-Client vor Festlegung auf dem Mac testen. iPhone und adaptives iPad ab 26 vorbehaltlich der Geräteabfrage. |
| Authentifizierung | Bestehende Konten und Passwortprüfung teilen. Opaque Access-Token für 10 min, einmalig rotierende Refresh-Token mit 30 Tagen Inaktivität und 90 Tagen Obergrenze als Entwurf. Sofortiger Widerruf auch des Webzugangs über Kontoversion. Face ID nur lokal. |
| Verteilung | Erst eigene Geräte, dann TestFlight, später Unlisted bei Genehmigung. Unlisted-Link ist weitergebbar. Markennamen, Wappen, Datenrechte, Kontolöschung und Datenschutzhinweise vor externer Verteilung klären. |

## Spielbetrieb und Kosten

Der [Cron-Handler](../../src/app/api/sync/route.ts) ist tatsächlich vorhanden. Die aktuelle Implementierung schreibt nur bestätigte Typ-2-Ergebnisse und bewertet diese atomar. Die Live-Hilfe ist eine Simulation. Der laufende Cron-Betrieb ist nicht belegt. Ein minütlicher blinder Aufruf des heutigen Handlers wäre keine geeignete Lösung. Die [Nutzungsbedingungen](https://www.openligadb.de/nutzungsbedingungen) verlangen Rücksicht auf das gesamte Ligabudget. Ein lokaler Zeitgeber soll live zunächst den Änderungsmarker lesen und nur bei Änderung den nächsten freien Platz für die ganze Runde nutzen. Derselbe Mechanismus muss manuelle Abrufe und die Tabelle berücksichtigen.

- **Verbrauch.** Im gewählten Modell 122 externe Abrufplätze für einen einzelnen regulären Blocktag, auch mit parallelen Spielen. 606 pro Spieltag mit fünf Fenstern, 614 pro typischer Woche und 21.130 im 365-Tage-Modell für 34 solche Runden. Abweichende Ansetzungen, Sonderfälle und Verzögerungen gesondert kalkulieren.
- **Latenz.** Selbst nach Eingabe bei der Quelle können im Startmodell rund eine Minute bis zur Prüfung, eine weitere bis zum Datensatz und bis zu 60–90 Sekunden bis zum nächsten sichtbaren Clientabruf hinzukommen. Das ist eine Beispielrechnung ohne Rückstau. Für das beobachtete Tor fehlen eine externe Referenzzeit und lückenlose Messung.
- **Wertung.** Eine getrennte Live-Projektion ist mit der vorhandenen Punktefunktion machbar. Der Joker auf 2:1 bringt beim 1:0 sechs, beim 1:1 null und beim 2:1 acht vorläufige Punkte. Eine Rücknahme löscht nur diesen Beitrag. Der Final-Commit übernimmt bestätigte Werte genau einmal. Bereits manuell korrigierte Spiele schützen.
- **Apple.** ActivityKit und Dynamic Island sind für einen Anstoßblock realistisch, inklusive zeitgestempelter, datensparsamer APNs-Updates. Keine garantierte Hintergrundausführung. Widgets eignen sich für Fristen und Zusammenfassungen. Toralarme erst nach Datenabnahme.
- **Andere Anbieter.** football-data.org verzögert kostenlose Scores. API-Football erlaubt 100 Abrufe täglich mit saisonalen Grenzen. TheSportsDB hat kostenpflichtige Livescores, Sportmonks umfasst die Bundesliga nicht im Gratisumfang, Sportradar bietet nur eine befristete Erprobung als nachgewiesenen kostenlosen Weg. Keine kostenlose Alternative mit nachgewiesener zuverlässiger Torlatenz.
- **Betrieb.** Zusätzlicher Feed und Server im günstigen Fall 0 € pro Monat auf dem bestehenden Konto. Grundpreis, Entwicklungsgerät und mögliche Erweiterungen unbekannt. Für die reguläre Apple-Verteilung [99 USD jährlich](https://developer.apple.com/programs/) als Listenpreis ansetzen, lokale Währung prüfen. Kein bezahltes Abo erforderlich, um mit der isolierten fachlichen Vorarbeit zu beginnen.

## Freigabe und Nachweise

1. Betriebsstand ohne Geheimnisse bestätigen. Hostgeneration, Ressourcen, Node-Version, Proxy, vorhandener Zeitplan, ausgehendes HTTPS und HTTP/2 sowie Wartungszuständigkeit fehlen. Node 20 im Buildstandard ist ausgelaufen.
2. Nachtragsregeln, Offenlegung, Ranggleichstand, Sitzungswiderruf und historische Folgen der Kontolöschung entscheiden. Vorgeschlagene bewusste Abweichungen sind vollständige Backups ausschließlich im Web und Spitzname statt vollständigem Namen in mobilen Mitspielerprofilen.
3. Gerätebestand, Mac, Rechte, Budget und Distributionsweg prüfen. 14 Architekturentscheidungen sind Proposed. Keine neue Codebasis anlegen, bevor diese Grundlage geprüft und freigegeben wurde.
4. **Erster Entwicklungsschritt nach Freigabe** ist B01/B02 zur Testisolation und Sicherung der aktuellen Regeln. Für den Kern sind 48–77 PT geschätzt. Den Live-Piloten gesondert gegen mindestens drei Runden und 30 unabhängig referenzierte Tore messen. Wenn Aktualität oder Abdeckung nicht ausreichen, bei Endständen und zeitgestempelten Zwischenständen ohne Toralarm bleiben.

## Durchgeführte Prüfungen

| Prüfung | Ergebnis |
|---|---|
| Bestand | 17 page.tsx, zwei Route Handler, acht Action-Dateien mit 25 exportierten Serverfunktionen. Alle Funktionsnamen im Audit nachgeprüft |
| REST | OpenAPI 3.1.0, 49 Pfade und 56 Operationen. Redocly CLI 2.91.0 mit recommended ohne Fehler oder Warnung. YAML-Rundlauf, eindeutige operationId, Pfadparameter, Admin-Kennzeichnung und Abgleich mit Katalog |
| Datenmodelle | 91 Schemas mit Ajv 8.20.0 im Modus 2020-12 kompiliert. Problem und Replacement als positive Beispiele, ungültige Torwerte als Negativfälle geprüft |
| Dokumentation | Mermaid 11.17.2 parst acht Architektur- und zwei Zustandsdiagramme. Relative Linkziele, Tabellenstruktur, Quellenzuordnung, ADR-Pflichtabschnitte und Verzeichnisindex geprüft |
| Fachliche Regression | `npm test` mit 26 bestandenen Bestandstests. Fünf synthetische Ergebniskombinationen für zwei Tipps mit calculatePoints gegengeprüft |
| Arbeitsbaum | HEAD-Konventionscheck, Git-Diffs einschließlich unversionierter Dokumente und Leerraumprüfung. Nur neue Dateien unter docs/apple-platform. Vorbestehender unversionierter Ordner unverändert gelassen |
| Grenzen | Kein produktiver Test, kein Build der App, keine Swift-Generierung, keine Laufzeitprüfung der entworfenen API, kein APNs-Versand, keine Migration oder Synchronisation. Formatprüfung belegt keine Ende-zu-Ende-Funktion |

## Dateiübersicht

40 neue Dateien, davon 25 geforderte Einzeldokumente einschließlich YAML, dieser Bericht und 14 ADRs. Bestehende Dateien unverändert. [Zentraler Einstieg mit sämtlichen Einzel-ADRs](README.md).

| Fragestellung | Dokumente |
|---|---|
| Wie funktioniert die Anwendung heute? | [Audit](CURRENT-STATE-AUDIT.md) · [Funktionen](FEATURE-PARITY.md) · [Seiten und Dialoge](SCREEN-INVENTORY.md) |
| Welche Daten lassen sich wie schnell zeigen? | [Anbietervergleich und Messreihe](SPORTS-DATA-RESEARCH.md) · [Live-Verarbeitung](LIVE-DATA-ARCHITECTURE.md) · [Betriebs- und Kostenmodell](OPERATIONS.md) |
| Wie verbinden sich die Clients? | [Architektur und acht Diagramme](ARCHITECTURE.md) · [REST-Vertrag](API.md) · [OpenAPI 3.1](openapi.yaml) |
| Wie bleiben Daten geschützt? | [Anmeldung](AUTHENTICATION.md) · [Sicherheit und Datenschutz](SECURITY.md) |
| Wie wird die native App aufgebaut? | [SwiftUI-Architektur](APPLE-ARCHITECTURE.md) · [Designsystem](APPLE-DESIGN-SYSTEM.md) · [Systemintegrationen](APPLE-INTEGRATIONS.md) · [Plattformen](PLATFORM-STRATEGY.md) |
| Wie wird ausgeliefert? | [Repositorys und CI](REPOSITORY-STRATEGY.md) · [Verteilung und Rechte](DISTRIBUTION.md) · [Teststrategie](TESTING.md) |
| Was ist zu entscheiden? | [Roadmap](ROADMAP.md) · [Backlog](BACKLOG.md) · [Protokoll](DECISION-LOG.md) · [Offene Fragen](OPEN-QUESTIONS.md) |
| Wie wird die Arbeit fortgeführt? | [Quellen mit Abrufdatum](SOURCES.md) · [Leitlinien](AGENTS.md) · [bestehender Betrieb](../operations/README.md) |
