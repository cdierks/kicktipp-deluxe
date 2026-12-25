[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0001 · Gemeinsame Dienste im Next.js-Prozess

**Status** · Proposed · 13.12.2026

## Kontext

Webseiten lesen Prisma direkt und Actions enthalten Transaktionen. [Fachlicher Hintergrund](../ARCHITECTURE.md).

## Entscheidungsvorschlag

Web und REST über gemeinsame Anwendungsdienste auf dieselbe DB führen.

## Alternativen

Eigener API-Dienst oder Logik je Oberfläche.

## Begründung

Ein Betreiber kann den bestehenden Release- und Sicherungspfad behalten.

## Konsequenzen

Befehle extrahieren, beide Oberflächen gegen identische Fixtures testen.

## Risiken

Lange Jobs können Webzugriffe behindern. Erst bei Messbefund Worker ausgliedern.

## Offene Voraussetzungen

[Q01](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
