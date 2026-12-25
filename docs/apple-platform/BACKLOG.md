[Übersicht](README.md) · [Quellen](SOURCES.md)

# Entwicklungsbacklog zur Freigabe

Vorschläge in Abhängigkeitsreihenfolge. Jede Zeile ist eine eigenständig prüfbare Story im genannten Epic. IDs aus [Funktionsmatrix](FEATURE-PARITY.md) und [Fragen](OPEN-QUESTIONS.md). Keine Ausführung durch diese Discovery.

## P0 · Verbindliche Regeln und sicherer Zugang

| ID und Nutzerziel | Technische Aufgaben | Akzeptanz und Voraussetzung |
|---|---|---|
| B01 Als Betreiber will ich ohne Produktionsrisiko testen | Test-DB, künstliche Uhr, isoliertes Netz, Fixture-Builder und Runtime-Matrix | falsches Ziel stoppt vor IO. Leeres Staging reproduzierbar. Q01 |
| B02 Als Spieler erwarte ich dieselben Punkte im Web und in der App | Bestehende Regeln, Gleichstand, Sichtbarkeit, Nachtrag und Saisonwahl charakterisieren | Tests dokumentieren auch heutige Abweichungen vor jeder Korrektur. B01 |
| B03 Als Spielleiter möchte ich eine eindeutige Frist | DisclosurePolicy und gemeinsame Tagesauswahl, durable Offenlegung, Nachtragstransaktion | exakt zur Grenze geschlossen, spätere Verlegung verdeckt nichts, keine verwaisten Punkte. B02, Q02–04 |
| B04 Als Spieler möchte ich keine fremde Änderung verlieren | PredictionService mit Version, UUID, vollständigem Ersatz, atomarem Joker | konkurrierende Web-/App-Bögen erzeugen einen Konflikt, doppelte Zustellung ändert nichts. B03 |
| B05 Als Spieler möchte ich vertrauliche Vergleiche | gemeinsame RoundQuery, RankingPolicy und DTO-Filter | keine fremden Werte vor Frist, Profil und Statistik haben dieselbe Saisonbasis. B03 |
| B06 Als Kontoinhaber will ich Geräte abmelden | Loginprüfung teilen, Refresh-Familien, authVersion für Web, Sperren, Limitierung | Replay widerruft Familie, Passwortwechsel beendet alle Sitzungen. B01, Q05 |
| B07 Als Entwickler brauche ich reproduzierbare Clients | Versioniertes Vertragsartefakt, Mock, Swift-Generator-Versuch, Fehler- und Schema-CI | Login, Refresh, Board, Tipp-PUT und 409 auf Mac übersetzt und dekodiert. Q06 |
| B08 Als Betreiber brauche ich einen sicheren Rückweg | v1-Kern über gemeinsame Dienste, Proxytrennung, Release-Schalter und Staging-Rollback | Web bleibt bei deaktivierter API nutzbar. Keine neuen DB-Rechte für Clients. B04–07 |

## P1 · Eine komplette Runde spielen

| ID und Nutzerziel | Technische Aufgaben | Akzeptanz und Voraussetzung |
|---|---|---|
| B09 F01/F04 Als Mitglied will ich auf dem iPhone einsteigen | App-Shell, Transport, SessionActor, Keychain, Navigation, lokale Sperre | Kaltstart, Tokenwechsel, Geräteverlust und Logout getestet. B08, Q07 |
| B10 F05–07 Als Spieler will ich Tag und Konkurrenz sehen | Tageswahl, Stand, Wertung, Vergleichsblatt und Rang | vorher verborgen, nachher korrekte Gruppen, Gleichstand und leere Tage. B09 |
| B11 F08 Als Spieler will ich neun Tipps mit Joker sicher speichern | Schreibfolge, Entwurf, Fokus, Retry und Konfliktansicht | kein falsches Speichersignal bei Funkloch, Revision Web/iPhone identisch. B09 |
| B12 F09/F22 Als Spieler brauche ich Tabelle und Orientierung | Tabellenzonen, Altersangabe, Kurzansicht und barrierefreie Zustände | aktive Teams erkennbar, Eingabe bleibt bei Tabellenausfall möglich, iPad kompakt bestanden. B10–11 |

