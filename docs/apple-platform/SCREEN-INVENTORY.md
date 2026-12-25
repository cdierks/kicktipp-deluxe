[Übersicht](README.md) · [Quellen](SOURCES.md)

# Ansichten von Web und SwiftUI

**Ist → Proposed.** Belege in [App-Routen](../../src/app), [Navigation](../../src/components/app-navigation.ts), [Komponenten](../../src/components), [Hilfefiguren](<../../src/app/(app)/hilfe/examples.tsx>) und [Funktionsmatrix](FEATURE-PARITY.md). Reihenfolge in Spalte zwei entspricht der Informationshierarchie. Jeder Eintrag übernimmt außerdem die gemeinsamen Zustände und Tests des [Designsystems](APPLE-DESIGN-SYSTEM.md).

| ID und Webansicht | Zweck und heutige Bedienung | iPhone und SwiftUI-Navigation | iPad bei ausreichender Breite | Spezifische Zugänglichkeit |
|---|---|---|---|---|
| F01 / | Sitzung prüfen, Login oder Dashboard | Root mit Fortschritt, danach Stack ersetzen | identisch, Split erst nach Login | Fokus auf Titel nach Wechsel |
| F01 /login | E-Mail, Passwort, Anmeldung, Fehler und Registrierung | Form, SecureField, Passwortmanager | zentriertes Formular | Autofill, Fehler am Feld |
| F02 /registrieren | Freigabe, Daten, Spitzname, Vereinssuche, Passwort, zurück | NavigationLink, Form, durchsuchbares Auswahlblatt | Formular und Vereinspopover | Regeln vor Feld, Trefferzahl |
| F03 Intro | vier Schritte zu Spieltag, Tippen, Joker und Ranglisten, vor/zurück, überspringen, fertig und Speicherfehler | Sheet mit Fortschritt und Schließen | begrenztes Blatt | Schritt x von n ansagen |
| F04 App-Rahmen | Seitenleiste einfahren, mobil vier Hauptziele, Zähler, Frist und Konto | TabView, je NavigationStack, Toolbar | NavigationSplitView, kompakt Tabs | Ziele und offene Anzahl benennen |
| F04 Konto | Kontomenü bzw. mobiles Sheet, Profil, Hilfe, Admin, Theme, Logout | Menu, Picker, Bestätigung bei Entwurf | Toolbar-Popover | Auswahlzustand und Rückfokus |
| F05 /dashboard | eigene Bilanz, Status, Frist, Tippfortschritt, CTA, Spiele zeitlich | List mit Zusammenfassung und refreshable | Liste plus Detail | Gruppierung nach Datum, Uhrzeit lokal |
| F05 /dashboard/[spieltag] | historische Nummer, vorher/nachher, Sync im Kopf für Admin | Toolbar mit Picker, Pfeilen und Aktualisieren | Tagesliste bleibt sichtbar | Grenze deaktivieren, Zielnummer ansagen |
| F06 Rangliste | Tag/Saison wechseln, eigene Position und andere Profile öffnen | segmentierter Picker, NavigationLink | Table neben Spielen | Gleichstand, Rang, Name und Punkte |
| F07 Spielreihe | Teams, Anstoß, Stand, eigener Tipp, Joker und Punkte | Button als zusammenhängende Zeile | Auswahl mit Detailspalte | Heim und Gast vorlesen, fehlend ≠ null Punkte |
| F07 Vergleich | Desktop aufklappen, mobiles Detailblatt, gleiche/abweichende Tipps, Gruppen und Teilnehmende | Sheet mit Detents, bei großer Schrift Vollansicht | Inspector mit Liste | Sperrgrund zuerst, Fokus zur Partie zurück |
| F08 /tippen | Frist, Nachtragsbanner, Fortschritt, Paare, Sprung zum nächsten offenen Spiel, Autosave und Wiederholen | Form, FocusState, Ziffern, Keyboard-Toolbar | Bogen neben Kurz-Tabelle | explizit nächstes Feld, keine erzwungene Fokusbewegung mit VoiceOver |
| F08 Jokerwahl | Stern setzen, verschieben oder entfernen, Auswahlmodus | Button mit Zustand, Menü zum Wechsel | identische Aktion in Zeile | Zustand, Paar und Multiplikator aussprechen |
| F08 leer / Konflikt | kein Tag, keine Spiele, gesperrt, Fehler, Konflikt lädt Web neu | ContentUnavailableView, Differenzblatt mit Serverstand und Entwurf | zwei Spalten im Sheet | Fokus auf Ursache, keine stille Löschung |
| F09 Kurz-Tabelle | beim Eingeben beteiligte Teams hervorheben | Button öffnet Sheet unter Erhalt des Entwurfs | Seitenbereich | Team auch mit Symbol markieren |
| F09 ?ansicht=bundesliga | Saison, Punkte, Spiele, Siege, Remis, Niederlagen, Tore, Differenz und Zonen | eigener Tab, kompakte Liste, Zeile öffnet Zahlen | Table mit Spaltentiteln | Platz und Qualifikationszone vorlesen |
| F10 ?ansicht=statistiken | Zeitraum, eigene Punkte, Mittel, Rekord, Heim/Remis/Auswärts | Tab, Picker und Kennzahlen | adaptives Grid | Basis der Prozentwerte |
| F10 Verteilungen | Trefferstufen ohne Bonus, Jokerzahl, Bonus, Auswahl per Knopf oder Select | Balken mit Picker und Wertetabelle | beide Charts nebeneinander | Nenner und Nullfälle vorlesen |
| F10 Verlauf | kumulierte Linien, Person fokussieren, Werte und Tabelle | Swift Charts mit Auswahl und Liste | breite Legende und Tastatur | Muster, Namen, Audio-Graph und Tabelle |
| F10 Matrix | je Person und Tag, Bestwert und Schnitt, horizontal scrollen | Tagesauswahl, sortierte Werteliste | Raster mit fixierter Beschriftung | Bestwert explizit, Zeilen- und Spaltenbezug |
| F10 Treffertabelle | Profil öffnen, exakte Ergebnisse, Differenz, Tendenz, Fehler, Joker erfolgreich/gesetzt, Bonus, Quote und Form | List mit aufklappbaren Werten | Table | Trend mit Zeitraum statt Pfeil allein |
| F11 /spieler/[nickname] | Name, Spitzname, Vereinsliga, eigenes Profil bearbeiten, Rang, Saisonpunkte, Schnitt, Rekord, Qualität, Verlauf, Risiko und Joker | Push auf PlayerDetail über ID | Profil in Detailspalte | Alternativtabelle und Klartextquoten |
| F12 /profil | Stammdaten, eigenes Spielerprofil öffnen, E-Mail mit Passwort, Lieblingsclub wählen oder löschen | Form, separates Bestätigungsblatt | gruppierte Abschnitte | Fehlerzusammenfassung und Feldfokus |
| F12 Passwort | altes und neues Passwort, Wiederholung, Erfolg | NavigationLink, SecureFields, danach Login | Sheet | Passwortanforderungen und Bestätigung ansagen |
| F12 Palette | verfügbare und vergebene Farben, wählen und abwählen | Grid, beschriftete Schalter | mehr Spalten, gleiche Mustergröße | Name und Belegungsstatus |
| F13 /hilfe | Kategorien, q-Suche, alte Sprunglinks, Treffer und Tour | searchable, Sections, Deep Link | Inhaltsliste und Artikel | Trefferzahl, Suchbegriff erhalten |
| F13 /hilfe/[slug] | Inhalt, Sprungmarken, FAQ, Tabellen, verwandte Artikel, Rückkehr | ScrollView, DisclosureGroup, NavigationLink | Gliederung und Artikel | Überschriftenrotor, fehlender Artikel mit Rückweg |
| F13 Kontexthilfe | Begriff, kurzer Hinweis, vertiefender Link | Info-Button und Sheet | Popover | aussagekräftiger Buttonname |
| F13 Regeln und Rechner | Ergebnis und Tipp variieren, vier Vorlagen, Joker umschalten, Beispiel zurücksetzen | lokales Form ohne Schreibdienst | Eingabe neben Rechnung | Punkteänderung zusammenfassen |
| F13 Demo | Tippzettel, Phasen bis Nachholspiel, Vergleich, Rang, Tabelle, Strategie, Treffer, Bonus, Trend, Profil und Farben ändern bzw. betrachten | isolierte Demo mit Picker und Reset | Beispiel neben Erklärung | durchgehend als Beispiel benennen |
| F13 Smartphone und Menübild | Anleitung und helle/dunkle Vorschau, Menüdialog | native Anleitung, Webhinweise getrennt | Bild mit Text im Detail | Textalternative, Zoom |
| F14 Feedbackartikel | Artikelbezug, Kategorie, Text, senden, Bestätigung oder Fehler | Form im Hilfestack | Editor im Detail | verbleibende Zeichen und Fehler |
| F15 /admin | Konten, Tage, aktiver Tag, Farben, Links, Registrierung und Nachträge | geschützter Stack, Toggle mit Warnung | Verwaltungsspalte | Auswirkungen vor Zustimmung |
| F16 /admin/benutzer | Name, Spitzname, E-Mail, Tippzahl, Datum, Profil und Rolle | Liste, Detail, Picker und Step-up | Table, Detailblatt | eigene Rolle gesperrt erklären |
| F17 /admin/spieltage | Saison anlegen, auswählen, aktivieren, Löschdialog | Form und confirmationDialog | Auswahl links, Bearbeitung rechts | betroffene Saison und Tippfreiheit |
| F18 Tagesverwaltung | erstellen, Saisonfilter, Sortierung nach Saison, Nummer, Status, Frist, Spielen, Sync. Frist bei Fokusverlust, Statuswahl und Sync | Liste, Menu, DatePicker mit explizitem Speichern | sortierbare Table und Inspector | Zeitzone, Sortierrichtung, Synchronisationsstatus |
| F19 /admin/ergebnisse | ACTIVE, CLOSED oder COMPLETED wählen, Tore paarweise ändern und speichern | Picker, Ergebnisblatt mit Bestätigung | Auswahl und Editor | voriges und neues Ergebnis ansagen |
| F20 /admin/farben | Vorschau hell/dunkel, Hex, Label, Belegung, Profil, Ähnlichkeit, Hinzufügen und Entfernen | Form und Löschwarnung | Table mit Vorschau | Farbname, Abstandswarnung als Text |
| F14 /admin/feedback | Filter, Absender, Zeit, Nachricht, Status und Löschbestätigung | List, Detail, Picker, Alert | Inbox-Split | Fokus nach Löschen, leerer Filter |
| F21 /hilfe/spielleiter | saisonale Abläufe, Korrekturen, Nachträge, Konten, Farben, Backup und Posteingang | rollenabhängiger Artikel | Themenliste und Detail | nummerierte Schritte |
| F21 Backup-Panel | Passwort, Download, Dateiauswahl, Importdialog und Zusammenfassung | vorerst Hinweis auf Webverwaltung, kein eingebetteter Browser | gleiche Grenze | Warnung vor Vollersatz |
| F22 Installation und /icon-tests | Home-Bildschirm und visuelle Icon-Testseiten | AppIcon im Asset-Katalog, kein Testmenü | eigene Größen prüfen | App-Name unter Icon lesbar |
| alle loading, error, not-found | warten, neu versuchen und zurück | ProgressView, Fehler mit Button, letzter Stand | Detailfehler lokal halten | Fokus und Statusansagen ohne Dauerschleife |

