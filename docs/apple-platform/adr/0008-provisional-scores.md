[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0008 · Live-Daten von bestätigten Punkten trennen

**Status** · Proposed · 13.12.2026

## Kontext

Bestehende Leser deuten belegte Torfelder als Ergebnis. Typ 2 kann vor Abpfiff vorliegen. [Fachlicher Hintergrund](../LIVE-DATA-ARCHITECTURE.md).

## Entscheidungsvorschlag

Zwischenstände separat speichern, vorläufige Punkte dynamisch berechnen und Endstände mit Punkten atomar bestätigen.

## Alternativen

Live-Werte in Match-Torfeldern oder fortlaufend gespeicherte Projektionspunkte.

## Begründung

Rücknahmen und VAR dürfen keine offizielle Saisonhistorie ändern.

## Konsequenzen

Mehr Lesearbeit, klare Kennzeichnung und Sperre manueller Finals.

## Risiken

Alte oder unvollständige Quellen erzeugen falsche Zwischenstände. Bei Widerspruch Projektion aussetzen.

## Offene Voraussetzungen

[Q11](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
