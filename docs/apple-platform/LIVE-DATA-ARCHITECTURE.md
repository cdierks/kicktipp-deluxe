[Übersicht](README.md) · [Quellen](SOURCES.md)

# Vom Spielplan zur vorläufigen Wertung

**Proposed · P0 trennt Daten, P3 aktiviert den Betrieb.** Die [Anbieteranalyse](SPORTS-DATA-RESEARCH.md) zeigt, warum ein vergangener Anstoß allein keine laufende Begegnung beweist. Ziel ist eine nachvollziehbare Momentaufnahme mit Uhrzeit und Quelle. Die [bestehende Saisonregel](CURRENT-STATE-AUDIT.md) bleibt für bestätigte Spiele maßgeblich.

## Datenmodell und Invarianten

| Logisches Modell für spätere Migration | Schlüssel und Daten | Schreibregel |
|---|---|---|
| Match | bisherige externe ID, Torpaar, Status. Ergänzung finalSource, manualLock, finalRevision | alte Torfelder nur für bestätigten Endstand. Manuelle Korrektur samt Begründung, Akteur und Zeitpunkt auditieren |
| LiveSnapshot | matchId eindeutig, phase, score optional als Paar, halfTime, minute, source, providerStamp roh, observedAt, revision, digest | letzter plausibler Stand, keine Änderung an Tip.points. UTC für eigene Zeiten |
| GoalEvent | provider, matchId, externe goalID eindeutig zusammen, Torfolge, Minute, optional Schütze und Flags, seenRevision, withdrawnAt | Änderungen ersetzen die Version. Bei fehlender stabiler ID nur Spielstand zeigen, keine individuelle Tornachricht |
| SyncState | Liga und Gruppe, letzter erfolgreich übernommener Marker, pendingMarker, checkedAt, successAt, nextDueAt, failures | Neustartfähig. Marker erst nach erfolgreicher Übernahme bestätigen |
| LeagueLease | Liga eindeutig, owner, leaseUntil, fencingVersion, nextAllowedAt | gilt auch für Tabelle, manuell und Nachholspiele |
| Matchday | zusätzlich disclosedAt, revision | erste Freigabe bleibt bestehen, auch wenn Termine verschoben werden |
| PredictionVersion | userId und matchdayId eindeutig, version | auch bei leerem Bogen fortschreiben, Web und REST gemeinsam |
| Outbox | eindeutiger Schlüssel Ereignistyp, Fach-ID, Version, Ziel und Kanal, dueAt, attempts, expiresAt | nur im fachlichen Commit anlegen, Versand außerhalb der DB-Transaktion |

Physische Tabellen erst nach Freigabe. Alte Leser sehen bei Live weiterhin leere Endstände. Für gemeinsame Phasen die v1-Projektion aufbauen, bestehendes Prisma-Enum im ersten Schritt unverändert lassen. Für zweiten Anbieter später `ProviderMatch(provider,externalId,matchId)` nach explizitem Mapping von Saison, Runde, Heim/Auswärts und Zeit. Keine automatische Zusammenführung nach Namen.

## Begegnung

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED
    SCHEDULED --> AWAITING: Termin erreicht
    SCHEDULED --> POSTPONED: Verlegung bestätigt
    POSTPONED --> SCHEDULED: neuer Termin
    AWAITING --> LIVE: plausibler Zwischenstand
    AWAITING --> COMPLETED: Endstand bestätigt
    AWAITING --> REVIEW: Status unklar
    LIVE --> HALF_TIME: Pause bestätigt
    HALF_TIME --> LIVE: Fortsetzung bestätigt
    LIVE --> INTERRUPTED: Unterbrechung bestätigt
    INTERRUPTED --> LIVE: Fortsetzung
    INTERRUPTED --> ABANDONED: Abbruch
    ABANDONED --> REVIEW
    LIVE --> COMPLETED: gültiges Endergebnis
    HALF_TIME --> COMPLETED: ausgelassene Updates
    INTERRUPTED --> REVIEW
    COMPLETED --> REVIEW: Widerspruch
    REVIEW --> COMPLETED: Freigabe oder Korrektur
    REVIEW --> SCHEDULED: Neuansetzung
    REVIEW --> LIVE: Fortsetzung belegt
