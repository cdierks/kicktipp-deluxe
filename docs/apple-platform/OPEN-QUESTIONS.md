[Übersicht](README.md) · [Quellen](SOURCES.md)

# Freigaben und fehlende Nachweise

Alle Entscheidungen sind offen. Die vorgeschlagenen Antworten erleichtern das Review. Ein Prüfauftrag an den Betrieb verlangt keine Übermittlung von Schlüsseln oder personenbezogenen Daten.

| ID | Vor welchem Schritt | Entscheidung oder Nachweis | Vorschlag |
|---|---|---|---|
| Q01 | P0 Staging | Welche Uberspace-Generation, Node-Version, Proxygrenze, freie CPU/RAM, MariaDB-Version und vorhandenen Zeitpläne sind tatsächlich aktiv? | anonymisierter Betriebscheck, isolierte Testinstanz und Upgradepfad, kein zweiter Cron |
| Q02 | P0 Regeln | Dürfen alle Nutzer nach Offenlegung und sogar nach Spielende noch ändern? Soll die Freigabe nur für den gewählten Tag gelten? | bestehende Ausnahme zunächst sichtbar halten, bei erlaubter Änderung sofort neu bewerten, spätere Eingrenzung separat freigeben |
| Q03 | P0 Regeln | Was gilt bei vorgezogenem Anstoß und Verlegung nach Offenlegung? | Minimum beibehalten, erste Freigabe dauerhaft merken, bei unklarer Lage sperren |
| Q04 | P0 Projektionen | Welcher Saisonkontext gilt bei abweichenden Aktivmarken? Wie Gleichstand und Nichtteilnahme behandeln? | Saison des aktiven Tages bevorzugen, Rang nach höheren Summen, Mittel über definierte Teilnehmer |
| Q05 | P0 Identität | Sind 10 min Access, 30 Tage Inaktivität und 90 Tage absolut, Gerätesperre und erneuter Weblogin bei Umstellung akzeptiert? | ja als Pilot, globalen Widerruf in allen Webwegen testen |
| Q06 | P0 Vertrag | Zweites privates Repository, generierter Swift-Transport und Kompatibilitätsfenster? | erst nach Mac-Test entscheiden, alte freigegebene Builds vor Abschaltung erfassen |
| Q07 | P1 | Welche Geräte, OS-Versionen, Mac und physischen Testgeräte stehen bereit? | anonyme Mindestversionsabfrage, Start bei 26, sonst 18 kalkulieren |
| Q08 | P2 Konto | Kontolöschung mit Neuberechnung der Historie oder zulässige Anonymisierung? Wer darf registrieren, wie erfolgt Kontowiederherstellung und soll der volle Profilname auch mobil sichtbar sein? | Löschen mit klarer Folge, Registrierung für Verteilung kontrollieren, Resetprozess getrennt planen und bei Mitspielern nur Spitznamen ausgeben |
| Q09 | P2 Admin | Ist Backup ausschließlich im Web akzeptabel? Welche Adminhandlungen erfordern zusätzliches Passwort? | kein Hash-Export auf Apple, Step-up für sensible Befehle und Audit. Bei Ablehnung neuer Sicherheitsentwurf |
| Q10 | vor externer Beta | Budget, Developer-Mitgliedschaft, sichtbarer Anbietername, App-Name, Wappen-, Marken-, Font- und Datenrechte, Datenschutz und Aufbewahrung geklärt? | zunächst neutrale Assets, TestFlight, danach Unlisted nur mit Genehmigung. Keine Einsätze oder Gewinne angenommen |
| Q11 | P3 Daten | Welche Torlatenz, fehlende Tore und Fehlalarme sind akzeptabel? Wer bestätigt strittige Finals und schützt manuelle Korrekturen? | Messziele in [Betrieb](OPERATIONS.md), Korrekturen mit Freigabe, im Zweifel nur Endstände. Kontakt für Provider-User-Agent festlegen |
| Q12 | P3 Push | Welche Inhalte dürfen auf gesperrten Geräten erscheinen? Sind APNs-Verbindung und Schlüsselbetrieb gesichert? | private Details standardmäßig aus, getrennte Einwilligung, ein Anstoßblock, Remote-Start später |
| Q13 | P4 | Reicht das Web am Mac und wie groß ist der Watch-Bedarf? | erst nach stabiler iPhone-Beta entscheiden |

**Zuerst zu klären** sind Regelgrenzen, Plattformzugang, Sitzungspolitik und Umgang mit dem bestehenden Hosting. Ein positiver Live-Nachweis für eine Begegnung beantwortet die Zuverlässigkeitsfrage nicht. [Entscheidungsprotokoll](DECISION-LOG.md).
