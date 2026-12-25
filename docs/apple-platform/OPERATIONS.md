[Übersicht](README.md) · [Quellen](SOURCES.md)

# Betrieb, Lastmodell und Messplan

**Ist laut Repository.** [DEPLOY](../../DEPLOY.md), [Runtime](../operations/runtime-services.md) und [Sync](../operations/synchronization.md) beschreiben eine einzelne Next-Standalone-Instanz unter Supervisor mit lokaler MariaDB und HTTPS-Frontend auf Uberspace. Kein produktiver Zugriff in dieser Untersuchung. Es ist möglich, dass ein Auftrag außerhalb des Repositorys läuft. Der Erfolg eines manuellen Abrufs wäre kein Nachweis dafür.

## Hosting vor Freigabe prüfen

Die Supervisor-Konfiguration passt zu Uberspace 7. Das [Cron-Handbuch](https://u7manual.uberspace.de/daemons-cron/) dokumentiert Minutenauflösung, [Web-Backends](https://u7manual.uberspace.de/web-backends/) WebSockets und drei Minuten Leerlaufgrenze. [Ressourcen](https://u7manual.uberspace.de/basics-resources/) nennen 1.536 MB RAM und standardmäßig 10 GB Speicher, CPU nach fairer Verteilung. Das sind Plattformangaben. Kontoversion, freie Reserven, tatsächliche Limits und aktuelle Crontab sind unbestätigt. Auch [U8 kennt Cron](https://u8manual.uberspace.de/services_cron/), betreibt Dienste aber anders. Einen Plattformwechsel separat planen. [U7 stellt keine Version oberhalb Node 22 bereit](https://u7manual.uberspace.de/lang-nodejs/). Build-Standard Node 20 ist [ausgelaufen](https://nodejs.org/en/about/eol). Vor P0 gepatchte kompatible Build- und Laufzeitversion gemeinsam verifizieren und Upgradepfad einplanen.

| Option | Bewertung |
|---|---|
| Host-Cron → geschützter Tick | erste Wahl. Minutenweise fällige DB-Arbeit prüfen, geringe zusätzliche Last, überlebt Prozessneustart. Kein Produktivauftrag in dieser Phase |
| Supervisor-Worker | bei nachgewiesenem Bedarf an verlässlicherer Outbox-Laufzeit. Zusätzlicher Prozess, Speicher, parallele Deployments und separater Healthcheck |
| In-Process-Timer in Next | kann mehrfach starten oder bei Release ausfallen. Kein alleiniger Zeitgeber |
| Externer Scheduler | zusätzliche Vertrauensgrenze und Geheimnisverteilung, nur falls lokaler Dienst fehlt |
| Provider-Webhook | derzeit kein dokumentiertes OpenLigaDB-Angebot. Bei Anbieterwechsel Signatur, Zeitfenster und Replay prüfen, periodischen Abgleich behalten |

**Proposed.** Den existierenden POST nicht einfach jede Minute in Produktion rufen. Zuerst Scheduler-Prüfung, Gruppenbudget, Lock und Caching in den gemeinsamen Kern integrieren. Heute liest jeder aktive Aufruf einen ganzen Spieltag. Zeitgeber später nur mit geschützter Konfiguration, ohne Geheimnisse in URL, Argumentlisten, stdout, Mail oder Logs. Header ausschließlich serverseitig. Bestehende Adminoberfläche, Automation und Tabelle teilen sich einen externen Zugang. Manuelle Korrektur ohne Provider bleibt möglich.

## Planungsrechnung für BL1

[Abrufregeln](https://www.openligadb.de/nutzungsbedingungen) bestimmen die Obergrenze. Vorschlag pro Liga ein versetztes Raster mit mindestens 60 s Abstand zwischen **allen** Requests. Beim Start zufällige Sekundenlage, danach frühestens 60 s ab tatsächlichem Start, verspätete Cronläufe überspringen, nie aufholen. Kein Doppelschlag aus Marker und Vollabruf. Ein Slot steht für genau einen GET, inklusive Retries, Tabelle, operativer Stammdatenabrufe und manueller Providerarbeit. Tabellenzugriffe der Clients nur aus lokalem Cache. Typischer Lastfall als **Budgetobergrenze dieses Plans**, keine Nutzungsmessung.

| Phase | Startwert |
|---|---|
| spielfrei | 1 Marker täglich je aktuell beobachteter Gruppe, in der Rechnung eine Gruppe. Bei Änderung später Vollabruf. Keine unbeschränkte Archivschleife |
| vor Anstoß | einer der zwei täglichen Basisplätze etwa 30 Minuten vor erstem Spiel für Terminprüfung. Erstimport vorab planen |
| geplante Laufzeit | ab Anstoß maximal 120 Minutenplätze je isoliertem Block. Erst Marker, bei Änderung nächster Platz Vollabruf, dann wieder Marker. Mehrere Partien einer Gruppe pro Abruf |
| Halbzeit | nur bei bestätigter Pause aller zeitgleichen Spiele auf 3–5 Minuten reduzieren, sonst normal weiter |
| Abpfiff | solange nicht alle beendet, laufendes Fenster nutzen. Danach einen Basisplatz für Nachprüfung, nächste Prüfung am Folgetag. Bei offenem Ende nach 120 min zunächst alle 5 min bis 150 min, dann REVIEW |
| Spieltag fertig | Korrekturprüfung am Folgetag, später gezielt manuell. Bei Nachholspiel eigener Termin mit gleichem Ligabudget |

Konvention für die Rechnung sind zwei tägliche Basisplätze insgesamt, jeweils für Marker, ausstehenden Datenabruf oder Tabelle. Bei mehr Arbeit nächste Plätze abwarten, dringende Terminänderung gegebenenfalls separat mit Abstand und innerhalb der Fair-Use-Vorgabe einplanen. Vorhandener Initialbestand vorausgesetzt. Für reguläre 120-Minuten-Fenster ist `L` die Minutenzahl ihrer Vereinigung. Planbudget `L + 2 × Kalendertage`. Beispiel für neun Spiele in fünf getrennten Zeitfenstern mit 1 + 5 + 1 + 1 + 1 Spielen über drei Tage. Bei Überschneidungen sinkt L.

| Zeitraum | Liveplätze | Basis | Summe GET |
|---|---:|---:|---:|
| eine Partie an einem Tag | 120 | 2 | 122 |
| fünf parallele Partien eines Blocks | 120 | 2 | 122 |
| ganzer Spieltag Fr–So | 600 | 6 | 606 |
| typische Woche mit einem Spieltag | 600 | 14 | 614 |
| 34 solche Spieltage in 34 Wochen | 20.400 | 476 | 20.876 |
| Saisonbudget über 365 Tage inkl. Pausen | 20.400 | 730 | 21.130 |

Beispielaufteilung eines Blocks mit zehn beobachteten Änderungen und einem Tabellenabruf ergibt 109 Marker + 10 Vollabrufe + 1 Tabelle. Das ist eine Annahme. Bleibt der Marker gleich, entfällt der Vollabruf. Jede volle halbe Stunde Verlängerungsprüfung im Fünfminutentakt kostet höchstens sechs zusätzliche Requests, jedes weitere getrennte reguläre Fenster 120. Englische Wochen addieren die vereinigten Fenster. 34 erstmalige Vollimporte außerhalb geplanter Plätze wären 34 weitere GET. Keine Multiplikation mit Teilnehmern. Acht aktive Geräte bei einem Board-Abruf pro Minute in 600 Minuten erzeugen 4.800 interne Requests, zusätzlich Web und Wiederverbindungen. Minütlicher lokaler Tick entspricht 1.440 Aufrufen täglich auch bei null externen Requests. Wenn das den Host belastet, Timer außerhalb der Fenster drosseln oder auf Worker wechseln.

## Messung und Freigabe

1. Nach Freigabe in isolierter Umgebung mit eigener Datenbank zuerst aufgezeichnete synthetische Spiele wiedergeben. Für spätere öffentliche Messung nur einen abgestimmten Poller für alle Instanzen verwenden. Keine parallelen Produktions- und Testpoller. Hostversion, Prozessgrenzen, ausgehendes HTTPS, TLS und HTTP/2 zu APNs, Zeitsynchronisation, Proxy-Header, Laufzeit und DB-Timeouts prüfen.
2. Mindestens drei komplette Runden mit parallelen Spielen und mindestens 30 unabhängig referenzierten Toren untersuchen. Referenzzeit per eigener Beobachtung mit UTC und dokumentierter Übertragungsverzögerung erfassen. Ohne belastbare Referenz nur Abruf- und Verarbeitungslatenz berichten. Bei verpassten Ereignissen Vollständigkeit gesondert angeben.
3. Pro Revision Referenz, erste Markeränderung, erste sichtbare Nutzdaten, Commit und Empfang im aktiven Gerät erfassen. Median und p95 je Abschnitt, Anteil fehlender Tore, Abweichungen zur Endwertung, Rücknahmen, Markeränderung ohne Nutzänderung, Datenalter, HTTP-Fehler und Bytes ausweisen. Zeitstempel ohne Zone nicht umrechnen. Die Beobachtung ist auf den Polltakt genau. Vergleich von Markerverhalten und Ereignissen am Endstand wiederholen.
4. Bei idealem Minutentakt ohne Konkurrenz entstehen nach Eintrag bis rund 60 s bis zur Markerprüfung, weitere 60 s bis zum Vollabruf und bis 60–90 s bis zur sichtbaren Clientaktualisierung, plus Laufzeiten. Ausgelassene Slots, Rückstau, fehlende Einträge und Netzfehler sind nach oben offen. Push spart höchstens den letzten Poll. Keine Sekundenversprechen.
5. Vorgeschlagene Freigabeschwelle für Zwischenstände sind mindestens 95 % der bestätigten Tore vor Abpfiff beobachtet, p95 bis Anzeige höchstens vier Minuten ab belastbarer Referenz, alle bestätigten Endstände korrekt oder explizit in Prüfung, keine Doppelwertung und kein Überschreiben von Overrides. Toralarme gesondert nur bei akzeptierter Fehlalarmquote. Sonst ausschließlich Endstände oder verzögerte Anzeige. Diese Ziele müssen bestätigt werden.

## Störungen und Kosten

- 429 oder 5xx und Transportfehler mit exponentieller Pause ab 120 s, Maximum regulär 30 min, positive Zufallsstreuung und längeres Retry-After respektieren. Schema- und Identitätsfehler isolieren, keine Teilübernahme. Nach drei Fehlern Admin-Hinweis. Bei fehlender erfolgreicher Überprüfung länger als drei erwartete Takte oder ausstehender Änderung ohne Daten Live als veraltet markieren. Gleichbleibender frisch geprüfter Marker bestätigt nur Erreichbarkeit, keine echte Spielaktualität. Zeitpunkt der letzten Inhaltsänderung separat zeigen.
- Betriebsübersicht je Gruppe mit lastAttempt, lastSuccess, letzter Änderung, nextDue, pending, Lease-Ablauf, Anzahl 429, Laufzeit, Outbox-Alter und Revision. Externer Check oder manuelle Wochenendkontrolle für ausgebliebene Ticks. Keine Tokens, IPs oder Tippinhalte in Metriken. Nach Neustart abgelaufene Leases übernehmen, letzten Marker nachholen. Ausfallübung in [Tests](TESTING.md).
- Bei Fehler Automatik und Versand getrennt abschalten, letzte bestätigte Daten weiter anzeigen. Manuell in Admin prüfen und sperren. Nach Abgleich mit Referenz Lock bewusst lösen. Releasewechsel gemäß [Backup und Rollback](../operations/backups-and-rollback.md), Jobs während Restore aussetzen, Sitzungen und Outbox vor Wiederanlauf invalidieren.
- **Mehrkosten pro Monat als Annahme** bei passender Bestandskapazität 0 € für zusätzliche Server, OpenLigaDB, lokale Cronzeit und DB-Outbox. Hosting-Grundpreis unbekannt. Kein separater Push-Vermittler kalkuliert. [Apple-Mitgliedschaft](DISTRIBUTION.md) 99 USD/Jahr bzw. rechnerisch 8,25 USD/Monat vor lokaler Preisbildung. Mac, Testgeräte, Arbeitszeit, Speichererweiterung, eventuelle CI-Minuten und Rechte gesondert. [Bezahlte Feeds](SPORTS-DATA-RESEARCH.md) optional. Keine Buchung.
