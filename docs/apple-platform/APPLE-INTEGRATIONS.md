[Übersicht](README.md) · [Quellen](SOURCES.md)

# Apple-Integrationen

**Proposed · Aufwand in Personentagen für eine erfahrene Einzelperson.** Die Werte sind Teil der [Roadmap](ROADMAP.md), keine Zusatzposten. Grundlage sind bestätigte Berechtigungen, [Gerätesitzungen](AUTHENTICATION.md) und die [Live-Projektion](LIVE-DATA-ARCHITECTURE.md).

## Live Activities und Dynamic Island · 7–12 PT

Eine gebündelte Aktivität pro Anstoßblock vermeidet konkurrierende Anzeigen bei fünf parallelen Partien. Optional ein fokussiertes Spiel **anstelle** der Sammelansicht. Ein ganzer Freitag-bis-Sonntag-Spieltag passt nicht in eine Aktivität. [ActivityKit](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities) nennt bis zu acht Stunden aktiv, danach bis zu vier weitere Stunden am Sperrbildschirm und 4 KB für statische und dynamische Daten zusammen.

| Fläche | Standard | Nur mit persönlicher Freigabe |
|---|---|---|
| minimal | Ball und laufende Anzahl | keine zusätzlichen Details |
| kompakt | Teamkürzel und Stand oder Zahl laufender Spiele | vorläufige Tagespunkte mit kurzer Kennzeichnung |
| erweitert | fokussiertes Spiel, letzte Änderung, weitere laufende Partien, Link | eigener Tipp, Stern, Punkte, Rang und Tagesbilanz |
| Sperrbildschirm | Spielstand, Quelle, „Stand um“, vorläufig oder veraltet | persönliche Bilanz ohne Namen anderer Mitspieler |

