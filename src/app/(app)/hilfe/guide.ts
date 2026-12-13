import 'server-only'
import type { Article, Topic } from '@/lib/help'
const sections: Topic[] = [
  {
    id: 'saison',
    title: 'Saisonwechsel und Spieltage',
    items: [
      [
        'Wie lege ich die neue Saison an?',
        'Öffne unter „Admin“ die Spieltage. Gib als Saison das Anfangsjahr ein, für 2026/27 also 2026. Lege die Saison an und setze sie aktiv. Die alte Saison kannst du für die bisherigen Ergebnisse behalten. Beim Löschen gehen die zugehörigen Spieltage, Spiele und Tipps verloren.',
      ],
      [
        'Wie gebe ich einen Spieltag frei?',
        'Lege den Spieltag mit der passenden Saison, der Nummer und der Abgabefrist an. Synchronisiere die Begegnungen und prüfe die Anstoßzeiten. Aktiviere den Spieltag, für den die Runde tippen soll. Es kann nur ein Spieltag aktiv sein. Die Frist endet spätestens mit dem ersten Anpfiff.',
      ],
      [
        'Was wird synchronisiert?',
        'Die App übernimmt die Begegnungen, Anstoßzeiten und Ergebnisse von OpenLigaDB. Prüfe bei abweichenden Angaben zuerst Saison und Spieltagsnummer. Eine erneute Synchronisierung kann manuelle Ergebniskorrekturen überschreiben.',
      ],
    ],
    link: ['/admin/spieltage', 'Spieltage verwalten'],
  },
  {
    id: 'ergebnisse',
    title: 'Ergebnisse korrigieren',
    items: [
      [
        'Wie berichtige ich ein Ergebnis?',
        'Öffne „Ergebnisse“ und wähle den betreffenden Spieltag. Prüfe Heim- und Gastmannschaft, trage den richtigen Spielstand ein und speichere die Änderung. Kontrolliere anschließend die Punkte. Die Neuberechnung betrifft alle Tipps für dieses Spiel und damit auch die Saisonwertung.',
      ],
    ],
    link: ['/admin/ergebnisse', 'Zu den Ergebnissen'],
  },
  {
    id: 'freigabe',
    title: 'Nachträgliche Tipps und Registrierung',
    items: [
      [
        'Wie erlaube ich nachträgliche Tipps?',
        'Gib im Adminbereich nachträgliche Eingaben frei. Dann können alle Mitspieler ihre Tipps für den aktiven Spieltag ändern, auch wenn sie die anderen Tipps bereits sehen können. Schalte die Freigabe anschließend wieder aus. Die Einstellung gilt auch beim Wechsel des Spieltags.',
      ],
      [
        'Wie nehme ich neue Mitspieler auf?',
        'Öffne die Registrierung und gib den neuen Mitspielern die Adresse der App. Schließe die Registrierung wieder, sobald alle ihr Konto angelegt haben. Bestehende Konten können sich weiterhin anmelden.',
      ],
    ],
    link: ['/admin', 'Zum Adminbereich'],
  },
  {
    id: 'benutzer',
    title: 'Benutzer und Rollen',
    items: [
      [
        'Wie bestimme ich einen weiteren Spielleiter?',
        'Wähle unter „Benutzer“ das Konto aus und ändere die Rolle auf Admin. Damit erhält der Mitspieler Zugriff auf die gesamte Verwaltung einschließlich der Rückmeldungen und Datensicherungen.',
      ],
    ],
    link: ['/admin/benutzer', 'Benutzer verwalten'],
  },
  {
    id: 'farben',
    title: 'Spielerfarben',
    items: [
      [
        'Wie ergänze ich die Farbauswahl?',
        'Öffne „Nutzerfarben“ und ergänze die Palette. Jede Spielerfarbe kann nur einmal vergeben werden. Wähle Farben, die sich auch in den Diagrammen gut unterscheiden lassen.',
      ],
    ],
    link: ['/admin/farben', 'Nutzerfarben verwalten'],
  },
  {
    id: 'backup',
    title: 'Datensicherung und Wiederherstellung',
    items: [
      [
        'Wie sichere ich die Daten?',
        'Gib im Adminbereich bei der Datensicherung dein aktuelles Passwort ein und exportiere die Datei. Bewahre sie vertraulich auf. Sie enthält auch die Rückmeldungen, Kontodaten und Passwort-Hashes.',
      ],
      [
        'Was passiert beim Import?',
        'Sichere zuerst den aktuellen Stand. Wähle dann die Sicherungsdatei aus, gib dein Passwort ein und bestätige den Import. Die Sicherung ersetzt alle aktuellen Daten. Später abgegebene Tipps gehen verloren. Bei alten Sicherungen ohne Rückmeldungen bleibt der Posteingang leer und die Einführung gilt für die wiederhergestellten Konten als abgeschlossen.',
      ],
    ],
    link: ['/admin', 'Zur Verwaltung'],
  },
  {
    id: 'posteingang',
    title: 'Rückmeldungen',
    items: [
      [
        'Wie bearbeite ich Nachrichten?',
        'Öffne „Rückmeldungen“ und filtere nach „Neu“. Setze die Nachricht auf „In Bearbeitung“ oder „Erledigt“. Die anderen Spielleiter sehen den gleichen Stand. Der Absender erhält keine automatische Antwort. Wenn du eine Nachricht löschst, verschwindet sie für alle Spielleiter.',
      ],
    ],
    link: ['/admin/feedback', 'Zum Posteingang'],
  },
]

export const guide: Article = {
  title: 'Hilfe für Spielleiter',
  slug: 'spielleiter',
  intro: 'Saison, Spieltage und Konten der Tipprunde verwalten.',
  category: 'Weitere Hilfe',
  related: ['neu', 'feedback'],
  sections: sections.flatMap((t) =>
    t.items.map(([heading, text], i) => ({
      id: i ? t.id + '-' + i : t.id,
      heading,
      text,
      target: i === t.items.length - 1 ? t.link?.[0] : undefined,
    })),
  ),
}
