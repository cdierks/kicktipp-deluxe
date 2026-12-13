<p align="center">
  <img src="public/apple-touch-icon.png" width="76" alt="">
</p>

<h1 align="center">Kicktipp Deluxe</h1>

<p align="center">
  Das Bundesliga-Tippspiel für private Runden zum Selbsthosten.<br>
  Tippt jeden Spieltag, setzt euren Joker und verfolgt das Rennen um den Saisonsieg.
</p>

<p align="center">
  <a href="#spielregeln">Spielregeln</a> ·
  <a href="#schnellstart">Schnellstart</a> ·
  <a href="#erste-runde">Erste Runde</a> ·
  <a href="#entwicklung">Entwicklung</a> ·
  <a href="DEPLOY.md">Deployment</a>
</p>

![Spieltag 12 mit Alex auf Platz eins und der Rangliste aller acht Mitspieler](docs/screenshots/spieltag.png)

**Ein Punkt entscheidet den Spieltag.** Alex gewinnt mit 16 Punkten vor Lena und Sophie mit je 15. In der Saisonwertung führt Jonas mit 184 Punkten vor Alex mit 181. Die Aufnahmen zeigen die [fiktive Beispielrunde](src/lib/help-season.ts) aus der integrierten Hilfe.

## Spielregeln

Unter **Tippen** trägst du für jede Partie beide Torzahlen ein. Mit dem Stern kannst du ein Spiel pro Spieltag als Joker markieren. Bis zur angezeigten Frist kannst du deine Tipps ändern und den Joker verschieben oder entfernen. Warte vor dem Schließen auf die Speicherbestätigung.

**Die Frist gilt für den gesamten Spieltag.** Sie endet regulär spätestens mit dem ersten Anpfiff. Beginnt das erste Spiel am Freitag, müssen auch die Sonntagstipps bis dahin vorliegen. Danach werden die Tipps und Joker der anderen sichtbar.

### So kommen die Punkte zusammen

Für jede Partie zählt die höchste zutreffende Wertung. Ein Joker verdoppelt die Punkte dieser Partie. Die letzte Spalte zeigt, was derselbe Tipp mit Joker wert ist.

| Beispiel aus Spieltag 12 | Tipp | Ergebnis | Wertung | Punkte | Mit Joker |
|---|:---:|:---:|---|---:|---:|
| Leipzig – Köln | 1:3 | 1:3 | Exaktes Ergebnis | 4 | 8 |
| Freiburg – Hamburg | 2:0 | 3:1 | Richtige Tordifferenz | 3 | 6 |
| Leverkusen – Mainz | 2:0 | 3:2 | Richtiger Sieger | 2 | 4 |
| Augsburg – Bremen | 1:0 | 0:1 | Falsche Tendenz | 0 | 0 |

Auch bei einem Unentschieden zählt die Tordifferenz. Ein Tipp von 1:1 bei einem Endstand von 2:2 bringt drei Punkte.

<details>
<summary><strong>Alle neun Partien und Alex’ Tipps ansehen</strong></summary>

![Spielvergleich mit Endständen, Tipps, Punkten und dem Vergleich mit der Runde](docs/screenshots/vergleich.png)

Zwei exakte Ergebnisse, zweimal die richtige Differenz und einmal der richtige Sieger ergeben 4 + 4 + 3 + 3 + 2 = **16 Punkte**. Alex hat den Joker bei Augsburg gegen Bremen gesetzt und geht dort leer aus.

</details>

## Unterwegs mitspielen

<p align="center">
  <img src="public/hilfe/mobile-light.webp" width="42%" alt="Mobile Spieltagsbilanz im hellen Design mit Navigation am unteren Rand">
  &nbsp;
  <img src="public/hilfe/mobile-dark.webp" width="42%" alt="Dieselbe Spieltagsbilanz im dunklen Design">
</p>