1. Widget Extension mit ActivityConfiguration und DynamicIsland, App-Capability für Push und Live-Activities-Unterstützung. Verfügbarkeit und Nutzerfreigabe zur Laufzeit prüfen. Attribute enthalten stabile Block- und Spieltags-ID. ContentState enthält revision, updatedAt, Anzahl, optionales Torpaar, Status und kompakte Bilanz. Kein Netzabruf aus der Aktivität.
2. Start zunächst bewusst aus dem sichtbaren Spieltag mit pushType token. Pro Activity über pushTokenUpdates aktuellen Token an registerActivity binden, auch bei Wechsel. Regulärer APNs-Gerätetoken, Activity-Token und Push-to-Start-Token sind getrennt. Später automatischer Start nur mit Opt-in über pushToStartTokenUpdates und registerStartToken. Bei Remote-Start Activity übernehmen und ihren eigenen Aktualisierungstoken registrieren. Ohne Token kein verlässliches Fernupdate.
3. [ActivityKit-Push](https://developer.apple.com/documentation/activitykit/starting-and-updating-live-activities-with-activitykit-push-notifications) über APNs mit push-type `liveactivity`, Topic `<bundleID>.push-type.liveactivity`, aps.timestamp in Unix-Sekunden, event start/update/end und vollständigem content-state. Bei start auch attributes-type, attributes und erforderlichen Hinweis liefern. Zeitgleiche Änderungen koaleszieren. Zustandsschema gegen installierte Version prüfen, Zeitstempel streng aufsteigend senden.
4. Überwiegend Priorität 5, dringende sichtbare Ereignisse sparsam mit 10. Das System begrenzt häufige Updates, keine feste Stundenquote versprechen. Häufigere Updates nur nach Messung und Gerätefreigabe. `stale-date` kurz nach erwarteter Gültigkeit setzen, z.B. nach drei Polltakten. Bei unverändertem Stand und fehlendem Budget bewusst Standzeit und Veraltung zeigen. Keine minütlichen Pflicht-Pushes. Bei Ende letzten Zustand und dismissal-date schicken, nach kurzer Nachlese entfernen. Bei Abwahl lokal enden und Versandbindung löschen. Bei Widerruf keine sensiblen Updates, laufende Darstellung kann bis zum Ablauf bestehen bleiben.
5. Tests bei fehlender Island, Always-on, Nutzerende, Tokenrotation, altem ContentState, verlorener Endnachricht, ausgeschalteten häufigen Updates und verspätetem Anpfiff. Ohne Live-Abnahme nur Endstände in der App.

## WidgetKit · 4–7 PT

| Familie | Inhalt | Aktion |
|---|---|---|
| accessoryInline / Circular | nächste Frist oder Anzahl offener Tipps | Tippbogen öffnen |
| accessoryRectangular | Spieltagsnummer, Countdown, Joker gesetzt oder frei | zum Tag |
| systemSmall | Saisonplatz und Punkte oder letzter Tagesrang | Rangliste |
| systemMedium | nächste Partien, fehlende Tipps, Frist, Joker | ausgewähltes Spiel öffnen |
| systemLarge / iPad | letzte Wertung, aktuelle Begegnungen, laufende Spiele als datierter Snapshot | Detail oder Vergleich nach Berechtigungsprüfung |

Gemeinsame App Group nur für reduziertes versioniertes WidgetSnapshot-Modell mit Kontoepoch, Zeit, gültig bis und Anzeigeoptionen. Atomare Datei mit Data Protection, kein Refresh-Token, kein kompletter Bogen. Platzhalter bei geschützter Datei oder Abmeldung. Private Komponenten privacySensitive, gesperrt neutrale Ersatzansicht. App aktualisiert nach Commit, Aktivierung und Kontowechsel, fordert Timeline-Reload an. Vorberechnete Einträge für Fristwechsel und systemseitige Timertexte. Keine Provider-Abfragen. [WidgetKit](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date/) nennt für häufig betrachtete Widgets typischerweise 40–70 Aktualisierungen pro Tag, individuell und ohne Zeitgarantie. Bei veraltetem Stand keine aktuelle Rangbehauptung. [Widget-Datenschutz](https://developer.apple.com/documentation/widgetkit/creating-a-widget-extension).

## Benachrichtigungen · 6–10 PT einschließlich APNs-Versand

UserNotifications erst nach Erklärung anfordern. Berechtigung und Zielregistrierung getrennt behandeln. Server prüft pro Konto gewählte Kanäle und pro Installation gültige Sitzung. Keine automatische Anmeldung für Toralarme.

| Kanal | Auslöser | Zusammenfassung und Unterdrückung |
|---|---|---|
| MISSING, DEADLINE | konfigurierter Vorlauf, z.B. 60 min | fehlende Paare unmittelbar vor Versand neu zählen, nur ein Hinweis je Fristversion, nach Ablauf verwerfen |
| START | erster bestätigter Beginn | einmal pro Tag, bei bloßer Uhrzeit allenfalls „geplant“ |
| GOAL, CORRECTION | neue validierte Torrevision oder Rücknahme | kurzes Stabilitätsfenster, z.B. 45 s, Korrektur nur für zuvor gemeldete Änderung oder relevantes Final |
| POINTS, JOKER | geänderte Projektion, Joker gewertet | optional als Tageszusammenfassung, Joker-Treffer bevorzugt nach Final |
| MATCH_END, DAY_END | Commit eines Endstands oder Abschluss | parallele Abschlüsse bündeln, Nachholspiele ausweisen |
| RANK | neue bestätigte Platzierung | höchstens einmal nach Tagesabschluss, keine Rangfolge vor Offenlegung |

Ruhezeit in IANA-Zeitzone, einschließlich Tageswechsel und Sommerzeit. Verspätete Hinweise verwerfen. Gruppierung über thread-id je Tag, apns-collapse-id nur für ersetzbare Zusammenfassungen. Vorschlag maximal drei nichtkritische Hinweise je Stunde, weitere bündeln. Persönliche Texte standardmäßig aus. Deep Link nur mit ID, erneute Autorisierung beim Öffnen.

Serverseitiger APNs-Schlüssel mit kleinsten verfügbaren Berechtigungen, signiertes Provider-Token und wiederverwendete HTTP/2-TLS-Verbindung, getrennte Sandbox- und Produktionsziele. Buildumgebung prüfen, Client darf Topic oder APNs-Host nicht festlegen. Registrierung bei App-Start erneuern. [Versand](https://developer.apple.com/documentation/usernotifications/sending-notification-requests-to-apns) außerhalb des Ergebnis-Commits. [Antworten](https://developer.apple.com/documentation/usernotifications/handling-notification-responses-from-apns) je Ziel auswerten, bei 410 nur veraltete Bindung deaktivieren, 429/5xx mit Backoff bis Ablauf, Konfigurationsfehler alarmieren. APNs-Annahme ist keine Zustellbestätigung.

[Stille Pushes](https://developer.apple.com/documentation/usernotifications/pushing-background-updates-to-your-app) mit background, Priorität 5 und content-available nur opportunistisch, Apple rät zu höchstens zwei bis drei pro Stunde. Keine Garantie bei geschlossener App. Bei geschütztem Schlüsselbund auf Vordergrund warten. BackgroundTasks ausschließlich für aufschiebbare Pflege, keine Fristen und keine Tippabgabe.

## Weitere Systemflächen

| Funktion | Nutzen und Umsetzung | Voraussetzung / Aufwand |
|---|---|---|
| [App Intents](https://developer.apple.com/documentation/appintents), Siri und Kurzbefehle | ShowRankIntent, ShowNextMatchdayIntent, ShowMissingPredictionsIntent, OpenPredictionsIntent und ShowMatchdaySummaryIntent. Systemdialoge mit Entsperrung für private Antworten. Interaktives Widget wechselt Fokus oder öffnet den Editor. Keine Tippmutation per Sprache | lokaler Snapshot mit Alter oder App öffnen, 2–4 PT |
| Spotlight | nur Hilfe und allgemeine Navigationsziele indexieren, keine fremden Tipps oder Kontaktdaten | Core Spotlight, Index bei Logout leeren, 1 PT |
| [Universal Links](https://developer.apple.com/documentation/xcode/supporting-associated-domains) und interne Routen | Dashboard, Tippen, Hilfe und Profile über erlaubte HTTPS-Pfade. AASA ohne Login bereitstellen, Proxy berücksichtigen, alte Spitznamen auflösen oder freundlich abbrechen. Keine Aktionen per URL | Associated Domains, Webänderung separat freigeben, 2–3 PT |
| Face ID und Touch ID | lokales Entsperren mit LocalAuthentication, verständlicher Nutzungsgrund und Keychain-Policy. Bei fehlender Biometrie regulärer Login | NSFaceIDUsageDescription und Gerätetests, 1–2 PT |
| Teilen und Haptik | ShareLink nur für bewusst freigegebene eigene Bilanz mit Vorschau und Hinweis auf Vorläufigkeit. SensoryFeedback sparsam bei bestätigtem Jokerwechsel | keine Teilnehmerliste, 1–2 PT |
| Adaptive Bedienung | NavigationSplitView, geteilte Fenster, Dynamic Type, VoiceOver, Reduce Motion, Kontrast, System-Theme | Teil jeder Story gemäß [Design](APPLE-DESIGN-SYSTEM.md) |
