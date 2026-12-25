[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0007 · Ein Abrufbudget je Liga

**Status** · Proposed · 13.12.2026

## Kontext

Ein aktiver Cronlauf lädt heute direkt die ganze Gruppe. Auch die Tabelle ruft extern ab. [Fachlicher Hintergrund](../OPERATIONS.md).

## Entscheidungsvorschlag

Minütlichen Host-Tick, DB-Lease, Marker und adaptive Abrufplätze einschließlich manueller Anfragen verwenden.

## Alternativen

Dauerprozess, externer Cron oder Polling je Gerät.

## Begründung

Minutenauflösung ist dokumentiert und der gemeinsame Zugang schützt die Quelle.

## Konsequenzen

Zeitplan, Fälligkeit, Backoff und Neustartfähigkeit in MariaDB abbilden.

## Risiken

Ein ausgefallener Tick verlängert Verzögerungen. Adminweg und Überwachung erhalten.

## Offene Voraussetzungen

[Q01, Q11](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
