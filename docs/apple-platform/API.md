[Übersicht](README.md) · [Quellen](SOURCES.md)

# REST-Vertrag für Webdienste und Apple

**Proposed · noch keine erreichbare v1.** [OpenAPI 3.1](openapi.yaml) ist maßgeblich für Feldtypen, Pflichtfelder, HTTP-Parameter und Antwortvarianten. Diese Seite definiert die fachlichen Bedingungen. Serveradresse in der Datei absichtlich unter `example.invalid`. Basis später am eigenen HTTPS-Origin unter `/api/v1`. Bestehende [Auth- und Cron-Routen](CURRENT-STATE-AUDIT.md) bleiben separat.

## Einheitliche Semantik

- JSON in UTF-8, genau die angegebenen Objektfelder bei Eingaben. Maximal 32 KiB je Request, kein Body bei GET, DELETE oder explizit fehlendem Modell. Antworten mit `Cache-Control: no-store`, keine gemeinsam genutzten Caches. Interner Tabellen-Snapshot und expliziter flüchtiger App-Zustand sind davon unabhängig. Kein Conditional GET in v1. `revision` des Board ändert sich bei sichtbaren Änderungen, auch durch Frist und Rechte. `asOf` beschreibt den Lesestand. `nextPollSeconds` ist ein Hinweis für den Vordergrund.
- Kontozugriff verlangt `Authorization: Bearer <accessToken>` und frische DB-Prüfung. ADMIN zusätzlich aktuelle Rolle. Eigentümer ausschließlich aus Sitzung. Anmeldung und Registrierung ohne Bearer, Refresh nur mit Einmalgeheimnis. Keine Webcookies. [Sitzungsprotokoll](AUTHENTICATION.md). Ein leerer Erfolg ist 204 ohne JSON. Bei Registrierung und Feedback ebenfalls 204, anschließend regulär anmelden bzw. Bestätigung zeigen.
- Pfadparameter `{...Id}` sind erforderliche opaque IDs mit 1–191 Zeichen, als einzelnes Segment kodiert. Uhrzeiten RFC 3339, Ausgabe UTC, Anzeige Europe/Berlin. Namen trimmen, E-Mail klein, Spitzname 2–20 ASCII-Buchstaben, Ziffern oder Unterstrich. Strengere Fachgrenzen wie 72 UTF-8-Bytes ergänzen JSON Schema. Token sind undurchsichtige Zeichenketten. Bilder nur über freigegebene lokale assetKey-Zuordnungen. Ohne Rechte Schlüssel null.
- Nur `listUsers` und `listFeedback` haben optional `limit` 1–100, Standard 25, und opaque `cursor` für die Folgeseite, Ende bei nextCursor null. Benutzer nach ID aufsteigend, Feedback nach createdAt und ID absteigend. Cursor an Filter und Rolle binden, ungültig 400. Optionaler `status` NEW/ACTIVE/DONE. `getStatistics` optional mit `matchdayId` derselben Saison. Übrige Listen vollständig pro privater Runde, Saison oder Spieltag.
- Alle authentifizierten Änderungen verlangen `Idempotency-Key` als UUID je Nutzerabsicht, auch beim Löschen. Scope Konto, Sitzung, Methode und konkrete Ressource. HMAC über kanonischen Body, keine Passwörter persistieren. Schlüssel, Outcome und fachliche Mutation atomar, Aufbewahrung 24 h. Nach erneuter Rechteprüfung gleichen Erfolg bei identischer Wiederholung liefern, andere Eingabe 409 IDEMPOTENCY_CONFLICT. Keine sensitiven Bodies protokollieren, minimale Quittung und aktuelle eigene Projektion bei Wiederholung. Bei widerrufener Sitzung gewinnt 401. Registrierung über eindeutige Felder geschützt, Login erzeugt je Erfolg eine Sitzung, verlorenes Refresh-Ergebnis erfordert Neuanmeldung.
- 400 fehlerhafter Transport/Parameter, 401 Anmeldung oder Token ungültig, 403 fehlende Rechte, Step-up oder geschlossene Registrierung, 404 unbekannte oder nicht zugängliche Einzelressource, 409 fachlicher Konflikt, 413 Größe, 415 Medientyp, 422 Eingabe, 429 Drosselung, 500 intern, 502 ungültige Quelle, 503 Quelle nicht verfügbar. `Retry-After` bei 429/503 in Sekunden. `Problem` ist projektintern, kein HTML-Redirect. Die Response-Komponenten nennen den maximalen Codevorrat je Status. Nur passende Codes verwenden, beispielsweise INVALID_JOKER beim Tippbogen. Unbekannte Codes nach Status behandeln. Keine Details aus Prisma oder Token zurückgeben.