## P2 · Gleichwertige Funktionen und Verteilung

| ID und Nutzerziel | Technische Aufgaben | Akzeptanz und Voraussetzung |
|---|---|---|
| B13 F10–11 Als Spieler möchte ich meine Leistung erklären | Statistik-DTO, Charts, Matrix, Joker und Detailprofil | Quoten, Nenner, fehlende Tage und Tabellenalternativen stimmen mit Web überein. B12 |
| B14 F02/F12 Als Mitglied will ich mein Konto verwalten | Registrierung, Aktualisieren, Palette, Passwort und Löschdienst | Doppelvergabe verhindert, Löschfolgen dokumentiert und bestätigt. Q08 |
| B15 F03/F13–14 Als Neuling will ich Regeln ausprobieren | lokaler Suchindex, Tour, Rechner, fiktive Saison und Feedback | alle Artikel erreichbar, keine Demo schreibt echte Tipps, Status verwaltbar |
| B16 F15–21 Als Admin möchte ich die Runde pflegen | ausstehende Adminverträge und Formulare, Bestätigungen, Farbwarnung, Override | letzte Adminrolle geschützt, manuelle Ergebnisse bleiben gesperrt. Backup-Entscheidung Q09 |
| B17 Als Tester will ich sicher aktualisieren | Signierung, TestFlight, Datenschutzangaben, Review-Modus und Rechteakte | isolierte Beta, Rollback erprobt, keine geschützten Assets ohne Rechte. B13–16, Q10 |

## P3 · Ergebnisse und Systemintegration

| ID und Nutzerziel | Technische Aufgaben | Akzeptanz und Voraussetzung |
|---|---|---|
| B18 Als Betreiber will ich verlässliche Endstände | ProviderPort, Lease, Marker, Takt, Monitoring, manuelle Rückfallebene | kein paralleler Ligaabruf, Wiederanlauf und Korrektursperre getestet. B08, B16 für Rollout |
| B19 Als Mitglied will ich wissen, wie aktuell das Ergebnis ist | isolierte Messreihe, Datenalter und Betreiberauswertung | [Messplan](OPERATIONS.md) erfüllt oder Live bleibt aus. Q11 |
| B20 F23 Als Spieler will ich vorläufige Ränge sehen | LiveSnapshot, Ereignisdifferenz, Projektion und Vordergrundabrufe | alle [13 Schritte](TESTING.md) stimmen in beiden Clients. B18–19 |
| B21 F24 Als Spieler möchte ich gezielte Erinnerungen | APNs-Zielbindung, Ruhezeiten, Outbox und Deduplizierung | keine alten Ziele nach Logout, keine Erinnerung nach vollständiger Abgabe. B09, Q12 |
| B22 F24 Als Fan will ich den Block am Sperrbildschirm verfolgen | ActivityKit-Token, Dynamic Island, stale und Ende | ein Block, keine Fremdtipps, Ende und Korrektur getestet. B20–21 |
| B23 F24 Als Spieler will ich schnell zur offenen Aufgabe | Widget-Snapshots, App Intents, Spotlight und Universal Links | abgemeldet neutral, Link öffnet richtigen Tag nach Authentifizierung. B09 |

## P4 · Weitere Geräte

| ID und Nutzerziel | Technische Aufgaben | Akzeptanz |
|---|---|---|
| B24 F25 Als iPad-Nutzer möchte ich parallel vergleichen | Fenster, Split, Tastatur und Konfliktabgleich | zwei Fenster verlieren keine Eingabe |
| B25 F25 Als Watch-Nutzer möchte ich den Stand kurz sehen | minimierter Begleitsnapshot und Komplikation | Alter erkennbar, Abmeldung räumt Daten |
| B26 F25 Als Mac-Nutzer möchte ich Tabellen mit Tastatur steuern | Mac-Ziel, Befehle, Fokus und Fenster | Kernabläufe ohne Maus, eigene Releaseprüfung |

**Fertig** bedeutet geprüfter Vertrag und Regression, Zugänglichkeit, dokumentierte Fehlerzustände, Abnahme auf den Zielgeräten und aktualisierte Betriebsanleitung. [Roadmap](ROADMAP.md).
