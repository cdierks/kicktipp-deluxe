[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0013 · Mobile Administration ohne Vollbackup

**Status** · Proposed · 13.12.2026

## Kontext

Export transportiert Hashes und Import ersetzt die gesamte Runde. [Fachlicher Hintergrund](../SECURITY.md).

## Entscheidungsvorschlag

Fachverwaltung in v1, Export und Ersatzimport vorerst nur im Web nach Passwortbestätigung.

## Alternativen

Vollständiger nativer Import oder sämtliche Verwaltung nur im Web.

## Begründung

Ein verlorenes Gerät soll keinen vollständigen Zugangsdatenbestand enthalten.

## Konsequenzen

Paritätsausnahme im Leitfaden sichtbar machen und Restore gesondert absichern.

## Risiken

Unterwegs eingeschränkte Wiederherstellung. Explizite Betreiberfreigabe einholen.

## Offene Voraussetzungen

[Q09](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