```json
{"code":"STALE_REVISION","message":"Reload predictions before saving.","requestId":"req-demo"}
```

## Operationen

Je Zeile gelten die oben definierten Header, Parameter und das benannte Limit. Ein Strich bedeutet keinen Body. Die Schemanamen verweisen direkt auf `components.schemas`. Alle IDs einschließlich sessionId und activityId werden auf Eigentum geprüft.

| Methode und Pfad ab v1 | Zweck | Zugriff · Limit | Eingabe → Erfolg | Fehlerstatus |
|---|---|---|---|---|
| `GET /status` | Konfiguration und Serverzeit ohne Kontodaten | öffentlich · public | - → 200 Status | 400, 429, 500 |
| `POST /registrations` | Konto bei offener Registrierung anlegen | öffentlich · register | Registration → 204 - | 400, 403, 409, 413, 415, 422, 429, 500 |
| `POST /auth/login` | Gerät anmelden | öffentlich · login | Login → 200 Credentials | 400, 401, 413, 415, 422, 429, 500 |
| `POST /auth/refresh` | Einmaliges Refresh-Token rotieren | Refresh · refresh | Refresh → 200 Credentials | 400, 401, 413, 415, 422, 429, 500 |
| `POST /auth/logout` | Aktuelle Gerätesitzung widerrufen | Konto · write | - → 204 - | 400, 401, 403, 409, 429, 500 |
| `POST /auth/logout-all` | Alle Geräte und Websitzungen abmelden | Konto · sensitive | Confirm → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `GET /sessions` | Eigene aktive App-Sitzungen anzeigen | Konto · read | - → 200 Sessions | 400, 401, 403, 429, 500 |
| `DELETE /sessions/{sessionId}` | Eigene Gerätesitzung widerrufen | Konto · write | - → 204 - | 400, 401, 403, 404, 409, 429, 500 |
| `GET /me` | Eigenes Konto laden | Konto · read | - → 200 Account | 400, 401, 403, 429, 500 |
| `PUT /me` | Profil ersetzen und E-Mail-Wechsel bestätigen | Konto · sensitive | ProfileUpdate → 200 Account | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `POST /me/password` | Passwort ändern und alle Sitzungen widerrufen | Konto · sensitive | PasswordChange → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `POST /me/deletion` | Konto nach erneuter Bestätigung löschen | Konto · sensitive | Confirm → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `PUT /me/intro` | Einführung als erledigt markieren | Konto · write | - → 204 - | 400, 401, 403, 409, 429, 500 |
| `PUT /me/color` | Farbe wählen oder freigeben | Konto · write | ColorChoice → 200 Account | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `GET /clubs` | Vereinsauswahl für Registrierung und Profil laden | öffentlich · public | - → 200 Clubs | 400, 429, 500 |
| `GET /palette` | Farben mit Verfügbarkeit laden | Konto · read | - → 200 Palette | 400, 401, 403, 429, 500 |
| `GET /seasons` | Saisons nach Startjahr absteigend laden | Konto · read | - → 200 Seasons | 400, 401, 403, 429, 500 |
| `GET /seasons/{seasonId}/matchdays` | Spieltage aufsteigend samt Fristen laden | Konto · read | - → 200 Days | 400, 401, 403, 404, 429, 500 |
| `GET /matchdays/{matchdayId}` | Spieltag mit Partien und beiden Ranglisten abrufen | Konto · read | - → 200 Board | 400, 401, 403, 404, 429, 500 |
| `GET /matchdays/{matchdayId}/predictions` | Eigenen Tippbogen samt Revision abrufen | Konto · read | - → 200 PredictionSheet | 400, 401, 403, 404, 429, 500 |
| `PUT /matchdays/{matchdayId}/predictions` | Vollständigen eigenen Tippbogen atomar ersetzen | Konto · tips | Replacement → 200 PredictionSheet | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `GET /matches/{matchId}/comparison` | Freigegebene Tipps und Joker vergleichen | Konto · read | - → 200 Comparison | 400, 401, 403, 404, 429, 500 |
| `GET /matchdays/{matchdayId}/ranking` | Tagesrangliste abrufen | Konto · read | - → 200 Ranking | 400, 401, 403, 404, 429, 500 |
| `GET /seasons/{seasonId}/ranking` | Saisonrangliste abrufen | Konto · read | - → 200 Ranking | 400, 401, 403, 404, 429, 500 |
| `GET /seasons/{seasonId}/standings` | Gepufferte Bundesliga-Tabelle abrufen | Konto · read | - → 200 Standings | 400, 401, 403, 404, 429, 500, 503 |
| `GET /seasons/{seasonId}/statistics` | Statistik für Saison oder freigegebenen Spieltag laden | Konto · read | - → 200 Statistics | 400, 401, 403, 404, 429, 500 |
| `GET /seasons/{seasonId}/players/{playerId}` | Spielerprofil mit Saisonverlauf laden | Konto · read | - → 200 Performance | 400, 401, 403, 404, 429, 500 |
| `POST /feedback` | Rückmeldung abgeben | Konto · feedback | FeedbackInput → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `GET /me/notifications` | Benachrichtigungseinstellungen laden | Konto · read | - → 200 NotificationSettings | 400, 401, 403, 429, 500 |
| `PUT /me/notifications` | Benachrichtigungen kontoweit konfigurieren | Konto · write | NotificationSettings → 200 NotificationSettings | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `PUT /me/push-token` | APNs-Ziel der aktuellen Sitzung ersetzen | Konto · write | PushRegistration → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `DELETE /me/push-token` | APNs-Ziel der aktuellen Sitzung entfernen | Konto · write | - → 204 - | 400, 401, 403, 409, 429, 500 |
| `PUT /me/push-to-start` | Aktivitätsstart für dieses Gerät erlauben | Konto · write | PushRegistration → 204 - | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `DELETE /me/push-to-start` | Aktivitätsstart deaktivieren | Konto · write | - → 204 - | 400, 401, 403, 409, 429, 500 |
| `PUT /me/activities/{activityId}` | Aktivität der Sitzung zuordnen oder Token aktualisieren | Konto · write | ActivityRegistration → 204 - | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `DELETE /me/activities/{activityId}` | Updates für diese Aktivität stoppen | Konto · write | - → 204 - | 400, 401, 403, 404, 409, 429, 500 |
| `GET /admin/users` | Konten seitenweise anzeigen | ADMIN · admin | - → 200 Users | 400, 401, 403, 429, 500 |
| `PUT /admin/users/{userId}/access` | Rolle und Sperre setzen | ADMIN · step | AccessChange → 200 AdminUser | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `GET /admin/settings` | Registrierung und Nachtragsfreigabe anzeigen | ADMIN · admin | - → 200 Settings | 400, 401, 403, 429, 500 |
| `PUT /admin/settings` | Beide Schalter ersetzen | ADMIN · manage | Settings → 200 Settings | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `POST /admin/seasons` | Saison anlegen | ADMIN · manage | SeasonInput → 201 Season | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `PUT /admin/seasons/{seasonId}/active` | Saison exklusiv aktivieren | ADMIN · manage | - → 200 Season | 400, 401, 403, 404, 409, 429, 500 |
| `DELETE /admin/seasons/{seasonId}` | Tippfreie Saison mit Spielen löschen | ADMIN · manage | - → 204 - | 400, 401, 403, 404, 409, 429, 500 |
| `POST /admin/seasons/{seasonId}/matchdays` | Spieltag anlegen | ADMIN · manage | DayInput → 201 Day | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `PUT /admin/matchdays/{matchdayId}/status` | Status ändern und exklusive Aktivierung sichern | ADMIN · manage | DayChange → 200 Day | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `PUT /admin/matchdays/{matchdayId}/deadline` | Offene Frist bearbeiten | ADMIN · manage | DeadlineChange → 200 Day | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `POST /admin/matchdays/{matchdayId}/sync` | Anbieterabgleich für den gewählten Tag ausführen | ADMIN · sync | - → 200 SyncResult | 400, 401, 403, 404, 409, 429, 500, 502, 503 |
| `PUT /admin/matches/{matchId}/result` | Endstand korrigieren und sperren | ADMIN · step | ResultChange → 200 Match | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `POST /admin/matches/{matchId}/unlock` | Anbieterkorrekturen wieder zulassen | ADMIN · step | ReleaseLock → 204 - | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `POST /admin/matches/{matchId}/recalculation` | Begegnung neu bewerten | ADMIN · manage | - → 200 Recalculation | 400, 401, 403, 404, 409, 429, 500 |
| `POST /admin/matchdays/{matchdayId}/recalculation` | Spieltag neu bewerten | ADMIN · manage | - → 200 Recalculation | 400, 401, 403, 404, 409, 429, 500 |
| `POST /admin/palette` | Farbe am Listenende anlegen | ADMIN · manage | PaletteInput → 201 PaletteItem | 400, 401, 403, 409, 413, 415, 422, 429, 500 |
| `DELETE /admin/palette/{colorId}` | Farbe und Zuordnungen entfernen | ADMIN · manage | - → 204 - | 400, 401, 403, 404, 409, 429, 500 |
| `GET /admin/feedback` | Rückmeldungen filtern und blättern | ADMIN · admin | - → 200 FeedbackPage | 400, 401, 403, 429, 500 |
| `PUT /admin/feedback/{feedbackId}/status` | Bearbeitungsstatus setzen | ADMIN · manage | FeedbackChange → 200 Feedback | 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 |
| `DELETE /admin/feedback/{feedbackId}` | Rückmeldung endgültig löschen | ADMIN · manage | - → 204 - | 400, 401, 403, 404, 409, 429, 500 |