```

Übersprungene Zwischenphasen dürfen bei eindeutigem Finalsignal direkt abgeschlossen werden. Nach Termin ohne Signal „Anstoß geplant, Stand ausstehend“. Keine erfundene Null oder hochgerechnete Spieluhr. Nur belegte Pausen oder Unterbrechungen benennen. Eine vorhandene Halbzeitbilanz darf als historischer Wert stehen bleiben. Ereignisminute am Tor zeigen, Match.minute nur mit eigenem Beleg. Für OpenLigaDB vielfach unbekannt. Bei fehlender Evidenz spätestens 150 Minuten nach geplantem Beginn in REVIEW und Takt senken, bei bestätigter Verlängerung Fenster verlängern. ABANDONED erhält keine automatische Wertung.

## Spieltag

```mermaid
stateDiagram-v2
    [*] --> UPCOMING
    UPCOMING --> ACTIVE: Administration aktiviert
    ACTIVE --> CLOSED: Wechsel oder Schließen
    CLOSED --> ACTIVE: bewusste Reaktivierung
    CLOSED --> COMPLETED: alle Ergebnisse geklärt
    ACTIVE --> COMPLETED: Abschluss bestätigt
    COMPLETED --> CLOSED: Prüfung wieder eröffnet
```

Vorgeschlagene Übergänge enger als die heutige freie Statuswahl. Exklusivität in derselben Transaktion sichern. Administrative Phase, Offenlegung und Sportfortschritt sind unabhängige Achsen. Fristablauf sperrt auch ACTIVE. CLOSED kann Nachholspiele enthalten. Reaktivierung hebt disclosedAt nie auf. Auto-Sync für aktive und explizit vorgemerkte offene Gruppen, auch bei Saisonwechsel. Abschluss erst nach Klärung aller Partien. Eine Korrektur öffnet keine Tippfrist.

## Verarbeitung eines Snapshots

1. Minütlicher Weckruf fragt lokal nach fälliger Arbeit. Kurze atomare DB-Reservierung mit Datenbankzeit, Ablauf z.B. 75 s, monotoner fencingVersion und dauerhaftem nächsten Abrufplatz. Bei belegter Lease oder vor nextAllowedAt ohne externen Request zurückkehren. Jitter und [Kontingent](OPERATIONS.md) gelten ligaweit.
2. Keine offene Transaktion beim Netzwerkzugriff. Erst getlastchangedate, bei geändertem Marker Vollabruf für nächsten erlaubten Platz vormerken. Beim ersten Import fehlt der Vergleichswert. Identischer Marker aktualisiert nur Prüfung und Fälligkeit. Tabelle aus demselben Budget nach relevanter Ergebnisänderung nachziehen. Ausstehende Vollabrufe vor neuen Prüfungen derselben Gruppe, bei Konkurrenz älteste fällige Gruppe bevorzugen. Kein zusätzliches Nachladen pro Tor oder Client.
3. Vollständigkeit des Spieltags wie bisher plus Ligakennung, Saison, Gruppe und Teamorientierung prüfen. UTC-Datum verwenden. Match-Ergebnis Typ 2 zusammen mit finished=true hat Vorrang. Im Pilot unfertiges Typ-2-Feld nur mit übereinstimmendem aktuellem Torereignis als Zwischenstand zulassen, wie in der Stichprobe 83267. Ein frühes Paar 0:0 ohne Ereignis genügt nicht. Bei plausiblen kumulativen Torpaaren letzten belegten Stand nutzen, niemals Ereignisse bloß zählen. Duplikate per ID entfernen. Bei widersprüchlicher Reihenfolge, fehlenden Toren ohne belegten Gesamtstand oder widersprüchlichen Ergebnissen Live-Wert aussetzen. Fehlende Schützen sind zulässig.
4. Serializable mit aktueller Lease-Version, Ablauf, manueller Sperre und Tagesversion erneut prüfen. Abgelaufene Antwort verwerfen. Kanonischen Digest aus Terminen, Teams, Ergebnissen, Phasen und sortierten Ereignissen bilden. Unveränderte Daten ändern nur Betriebszeiten. Geänderte Tore als neue Revision übernehmen. Fehlende frühere Tore bei Rückgang als zurückgenommen markieren, bei unvollständiger Evidenz in Prüfung halten. Eine explizite VAR-Begründung nur mit Beleg anzeigen.
5. Beim ersten gültigen Finalsignal Endstand, Neuberechnung, Löschung der Projektion, marker, Revision und Outbox atomar übernehmen. Spätere widersprechende Finals oder Rücknahmen zunächst REVIEW und Admin-Hinweis. Letzte bestätigte Punkte sichtbar als „in Prüfung“ kennzeichnen und bis Freigabe einfrieren. Bei bestätigter Rücknahme Torpaar und Punkte zusammen leeren. Manueller Lock gewinnt, Änderungen im Anbieterbestand zur Prüfung zeigen. Keine stille Rückkehr zur Automatik.
6. Bei Deadlock höchstens zwei lokale Wiederholungen mit erneuter Versionsprüfung. Timeout oder fehlerhaftes JSON verändert niemals die letzte gute Wertung. Backoff und veraltete Anzeige gemäß Betriebsplan. Nach Commit Auslieferung höchstens einmal beabsichtigen, tatsächliche Zustellung kann doppelt oder gar nicht erfolgen. Revisionen auf Empfängerseite vergleichen.

## Rechenweg

Für die kleine Runde pro konsistentem Lese-Snapshot berechnen. Persistierte Projektionen hätten zusätzliche Invalidierung bei Tor, Joker, Nachtrag und Korrektur. Optional kurz im Prozess cachen nach Saison-, Tages-, Tipp-, Freigabe- und Live-Version, mit kontoabhängiger Projektion. Keine Addition eines bereits finalisierten Spiels.

- `confirmedDay` summiert nichtleere Tip.points freigegebener Begegnungen des Tages. `confirmedSeason` summiert die gewerteten Tage. Neue v1-Antworten nutzen diese Zahlen in points und rank.
- `delta` summiert calculatePoints mit Joker ausschließlich für frische, offene, freigegebene Partien mit gültigem Torpaar und eigenem Tipp. Ein ungetipptes Spiel trägt nichts bei. `projectedDay = confirmedDay + delta`. `projectedSeason` addiert die Deltas **aller** freigegebenen laufenden Tage, auch vor der ersten Endwertung und bei Nachholspielen. Bei ungeklärtem Live-Stand Projektion des betroffenen Aggregats ausblenden. Vorläufige Rangfolge pro Spalte neu bilden, gleicher Rang bei gleicher Summe, danach Lücke. Etikett „Vorläufig“ und Zeitpunkt in jeder Darstellung.
- Erst nach Commit von Final und Punkten fällt die Partie aus delta. Statistiken, Rekorde, Trefferquoten, dauerhaftes Ranking und Export nutzen ausschließlich bestätigte Werte. In P0 auch bei erlaubtem Nachtrag alle betroffenen bereits fertigen Partien im Schreib-Commit neu berechnen. Fachliche Zustimmung vor Umstellung.

**Reproduzierbares Beispiel.** A tippt 2:1 mit Joker, B 1:1 ohne. Bestätigter Tag A/B 6/9, Saison einschließlich Tag 40/42. Nur eine offene Partie.

| Ereignis | A/B zusätzlich | Tagesstand A/B | Saison A/B | Ränge Tag A/B |
|---|---|---|---|---|
| unbekannt | – | 6/9 | 40/42 | 2/1 |
| 1:0 | 6/0 | 12/9 | 46/42 | 1/2 |
| 1:1 | 0/4 | 6/13 | 40/46 | 2/1 |
| 2:1 | 8/0 | 14/9 | 48/42 | 1/2 |
| Tor zurück auf 1:1 | 0/4 | 6/13 | 40/46 | 2/1 |
| 1:1 final | 0/4 jetzt fest | 6/13 | 40/46 | 2/1 |
| Korrektur 2:2 freigegeben | 0/3 fest | 6/12 | 40/45 | 2/1 |

## Zustellung

| Verfahren | Tempo und Zuverlässigkeit | Aufwand, Energie und Grenzen |
|---|---|---|
| Vordergrund-Poll | bis ein weiteres Intervall, vollständiger Snapshot heilt Ausfälle | gering, reguläres HTTPS, pro aktivem Client ein Request pro Takt. Hintergrund stoppen |
| SSE | nach Commit meist unmittelbar, Reconnect mit letzter Revision und Snapshot | mittel, ein Kanal für viele Ereignisse, Proxy-Pufferung, Heartbeat und Langzeitdienste testen. Keine Hintergrundgarantie |
| WebSocket | bidirektional, Wiederanmeldung und Aufholen selbst lösen | höherer Verbindungs- und Wartungsaufwand, Keepalive, mobile Funkkosten, kein Bedarf an Duplex |
| sichtbarer Push | ereignisbezogen auch ohne offene App, abhängig von Berechtigung und System | APNs und Outbox, wenig Funkverkehr, keine Zustellgarantie |
| stiller Push | optionales Aufwecken, gedrosselt oder ausgelassen | für gelegentliche Invalidierung, kein Spieltakt, nach erzwungenem Beenden nicht einplanen |
| ActivityKit | systemverwaltete Anzeige ohne ständig offene App | eigener Token, Budget und Laufzeit, nur kompaktes Modell, kein Ersatz für App-Sync |

**Startlösung.** Sichtbares Web und aktive SwiftUI-Szene laden Board bei Eintritt, Rückkehr und manuell, dann frühestens zum vom Server empfohlenen Takt (Start 60–90 s bei laufenden Spielen, sonst keine Schleife). Timer bei fehlendem Netz pausieren, Anfragen zusammenführen. Web-Adapter nutzt dieselbe Projektion mit Websession. Erst bei gemessener interner Zusatzlatenz SSE testen. Kosten entstehen vor allem durch Zeit für Betrieb und Geräteprüfung. [Apple-Auslieferung](APPLE-INTEGRATIONS.md) nach der Datenabnahme.
