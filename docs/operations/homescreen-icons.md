# Apple-Homescreen-Icons

## Quelle und Exporte

`public/icon.svg` ist die Motivquelle des Produktionssymbols (v2).
`public/icon-v3.svg` enthält den neuen hellen Vergleichsentwurf. Der Fußball bleibt vollständig
innerhalb der zentralen Maskable-Sicherheitszone (Kreisradius 40 % der Bildbreite).
Das Hintergrundrechteck `icon-background` füllt die gesamte quadratische Fläche.
Es gibt keine eingebauten Rundungen, Schatten oder Glaseffekte.

Nach Änderungen `npm run generate:icons` ausführen und die erzeugten Dateien mit
einchecken. Sharp ist eine explizite Entwicklungsabhängigkeit. Der Export erzeugt:

- Apple-Touch-Icon: 180 × 180, deckendes RGB-PNG, versionierter Produktionspfad
  `/apple-touch-icon-v2.png` und identischer Legacy-Fallback `/apple-touch-icon.png`.
- Manifest-Icons: 192, 512 und 1024 Pixel, jeweils deckend.
- Favicon: SVG, 96-Pixel-PNG und ICO mit 16-/32-/48-Pixel-PNG-Frames.
- Transparenter Vergleichskandidat: 180 und 1024 Pixel mit echtem Alpha-Kanal;
  Hintergrund und Ballzwischenräume sind transparent, die Konturen dunkelgrün.
- Helle v3-Kandidaten: Hellgrün `#D0FF71` auf Dunkelgrün `#183132` bzw. auf
  transparentem Hintergrund. Gemeinsame Geometrie auf einer 64-Pixel-Zeichenfläche:
  Kreisradius 20, Strichstärke 4, regelmäßiges Fünfeck und radiale Verbindungen.
  Deckende Exporte in 180, 192, 512 und 1024 Pixeln; transparente in 180 und 1024
  Pixeln. Alle v3-Dateinamen tragen eine eigene Versionskennung.
- v4 mit kräftiger Kontur (5,5 Einheiten) bzw. flächigem Ball mit dunklen Feldern.
  Die Quellen `public/icon-bold-v4.svg` und `public/icon-solid-v4.svg` verwenden
  dieselben Farben wie v3. Beide liefern deckende PNGs in 180 und 1024 Pixeln.
- Eine Übersicht und sechs eigenständige Installations-Testseiten mit separaten Manifest-IDs,
  Startadressen und jeweils genau einem Apple-Touch-Icon-Link.

Die Produktionsmetadaten verwenden den versionierten Apple-Dateinamen; die
übrigen Icon-Verweise tragen `?v=2`. v3 und v4 sind Vergleichskandidaten.
Nach dem Gerätevergleich in `src/apple-icon.mjs` den versionierten PNG-Pfad
des Gewinners als `appleIconUrl` eintragen und `npm run generate:icons` ausführen.
Der Generator kopiert die Auswahl nach `/apple-touch-icon.png` und markiert
sie in der Übersicht. Das App-Layout liest dieselbe Auswahl. Browser-Favicons
und Android-Manifest bleiben auf v2. Bei späteren Grafikänderungen neue
Dateinamen verwenden. Mit `node --import tsx --test tests/apple-icons.test.ts`
die Installationseinträge und die Übereinstimmung des Fallbacks prüfen.

## Befund und Ziel des Feinschliffs

Die sechs gelieferten Screenshots vom 8. Dezember 2026 zeigen laut Gerätetest
das reguläre Produktionssymbol. Farbig hell ist der Ball deutlich erkennbar.
Farbig dunkel und eingefärbt dunkel fehlt hingegen Motivkontrast; die
Glasdarstellungen hängen stark von Lichtkanten ab. Der neue Vergleichsentwurf
verwendet deshalb einen hellen Vordergrund. Die Kontur wird von rund 4,84 auf
4 Pixel reduziert und die Geometrie symmetrisch aufgebaut. Das soll offenere
Zwischenräume und eine ruhigere Form ergeben. Ob iOS daraus bessere Varianten
erzeugt, muss der Gerätevergleich bestätigen.

## Installationstest unter iOS 26 und 27

