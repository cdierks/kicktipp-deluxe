[Übersicht](README.md) · [Quellen](SOURCES.md)

# Bestandsaufnahme der Webanwendung

**Verifiziert am 13.12.2026** durch statische Prüfung von `main` bei `7b7e388` (339 versionierte Dateien). Gegenstand sind Quellcode, Lockfiles, Migrationen, Hilfetexte, Assets, Tests, Workflows und Betriebsskripte. Die lokale Konfiguration, Datenbankinhalte und der laufende Server sind ausdrücklich ausgenommen. „Ist“ bezeichnet hier das Repository. Weder der produktive Commit noch eine aktive Crontab sind damit belegt.

## Laufzeit und Grenzen

| Bereich | Befund und Einstieg |
|---|---|
| Paket | [Manifest](../../package.json) 6.2.0, privat. [Lockfile](../../package-lock.json) löst Next.js 16.2.10, React und React DOM 19.2.3, TypeScript 5.9.3 auf. Node laut engines ^20.19, ^22.12 oder ≥24, npm ≥10. |
| Daten | Prisma und MariaDB-Adapter 7.8.0. [Client](../../src/lib/prisma.ts) zerlegt die MySQL-URL für PrismaMariaDb, optionaler RSA-Schlüsselpfad, Entwicklungssingleton. Generierter Client in src/generated/prisma, Konfiguration in [prisma.config.ts](../../prisma.config.ts). Kein HTTP-Dienst zwischen Seiten und Datenbank. |
| Konto | NextAuth 4.24.14, bcryptjs 3.0.3, Zod 4.3.6. [Details zu Credentials und Cookies](AUTHENTICATION.md). |
| UI | Tailwind und PostCSS-Plugin 4.2.1, shadcn 4.13.1 als Werkzeug, Radix UI 1.4.3, cmdk 1.1.1, Sonner 2.0.7, Recharts 3.8.0, Framer Motion 12.34.5, Mona Sans 5.3.0, Phosphor 2.1.10, Tabler 3.55.0, Lucide 0.575.0 als Abhängigkeiten. [Gestaltung](APPLE-DESIGN-SYSTEM.md). |
| Betrieb | [Next-Konfiguration](../../next.config.ts) mit Standalone-Ausgabe, eigenem Dev-Origin, Sicherheitsheadern, 16 MB Server-Action-Limit für Backups, Weiterleitung nach `/icon-tests/index.html`. Manifest, Installationsicons und Testvarianten in [public](../../public). Kein Service-Worker mit Offline-Synchronisation. |

[App Router](../../src/app) mit 17 page.tsx-Dateien, zwei Route Handlern, 56 Dateien mit use-client-Direktive in src. Root prüft die Sitzung und leitet weiter. Das dynamische [App-Layout](<../../src/app/(app)/layout.tsx>) liest Sidebar-Cookie, Konto mit Rolle, Navigation, Frist und Tippzahl. Server Components laden Prisma-Projektionen, teils parallel. Client Components steuern Formulare, Navigation, Menüs, Dialoge, Charts und Animation. Das Dashboard lädt Statistikdaten und Ligatabelle abhängig von `ansicht`, das Statistikmodul zusätzlich dynamisch. Keine durchgehende Serviceschicht. [Alle Seiten und Dialoge](SCREEN-INVENTORY.md) und [Funktionszuordnung](FEATURE-PARITY.md).

[Proxy](../../src/proxy.ts) nutzt withAuth auf Tokenexistenz mit Ausnahmen für Anmeldung, Registrierung, Auth, Sync, Next-Assets und Pfade mit Punkt. [Guards](../../src/lib/auth-guards.ts) fragen die DB für Admin und verifizierte Benutzer ab. Mehrere Actions nutzen nur getSession. Für v1 muss die URL-Gruppe gezielt aus dem Webredirect gelöst und jeder Handler unabhängig geschützt werden. Es gibt noch keine mobile API.

## Daten und Integrität

[Schema](../../prisma/schema.prisma) und [Migrationen](../../prisma/migrations) mit init, add_app_setting und help (Intro und Feedback). [Seed](../../prisma/seed.ts) initialisiert Administration, Saison, Palette und Einstellungen. Keine Aussage über den angewandten Migrationsstand.

