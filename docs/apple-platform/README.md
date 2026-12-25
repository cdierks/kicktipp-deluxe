# Kicktipp Deluxe auf Apple-Plattformen

**Technische Discovery · 13.12.2026 · zur Prüfung.** Basis ist der lokale Quellstand `7b7e388`. Die native Anwendung, v1, Migrationen und Hintergrundjobs sind nicht implementiert. Die Web-App bleibt dauerhaft eigenständig. Dieses Verzeichnis enthält die Grundlagen für eine spätere Freigabe.

[Abschlussbericht mit Prüfergebnissen](DISCOVERY-REPORT.md)

## Was bereits möglich ist

**Ein Live-Tor war kostenlos abrufbar.** Beim [öffentlichen Test](SPORTS-DATA-RESEARCH.md) meldete OpenLigaDB für Spiel 83267 um 15:36 Uhr deutscher Zeit ein 1:0 samt Tor aus Minute 1 bei noch offenem Spiel. Der heutige Sync verwirft den Zwischenstand korrekt für die verbindliche Wertung. In der Hilfe ist das 1:0 simuliert. Ein realer Datenpunkt belegt weder die typische Verzögerung noch die Vollständigkeit der übrigen Spiele.

**Automatische Endstände sind technisch vorbereitet.** Ein geschütztes POST auf `/api/sync` verarbeitet den aktiven Spieltag. Ein laufender Cronjob ist aus dem Repository nicht nachweisbar. Uberspace dokumentiert Cron im Minutentakt. Für einen ressourcenschonenden Betrieb fehlen ein gemeinsames Abrufbudget, Änderungsprüfung, Schutz manueller Ergebnisse und Messungen auf der konkreten Hostkonfiguration. Zusätzliche Hosting- und Datenkosten von 0 € sind plausibel, aber nicht verifiziert. Die Apple-Verteilung ist getrennt zu kalkulieren.

## Vorschlag zur Entscheidung

- Gemeinsame fachliche Dienste im Next.js-Prozess. Web-Adapter und versionierte REST-API greifen auf dieselbe Prisma-/MariaDB-Basis zu. Alle Berechtigungen und Spielregeln bleiben serverseitig.
- Gerätesitzungen mit kurzlebigem Access-Token und rotierendem Refresh-Token. NextAuth im Web beibehalten, Widerruf auf beiden Wegen durchsetzen.
- SwiftUI mit Observation, Swift Concurrency und URLSession. iPhone zuerst, iPad adaptiv. Mindeststand 26 nach Geräteabfrage bestätigen.
- Vorläufige Wertung aus getrennten Live-Daten berechnen. Ergebnisse erst nach Bestätigung dauerhaft verbuchen. Zuerst Vordergrundabrufe, anschließend optional APNs, Live Activities und Widgets.
- Geschlossene TestFlight-Beta, bei Genehmigung später Unlisted. Name, Vereinswappen, Datenschutz und Datenrechte vorher klären. Mobile Vollbackups vorerst ausnehmen.

## Lesewege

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

## Architekturentscheidungen

Alle ADRs haben den Status **Proposed**.

- [0001 · Gemeinsame Dienste im Next.js-Prozess](adr/0001-shared-backend.md)
- [0002 · REST v1 mit OpenAPI 3.1](adr/0002-rest-contract.md)
- [0003 · Widerrufbare Gerätesitzungen](adr/0003-device-sessions.md)
- [0004 · Ein verbindlicher Tippbogen je Konto und Spieltag](adr/0004-prediction-consistency.md)
- [0005 · Eine Freigabe und Rangdefinition für beide Oberflächen](adr/0005-ranking-disclosure.md)
- [0006 · OpenLigaDB als erste Sportdatenquelle](adr/0006-provider.md)
- [0007 · Ein Abrufbudget je Liga](adr/0007-scheduling.md)
- [0008 · Live-Daten von bestätigten Punkten trennen](adr/0008-provisional-scores.md)
- [0009 · Vordergrundabruf und optionale APNs-Auslieferung](adr/0009-delivery.md)
- [0010 · SwiftUI nach Features mit schlanken Modellen](adr/0010-swiftui.md)
- [0011 · Getrennte Releasezyklen mit fixiertem Vertrag](adr/0011-repositories.md)
- [0012 · TestFlight und bedingt Unlisted](adr/0012-distribution.md)
- [0013 · Mobile Administration ohne Vollbackup](adr/0013-admin-boundary.md)
- [0014 · Löschung und Minimierung privater Daten](adr/0014-privacy.md)

## Freigabe und nächster Schritt

Zuerst Q01–Q06 im [Fragenkatalog](OPEN-QUESTIONS.md) und die Risiken des Nachtrags prüfen. Nach ausdrücklicher Freigabe mit B01 und B02 beginnen. Eine isolierte Testumgebung aufbauen und die bestehenden Regeln vor jeder Umstrukturierung festhalten. Parallel planbar ist eine separat genehmigte, zentral koordinierte Datenmessung über mindestens drei Runden. Vor dem ersten Apple-Build Mac und Gerätebestand bestätigen.

**Leseschlüssel.** Ist bezeichnet überprüften Code, dokumentiert eine externe Primärquelle, beobachtet eine Stichprobe. Proposed und Formulierungen zum Zielsystem sind Entwürfe. Zahlen zu Last, Zeit und Aufwand sind Annahmen, sofern kein Messergebnis genannt wird. Verbindlich sind die im Auftrag vorgegebenen Produkt- und Schutzgrenzen.
