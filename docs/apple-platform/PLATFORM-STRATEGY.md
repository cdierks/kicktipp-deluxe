[Übersicht](README.md) · [Quellen](SOURCES.md)

# Plattformen, Geräte und Werkzeugstand

**Externe Angaben, 13.12.2026.** [Apple Softwarestände](https://support.apple.com/en-us/100100) nennen iOS, iPadOS, macOS und watchOS jeweils 27.2.1 als aktuelle reguläre Version. Die [Xcode-Matrix](https://developer.apple.com/xcode/system-requirements/) und [Release Notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes) führen Xcode 27.2, Swift 6.4 und SDKs 27.2 für diese vier Plattformen. Xcode benötigt macOS Tahoe 26.6 oder neuer. [Releases](https://developer.apple.com/news/releases/) führen am 7. Dezember Xcode 27.3 und die Systeme 27.3 als RC. Ein RC ist hier keine Produktionsgrundlage. Vor Build und Einreichung erneut prüfen. Keine lokale Xcode-Verifikation auf Windows.

## Proposed

**iOS und iPadOS 26 als Untergrenze**, gebaut mit der aktuellen stabilen Toolchain. Der gemeinsame Stand vereinfacht aktuelle Systemnavigation und Liquid Glass, unterstützt auch Geräte, die 27 nicht mehr erhalten, und begrenzt die Testmatrix. Weder Observation noch der REST-Client erzwingen diese hohe Grenze. Vor Festlegung anonym abfragen, welche Geräte der Runde 26 erreichen und welche Systemversionen tatsächlich installiert sind. Wenn ein aktiver Mitspieler ausgeschlossen wäre, Option 18 mit Systemmaterial-Fallback und zusätzlicher Testlinie kalkulieren. Keine pauschale Absenkung ohne reale Geräte. Web bleibt jederzeit voll nutzbar.

| Ziel | Nutzen und Wiederverwendung | Eigenständige Arbeit | Freigabe |
|---|---|---|---|
| iPhone | vollständige Hauptabläufe, API- und Domänenbasis | Einhandbedienung, Tastatur, kleiner Bildschirm, Sperrbildschirm | P1, kleine und große Geräte, mit und ohne Dynamic Island |
| iPad | gleiche App, Modelle, Diagramme und Eingaben | schon P1 SplitView mit kompaktem Rückfall, Tastatur, Zeiger und veränderliche Fenster. P4 parallele Fenster mit gemeinsamem Schreibkoordinator | in schmaler Breite kein Verlust des Entwurfs |
| watchOS | kompakter Stand, offene Tipps, Joker und Rang aus SharedDisplay | optional Begleiter mit minimalem Snapshot, WatchConnectivity nach Bedarf, Komplikation über WidgetKit. Kein vollständiger 9-Spiele-Editor als erstes Ziel | P4 nur nach Interesse und Energietest |
| macOS | Modelle, URLSession, Services und Teile der Views | zunächst Bedarf gegenüber Web prüfen. Später SwiftUI-Mac-Ziel, Tabellen, Befehle, Menüleiste, Fenster und Tastatur. Schlüsselbund und Benachrichtigungen separat testen | P4, keine automatische Zusage für iPad-App auf dem Mac |

Für Watch und Mac Mindeststände erst mit Zielgeräten festlegen. Signierung, APNs-Umgebungen, Datenfreigaben und Zugänglichkeit je Plattform separat abnehmen. [Verteilung](DISTRIBUTION.md) und [App-Aufbau](APPLE-ARCHITECTURE.md).