| Modell | Garantie | Grenze |
|---|---|---|
| User | CUID, eindeutige E-Mail und Spitzname, Hash, Name, optional Verein/Farbe, USER oder ADMIN, introDone | keine Sperre, Geräte oder Tokenversion, Farbe ohne FK und UNIQUE |
| Season → Matchday | eindeutiges Startjahr als Text, eindeutig je Saison und Nummer, konfigurierte tippDeadline, syncedAt optional | active und ACTIVE sind verschiedene Auswahlen, Einzigkeit durch Actions |
| Matchday → Match | externe openligaMatchId global eindeutig, Teams als Namen, matchDate, nullable Tore, Status | keine Team-ID, Ereignisgeschichte, Herkunft oder manuelle Sperre |
| User × Match → Tip | eindeutig je Benutzer und Begegnung, zwei Zahlen, isJoker, nullable points | maximal ein Joker pro Tag nur im Schreibweg |
| ColorPalette / AppSetting | eindeutige Hexfarbe mit Label und Sortierung bzw. Textschlüssel und Wert | nur exaktes `true` aktiviert die [Schalter](../../src/lib/settings.ts) |
| Feedback | Autor, Kategorie, Status, Nachricht, Zeitstempel, Index Status/Zeit, Nutzerlöschung kaskadiert | Aufbewahrung und Kontolöschung für Apple neu entscheiden |

## Vollständiger Schreib- und HTTP-Katalog

| Einstieg | Heutige Funktion | Überführung |
|---|---|---|
| [GET/POST /api/auth/[...nextauth]](<../../src/app/api/auth/[...nextauth]/route.ts>) | NextAuth übernimmt u.a. providers, csrf, signin, callback/credentials, session, signout, Fehlerseiten | Web belassen, Credential-Prüfung teilen |
| [POST /api/sync](../../src/app/api/sync/route.ts) | nur Cron-Header, längengeprüfter timingSafeEqual, 401, 200 mit skipped oder success/upserted, generisches 500 | intern behalten, niemals Gerätezugang |
| [auth](../../src/actions/auth.actions.ts) | registerUser, updateProfile, changePassword | Validierung und Hashlogik extrahieren, Widerruf ergänzen |
| [tip](../../src/actions/tip.actions.ts) | submitAllTips | Transaktion als gemeinsamer Befehl, explizite Tages-ID und Wiederholschutz |
| [matchday](../../src/actions/matchday.actions.ts) | createSeason, deleteSeason, setActiveSeason, createMatchday, setMatchdayStatus, updateDeadline, setMatchScore | Adminregeln extrahieren, Sperre für Korrektur ergänzen |
| [sync](../../src/actions/sync.actions.ts) | syncMatchday prüft Admin und ID, dann syncMatchdayById | selben Anbieterzugang takten |
| [points](../../src/actions/points.actions.ts) | recalculatePointsForMatch, recalculateAllPointsForMatchday | Admin-Wrapper ohne eigenen gefundenen UI-Aufruf, Kern intern behalten |
| [admin](../../src/actions/admin.actions.ts) | setUserRole, setRegistrationEnabled, setLateTipEditingEnabled, exportAppBackup, importAppBackup | Rollen und Schalter teilen, Backup als besonders geschützte Webaufgabe vorschlagen |
| [color](../../src/actions/color.actions.ts) | setUserColor, addPaletteColor, removePaletteColor | Palette serialisierbar belegen, bei Löschung Zuordnungen transaktional räumen |
| [help](../../src/actions/help.actions.ts) | finishIntro, sendFeedback, manageFeedback | Status und Inhalt prüfen, löschen oder NEW/ACTIVE/DONE setzen |

Die acht Action-Dateien exportieren zusammen 25 Serverfunktionen. Actions liefern überwiegend Erfolg oder deutsche Fehlertexte, punktuell Exceptions, Toasts, router.refresh und revalidatePath. Das [Fehlersegment](<../../src/app/(app)/error.tsx>) und loading.tsx decken Seitenzustände ab. Die Tabelle hat eigene Fehlerdarstellung, Tippen degradiert auf leere Tabelle. Keine einheitliche Fehlerkennung, Korrelation oder Invalidierung offener Clients durch Cron. [API-Entwurf](API.md) entkoppelt Darstellung und Fehlerklassen.

