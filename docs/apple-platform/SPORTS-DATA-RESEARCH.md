[Übersicht](README.md) · [Quellen](SOURCES.md)

# Bundesliga-Daten und Anbieterentscheidung

**Stand 13.12.2026 · Proposed.** Für automatische Endstände zuerst den vorhandenen OpenLigaDB-Weg absichern. Zwischenstände getrennt und zunächst ohne Nutzeranzeige messen. Kein untersuchter Gratistarif belegt gleichzeitig laufende Bundesliga, ausreichend viele Abrufe, belastbare Torlatenz und geklärte Nutzungsrechte für den geplanten Betrieb.

## Was heute wirklich geschieht

| Stufe | Verifizierter Code |
|---|---|
| Spieltag | [fetchMatchday](../../src/lib/openligadb.ts) liest `GET /getmatchdata/bl1/{year}/{matchdayNumber}` ohne Schlüssel und Cache, Timeout 12 s. Vierstelliges Startjahr, 1–34. Zod prüft bis 20 Matches, positive matchID, matchDateTimeUTC mit Offset, zwei Namen 1–191, bis 20 Resultate mit ganzzahliger resultTypeID und Toren 0–99, boolesches matchIsFinished. Andere Felder werden nicht weitergereicht. |
| Ergebnis | extractScore verlangt finished und Typ 2. Die [Persistenz](../../src/lib/matchday-sync.ts) setzt nur dann COMPLETED, sonst SCHEDULED und beide Tore sowie Punkte auf null. Es gibt keinen Torimport, Halbzeitwechsel, Live-Takt oder automatischen Matchday-Statuswechsel. |
| Zuordnung | [Validierung](../../src/lib/matchday-sync-validation.ts) fordert genau neun IDs und 18 verschiedene Namensstrings. Fremde Spieltagszuordnung und alte Spiele mit Tipps sperren den Abgleich. Nur ungetippte veraltete Zeilen dürfen weichen. Upsert über openligaMatchId aktualisiert auch Namen und UTC-Termin. Gleiche ID mit vertauschten Teams gesondert absichern. |
| Konsistenz | Nach Fetch eine Serializable-Transaktion mit maxWait 5 s und Timeout 30 s. Neun IDs nachprüfen, Endstände neu bewerten, entfallene Wertung leeren und syncedAt mitcommitten. Fehler rollen alles zurück. Kein anbieterweiter Lock vor dem Fetch, kein persistenter Retry, kein Schutz manueller Endstände vor späterem Sync. |
| Tabelle | `GET /getbltable/bl1/{year}` in [StandingsTable](<../../src/app/(app)/dashboard/standings-table.tsx>) und [Tippen](<../../src/app/(app)/tippen/page.tsx>), revalidate 300 s, standardmäßig 12 s Timeout. Bis 30 Zeilen mit teamInfoId, shortName, teamName, teamIconUrl, points, won, draw, lost, goals, opponentGoals, goalDiff. Keine eigene Live-Tabelle. |
| Stammdaten | [generate-clubs](../../scripts/generate-clubs.ts) liest getavailableteams je Liga und Jahr für drei Ligen. [Clubdatei](../../src/lib/clubs.ts), Pfadnormalisierung, Lokalisierungs-, Spiegel-, Platzhalter- und Prüfscripts unter [scripts](../../scripts), [Betriebsanleitung](../operations/club-icons.md). Kein Laufzeit-Abo. Externe Bildreferenzen getrennt lizenzieren. |
| Auslösung | Admin über Kopfzeile des angezeigten Spieltags oder Verwaltung → [syncMatchday](../../src/actions/sync.actions.ts). [POST /api/sync](../../src/app/api/sync/route.ts) mit x-cron-secret → syncActiveMatchday → erster ACTIVE, sonst skipped. [Dokumentierter Aufruf](../operations/synchronization.md), kein mitgelieferter Zeitplan. [Supervisor](../../scripts/kicktipp.ini) startet die App. Kein Nachweis einer aktiven Produktionseinrichtung. |