### Inhalte und zusätzliche native Ziele

Alle 18 allgemeinen Artikelkennungen innerhalb des geschützten Hilfebereichs aus [help-links](../../src/lib/help-links.ts) übernehmen. `erste-schritte`, `smartphone`, `tippen`, `punkte`, `joker`, `spieltag`, `ranglisten`, `bundesliga`, `statistiken`, `saisonverlauf`, `spielerprofile`, `konto`, `spielerfarben`, `tippstrategien`, `statistik-tipps`, `faq`, `neu`, `feedback`. `spielleiter` nur für Admin. Inhalt bei [Webhilfe](../../src/lib/help.ts) und nativer Hilfe fachlich gemeinsam prüfen. Installations- und Bedienhinweise getrennt redigieren.

| Neu | Navigation und Bedienung | iPad und Zugänglichkeit |
|---|---|---|
| F01 Gerätesicherheit | Konto → Sitzungen, einzelne oder alle widerrufen, lokale Sperre | markiertes eigenes Gerät, Datum und Widerrufsfolgen |
| F02 Konto löschen | Konto → Datenschutz, Folgen, Passwort, Bestätigung | modales Blatt, Abbruch zuerst erreichbar |
| F19 Prüffall | Admin → Ergebnis, Herkunft, Änderung, sperren oder freigeben | Vergleich nebeneinander, Differenzen verbal |
| F23 Live | Partie → Tore, Quelle, Standzeit und vorläufige Ränge | Detailspalte, sparsame Live-Ansagen |
| F24 Systemfunktionen | Konto → Mitteilungen, Ruhezeiten, Datenschutz, Aktivität aus Spieltag starten und beenden | Formular, Klartextvorschau, Verweis auf Systemeinstellungen |
