[Übersicht](README.md) · [Quellen](SOURCES.md)

# Gemeinsames Backend mit zwei eigenständigen Oberflächen

**Vorgabe** sind getrennte Web- und SwiftUI-Oberflächen auf denselben Konten und derselben Datenbank. **Proposed** ist ein modularer Monolith im Next.js-Node-Prozess. Die Diagramme beschreiben das Ziel. Alle neuen Schnittstellen bleiben bis zur Freigabe Entwürfe.

## Systemkontext

```mermaid
flowchart LR
  P[Mitspieler] --> S[Kicktipp Deluxe]
  A[Spielleitung] --> S
  S -->|Spielplan und Ergebnisse| O[OpenLigaDB]
  S -->|Optionale Zustellung| N[Apple Push Notification Service]
  N --> P
```

## Container

```mermaid
flowchart TB
  B[Browser] -->|HTTPS und Cookie| W[Next.js Seiten und Actions]
  I[SwiftUI App] -->|HTTPS Bearer| R[REST v1]
  C[Host Cron] -->|intern authentisiert| H[Sync Handler]
  subgraph Node
    W --> U[Gemeinsame Anwendungsdienste]
    R --> U
    H --> U
    U --> D[Prisma]
    U --> E[Provider Adapter]
    U --> X[Outbox Versand]
  end
  D --> M[(MariaDB)]
  E --> O[OpenLigaDB]
  X --> A[APNs]
  A --> I
  I --> G[App Group Snapshot]
  G --> T[Widget Extension]
```

Server Components rufen Dienste direkt auf. Server Actions bleiben die Web-Schreibadapter. Für Vordergrundaktualisierung im Browser zunächst router.refresh der sichtbaren Ansicht ohne offenen Editor. Ein kleiner Web-Lesehandler ist bei gemessenem Bedarf denkbar. App und Extensions haben niemals DB- oder Providerzugang.

## Komponenten und Verantwortung

```mermaid
flowchart LR
  W[Web Adapter] --> G[Session und Rollen]
  V[REST Adapter] --> G
  G --> P[PredictionService]
  G --> Q[RoundQuery]
  G --> A[AdminService]
  G --> U[AccountService]
  C[Scheduler] --> S[SyncService]
  A --> S
  S --> F[ProviderPort]
  S --> R[Scoring]
  P --> R
  P --> D[DeadlinePolicy]
  Q --> D
  Q --> R
  R --> K[RankingPolicy]
  Q --> DB[Prisma Lesesnapshot]
  S --> TX[Unit of Work]
  A --> TX
  P --> TX
  U --> TX
```

| Späterer Ort | Verantwortung und Grenze |
|---|---|
| `src/domain/` | calculatePoints, effectiveDeadline, DisclosurePolicy, RankingPolicy und Vergleichsgruppen als reine Funktionen mit expliziter Uhr |
| `src/application/` | Akteur, Befehle, Transaktionsgrenzen, Ergebnis oder typisierter Fehler. Keine Abhängigkeit von NextRequest oder React |
| `src/infrastructure/` | Prisma-Client und Transaktionskontext, Provider- und APNs-Adapter. Kein generisches CRUD-Repository über Prisma |
| `src/app/api/v1/` und `src/actions/` | Transportprüfung, DTO-Allowlist, Aufruf desselben Befehls, Fehlerübersetzung, Web-Revalidierung |
| `src/queries/` | ein Lesestand pro Board inklusive Tages- und Saisonrang, geteilte Filter für Profile, Historie und Charts. Vor dem Serialisieren Berechtigungen erzwingen |

## Anmeldung

```mermaid
sequenceDiagram
  participant I as SwiftUI
  participant H as Auth API
  participant D as MariaDB
  participant K as Keychain
  I->>H: POST login über TLS
  H->>D: Limit und Konto prüfen
  H->>H: bcrypt und Sperrstatus
  alt erfolgreich
    H->>D: Sitzung und Token-Digests anlegen
    H-->>I: Tokenpaar und Ablaufzeiten
    I->>K: Refresh geschützt ablegen
    I->>H: GET me mit Access
    H-->>I: private Kontoprojektion
  else abgelehnt
    H-->>I: 401 oder 429
  end
```

