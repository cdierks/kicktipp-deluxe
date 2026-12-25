[Übersicht](README.md) · [Quellen](SOURCES.md)

# Native App für eine private Runde

**Proposed.** Swift im Sprachmodus 6 mit strikter Nebenläufigkeitsprüfung. SwiftUI bildet die Oberfläche. Keine WebView, kein JavaScript-Regelpaket und kein direkter Zugriff auf MariaDB oder Sportdienste. [Zielplattform](PLATFORM-STRATEGY.md), [Vertrag](API.md), [Gestaltung](APPLE-DESIGN-SYSTEM.md).

## Zuschnitt

| Ansatz | Entscheidung |
|---|---|
| MVVM | ein schlankes @Observable-Modell am @MainActor je zustandsreicher Ansicht. Statische Detailansichten bekommen unveränderliche Werte |
| Features | nach fachlicher Aufgabe statt globalen Ordnern für sämtliche Views und Controller organisieren |
| Modularisierung | zunächst App-Target und lokales Transportpaket. Gemeinsamen Typbereich erst für Extension-Bedarf ausgliedern. Kein Paket pro Screen |
| Repository | PredictionRepository und RoundRepository kapseln Snapshot, Mapping und Schreibfolge. Einfache Feedbackfunktion darf direkt vom typisierten Client abhängen |
| Injection | AppDependencies im Einstieg erstellen, konkrete Konstruktorparameter und kleine Protokolle an IO-Grenzen, Testuhr und Transport ersetzbar |
| Gerichteter Datenfluss | Aktion → Modell → asynchroner Dienst → neuer Zustand → View. Kein globaler Store mit jeder Texteingabe und keine externe Architektur-Library |

## Vorgeschlagener Baum

Nur Zielbild. Einträge ab P3 bzw. P4 erst dann anlegen.

```text
KicktippApple/
  KicktippApple.xcodeproj
  Config/
    Debug.xcconfig
    Release.xcconfig
    App.entitlements
  App/
    KicktippApp.swift
    AppDependencies.swift
    RootView.swift
    SessionState.swift
    Navigation/Route.swift
    Navigation/DeepLinkRouter.swift
  Features/
    Account/{Login,Registration,Profile,Devices,Privacy}/
    Onboarding/
    Matchday/{Board,MatchDetail,Comparison,Ranking}/
    Predictions/{PredictionForm,Conflict,SaveState}/
    League/{Standings,CompactStandings}/
    Statistics/{Trend,Distribution,Matrix}/
    Players/
    Help/{Search,Articles,Examples,Calculator,Feedback}/
    Admin/{Settings,Users,Seasons,Matchdays,Results,Palette,Inbox}/
    Notifications/
  Core/
    Auth/{SessionActor,KeychainStore,LocalUnlock}.swift
    Data/{PredictionRepository,RoundRepository,SnapshotCache}.swift
    Domain/{Matchday,PredictionSheet,Rank,LiveSnapshot}.swift
    Network/{AuthMiddleware,APIError,DTOMapper}.swift
    Support/{AppClock,Diagnostics}.swift
  DesignSystem/{Colors,Typography,Scoreboard,PointsBadge,ClubMark,Charts}/
  Resources/{Assets.xcassets,Localizable.xcstrings,Help,PrivacyInfo.xcprivacy}
  Packages/
    APIClient/
      Package.swift
      Sources/APIClient/{openapi.yaml,openapi-generator-config.yaml,Transport.swift}
    SharedDisplay/
      Package.swift
      Sources/SharedDisplay/{WidgetSnapshot,RoundAttributes}.swift
  Extensions/
    MatchdayWidgets/{WidgetBundle,TimelineProvider,LiveActivity,Intents}/
  WatchApp/
  MacApp/
  Tests/{DomainTests,ContractTests,FeatureTests,Fixtures}/
  UITests/{LoginTests,PredictionTests,AccessibilityTests}/
  CI/{TestPlans,ExportOptions}/
```

