[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0010 · SwiftUI nach Features mit schlanken Modellen

**Status** · Proposed · 13.12.2026

## Kontext

Die Oberflächen sollen unabhängig bleiben, die Spielregeln gemeinsam. [Fachlicher Hintergrund](../APPLE-ARCHITECTURE.md).

## Entscheidungsvorschlag

SwiftUI, Observation, Actors, injizierte Dienste und flüchtige Entwürfe. Ab iOS und iPadOS 26 planen.

## Alternativen

Globaler Store, Modularisierung je Bildschirm oder lokale Replik mit SwiftData.

## Begründung

Kleine Teamgröße und hohe Plattformintegration sprechen für Systemframeworks.

## Konsequenzen

Gemeinsame Typen nur für echte Targets auslagern, iPad adaptiv mitführen.

## Risiken

Geräte könnten ausgeschlossen werden, Offline-Entwürfe können verloren gehen. Vor Schließen warnen.

## Offene Voraussetzungen

[Q07, Q13](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
