[Übersicht](README.md) · [Quellen](SOURCES.md)

# Repositorys, Vertragsübergabe und Releases

**Proposed.** Bestehendes `cdierks/kicktipp-deluxe` bleibt Eigentümer von Web, Diensten, Prisma, REST, Vertrag und fachlichen Entscheidungen. Erst nach Freigabe ein privates `cdierks/kicktipp-deluxe-apple` für Swift, Signierungskonfiguration ohne Geheimnisse und plattformspezifische Tests erwägen. Hier wurde kein Repository angelegt.

| Kriterium | Ein Repository | Zwei Repositorys |
|---|---|---|
| gemeinsame Änderung | eine atomare PR, direkte lokale Pfade | zwei PRs und Vertragsartefakt, explizite Rückwärtskompatibilität |
| Release | getrennte Tags und Pfadfilter möglich, heutiger Deploy archiviert einen Commit | Server jederzeit kompatibel auslieferbar, Apple durch Review und alte Installationen entkoppelt |
| CI und Kosten | gemeinsame Regeln, Linux/macOS-Jobs sauber filtern | getrennte Runner, macOS nur für Apple, zusätzliche Pflege |
| Abhängigkeiten | npm und Xcode nebeneinander, größeres Checkout und Agentenkontext | SwiftPM separat, weniger Zugriff auf Betriebsartefakte |
| Dokumentation | einfacher Querverweis, Gefahr vermischter Aufgaben | zentrale Quelle plus Link auf Commit und kurze lokale Anleitung |
| kleine Runde | niedrigster Startaufwand | etwas mehr Koordination, klare Zuständigkeit für KI-Agenten und Release-Identitäten |

Ausschlaggebend sind asynchrone Store-Releases und der bestehende Standalone-Releaseprozess. Bei hohem Synchronisationsaufwand vor erster Codezeile Monorepo mit `apple/` und begrenzten CI-Pfaden erneut bewerten. Keine doppelt gepflegten Schemas.

## Veröffentlichungsprotokoll

1. Backend-PR enthält [openapi.yaml](openapi.yaml), Beispiele, Regeltests, Migrationsverträglichkeit und gegebenenfalls ADR. Vertrag strukturell validieren, Breaking-Diff gegen letzte freigegebene Version prüfen. Version semantisch, HTTP-Hauptversion unabhängig von der App-Nummer.
2. Unveränderliches Artefakt mit Version, Backend-SHA, Prüfsumme und synthetischen Testantworten veröffentlichen. Apple-PR übernimmt genau diese Kopie, prüft Hash und generiert beim Build. Keine automatische Übernahme von main. Fachliche Docs zentral, Installations- und Signierhinweise lokal mit Quellverweis.
3. Zuerst kompatiblen Server hinter Schalter testen, alte und neue Clients in Staging vergleichen. Dann Apple-Beta, Abnahme, Freigabe. Entfernen alter Felder erst nach ausdrücklich beschlossenem Kompatibilitätsfenster und ggf. paralleler v2. Beim Server-Rollback müssen schon ausgelieferte Clients ohne neue Funktionen weiter lesbar bleiben.
4. [GitHub Actions](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) für Linux-Checks, isolierte MariaDB, OpenAPI, Web-Regression und optionale macOS-Jobs. Laufzeitpreise prüfen. [Xcode Cloud](https://developer.apple.com/xcode-cloud/get-started/) mit aktuell 25 enthaltenen Rechenstunden pro Monat im Programm für signierte Builds und TestFlight bevorzugt erproben. Alternativ lokal auf dem Mac testen und archivieren. Keine zwei redundanten macOS-Pipelines im Startbetrieb.
5. Tests bei PR ohne produktive Secrets und ohne Schreibrechte auf andere Repositorys. Freigabeschritt für Signierung und Deployment, minimale Lesezugriffe auf den Vertrag. Keine unkontrollierten Deploys aus fremden Branches. [Projektkonventionen](../../AGENTS.md) und [Leitlinien](AGENTS.md) für Menschen und Agenten übernehmen. PRs nennen Vertragsversion, Testnachweise und Auswirkungen auf Web sowie älteste App.
