[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0003 · Widerrufbare Gerätesitzungen

**Status** · Proposed · 13.12.2026

## Kontext

NextAuth-JWTs enthalten Rollen und Profile, aber keine gerätebezogene Sperre. [Fachlicher Hintergrund](../AUTHENTICATION.md).

## Entscheidungsvorschlag

Webcookies beibehalten, gemeinsame Loginprüfung, opaque Access- und rotierende Refresh-Token sowie authVersion einführen.

## Alternativen

Webcookies in der App, JWT oder OIDC mit PKCE.

## Begründung

Sofortiger Widerruf ist bei geringer Last wichtiger als zustandslose Auswertung.

## Konsequenzen

DB-Lookup je Aufruf, Keychain, Rotation und Webprüfung ergänzen.

## Risiken

Verlorene Refresh-Antwort erfordert neue Anmeldung. SessionActor verhindert parallele Erneuerung.

## Offene Voraussetzungen

[Q05](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
