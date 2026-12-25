[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0011 · Getrennte Releasezyklen mit fixiertem Vertrag

**Status** · Proposed · 13.12.2026

## Kontext

Web wird über Linux-Artefakte ausgeliefert, Apple benötigt signierte Mac-Builds. [Fachlicher Hintergrund](../REPOSITORY-STRATEGY.md).

## Entscheidungsvorschlag

Nach Freigabe zweites privates Repository mit unveränderlicher Vertragskopie und Prüfsumme nutzen.

## Alternativen

Monorepo mit isolierten Pfaden und Workflows.

## Begründung

Werkzeugketten und Berechtigungen bleiben unabhängig.

## Konsequenzen

Zwei PRs bei Vertragsänderungen und eine einzige fachliche Quelle.

## Risiken

Drift durch Kopieren. CI prüft Versionsbindung und Kompatibilität.

## Offene Voraussetzungen

[Q06](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
