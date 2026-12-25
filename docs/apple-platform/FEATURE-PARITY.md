[Übersicht](README.md) · [Quellen](SOURCES.md)

# Funktionsabdeckung und Liefergrenzen

Web bleibt dauerhaft eigenständig. Die Spalte Apple beschreibt **Vorschläge**, keine ausgelieferten Funktionen. Die Kennungen verbinden [Ansichten](SCREEN-INVENTORY.md) und [Vertragsoperationen](API.md). Sämtliche bestehenden Server Actions stehen im [Audit](CURRENT-STATE-AUDIT.md).

| ID | Web heute | Apple und Abnahmekriterium | Daten / Priorität |
|---|---|---|---|
| F01 | Login, Logout, geschützte Route | Gerätesitzung, privater Einstieg, Widerruf auf allen Geräten wirksam | login, refreshSession, getAccount, logout, logoutAll, listSessions, revokeSession · P0/P1 |
| F02 | Registrierung mit Schalter und Vereinswahl | Konto bei Freigabe erstellen, Löschung und letzter Admin geregelt | getStatus, listClubs, register, deleteAccount · P2 vor Store |
| F03 | Einführung automatisch, überspringen, erneut öffnen | Erledigung geräteübergreifend, manuelles Öffnen ändert keinen Fortschritt | finishIntro · P2 |
| F04 | Seitenleiste, Kopf, Mobilnavigation und Konto | Tabs, offene Anzahl, Tageskontext, Rollenmenü, Fehler und leere Zustände | getAccount, listSeasons, listMatchdays · P1 |
| F05 | Dashboard, vorige und nächste Runde | aktiver und historischer Tag, Frist, Bilanz, Tipps und Joker deckungsgleich | getBoard · P1 |
| F06 | Tages- und Saisonrang, Profilverweise | gleicher Rang bei Gleichstand, eigene Position markiert | getDayRanking, getSeasonRanking · P1 |
| F07 | Partie, Tippvergleich, Verteilung und Feldtrend | vor Frist nur eigene Werte und Anzahl, danach Details je Person | getComparison · P1 |
| F08 | Tippbogen inklusive Leeren, Joker verschieben, Autosave, Nachtrag | vollständiger Ersatz, Konfliktvergleich, keine stille Entfernung bei halbem Paar | getPredictions, replacePredictions · P1 |
| F09 | Bundesliga komplett und reduziert | Tabellenzonen, Markierung der aktiven Teams und Datenalter | getStandings · P1 |
| F10 | Statistik nach Tag und Saison | Schnitt, Rekord, Risiko, Treffer, Joker, Verlauf und Matrix mit denselben Nennern | getStatistics · P2 |
| F11 | Spielerprofil über Spitzname | Verlauf, Qualität, Quoten und persönliche Bilanz, stabile ID | getPlayer · P2 |
| F12 | Profil, Passwort, Lieblingsverein, Farbe und Theme | E-Mail mit Bestätigung, exklusive Farbe, Theme lokal | updateAccount, changePassword, listColors, setColor · P2 |
| F13 | Hilfe, Suche, Regeln, Rechner, Hinweise und Demo | lokal durchsuchbare deutsche Hilfe, isolierte Beispiele mit identischen Regeltests | versioniertes Inhaltspaket · P2 |
| F14 | Feedback und Admin-Posteingang | Kategorie, Freitext, Statuswechsel, Filter, Löschbestätigung | sendFeedback, listFeedback, setFeedbackStatus, deleteFeedback · P2 |
| F15 | Verwaltungszentrale und Schalter | Kennzahlen, Registrierung und bewusstes Öffnen nach Frist | getSettings, setSettings · P2 |
| F16 | Benutzerliste und Rollen | letzte Administration schützen, Gerätesperre als Erweiterung | listUsers, changeAccess · P2 |
| F17 | Saisons anlegen, wählen, aktivieren, löschen | eindeutiges Jahr, Warnung und Tippfreiheit geprüft | createSeason, activateSeason, deleteSeason · P2 |
| F18 | Spieltag anlegen, filtern, sortieren, Status und Frist ändern | nur gültige Wechsel, bestehende Offenlegung bleibt | createMatchday, setDayStatus, setDeadline · P2 |
| F19 | Sync im Kopf und in der Verwaltung, manuelle Ergebnisse | gewählten Tag aktualisieren, manuelle Korrektur schützen, Nachbewertung | syncMatchday, setResult, releaseResult, recalculateMatch, recalculateDay · P2 |
| F20 | Farbverwaltung und Ähnlichkeitswarnung | Vorschau für beide Modi, Freigabe bei Löschen | listColors, addColor, removeColor · P2 |
| F21 | Adminhilfe, Export und Ersatzimport | Leitfaden nativ. Backup vorerst nur in geschützter Webverwaltung, bewusste Paritätslücke zur Entscheidung | keine Backup-API wegen Hashes und Vollersatz · P2 |
| F22 | Browserinstallation, Iconvarianten, kein Offline-Cache | native Installation, Systemicon, explizite veraltete Leseansicht | lokal · P1 |
| F23 | Sync-Endpunkt und simulierte Live-Demo | zentrale Automatik, tatsächlicher Zwischenstand mit vorläufigen Rängen erst nach Messung | getBoard, Ranking, Comparison · P3 |
| F24 | keine entsprechende native Erweiterung | Mitteilungen, Live Activity, Widgets, Intents mit Datensparsamkeit | [Integrationen](APPLE-INTEGRATIONS.md) · P3 |
| F25 | responsives Web | Basis-iPad ab P1, Mehrfenster, Watch und Mac bei Nachfrage | [Plattformplan](PLATFORM-STRATEGY.md) · P4 |

Bewusst außerhalb einer mobilen Bedienoberfläche bleiben SQL-Restore, Migration, Deployment, Pflege generierter Vereinsquellen, Icon-Testseiten und Einrichtung der isolierten Hilfedatenbank. Sie bleiben im [Betriebsbereich](../operations/README.md). Über einen mobilen Vollimport erst nach gesonderter Sicherheits- und Nutzenprüfung entscheiden.
