[Übersicht](README.md) · [Quellen](SOURCES.md)

# Anmeldung, Geräte und Widerruf

## Verifizierter Webweg

[NextAuth-Konfiguration](../../src/lib/auth.ts), [Route](<../../src/app/api/auth/[...nextauth]/route.ts>), [Kontoaktionen](../../src/actions/auth.actions.ts), [Limits](../../src/lib/rate-limit.ts) und [DB-Prüfung](../../src/lib/auth-guards.ts) sind die maßgeblichen Stellen.

1. CredentialsProvider validiert E-Mail getrimmt, klein und bis 191 Zeichen, Passwort unverändert 1–1024. Login prüft pro 15 Minuten 50 je IP, 30 je Konto, 10 je Kombination. X-Real-IP vor X-Forwarded-For, rechtester Eintrag, sonst unknown. Map mit maximal 5.000 Buckets, pro Prozess flüchtig. Übernahme nur hinter einem Proxy mit nachgewiesener Headerbereinigung.
2. bcryptjs prüft gespeicherten Hash, bei unbekanntem Konto Dummyvergleich. Registrierung setzt aktivierte Registrierung voraus, 5 Versuche je IP und 15 min, Name 2–100, Nickname 2–20, Lieblingsverein optional bis 120. Neues Passwort 8–128 Zeichen und höchstens 72 UTF-8-Bytes, bcrypt-Kostenfaktor 12. E-Mail-Wechsel und Passwortänderung verlangen aktuelles Passwort und je Aktion 8 Versuche pro Benutzer-IP in 15 min. Kein verifizierter E-Mail-Besitz oder automatischer Reset im Bestand.
3. JWT-Strategie ohne Sessiontabelle, eigene Loginseite. Callback übernimmt ID, Name, E-Mail, Spitzname, Rolle, Farbe und Verein. Bei update werden Claims aus der DB nachgeladen. Sessioncallback reicht die Projektion an den Browser. Keine explizite Cookie- oder maxAge-Überschreibung. Installiertes NextAuth 4.24.14 in `core/init.js`, `core/lib/cookie.js` und `jwt/index.js` nutzt standardmäßig 30 Tage maxAge, verschlüsseltes JWT, HttpOnly, SameSite=Lax, Pfad / und bei HTTPS Secure mit __Secure-Präfix für das Sessioncookie. Tatsächliche Set-Cookie-Antwort hinter dem Proxy ungeprüft. [Optionen](https://next-auth.js.org/configuration/options).
4. Webabmeldung über NextAuth. Proxy prüft Token, Layout löst Konto und Admin-Guard die Rolle frisch auf. Kein allgemeiner Sitzungswiderruf bei Passwortänderung, kein Geräteverzeichnis. Eine vorhandene Sitzung kann alte Claims tragen. [Sicherheitsfolgen](SECURITY.md).

## Entscheidungsvorschlag

| Weg | Nutzen | Nachteil |
|---|---|---|
| Webcookies in URLSession nachbilden | wenig neue Serverrouten | Kopplung an CSRF-, Cookie- und Redirectablauf, getrennte Geräteverwaltung schwierig |
| OAuth/OIDC Authorization Code mit PKCE und Systembrowser | etablierte Delegation, zentraler Login und später Passkeys | eigener Authorization Server oder zusätzlicher Provider. Sinnvoll bei Drittclients. [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252.html) |
| kurzlebiges signiertes JWT plus Refresh | lokal prüfbar | Rollen und Sperren brauchen ohnehin DB-Prüfung, Schlüssel- und Claim-Lebenszyklus |
| **opaque Geräte-Token** | sofortiger Widerruf, wenig Kryptocode, ein Backend | eine indizierte DB-Prüfung je Anfrage und sorgfältige Rotation |

Eigene Erstanbieter-Anmeldung nur über TLS, Passwort nur zur einmaligen Prüfung im App-Formular. Kein OAuth-Passwortgrant, kein eingebautes Client-Secret. Web-Credentials und App nutzen denselben PasswordVerifier und dieselben Limits. Bei externer Öffnung oder SSO Entscheidung erneut prüfen. Rotationsprinzip nach [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html).

## Protokoll und Speicherung

| Objekt | Geplante Eigenschaften |
|---|---|
| User | blockedAt und authVersion. Jede Sitzung bindet die bei Ausgabe gültige Version |
| DeviceSession | zufällige ID, userId, platform, frei gewählter Gerätename, createdAt, lastSeenAt, expiresAt, revokedAt und authVersion. Eine Familie je Anmeldung |
| AccessGrant | zufällige 256 Bit, Base64url, nur SHA-256-Digest eindeutig indiziert, Sitzung und Frist 10 min. Keine Rollen im Token |
| RefreshGrant | unabhängige 256 Bit, nur Digest, Vorgänger, usedAt, expiresAt. Inaktivitätsgrenze 30 Tage seit Rotation, absolut 90 Tage ab Login. Alte Digests bis Familienablauf zur Wiederverwendungserkennung behalten |

- Login normalisiert und drosselt vor Hasharbeit. Sperren, unbekannte Identität und falsches Passwort liefern gleiches INVALID_CREDENTIALS. Token erst nach Commit ausgeben. Account-ID aus Sitzung, niemals aus Anfragebody. Letzte Aktivität nur grob aktualisieren. Kein Gerätefingerabdruck.
- Pro Request Digest, Ablauf, Widerruf, authVersion, Konto und Rolle prüfen. Bei kritischen Änderungen innerhalb der Transaktion erneut prüfen. Aktuelle Zeit ab Ablauf ungültig. `GET /sessions` zeigt eigene aktive App-Sitzungen, keine Geheimnisse. Fremde ID ergibt 404.
- Refresh beim nahen Ablauf oder einmal nach passendem 401. Ein SessionActor bündelt alle Aufrufer in einer gemeinsamen Task. Server sperrt Sitzung und Refresh-Zeile, markiert alten Wert verbraucht, entwertet bisherige Access-Grants und erzeugt beide Nachfolger atomar. Gleichzeitige zweite Verwendung eines alten gültigen Digests widerruft die gesamte Familie. Widerruf committen **vor** Fehlerantwort. Unbekannte Digests lösen keinen fremden Widerruf aus. Keine automatische Wiederholung bei unklarem Ausgang. Nach verlorenem Ergebnis oder Keychain-Fehler erneute Anmeldung, alte Sitzung bei nächster Gelegenheit widerrufen. Kein genereller Schutz gegen Verwendung eines gestohlenen, noch gültigen Bearers.
- Einzelabmeldung widerruft Sitzung, Token und Push-Zuordnungen. Offline sofort lokalen Zustand löschen, auf ausstehenden serverseitigen Widerruf hinweisen. Von anderem Gerät widerrufbar. „Alle abmelden“, Sperre und Passwortwechsel erhöhen authVersion und beenden alle Familien. Rolle stets neu laden, bei Herabstufung privilegierte Vorgänge abbrechen.
- Web ergänzen um authVersion bei **Login** im JWT und Prüfung gegen DB bei jedem geschützten Zugriff einschließlich Server Actions. Update darf ungültige Version nie erneuern. Alt-Cookies ohne Version kontrolliert zur Neuanmeldung führen. Session-Endpunkt und Layout behandeln ungültige Claims konsistent. Web-Einzelabmeldung löscht das lokale Cookie, gerätespezifische Fernabmeldung in v1 für App-Sitzungen. Für einzeln widerrufbare Browser später eigene WebSession-ID.
- Access nur im Arbeitsspeicher. Refresh als generisches Passwort mit `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`, ohne Synchronisation und ohne Zugriff der Extension. Optional SecAccessControl mit biometryCurrentSet, bei neuer Biometrie erneute Anmeldung. LocalAuthentication entsperrt lokal, kein Servernachweis. Abbruch lässt App gesperrt. Keine Passwörter speichern, Passwortmanager über Systemfelder zulassen. [Keychain](https://developer.apple.com/documentation/security/keychain-services).
- Abmeldung, Kontowechsel oder Sperre leeren Cache, App Group, Widgets, laufende Activities und ausstehende Requests. Späte Antworten über Sitzungskennung verwerfen. Push bereits auf fremdem Bildschirm lässt sich nicht zuverlässig zurückholen. [Protokollfelder](API.md) und [Testfälle](TESTING.md).
