[Übersicht](README.md) · [Quellen](SOURCES.md)

# Leitlinien für die Apple-Entwicklung

Diese Datei gilt für den Dokumentationsbereich und dient als Vorlage für ein später freigegebenes Apple-Repository. Die [übergeordneten Konventionen](../../AGENTS.md) gelten weiterhin. Die Discovery erteilt keine Freigabe zur Implementierung, Migration, Veröffentlichung oder Einrichtung eines produktiven Jobs.

## Arbeitsweise

1. Auftrag, Git-Status, [Entscheidungen](DECISION-LOG.md), [Vertrag](API.md) und betroffene [Ansichten](SCREEN-INVENTORY.md) lesen. Bestehende Änderungen anderer Personen bewahren. Vorgeschlagene Entscheidungen als Proposed behandeln.
2. Kleine, überprüfbare Änderungen nach Anwendungsfall. Dokumentation und UI-Texte auf Deutsch, technische Namen, Codebeispiele und Git-Texte auf Englisch. Angaben zu Produktversionen, Tarifen und Verteilungsregeln anhand aktueller Primärquellen mit Abrufdatum abgleichen.
3. Regeln, Fristen, Rang und Sichtbarkeit serverseitig verbindlich halten. Web und Apple gegen dieselben isolierten Fixtures testen. Keine Datenbank-, Provider- oder Cron-Geheimnisse in Clients, Logs, Prompts oder Screenshots. Keine fremden Tipps vor Freigabe.
4. Bei Vertragsänderungen OpenAPI, Statusvarianten, Kompatibilität, Beispiele und beide Clients prüfen. Generierte Swift-Dateien nicht von Hand bearbeiten. UI-Zustände am MainActor, Nebenläufigkeit und Abbruch testen. Keine zusätzliche Bibliothek ohne belegten Nutzen.
5. Native Apple-Bedienelemente verwenden. VoiceOver, Dynamic Type, Hell/Dunkel, erhöhte Kontraste, Reduce Motion, schlechtes Netz und kleines Gerät pro Feature prüfen. Keine echten Konten oder Vereinsgrafiken ohne Rechte in Beispielen.
6. Mac- und Gerätetests klar von statischen Checks unterscheiden. Im Abschluss geänderte Dateien, durchgeführte Tests, Einschränkungen und verbleibende Entscheidungen nennen. Keine Freigabe aus einem bestandenen Lint ableiten.

## Git

Englischer knapper Imperativ mit genau einem zugelassenen Präfix und Leerzeichen. `feat:`, `fix:`, `design:`, `refactor:`, `docs:`, `test:`, `chore:` oder `chore(release):`. Gründe nicht offensichtlicher Änderungen im englischen Body erläutern. Titles für PR, Squash, Merge und Revert ebenfalls prüfen. Keine KI-Trailer, keine erfundene Urheberschaft. Vor autorisierten Commits Identität gemäß Stammdatei prüfen. Im bestehenden Projekt `node scripts/check-commits.cjs HEAD` für den letzten Commit verwenden. Bei neuem Klon Hookvorgabe der Stammdatei beachten und bestehende Hooks erhalten. Keine Commits oder Pushes ohne ausdrücklichen Auftrag in dieser Phase.
