[Übersicht](README.md) · [Quellen](SOURCES.md)

# Entwicklung in freigabefähigen Schritten

**Schätzung, keine Zusage.** Eine erfahrene Person mit Swift- und Webkenntnissen, vorhandener Mac und mindestens ein echtes Testgerät angenommen. Ein Personentag (PT) entspricht etwa sieben konzentrierten Stunden inklusive Tests und Reviewvorbereitung. Hardwarebeschaffung, Rechteklärung, Wartezeiten auf Apple und Beobachtung realer Runden kommen kalendarisch hinzu.

| Stufe | Arbeit und Ergebnis | Abhängigkeit und Freigabe | PT |
|---|---|---|---:|
| P0 Fundament | Regeln und Webtests 5–8, gemeinsame Dienste 6–10, Sitzungen und Widerruf 7–12, v1-Kern und CI 7–10 | Architektur und Sicherheitsentscheidungen, Staging, unterstütztes Node. Gleichwertige Web-Resultate, keine Regression | 25–40 |
| P1 Kern | Swift-Transport und Anmeldung 5–8, Navigation und Dashboard 6–10, Tippbogen und Konflikte 7–11, Vergleich, Rang und Tabelle 5–8 | P0-Lese- und Schreibverträge stabil. Erfolgreicher kompletter synthetischer Spieltag Web/iPhone, kompakter iPad-Test | 23–37 |
| P2 Parität | Statistik und Profile 6–10, Konto und Datenschutz 5–8, Hilfe und Feedback 5–9, Admin und ausstehende API-Teile 9–16, Beta und Rechteprüfung 3–5 | P1. Vollständige F-Matrix geprüft, Backup-Ausnahme entschieden, Löschpfad vor Verteilung | 28–48 |
| P3 Live und Apple | Scheduler und Messung 6–10, Projektion und Webdarstellung 7–12, APNs 6–10, Activities 7–12, Widgets 4–7, Intents und Suche 3–5 | P0-Datengrenzen. Feldmessung vor Toralarmen, sichere Gerätebindung vor Push. Einzelne Features abschaltbar | 33–56 |
| P4 Plattformen | erweitertes iPad 4–8, Watch 8–16, Mac 8–18 | Bedarf, Geräte, Wartungskapazität. Pro Plattform getrennte Abnahme | 20–42 |

Bis zum Kern **48–77 PT**, bis P2 **76–125 PT**, einschließlich P3 **109–181 PT**, mit sämtlichen P4-Optionen **129–223 PT**. Bei zwei PT pro Woche allein für P0/P1 etwa 24–39 Wochen. Kleinere Integrationen wie Haptik und Links sind in den jeweiligen Features enthalten. Für unbekannte Altlasten oder fehlende iOS-Praxis separat 20–30 % Reserve erwägen. Erweiterte mobile Backup-Bedienung ist nicht kalkuliert.

**Kritischer Pfad.** Freigabe → isolierte Webtests → Frist-, Sichtbarkeits- und Punktedienste → Gerätesitzungen und Vertragsprüfung → ein vertikaler Durchlauf auf einem echten Gerät → weitere Features. Bereits in P0 Revisionen, getrennte Final- und Live-Felder, Freigabestatus, Gerätebezug und erweiterbare Adapter festlegen. Eine freigegebene isolierte Datenmessung kann unabhängig von P2 früh beginnen. Automatisierte Endstände dürfen vor Live-Punkten kommen. Bei unzureichender Datenqualität P3 auf Erinnerungen, Endstände und statische Widgets begrenzen. Keine Plattformausweitung auf Kosten der Webpflege.

[Umsetzungsaufgaben](BACKLOG.md) · [Entscheidungen](DECISION-LOG.md) · [Fragen vor Freigabe](OPEN-QUESTIONS.md)