## Tippabgabe

```mermaid
sequenceDiagram
  participant U as App oder Web
  participant A as Adapter
  participant S as PredictionService
  participant D as MariaDB
  U->>A: Bogen mit Revision
  A->>S: Akteur und validierter Snapshot
  S->>D: Serializable, Konto, Tag und Wiederholschutz
  S->>S: Frist, IDs, Version und Joker prüfen
  alt Konflikt
    S->>D: Rollback
    S-->>A: Fachfehler
    A-->>U: Konflikt und neu laden
  else zulässig
    S->>D: Tipps ersetzen, Finalpunkte prüfen, Revision erhöhen
    D-->>S: Commit
    S-->>A: neuer Bogen
    A-->>U: Speicherung bestätigt
  end
```

## Datenabgleich

```mermaid
sequenceDiagram
  participant T as Cron oder Admin
  participant S as SyncService
  participant D as MariaDB
  participant O as OpenLigaDB
  T->>S: fällige Gruppe
  S->>D: Liga reservieren
  S->>O: Änderungszeit lesen
  O-->>S: Marker
  alt geändert
    S->>D: Vollabruf vormerken und freigeben
    T->>S: nächster erlaubter Platz
    S->>D: neue Reservierung
    S->>O: neun Partien lesen
    S->>S: validieren und vergleichen
    S->>D: Version prüfen, Snapshot und Outbox atomar
  else unverändert
    S->>D: Prüfzeit und nächste Fälligkeit
  end
```

## Benachrichtigung

```mermaid
sequenceDiagram
  participant D as Outbox
  participant W as Versand
  participant A as APNs
  participant I as Gerät
  W->>D: fällige Ereignisse reservieren
  W->>W: Widerruf, Ruhezeit und Revision prüfen
  W->>A: HTTP/2 mit passendem Zieltoken
  alt angenommen
    A-->>W: Annahme
    W->>D: Versandstatus
    A-->>I: optionale Zustellung
    I->>I: nur aktuellere Revision anzeigen
  else Token ungültig
    W->>D: betroffene Registrierung deaktivieren
  end
```

## Deployment

```mermaid
flowchart TB
  B[Lokaler Linux Build in Docker] --> R[Geprüftes Release]
  subgraph Uberspace
    R --> L[Aktiver Symlink]
    S[Supervisor] --> L
    L --> N[Node Standalone]
    F[HTTPS Frontend] --> N
    C[Zeitgeber] --> N
    N --> M[(Lokale MariaDB)]
  end
  X[Signierter Xcode Build] --> T[TestFlight oder App Store]
  T --> I[Gerät]
  I --> F
  W[Webbrowser] --> F
```

**Abwägung.** Ein weiterer Backend-Dienst würde Autorisierung, Deployment, Versionsabgleich und DB-Verbindungen verdoppeln, ohne für die Runde eigene Skalierung zu benötigen. Next-Handler passen zu Prisma, Node-Krypto und kurzen JSON-Anfragen. Lange Verbindungen oder verzögerter APNs-Versand können dagegen den Webprozess belasten. Erst bei gemessener Konkurrenz um CPU, Speicher oder Antwortzeiten einen Worker aus demselben Codebestand starten. Ein externer Dienst erfordert darüber hinaus unabhängige Betriebsanforderungen.

**Reihenfolge.** Bestehende Regeln mit Charakterisierungstests sichern, je Anwendungsfall extrahieren, beide Webwege vergleichen, erst danach v1 freigeben. Änderungen am Schema additiv und rückwärtslesbar, neue Werte hinter Schaltern. Alte App-Version gegen neues Schema und alte Runtime gegen expandiertes Schema prüfen. [Betrieb](OPERATIONS.md), [Vertrag](API.md), [Risiken](SECURITY.md) und [Entscheidungen](DECISION-LOG.md).