## Drosselung

Vorgeschlagene Obergrenzen. Pro Konto und Gerät zusammenzählen, weitere IP-Grenzen vor teuren Operationen. Die geheimen Werte werden nie als Schlüssel geloggt. Tatsächliche Werte unter Last messen.

| Profil | Fenster und Bezug |
|---|---|
| public | 30/min IP |
| register | 5/15min IP |
| login | 50/15min IP + 30/15min Konto + 10/15min Paar |
| refresh | 12/min Sitzung + 60/min IP |
| read | 120/min Konto |
| write | 30/min Konto |
| sensitive | 8/15min Konto+IP |
| tips | 60/min Konto |
| feedback | 5/10min Konto |
| admin | 60/min admin |
| step | 8/15min admin+IP |
| manage | 20/min admin |
| sync | 2/5min admin + Ligabudget |

## Fachliche Datenverträge

**Start und Zugriff.** Status und Clubauswahl sind öffentlich und enthalten keine Teilnehmer. `Account` liefert private Stammdaten, aktive IDs oder null und Intro. `Player` beschränkt die Rundensicht auf Spitzname, ID, Vereinswahl und Farbe. `ProfileUpdate` ersetzt das ganze Profil, bei geänderter E-Mail zwingend currentPassword. `PaletteItem.claimedBy` nennt in der Adminansicht den belegenden Spitznamen und entfällt sonst. `ColorChoice.hex=null` gibt die exklusive Farbe frei. Palette und Rollen nur durch Admin veränderbar. Selbstherabstufung, Sperren des letzten aktiven Admins und dessen Löschung ergeben LAST_ADMIN bzw. FORBIDDEN. Kontoentfernung erfordert die [Löschentscheidung](SECURITY.md).

