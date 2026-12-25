[Übersicht](README.md) · [Quellen](SOURCES.md)

# Gestaltung für Apple-Geräte

[DESIGN.md](../../DESIGN.md) und [PRODUCT.md](../../PRODUCT.md) stellen Bilanz und nächste Aktion vor Dekoration. [CSS](../../src/app/globals.css), [Primitiven](../../src/components/design-primitives.tsx) und [Bewegung](../../src/lib/motion.ts) zeigen die Umsetzung. Die folgenden SwiftUI-Rollen sind Vorschläge. Der im Produkttext genannte WCAG-Anspruch ist kein abgeschlossener Zugänglichkeitstest.

## Identität und Tokens

| Rolle | Web hell / dunkel | Native Anwendung |
|---|---|---|
| Canvas und Karten | #DEE5E6 / #151E1E, #F7FDFD / #202A2A | dynamische Asset-Farben für Inhalte, Systemlisten für Formulare |
| Primärtext und sekundär | #151E1E / #EEF4F4, #445050 / #B7C0C0 | semantische Label-Farben prüfen, keine festen Graustufen bei erhöhtem Kontrast |
| Bilanz | #004D43 mit #EBFFF5, Hauptzahl #D0FF71 | eine wichtigste Aussage, z.B. eigene Punkte oder fehlende Tipps |
| Anzeigetafel | #183132 / #0C1313 mit Mint | nur Spielstand, monospacedDigit bei wechselnden Werten, leere Tore als ausstehend bezeichnen |
| eigene Auswahl | #004D43 / #D0FF71 | Text „Du“ und Kontur, keine helle Lime-Schrift auf hellen Flächen |
| Trefferstufen | 4 Lime, 3 #27EAA6, 2 #E2FBEF bzw. getöntes Neon, 0 Kontur | Farbe nach Basiswert. Joker mit Tendenz zeigt 4 und Stern ×2 auf Stufe 2 |
| Feldvergleich und Warnhinweis | Coral #F57E59, auf Hell Text #A74728 | Zahl plus Erklärung, kein alleiniger Alarmfarbcode |
| Nutzerfarbe | exaktes Hex aus DB, Ring, Linie und Balken | Namen immer zeigen, Linie zusätzlich mit Symbol und Strichmuster. Keine Umfärbung der Identität |

Die Palette ist dynamisch. [user-tone](../../src/lib/user-tone.ts) und [Admin](<../../src/app/(app)/admin/farben/color-admin.tsx>) zeigen bereits eine Ähnlichkeitswarnung bei Distanz unter 15 zu belegten Farben. Gleiche Testpaare verwenden. Hell, dunkel und System lokal gemäß [ThemeProvider](../../src/components/theme-provider.tsx) als Gerätepräferenz abbilden. Benutzerfarbe ist kontoweit. Dark Mode ohne Schattenzwang, Kontrast in beiden Modi einschließlich Transparenzreduktion messen.

**Typografie.** Web nutzt variable Mona Sans normal für Text und 125 % bei Gewicht 600 für breite Kennzahlen und Titel. Webleitfaden mit 4-px-Raster, verschachtelten Radien und markanter großer Bilanz. Native Basis sind Textstile largeTitle, title2, headline, body, callout und caption. Mona Sans optional nur für Wortmarke und einzelne statische Kennzahlen, mit dynamischer Skalierung und nach [Lizenzprüfung](https://github.com/github/mona-sans). Keine Webfonts ungeprüft bündeln. SF Symbols statt direkter Phosphor-, Tabler- oder Lucide-Kopien. Vereinswappen im Web lokal mit [Fallback](../../src/components/club-icon.tsx) bis zum Buchstaben. App zunächst neutrale Monogramme, keine Drittanbieter-Bildabrufe.

**Layout.** Web verwendet xs ab 480 px, [Mobile-Hook](../../src/hooks/use-mobile.ts) unter 760 px, Tippzeile ab 900 px und [Containerregeln](<../../src/app/(app)/dashboard/matchday-list.css>) bei 1100 px sowie Tailwind-Varianten. Native Skala 4, 8, 12, 16, 24, 32 pt. Systemränder und Safe Areas beachten, 12–16 pt innere Abstände, Radien an Container anpassen. Verfügbaren Platz mit ViewThatFits, Grid und Size Classes prüfen. Bei großer Schrift stapeln statt abschneiden. Hochformat zuerst, Querformat und Split-View mit Tastatur testen.

## Komponentenmatrix

| Webrolle | Native Komponente | Zustände und Interaktion |
|---|---|---|
| Sidebar, Dock und Kopf | TabView, NavigationStack, NavigationSplitView, Toolbar | vier Ziele, Badge, Tageswahl, Konto-Menü, Rückkehr zur vorherigen Auswahl |
| HeroPanel, StatusPill | RoundSummary, Label, ProgressView | offen, nachträglich offen, gesperrt, vorläufig, in Prüfung, beendet |
| ClubIcon, Scoreboard | ClubMark, ScoreboardView | Teamname bleibt lesbar, Zeitpunkt und Datenalter unter dem Stand |
| ScoreInput und Stern | TextField, FocusState, Button, ContextMenu | Löschen, numerische Eingabe, Joker, Speicherrückmeldung. Alternative ohne Langdruck |
| RankingList, PointsBadge | List, Table, Picker und eigene Wertansicht | gleiche Plätze, Du-Markierung, Bonus verbalisiert |
| Vergleich, Konto und Hilfe | Sheet, Popover, DisclosureGroup, Alert | Fokus erhalten, große Schrift bis Vollbild, kritische Änderung explizit bestätigen |
| Recharts, Matrix | Swift Charts mit LineMark, PointMark und BarMark, Raster | Auswahl plus gleichwertige Werteliste. Fehlend deutlich von null unterscheiden |
| Vereinswahl und Farben | searchable, Picker, LazyVGrid | Vorschau, Belegung, Rücksetzen und Textsuche |
| Toast und Fehler | Inline-Status, ContentUnavailableView, Alert | Speichern bleibt sichtbar, Fehler mit nächster Handlung, Statusansagen gebündelt |

[Apple-Materialien](https://developer.apple.com/design/human-interface-guidelines/materials) einschließlich Liquid Glass vorzugsweise systemseitig für Navigation und Werkzeugleisten. Inhaltsflächen deckend gemäß Webidentität. Keine zusätzlichen Glaslagen hinter Tabellen, keine eigenen Reflexe. Webbewegungen 180/280/400 ms und Federn als Orientierung. Systemübergänge und dezente Haptik erst nach bestätigter Aktion. Reduce Motion entfernt Puls, Zoom und Sprung, Reduce Transparency ersetzt visuelle Durchsicht.

**Abnahme gemäß [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility).** Mindestens 44 × 44 pt Zielgröße im iPhone-Entwurf, VoiceOver-Reihenfolge Partie → Tipp → Stand → Punkte → Aktion. Beispiel „Heim zwei, Gast eins. Dein Tipp zwei zu eins, Joker. Acht Punkte vorläufig“. Bei Änderungen nur relevante Ansagen. Dynamic Type bis größte Stufe, fett, erhöhter Kontrast, Farbdifferenzierung, Switch Control und Hardwaretastatur testen. Zielwerte 4,5 zu 1 für normalen Text, 3 zu 1 für große Schrift und bedeutende Grafiken. [Alle Ansichten](SCREEN-INVENTORY.md).