## Wo die Regeln heute liegen

1. [calculatePoints](../../src/lib/points.ts) vergleicht Vorzeichen, dann Exaktheit, dann vorzeichenbehaftete Differenz. 2:1 gegen 2:1 ergibt 4, gegen 3:2 ergibt 3, gegen 3:1 ergibt 2, gegen 1:1 ergibt 0. 1:1 gegen 2:2 ergibt 3. Joker verdoppelt einmal. Fehlend und null sind kein gewerteter Fehltipp. [Neuberechnung](../../src/lib/point-recalculation.ts) gruppiert Updates nach Endpunkten und prüft auf Torpaar, nicht auf den Status.
2. [Frist](../../src/lib/deadline.ts) ist das Minimum aus Konfiguration und erstem Anstoß, ohne Partien die Konfiguration. Ab Gleichheit gesperrt. Friständerung nach Wirksamkeit oder hinter ersten Anstoß wird abgewiesen. Ein neuer Providertermin verändert aber das Minimum. Die erste Offenlegung wird nicht dauerhaft markiert.
3. [Tippformular](<../../src/app/(app)/tippen/tip-form.tsx>) bereinigt auf zwei Ziffern, wechselt Fokus, setzt Sterne nur auf komplette Paare, entfernt sie beim Leeren. 700 ms Entprellung, serielle Promise-Kette, jüngste Sequenz, zwei Wiederholungen nach 1,5 und 3 s, Speicheranstoß bei Navigation und Verbergen, Warnung bei offenen Änderungen. Keine Zustellgarantie beim Schließen. Halbe Paare fehlen im vollständigen Ersatz und können damit frühere Tipps entfernen.
4. submitAllTips validiert 1–34 eindeutige Spiel-IDs, 0–34 vollständige Tipps, Tore 0–99, maximal einen Joker. Serializable liest ACTIVE, Frist, globalen Nachtragsschalter und exakte Spielmenge, vergleicht [sortierte JSON-Revision](../../src/lib/tip-revision.ts), setzt Joker zurück, löscht ausgelassene Tipps und schreibt den Rest. Konflikt erfordert Neuladen. Nachtrag erlaubt trotz Offenlegung Änderungen am aktiven Tag. Updates setzen Punkte auch bei schon abgerechneten Partien auf null, bis zur Neuberechnung. Das ist vor parallelen Clients fachlich zu entscheiden.
5. [Saisonauswahl](../../src/lib/matchday.ts) wertet freigegebene Tage bereits mit einem einzigen nichtleeren Punktewert inklusive 0. [Dashboard](<../../src/app/(app)/dashboard/page.tsx>) und [Historie](<../../src/app/(app)/dashboard/[spieltag]/page.tsx>) schränken Tipps vor der Frist auf eigene ein, liefern [Anzahlen](../../src/lib/submission-counts.ts) je Partie und aggregieren Saisonpunkte über gewertete Tage. Nummern 1–34 beziehen sich in der Historie auf die Saison des aktiven Tages, ersatzweise die aktive Saison. [Profil](<../../src/app/(app)/spieler/[nickname]/page.tsx>) verwendet die aktive Saison. Kein saisonübergreifendes Punktekonto und kein allgemeiner Archivwähler für Spieler.
6. [View Model](<../../src/app/(app)/dashboard/matchday-view-model.ts>) sortiert Tagespunkte, Saisonpunkte, deutschen Spitznamen. Eigener Rang ist die erste Position mit identischer Tagespunktzahl, ohne Auswertung leer. [Ranking](../../src/components/design-primitives.tsx) hat eigene Sortierung nach Modus und Name. Profilrang zählt höhere Summen plus eins. [Statistik](<../../src/app/(app)/dashboard/stats-tab.tsx>) berechnet Zeitraum, Teilnehmermittel, Rekord, Tippverhalten, Joker-Bonus, Verteilung, kumulierte Linien und Matrix lokal. Die Saisontabelle vergleicht die letzten drei mit den drei davorliegenden gewerteten Tagen als Form. Das Webprofil zeigt den Namen neben dem Spitznamen, die v1-Projektion minimiert das bewusst auf den Spitznamen. Das Profil berechnet Quoten und Jokerstufen erneut. Basis bei Joker aus halben Endpunkten. Ranggleichstand und Nenner zentral testen.
7. Saisonwechsel deaktiviert andere Saisons, Aktivierung schließt andere ACTIVE-Tage global. Statuswahl frei aus UPCOMING, ACTIVE, CLOSED, COMPLETED. Ein Saisonwechsel verschiebt keine Tage. Saisonlöschung nur ohne Tipps, abhängige Spiele und Tage zuerst. Manuelle Tore setzen COMPLETED samt Neuberechnung in einer Transaktion. Der nächste Import kann das überschreiben. Rollenwechsel schützt eigene und letzte Adminrolle.