- **Spieltag und Bundesliga** zeigen deine Bilanz, die Rangliste der Runde und die aktuelle Ligatabelle.
- **Statistiken und Spielerprofile** zeigen den Saisonverlauf, die Verteilung der Treffer und wie viele Punkte der Joker zusätzlich gebracht hat.
- **Im Kontomenü** wählst du eine persönliche Farbe und wechselst zwischen hellem Design, dunklem Design und Systemeinstellung.
- **Hilfe & Spielregeln** enthält eine Suche, interaktive Beispiele und einen Punkterechner.

Für ein eigenes App-Fenster öffnest du die HTTPS-Adresse im Browser und wählst „Zum Home-Bildschirm“ oder „App installieren“. Die App benötigt eine Internetverbindung und hat keinen Offline-Cache.

## Schnellstart

Für die lokale Installation brauchst du **Node.js** 20 ab 20.19, 22 ab 22.12 oder 24 und neuer, **npm** ab 10 sowie eine laufende **MySQL- oder MariaDB-Instanz**. Lege eine leere Datenbank und einen Benutzer mit Rechten für die Migrationen an.

### 1. Repository vorbereiten

```bash
git clone https://github.com/cdierks/kicktipp-deluxe.git
cd kicktipp-deluxe
cp .env.example .env
```

In PowerShell kannst du für den letzten Schritt `Copy-Item .env.example .env` verwenden.

### 2. Lokale Umgebung konfigurieren

Trage die Werte in `.env` ein. Die [Vorlage](.env.example) enthält auch optionale Einstellungen für MySQL 8, Windows und WSL. Bewahre Zugangsdaten außerhalb der Versionskontrolle auf.

| Variable | Wert |
|---|---|
| `DATABASE_URL` | Verbindung im Format `mysql://user:password@localhost:3306/kicktipp`. Sonderzeichen in den Zugangsdaten URL-kodieren. |
| `NEXTAUTH_URL` | Lokal `http://localhost:3000`, im öffentlichen Betrieb die HTTPS-Adresse der App. |
| `NEXTAUTH_SECRET` | Zufälliges Geheimnis für die Anmeldung. |
| `CRON_SECRET` | Eigenes zufälliges Geheimnis für die Synchronisation, auch bei manuellem Betrieb erforderlich. |
| `SEED_ADMIN_EMAIL` | Gültige E-Mail-Adresse für das erste Administratorkonto. |
| `SEED_ADMIN_PASSWORD` | Einzigartiges Passwort mit mindestens 12 Zeichen und höchstens 72 UTF-8-Bytes. |

Der folgende Befehl erzeugt zwei unabhängige Zufallswerte mit je 32 Bytes. Übernimm jeweils eine Zeile für `NEXTAUTH_SECRET` und `CRON_SECRET`.

