[Übersicht](README.md) · [Quellen](SOURCES.md)

# Architekturentscheidungen

Stand 13.12.2026. **Proposed** bedeutet Vorschlag zur Prüfung. Verbindlich aus dem Auftrag sind Webfortbestand, native Entwicklung mit SwiftUI, gemeinsame Konten und Datenbank, serverseitige Regeln und Schutz der Produktion. Kein ADR genehmigt hier eine Implementierung.

| ADR | Status | Begründung | Alternativen |
|---|---|---|---|
| [0001 · Gemeinsame Dienste im Next.js-Prozess](adr/0001-shared-backend.md) | Proposed | Ein Betreiber kann den bestehenden Release- und Sicherungspfad behalten. | Eigener API-Dienst oder Logik je Oberfläche. |
| [0002 · REST v1 mit OpenAPI 3.1](adr/0002-rest-contract.md) | Proposed | Fehler und Änderungen werden vor einem Store-Release testbar. | GraphQL, manuelles Codable oder Aufruf von Actions. |
| [0003 · Widerrufbare Gerätesitzungen](adr/0003-device-sessions.md) | Proposed | Sofortiger Widerruf ist bei geringer Last wichtiger als zustandslose Auswertung. | Webcookies in der App, JWT oder OIDC mit PKCE. |
| [0004 · Ein verbindlicher Tippbogen je Konto und Spieltag](adr/0004-prediction-consistency.md) | Proposed | Der Joker ist eine Invariante über mehrere Partien. | Einzelne PATCH-Aufrufe oder letzter Schreibzugriff gewinnt. |
| [0005 · Eine Freigabe und Rangdefinition für beide Oberflächen](adr/0005-ranking-disclosure.md) | Proposed | Einmal gezeigte Tipps lassen sich nicht wieder geheim machen. | Berechnung je View oder nur nach Tagesstatus. |
| [0006 · OpenLigaDB als erste Sportdatenquelle](adr/0006-provider.md) | Proposed | Verfügbare Daten und niedrige Kosten passen zur Runde. | Bezahlte Feeds, zweiter paralleler Feed oder reine Handpflege. |
| [0007 · Ein Abrufbudget je Liga](adr/0007-scheduling.md) | Proposed | Minutenauflösung ist dokumentiert und der gemeinsame Zugang schützt die Quelle. | Dauerprozess, externer Cron oder Polling je Gerät. |
| [0008 · Live-Daten von bestätigten Punkten trennen](adr/0008-provisional-scores.md) | Proposed | Rücknahmen und VAR dürfen keine offizielle Saisonhistorie ändern. | Live-Werte in Match-Torfeldern oder fortlaufend gespeicherte Projektionspunkte. |
| [0009 · Vordergrundabruf und optionale APNs-Auslieferung](adr/0009-delivery.md) | Proposed | Das Verfahren ist ohne dauerhaft offene Verbindung nutzbar und vermeidet parallele Anzeigen. | SSE, WebSocket, stiller Push als Takt oder Aktivität pro Spiel. |
| [0010 · SwiftUI nach Features mit schlanken Modellen](adr/0010-swiftui.md) | Proposed | Kleine Teamgröße und hohe Plattformintegration sprechen für Systemframeworks. | Globaler Store, Modularisierung je Bildschirm oder lokale Replik mit SwiftData. |
| [0011 · Getrennte Releasezyklen mit fixiertem Vertrag](adr/0011-repositories.md) | Proposed | Werkzeugketten und Berechtigungen bleiben unabhängig. | Monorepo mit isolierten Pfaden und Workflows. |
| [0012 · TestFlight und bedingt Unlisted](adr/0012-distribution.md) | Proposed | TestFlight-Builds laufen ab, Store-Updates vermeiden manuelle Gerätepflege. | Ad hoc oder ausschließlich Web bei fehlender Freigabe. |
| [0013 · Mobile Administration ohne Vollbackup](adr/0013-admin-boundary.md) | Proposed | Ein verlorenes Gerät soll keinen vollständigen Zugangsdatenbestand enthalten. | Vollständiger nativer Import oder sämtliche Verwaltung nur im Web. |
| [0014 · Löschung und Minimierung privater Daten](adr/0014-privacy.md) | Proposed | In einer kleinen Gruppe ist echte Anonymität schwer nachzuweisen. | Historie anonymisieren oder Registrierung außerhalb der App belassen. |

Bei Freigabe Status, Datum, Verantwortlichkeit und Konsequenzen im einzelnen ADR und hier aktualisieren. Spätere Änderungen mit Folge-ADR verknüpfen. [Offene Voraussetzungen](OPEN-QUESTIONS.md) und [Lieferplan](ROADMAP.md).