In Safari `/icon-tests/` öffnen. Next.js leitet vor der Anmeldung auf die
statische Übersicht `/icon-tests/index.html` weiter. Erst die jeweilige
Detailseite installieren. Lokal die LAN-Adresse des Entwicklungsrechners
verwenden, nach Deployment die öffentliche Domain.

- v2 deckend (bisheriger Standard): `/icon-tests/opaque/index.html`
- v2 transparent: `/icon-tests/transparent/index.html`
- v3 heller Ball auf Dunkelgrün: `/icon-tests/light-on-dark/index.html`
- v3 heller Ball ohne Hintergrund: `/icon-tests/light-transparent/index.html`
- v4 kräftige Kontur: `/icon-tests/bold/index.html`
- v4 flächiger Ball: `/icon-tests/solid/index.html`

Die Seiten über Teilen → Zum Home-Bildschirm hinzufügen, mit aktivierter
Option „Als Web-App öffnen“. Namen `KTD Deckend`, `KTD Transparent`,
`KTD Hell deckend`, `KTD Hell frei`, `KTD Kräftig` und `KTD Fläche` beibehalten.
Alle müssen nebeneinander installierbar sein und beim Start wieder ihre eigene
Testseite öffnen. Sie benötigen keine Anmeldung. Ihre HTML-Dateien sind durch
`noindex, nofollow` von der Indexierung ausgeschlossen.

Über Homescreen → Bearbeiten → Anpassen die Kandidaten direkt vergleichen:

| Darstellung | Prüfen |
| --- | --- |
| Farbig hell | Markenfarben, Ballgröße, deutliche Konturen |
| Farbig dunkel | Kontrast und unerwartete Hintergrundflächen |
| Glas hell | Erkennbare Silhouette und offene Zwischenräume |
| Glas dunkel | Sichtbare Konturen auf dunklem Hintergrund |
| Eingefärbt hell | Trennung von Motiv und Hintergrund ohne Markenfarben |
| Eingefärbt dunkel | Erkennbarkeit und vollständige Ballgeometrie |

Jede Darstellung auf hellem und dunklem Wallpaper sowie mit kleinen und großen
Symbolen prüfen. Für eingefärbte Symbole mindestens eine helle und eine kräftige
Tönung wählen. Auto zusätzlich durch Wechsel der Systemeinstellung hell/dunkel
prüfen. Pro Befund iOS-Version, Kandidat, Darstellung, Wallpaper und Symbolgröße
festhalten; Screenshots erleichtern den direkten Vergleich.
Besonders auf den Motivkontrast in den beiden dunklen Darstellungen, offene
Zwischenräume und eine klare Abhebung in den Glasdarstellungen achten. Der
helle transparente Kandidat liegt nur in der Browser-Vorschau auf Dunkelgrün;
der Hintergrund ist nicht Bestandteil seiner Bilddateien.

Bestehende Produktionsverknüpfung zunächst behalten und separat beobachten.
Für die Prüfung der neuen Dateien Testverknüpfungen frisch hinzufügen. Nach
weiteren Asset-Änderungen die Testverknüpfungen entfernen und neu hinzufügen;
automatische Aktualisierung bereits installierter Symbole wird nicht angenommen.
Nach Abschluss können alle Testverknüpfungen wieder entfernt werden.

## Grenzen

Der deckende v2-Kandidat bleibt Produktionsstandard, bis der Gerätevergleich eine
andere Entscheidung begründet. Transparenz ist experimentell. Wir hinterlegen
keine undokumentierten Dark-/Tinted-Attribute und schalten Icons nicht per
JavaScript um. Die Testseiten sind Installationsproben, keine Offline-Web-Apps.
Die Vorschau im Browser simuliert keine iOS-Homescreen-Effekte.

[WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
beschreibt den Vorrang des Apple-Touch-Icons vor Manifest-Icons.
[Apples Gestaltungsrichtlinien](https://developer.apple.com/design/human-interface-guidelines/app-icons/)
beschreiben die automatische Trennung von Motiv und Hintergrund bei Bitmap-Icons
nativer Apps. Für Web-Apps ist die gleiche Verarbeitung nicht garantiert.