```bash
node -e "for (let i = 0; i < 2; i++) console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

### 3. Installieren und starten

```bash
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Öffne [localhost:3000](http://localhost:3000) und melde dich mit den Seed-Zugangsdaten an. Der [Seed](prisma/seed.ts) richtet das Administratorkonto, die Farbpalette, die aktuelle Saison und die Grundeinstellungen ein. Ein erneuter Aufruf ändert das Passwort eines bestehenden Administrators nicht.

<details>
<summary>Auf dem Smartphone im selben WLAN testen</summary>

Verwende die beim Start unter „Lokale Anmeldung“ ausgegebene Adresse. Der Entwicklungsserver setzt `NEXTAUTH_URL` automatisch auf die erste private IPv4-Adresse oder ersatzweise auf `localhost`. Ein eigener Port funktioniert mit `npm run dev -- --port 3001`. Starte den Server nach einem IP-Wechsel neu und öffne die neue Adresse.

</details>

## Erste Runde

1. **Saison prüfen.** Öffne die Verwaltung und prüfe, welche Saison aktiv ist.
2. **Spieltag anlegen.** Wähle Saison und Spieltagsnummer, setze die Abgabefrist und synchronisiere die Begegnungen mit [OpenLigaDB](https://www.openligadb.de/).
3. **Anstoßzeiten prüfen und Spieltag aktivieren.** Es kann jeweils nur ein Spieltag aktiv sein.
4. **Runde einladen.** Bei einer frischen Installation ist die Registrierung geöffnet. Teile die App-Adresse mit der Runde und schließe die Registrierung, sobald alle ihr Konto angelegt haben.

Für einen Test mit den **Beispieldaten der Screenshots** gibt es eine [Anleitung zur separaten Hilfedatenbank](docs/hilfe.md#lokale-datenbank-vorbereiten). Sie enthält zwölf Spieltage mit je neun Begegnungen. Verwende dafür ausschließlich die isolierte Datenbank `kicktipp_hilfe` und richte dort keine Synchronisationsjobs ein.

## Betrieb

### Ergebnisse aktualisieren

Unter **Admin → Spieltage** kannst du einzelne Spieltage synchronisieren. Für regelmäßige Aktualisierungen des aktiven Spieltags lässt du einen geplanten Job die folgende Anfrage senden. Das Beispiel setzt Bash und die beiden exportierten Umgebungsvariablen voraus.

```bash
curl --fail --show-error --silent --request POST \
  --header "x-cron-secret: ${CRON_SECRET}" \
  "${NEXTAUTH_URL}/api/sync"
```

Bei HTTP 401 prüfe, ob der Job und die App denselben Wert für `CRON_SECRET` verwenden. Eine erneute Synchronisation kann manuelle Ergebniskorrekturen überschreiben.

### Build und Veröffentlichung

```bash
npm run build
npm start
```

Der Build erzeugt die Next.js-Standalone-Runtime und kopiert `public` sowie `.next/static` hinein. `npm start` führt `.next/standalone/server.js` aus.

Für Uberspace gelten die [Deployment-Anleitung](DEPLOY.md) und die [Betriebsdokumentation](docs/operations/README.md) mit Release-Build, Sicherung, Funktionstests und Rollback.

> [!WARNING]
> Ein Sicherungsimport ersetzt den gesamten Datenbestand. Sichere die Zielinstanz vor dem Import. Bei älteren Sicherungen im Format 1 wird der Posteingang geleert. Weitere Hinweise stehen unter [Datensicherung](docs/hilfe.md#einführung-und-datensicherung).

## Entwicklung

Kicktipp Deluxe verwendet Next.js 16 mit App Router, React 19 und TypeScript. Prisma 7 verbindet die App mit MySQL oder MariaDB. NextAuth 4 übernimmt die Anmeldung. Die Oberfläche nutzt Tailwind CSS 4, shadcn/ui, Recharts und die lokal eingebundene Schrift Mona Sans.

| Bereich | Einstieg |
|---|---|
| Seiten und API | [App-Routen](src/app), [Synchronisationsendpunkt](src/app/api/sync/route.ts) |
| Oberfläche | [Komponenten](src/components), [Designrichtlinien](DESIGN.md) |
| Spielregeln | [Punkteberechnung](src/lib/points.ts), [Abgabefrist](src/lib/deadline.ts), [Beispielsaison](src/lib/help-season.ts) |
| Datenbank | [Schema](prisma/schema.prisma), [Migrationen](prisma/migrations) |
| Qualität | [Tests](tests), [Hilfe und Spielregeln pflegen](docs/hilfe.md) |

| Befehl | Zweck |
|---|---|
| `npm test` | Automatisierte Tests ausführen |
| `npm run typecheck` | TypeScript prüfen |
| `npm run lint` | Quellcode und Tests mit Oxlint prüfen |
| `npm run verify` | Tests, Typprüfung, Bash-Syntaxprüfung der Deployment-Skripte und Produktionsbuild ausführen |
| `npm run db:studio` | Daten in Prisma Studio ansehen und bearbeiten |
| `npm exec prisma -- migrate dev --name beschreibung` | Migration nach einer Schemaänderung in der Entwicklungsdatenbank erstellen |
| `npm run db:migrate` | Ausstehende Migrationen anwenden |

Prüfe vor einem Pull Request die Änderungen mit `npm run lint` und `npm run verify`. Für die Deployment-Prüfung wird Bash benötigt. Die [Projektkonventionen](AGENTS.md) beschreiben die englischen Commit- und PR-Titel.

## Lizenz

Kicktipp Deluxe ist ein privates Projekt. Das Repository enthält keine Open-Source-Lizenz.