Die Paketkopie des Vertrags ist ein fixiertes Artefakt aus dem Backend, kein zweiter bearbeitbarer Vertrag. Eigene Entitlements und Signierung pro Target. Keine privaten Werte in xcconfig oder Versionsverwaltung. Privacy Manifest nach tatsächlichen Required-Reason-APIs und eingebundenen SDKs erstellen.

## Datenfluss und Lebenszyklus

- `RootView` unterscheidet starting, locked, signedOut und signedIn. Geschützte Links bis zur Authentifizierung flüchtig vormerken. Nach getAccount mit aktiver ID nur das benötigte Board laden. Ohne aktiven Tag leere Erklärung und verfügbare Historie statt Fehler. Pro Tab eigener Navigationspfad. Accountwechsel verwirft alle Pfade.
- [Observation](https://developer.apple.com/documentation/SwiftUI/Managing-model-data-in-your-app) für UI-Zustände idle, loading, loaded, stale und failed. Lokale @State-Entwürfe von bestätigtem Serverzustand trennen. DTOs unmittelbar in Sendable-Werte abbilden. Codable für lokale Snapshots, Zeitstempel mit und ohne Nachkommastellen testen. Optionalität bewahren, kein Ersatz fehlender Tore durch 0.
- `async/await` und strukturierte Tasks je Szene. `.task(id:)` bei Rundenauswahl abbrechen. Veraltete Antworten anhand Konto, Auswahl und lokaler Request-Generation verwerfen. Ein Actor verhindert parallele Refresh-Aufrufe, ein weiterer serialisiert Tippwrites je Konto/Tag. Nach jedem await Zustand erneut prüfen, da Actors wiedereintrittsfähig sind.
- URLSession mit ephemerer Konfiguration, ohne Cookie- oder URL-Cache. HTTPS nur zum konfigurierten Host, keine Weiterleitung von Autorisierung. Vorschlag 15 s für normales Lesen, 45 s für synchronen Admin-Abgleich. GET bei temporären Netzfehlern höchstens zweimal mit Jitter unter Beachtung von Retry-After. Abbruch beim Tabwechsel. Kein pauschales Replay von Mutationen. Bei 401 höchstens eine Erneuerung nach [Sitzungsprotokoll](AUTHENTICATION.md). OSLog protokolliert Kategorien und Laufzeiten ohne Kontoinhalte.
- Editorzustand clean → dirty → saving → saved beziehungsweise conflict, offline oder rejected. Vollständige Paare 700 ms bündeln. Halbe Eingabe blockiert Ersatz, Löschen beider Felder ist explizite Entfernung. Erst nach Commit „Gespeichert“ melden. Während einer Anfrage jüngste Folgeänderung vormerken und auf bestätigter Revision senden. Bei verlorener Quittung zuerst Serverbogen prüfen, identische Absicht vor Frist mit unverändertem Schlüssel wiederholen. Keine Änderung nach Frist automatisch nachreichen. Konflikt bietet lokalen und aktuellen Stand plus bewusste neue Abgabe.
- Uhrzeit aus Serverzeit und vergangener monotoner Zeit grob anzeigen. Beim Aktivieren der Szene, Fristwechsel und Netzrückkehr neu lesen. Keine verbindliche Entscheidung im Gerät. Offline letzter geladener Stand im Arbeitsspeicher mit Alter, keine Hintergrund-Warteschlange für Tipps. Schließen mit Entwurf warnt. Ab P3 minimaler geschützter Codable-Snapshot in App Group. SwiftData erst bei nachgewiesenem Bedarf an umfangreicher Offline-Historie, dann kontogetrennt mit Migrationstests und ohne zusätzliche Cloud-Synchronisation.
- Swift Charts, SF Symbols, LocalAuthentication, UserNotifications, WidgetKit, ActivityKit, App Intents und optionale BackgroundTasks haben klar abgegrenzte Adapter. [Integration und Aufwand](APPLE-INTEGRATIONS.md). Swift Testing für Logik und Actors, XCTest/XCUITest für Geräteflüsse und Leistungswerte. [Testplan](TESTING.md).