**Die Live-Anzeige ist teilweise vorbereitet.** [sampleDay](../../src/lib/help-season.ts) erzeugt in Phase 3 für die zweite Partie LIVE. [Hilfebeispiel](<../../src/app/(app)/hilfe/examples.tsx#L209>) setzt explizit 1:0. In der Hilfedatenbank blockiert fetchMatchday, fetchTable nutzt exampleLeague. [MatchdayPanel](<../../src/app/(app)/dashboard/matchday-panel.tsx>) kennt Live-Zähler, „Rang live“ und Zwischenstand. Aber [formatMatchStatus](<../../src/app/(app)/dashboard/matchday-view-model.ts#L163>) priorisiert ein Torpaar als FINISHED und liefert nur dafür ein Ergebnis. Ohne Tore ergibt vergangener Anstoß LOCKED oder explizites LIVE ohne Spielstand. Die Punktelogik wertet ein vorhandenes Torpaar aus. Live-Tore in die alten Spalten einzutragen wäre fachlich falsch.

## Dokumentierte Eigenschaften der Quelle

Die [Projektseite](https://www.openligadb.de/) nennt kostenlose, gemeinschaftliche Pflege ohne Leseanmeldung. Die [offiziellen Beispiele](https://github.com/OpenLigaDB/OpenLigaDB-Samples) beschreiben Tages-, Saison-, Einzelspiel-, Gruppen-, Team-, Torschützen- und Änderungsabfragen. `getcurrentgroup` gibt eine Gruppe an, keinen Anpfiff. `getgoalgetters` ist kein Torstream. Für verschobene Spiele die konkrete Gruppe und Saison adressieren.

Der gelesene [Swagger-Vertrag](https://api.openligadb.de/swagger/v1/swagger.json) hat 23 Pfade. Kein dokumentierter Webhook, WebSocket, SSE, Cursor für einzelne Änderungen oder explizites laufendes Match mit verlässlicher Uhr gefunden. `getlastchangedate` ist ein Gruppenindikator. Bei Änderung vollständige Gruppe lesen und vergleichen. Ein laufendes Spiel ist als Fixture abrufbar. Einträge können schon während des Spiels vorliegen. Ob und wann jemand jedes Tor einträgt, ist offen. `matchIsFinished=false` umfasst auch zukünftige Spiele. Eine Torminute ist keine aktuelle Spielminute, ein Halbzeitresultat keine Bestätigung einer noch andauernden Pause. Keine verifizierte typische Torlatenz.

**Zugriff und Datenrechte sind getrennt.** Die [API-Bedingungen](https://www.openligadb.de/nutzungsbedingungen) erwarten günstige Änderungsprüfung, Vollabruf bei Änderung, während laufender Spiele höchstens einen Abruf pro Liga alle 30–60 s, sonst üblicherweise wenige pro Tag. Jitter, Cache, zentraler Abruf, identifizierbarer User-Agent mit Kontakt und exponentieller Backoff bei 429/5xx. Drosselung und Sperre möglich. Kein Verfügbarkeits- oder Aktualitätsversprechen. Dies ist eine Fair-Use-Vorgabe, kein zugesichertes Kontingent. Der heutige direkte Vollabruf und unabhängige Tabellen-Refresh sind vor Automatisierung anzupassen.

[ODbL-Hinweise](https://www.openligadb.de/lizenz) und [Lizenztext](https://opendatacommons.org/licenses/odbl/1-0/) erlauben Speicherung und Bearbeitung unter Bedingungen. Quellenhinweis mit Link und Lizenz in beiden Clients zugänglich machen. Öffentlich bereitgestellte abgeleitete Datenbanken können Weitergabe unter gleichen Bedingungen und Zugang ohne zusätzliche technische Sperren verlangen. Anzeige, interne Nutzung und Datenbankveröffentlichung unterscheiden. Providerbestand von Tipps und Konten trennen. Keine Rechte an Wappen oder Kennzeichen ableiten.

## Beobachtungen aus öffentlichen GET-Anfragen

Einmalige Stichproben am 13.12.2026, ohne Anmeldung, keine Produktionsanfragen. Gekürzte Feldprojektion des [ersten Spieltags 2025/26](https://api.openligadb.de/getmatchdata/bl1/2025/1). Die Arrays zeigen beide Resultate und nur das erste von sechs Toren des Spiels. Namen natürlicher Personen und Freitext entfallen.

```json
{
  "matchID": 77256,
  "matchDateTimeUTC": "2025-08-22T18:30:00Z",
  "group": { "groupOrderID": 1 },
  "team1": { "teamName": "FC Bayern München" },
  "team2": { "teamName": "RB Leipzig" },
  "lastUpdateDateTime": "2025-08-23T01:00:54.147",
  "matchIsFinished": true,
  "matchResults": [
    { "resultTypeID": 1, "pointsTeam1": 3, "pointsTeam2": 0 },
    { "resultTypeID": 2, "pointsTeam1": 6, "pointsTeam2": 0 }
  ],
  "goals": [
    { "goalID": 130535, "matchMinute": 27, "scoreTeam1": 1, "scoreTeam2": 0,
      "scoringTeamId": 40, "isPenalty": false, "isOwnGoal": false, "isOvertime": false }
  ]
}
```

- Neun beendete Spiele, je zwei Resultate. Toranzahlen 6, 3, 5, 4, 3, 4, 6, 1, 0. goalGetterID und goalGetterName im ersten Ereignis enthalten. [Gruppenänderung](https://api.openligadb.de/getlastchangedate/bl1/2025/1) als JSON-String `"2025-08-24T19:25:06.787"`. Beide Änderungszeiten ohne Offset als opaque Vergleichswerte speichern. Keine Uhrzeitdifferenz daraus als Torlatenz ausgeben.
- [Aktuelle Gruppe](https://api.openligadb.de/getmatchdata/bl1) ergab Spieltag 13 der Saison 2026 mit sechs fertigen und drei offenen Partien ohne Ereignisse bei den offenen. Dieser dynamische Link ändert seinen Inhalt. [Spieltag 14](https://api.openligadb.de/getmatchdata/bl1/2026/14) lieferte neunmal false und leere Arrays für goals und matchResults, darunter ID 83273 mit `2026-12-18T19:30:00Z`.
- [Tabelle 2025](https://api.openligadb.de/getbltable/bl1/2025) lieferte 18 Zeilen, zusätzlich etwa matches, teamId, tla und wikidataId. Weder eine mehrtägige Vollständigkeitsmessung noch eine kontrollierte Live-Latenzmessung. Keine Hochrechnung aus historischen Einträgen.

### Nachprüfung während der Begegnung 83267

**Beobachtung, 13.12.2026.** Lesende GETs auf [Änderungsmarker](https://api.openligadb.de/getlastchangedate/bl1/2026/13) und [Spieltag 13](https://api.openligadb.de/getmatchdata/bl1/2026/13). Abrufzeit laut HTTP-Date in UTC. Der geplante Beginn war 14:30 UTC bzw. 15:30 Uhr in Berlin. Nur das relevante Spiel aus der Gruppe ist hier aufgeführt. Die URLs liefern bei späteren Aufrufen andere Werte.

| HTTP-Date UTC | Typ | Beobachteter Inhalt |
|---|---|---|
| 14:29:12 | Marker | `2026-12-13T08:15:25.573` |
| 14:30:50 | Marker | unverändert |
| 14:31:45 | Marker | `2026-12-13T15:30:53.11` |
| 14:32:42 | Gruppe | false, zwei Resultate, kein Tor, lastUpdateDateTime identisch zum Marker |
| 14:33:55 | Marker | unverändert |
| 14:34:58 | Marker | `2026-12-13T15:34:23.8` |
| 14:36:26 | Gruppe | false, Typ 1 mit 0:0, Typ 2 mit 1:0, ein Tor, lastUpdateDateTime identisch zum neuen Marker |

```json
{
  "matchID": 83267,
  "matchDateTimeUTC": "2026-12-13T14:30:00Z",
  "lastUpdateDateTime": "2026-12-13T15:34:23.8",
  "matchIsFinished": false,
  "matchResults": [
    { "resultTypeID": 1, "pointsTeam1": 0, "pointsTeam2": 0 },
    { "resultTypeID": 2, "pointsTeam1": 1, "pointsTeam2": 0 }
  ],
  "goals": [{ "goalID": 155697, "matchMinute": 1, "scoreTeam1": 1, "scoreTeam2": 0 }]
}
```

**Folgerung.** Live-Zwischenstände und einzelne Tore sind im kostenlosen Bundesliga-Abruf tatsächlich vor Spielende beobachtet. Typ 2 war in dieser Antwort **kein Endstand**. Ein vorhandener Typ 1 war nach rund sechs Minuten kein Beleg für Halbzeit. Vorläufige Anzeige bei übereinstimmendem kumulativem Torstand und Typ 2 ist ein tragfähiger Pilot. Die erste Stichprobe mit Tor erfolgte 6 min 26 s nach Sollbeginn. Der Eintrag nennt Minute 1. Tatsächlicher Anpfiff, exakter Torzeitpunkt, Zeitpunkt der ersten API-Verfügbarkeit und Eingabeverzug sind damit nicht bestimmt. Keine typische Latenz, keine Zusicherung für andere Spiele.

## Alternativen und Entscheidungsmatrix

Öffentliche Listenpreise ohne Währungsumrechnung, Steuerberechnung, Aktions- oder Jahresrabatte. „Live“ bezeichnet ein Produktmerkmal, keine gemessene Leistung. Ohne Schlüssel wurden keine Fremdtarife aktiviert. Die [Quellenliste](SOURCES.md) enthält auch technische Referenzen.

| Anbieter | Bundesliga kostenlos live? | Preis und Grenze | Ereignisse, Status, Tempo und Historie |
|---|---|---|---|
| OpenLigaDB | Ein laufendes Spiel mit Tor kostenlos beobachtet, keine garantierte Vollständigkeit | 0, ohne Key, Fair Use wie oben | Tore, Schütze, Minute, Halbzeit, fertig, keine sichere Spieluhr. Saisons einzeln lesbar. |
| [football-data.org](https://www.football-data.org/pricing) | [Bundesliga ja](https://www.football-data.org/coverage), Scores und Spielplan im Nulltarif verzögert | 10/min gratis. „Free w/ Livescores“ kostet 12 €/Monat, 20/min. Deep Data 29 €, 30/min | REST v4, X-Auth-Token, [Status, Minute, Tore und Scorer im Modell](https://docs.football-data.org/general/v4/match.html). Schützen erst explizit bei Deep Data. Historientiefe und Lieferzeit pro Paket klären. |
| [API-Football](https://www.api-football.com/pricing) | Alle Wettbewerbe und Endpunkte beworben, Saisons gratis beschränkt. Laufende BL-Saison ohne Key nicht positiv bestätigt | 100/Tag, Pro 16 USD/Monat für 7.500/Tag. Minutenlimit im Konto verifizieren | x-apisports-key, [Fixtures und Events](https://www.api-football.com/documentation-v3) mit Status, elapsed, Spieler, Tor und VAR je Coverage. [15 s beworben](https://www.api-football.com/), keine Garantie. Ein einziger 120-min-Block im Minutentakt überschreitet Free. |
| [TheSportsDB](https://www.thesportsdb.com/api_pricing) | [Spielplan vorhanden](https://api.thesportsdb.com/season/4331-german-bundesliga/2026-2027), Live nicht gratis | v1 öffentlicher Testkey 30/min, Premium 9 USD/Monat 100/min, v2 X_API_KEY | 2-Minuten-Livescores für Fußball beworben. Saisonhistorie und Timeline je Event, BL-Vollständigkeit von Minuten, Torschützen und Phasen vor Vertrag testen. |
| [Sportmonks](https://www.sportmonks.com/football-api/plans-pricing/) | [Gratis nur Dänemark und Schottland](https://www.sportmonks.com/faq/). Testphase ist befristet | Starter ab 29 €/Monat, 2.000 je Entität/Stunde, Token | [BL-Live](https://www.sportmonks.com/football-api/bundesliga-api/) mit Status, Toren und Ereignissen inklusive VAR, Spieler/Minute per Events prüfen. Historie paketabhängig. [10-s-Änderungsfenster](https://docs.sportmonks.com/v3/endpoints-and-entities/endpoints/livescores/get-latest-updated-livescores) nur für definierte Felder, kein Tor-SLA. |
| [Sportradar Soccer](https://developer.sportradar.com/soccer/docs/soccer-ig-account-maintenance) | 30 Tage Trial, dauerhafte Gratis-BL nicht belegt | API-Key, rollierendes 30-Tage- und Sekundenlimit je Produkt, Angebot nötig | [Live Timelines](https://developer.sportradar.com/soccer/reference/soccer-live-timelines) mit Status, Spielzeit, Toren und Beteiligten je Abdeckung. BL-Paket, Historie, Latenz und Rechte vertraglich bestätigen. |

| Anbieter | Rechte und Wiederverwendung | Qualität und Zuverlässigkeit | Aufwand / Wartbarkeit / Eignung |
|---|---|---|---|
| OpenLigaDB | ODbL, Quellenhinweis, Grafiken ausnehmen | historische Stichprobe brauchbar, freiwillige Eingaben, Lücken möglich | klein, bestehender Adapter. Erste Wahl für Endstände und Messung |
| football-data.org | [AGB 2.3 und 9](https://www.football-data.org/about), eine App Web/Mobil, [Attribution](https://www.football-data.org/documentation/faq), nach Kündigung keine weitere Referenz auf bezogene Daten. Archivrisiko | strukturierte Statusfolge, Verzögerung ausdrücklich im Free-Plan | mittel, gut für bezahlten Score-Test erst nach Klärung dauerhafter Wertungen |
| API-Football | [AGB](https://www.api-football.com/terms) untersagen Weiterverkauf, Veröffentlichungslizenz nicht pauschal enthalten. Speicherung und Darstellung klären | umfangreiche Felder, keine Fehlerfreiheit, Saisondeckung prüfen | mittel bis hoch, Ereignis-Mapping und Budgetkontrolle. Kein Gratis-Minutenbetrieb |
| TheSportsDB | [Bedingungen](https://api.thesportsdb.com/docs_terms_of_use.php) gestatten lokalen Cache unter Tarifbedingungen, Store verlangt bezahlten Plan, Bildrechte separat | Eventtiefe nicht validiert, längeres Produktintervall | mittel, zwei API-Versionen, nur nach BL-Test |
| Sportmonks | [Datenrechte](https://www.sportmonks.com/integrity-support/) erlauben keinen Rohfeed-Weiterverkauf ohne Zustimmung. Historienrecht und Geräteausgabe prüfen | reiches Ereignismodell, kein selbst gemessener Zeitwert | höher, includes und Abgleich nach Lücken. Bezahlte Option bei Bedarf an VAR |
| Sportradar | Angebot auch für Speicherung, Geräte und Apps einholen | professionelle Schnittstelle, kein geprüfter Vertragsumfang | hoch, für private Runde vorerst unverhältnismäßig |

**Entscheidungskriterien in Reihenfolge** sind erlaubte Nutzung und dauerhafte Wertbarkeit, kostenlose ausreichende Abdeckung, gemessene Aktualität, dann Integrationsaufwand. Kein automatischer Anbieterwechsel. Unterschiedliche IDs, Korrekturen und Rechte erfordern eine kontrollierte Zuordnung. Wenn der [Messplan](OPERATIONS.md) scheitert, Endstände automatisch, Tore aus oder als verzögerte Zwischenstände kennzeichnen. Für schnellere Scores erst Budget und Archivlizenz klären, dann bezahlten Vergleich gegen dieselben Messziele durchführen.
