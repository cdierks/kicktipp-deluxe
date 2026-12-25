[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0009 · Vordergrundabruf und optionale APNs-Auslieferung

**Status** · Proposed · 13.12.2026

## Kontext

Eine mobile App kann nicht dauerhaft pollen. Web und iPhone benötigen denselben Stand. [Fachlicher Hintergrund](../APPLE-INTEGRATIONS.md).

## Entscheidungsvorschlag

Erst aktive Ansichten nach Serverhinweis laden, später Outbox, Push und eine Live Activity je Block.

## Alternativen

SSE, WebSocket, stiller Push als Takt oder Aktivität pro Spiel.

## Begründung

Das Verfahren ist ohne dauerhaft offene Verbindung nutzbar und vermeidet parallele Anzeigen.

## Konsequenzen

Systembudgets, Opt-in, Tokenwechsel und erneutes Lesen bei Rückkehr berücksichtigen.

## Risiken

Zustellung ist ungewiss, Sperrbildschirm exponiert Daten. Neutrale Vorgabe und Ablauf verwenden.

## Offene Voraussetzungen

[Q11, Q12](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