**Lesen.** `Day` trennt effectiveDeadline, disclosed und editable. Aktiver Tag ohne Partien liefert leere Listen und editable=false. `Board` enthält ausschließlich eigene Tipps in den Partien, vor Offenlegung nur aggregierte Abgabezahlen für andere. comparison und Tagesstatistik vor Offenlegung 403, Tagesranking leer. Saisonstatistik schließt gesperrte Tage aus. Nach Freigabe gruppiert der Server identische Torpaare unabhängig vom Joker. commonPrediction nur bei eindeutiger Führung, sonst commonCount=0. matchingCount zählt einschließlich eigenem Tipp, ohne ihn 0. Für kind gilt die Priorität fehlender eigener Tipp, positiver gemeinsamer oder alleiniger Bestwert bei Abschluss, allein getippt, gegen eindeutigen Trend, sonst mit der Gruppe. Nach Freigabe steht fehlende prediction für keine Abgabe. points=null ist ungewertet, 0 gewertet. Projektionen fehlen ohne frische Quelle. Rang ist eins plus Anzahl strikt höherer Summen. Reihenfolge bei Gleichheit nach Spitzname (de), dann ID. Vor erster Wertung Rang null. `Performance` zählt Treffer nach Basiswert, Joker-Bonus separat. history liefert Tageswert und kumulierten Stand auch für Lücken in gewerteten Tagen. Feldmittel im Tagesmodus über Teilnehmer mit Tipps, Saisonmittel über deren Saisonsummen geteilt durch Zahl gewerteter Tage. Persönlicher Schnitt über alle gewerteten Tage. Für die Saison vergleicht formTrend die Summe recentPoints der letzten drei mit den drei vorherigen gewerteten Tagen, fehlende Werte zählen als 0. Trefferquote ist die Zahl positiver Tipps geteilt durch alle gewerteten Tipps. Tendency liefert absolute Anzahlen, Anteile nur bei Nenner größer null. `Standings` liefert Anbieterreihenfolge und Zeitpunkt, ohne Cache bei Ausfall 503.

