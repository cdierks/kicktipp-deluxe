[Übersicht](../README.md) · [Quellen](../SOURCES.md)

# ADR 0004 · Ein verbindlicher Tippbogen je Konto und Spieltag

**Status** · Proposed · 13.12.2026

## Kontext

Autosave und parallele Geräte können einander überschreiben. Nachträge setzen Punkte zurück. [Fachlicher Hintergrund](../API.md).

## Entscheidungsvorschlag

Vollständigen Ersatz mit Spielmenge, Revision, Idempotenz und Jokerprüfung serialisierbar ausführen. Nachträge atomar nachwerten.

## Alternativen

Einzelne PATCH-Aufrufe oder letzter Schreibzugriff gewinnt.

## Begründung

Der Joker ist eine Invariante über mehrere Partien.

## Konsequenzen

Webformular und App müssen Konflikte zeigen und halbe Eingaben schützen.

## Risiken

Anderes Nachtragsverhalten beeinflusst sichtbare Ranglisten. Vorher charakterisieren.

## Offene Voraussetzungen

[Q02, Q03](../OPEN-QUESTIONS.md) klären und Entscheidung durch den Projektinhaber bestätigen.

[Entscheidungsprotokoll](../DECISION-LOG.md)