## Abgleich und Betriebsrisiko

- [README](../../README.md) beschreibt die reguläre Frist und die offene Neuinstallation korrekt für den Seed. Fehlender Schalter bedeutet geschlossen. Offene-Tipps-Zähler und Dashboard-CTA berücksichtigen die [Nachtragsausnahme](<../../src/app/(app)/tippen/page.tsx>) nicht durchgängig.
- [Produktziel](../../PRODUCT.md) und Hilfedemo zeigen Live. Die [Importanalyse](SPORTS-DATA-RESEARCH.md) zeigt ausschließlich Endstände im heutigen Schreibweg. Die Quelle lieferte im Test auch ein Tor vor Spielende. Die [Betriebsanleitung](../operations/synchronization.md) nennt automatischen Zugang. Sie beweist keinen Zeitplan. Punkte werden bereits **innerhalb** derselben Transaktion geschrieben.
- Die README beschreibt fremde Joker nach Frist. Die Serverabfrage enthält isJoker und reicht es über den Tippindex etwa an die Statistik. Die konkrete Vergleichszeile ParticipantPredictionRow erhält jedoch nur Tipp, Punkte und Marker, kein fremdes Joker-Flag. usedJoker bezieht sich auf den eigenen Tipp. Deshalb Joker im v1-Vergleich bewusst explizit modellieren. buildComparison unterscheidet fehlend, allein getippt, geteilt und Bestwert. Einen häufigsten Tipp zeigt es nur bei eindeutigem Gruppenführer.
- Der Vollbackup-Export ist eine privilegierte Ausnahme vom Sichtbarkeitsmodell. Er umfasst auch noch verdeckte Tipps. Die Invariantenprüfung fordert für jedes gespeicherte Torpaar die exakt berechneten Tip.points. Der beschriebene Nachtrag mit geleerten Punkten kann deshalb bis zur Neuberechnung sogar einen Export verhindern. Vor P0 mit isolierten Fixtures reproduzieren.
- [Backup](../../src/lib/backup.ts) mit Schema und Invarianten, Admin-Passwort, 10 MiB Nutzlast, RepeatableRead-Export v2 aller acht Tabellen einschließlich Hashes. Import ersetzt alles in einer Transaktion, v1 verliert Feedback. Keine Übernahme ins App-Backup des Telefons. [Hilfedaten](../hilfe.md) sind getrennt.
- [Tests](../../tests) über node:test und tsx für Kernregeln, Designs, Icons, Entwicklungsursprung, Verteilung, Kopf und Hilfe. Kein erkennbarer durchgängiger DB-, End-to-End- oder APNs-Test. npm run verify bündelt Tests, Typprüfung, Bash-Syntax und Produktionsbuild, Oxlint separat. Bash -n mit mehreren expandierten Pfaden ist kein Beleg für die Prüfung jeder Datei. [Workflow](../../.github/workflows/commit-conventions.yml) prüft Commit-Konventionen. Kein automatischer App-Release.
- [DEPLOY](../../DEPLOY.md) und [Skripte](../../scripts/deploy) verlangen sauberen Commit, Backups, lokalen Docker-Build, Standalone-Artefakt, separate Prisma-Runtime, atomaren Wechsel, Smoke- und Funktionstest mit Login und zurückgerolltem Schreibtest. App-Rollback rollt keine Migration zurück. Das [Standardimage](../../scripts/deploy/config.sh) verwendet Node 20.19.5, inzwischen [EOL](https://nodejs.org/en/about/eol). Laufzeit und Overrides prüfen. [Betriebsplan](OPERATIONS.md).