**Schreiben.** `Day.deadline` entspricht tippDeadline, `Match.kickoff` dem UTC-Wert matchDate, `Prediction.home/away/joker` den Webfeldern homeScore/awayScore/isJoker. Die bestehende JSON-Revision bleibt ein internes Webdetail. Versionen nur serverseitig vergleichen. Bei `replacePredictions` müssen URL-Tag und ACTIVE identisch sein. Server entscheidet Frist innerhalb der Transaktion. Vollständige aktuelle ID-Menge ohne Duplikate, 1–9 Spiele für v1 Bundesliga, je höchstens ein Torpaar, höchstens ein Joker. Komplett leere predictions löscht alle eigenen Tipps dieses Tags. Niemals halbe Paare versenden. Revision serverseitig vergeben, auch bei Löschen fortschreiben. Konflikte STALE_REVISION, FIXTURES_CHANGED, INACTIVE_MATCHDAY oder DEADLINE_PASSED erfordern Lesen und Nutzerentscheidung. Kein automatisches Zusammenführen. Auszug eines synthetischen vollständigen Requests, acht Tipps noch offen.

```json
{"baseRevision":"r7","matchIds":["m1","m2","m3","m4","m5","m6","m7","m8","m9"],"predictions":[{"matchId":"m1","home":2,"away":1,"joker":true}]}
```

**Verwaltung.** Saisonjahr eindeutig, Nummer 1–34 eindeutig je Saison, exklusiver aktiver Tag, Frist vor oder gleich erstem Anstoß und keine erneute Verdeckung. Löschen nur tippfreier Saisons. Ergebnis plus Begründung und Passwort erzeugt einen gesperrten manuellen Endstand. Entsperren löscht keinen Endstand, nächste Abweichung zur Prüfung. Rechenoperationen nutzen ausschließlich bestätigte Resultate. Sync synchron bei freiem Anbieterplatz, sonst SYNC_BUSY. Feedback nach Trim 1–3000 Zeichen, Kategorie aus Schema, Bearbeitung nur Admin. Kein Backup-Transport, kein Cron-Geheimnis und keine Rohdaten-Proxyroute für Apple. Hilfe, Rechner und Theme lokal. [Abdeckung](FEATURE-PARITY.md).

**Push.** Einstellungen gelten für das Konto, Token nur pro Sitzung und Umgebung. Bei Rotation bisherigen Token ersetzen. Zeitzone als IANA-Name prüfen, Ruhefenster vollständig oder null, über Mitternacht zulässig. Keine doppelten Kanäle. Aktivitäts-ID an Gerät binden, optionales Spiel muss zum Spieltag gehören. [Details](APPLE-INTEGRATIONS.md).

## Kompatibilität und Swift

Neue optionale Ausgabefelder additiv. Neue Pflichtparameter, veränderte Wertungssemantik oder inkompatible Enum-Erweiterung nur nach Clientprüfung, sonst v2 parallel. Clients tolerieren zusätzliche Ausgaben, unbekannter Status deaktiviert Schreiben. Minimalversion und Abschalttermin erst nach Bestandsanalyse festlegen. Deprecation und Sunset früh ankündigen, ältesten unterstützten Build mitprüfen.

[Swift OpenAPI Generator](https://github.com/apple/swift-openapi-generator) unterstützt 3.1 sowie URLSession-Transport. Vorschlag für 56 Operationen sind generierte Transporttypen und Client in einem kleinen Modul, handgeschriebene Domänenmapper und Auth-Middleware. Gegenüber manuellem Codable weniger doppelte Pflege und sichtbare Vertragsbrüche, dafür Plugin, Runtime, Transport und längere Builds. Reiner URLSession-Client als Alternative bei Problemen mit anyOf/null, Enum-Fallbacks oder Buildzeit. Vor Festlegung auf dem Mac fünf Pfade (Login, Board, Tipp-PUT, Fehler, Refresh) mit fixierten Versionen generieren, übersetzen und Testantworten dekodieren. JSON-Schema-Validierung ersetzt keine Swift-Kompilation.
