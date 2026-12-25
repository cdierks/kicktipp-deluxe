[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0002 · REST v1 mit OpenAPI 3.1

**Status** · Proposed · 13.12.2026

## Kontext

Server Actions sind an den Webtransport gebunden, installierte Clients bleiben länger im Feld. [Fachlicher Hintergrund](../API.md).

## Entscheidungsvorschlag

Versionierte DTOs und stabile operationId mit generiertem Swift-Transport nach Kompilierprobe bereitstellen.

## Alternativen

GraphQL, manuelles Codable oder Aufruf von Actions.

## Begründung

Fehler und Änderungen werden vor einem Store-Release testbar.

## Konsequenzen

Kompatibilitätsprüfung und Vertragsartefakt je Version pflegen.

## Risiken

Nulltypen und Enum-Erweiterungen können Dekodierung brechen. Handadapter bereithalten.

## Offene Voraussetzungen

[Q06](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
