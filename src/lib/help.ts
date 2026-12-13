import { notes, titles, type Slug } from './help-links'

export type Topic = { id: string; title: string; items: [string, string][]; link?: [string, string] }
export type Figure =
  | 'menu'
  | 'phone'
  | 'tip'
  | 'calculator'
  | 'joker'
  | 'day'
  | 'ranking'
  | 'league'
  | 'distribution'
  | 'bonus'
  | 'trend'
  | 'profile'
  | 'account'
  | 'colors'
  | 'strategy'
  | 'comparison'
  | 'feedback'
  | 'tour'
  | 'mobile'
export type Section = {
  id: string
  heading: string
  text: string
  figure?: Figure
  keywords?: string
  steps?: string[]
  table?: string[][]
  note?: string
  target?: string
}
export type Article = {
  slug: Slug | 'spielleiter'
  category: string
  title: string
  intro: string
  sections: Section[]
  related: Slug[]
  action?: [string, string]
}
const start = 'Erste Schritte',
  rules = 'Tippen & Spielregeln',
  games = 'Spieltag & Tabellen',
  stats = 'Statistiken & Auswertung',
  settings = 'Profil & Einstellungen',
  tips = 'Tipps für die Tipprunde',
  more = 'Weitere Hilfe'
function article(
  slug: Slug,
  category: string,
  intro: string,
  sections: Section[],
  related: Slug[],
  action?: [string, string],
): Article {
  return { slug, category, title: titles[slug], intro, sections, related, action }
}
const ticket: [string, string] = ['/tippen', 'Zum Tippschein'],
  account: [string, string] = ['/profil', 'Konto verwalten'],
  dashboard: [string, string] = ['/dashboard', 'Zum Spieltag'],
  analysis: [string, string] = ['/dashboard?ansicht=statistiken', 'Statistiken öffnen']
const visibility =
  'Sobald die Abgabefrist abgelaufen ist, siehst du unter „Spieltag“ auch die Tipps und Joker der anderen.'
const missing =
  'Ein Spieltag zählt für die Saisonstatistik, sobald die Abgabefrist vorbei ist und mindestens ein Tipp ausgewertet wurde. Auch ein Tipp mit null Punkten zählt.'
const draw =
  'Du hast 1:1 getippt, das Spiel endet 2:2. Die Tordifferenz ist in beiden Fällen null. Dafür bekommst du drei Punkte.'
const correction =
  'Wenn ein Ergebnis korrigiert wird, berechnet die App die Punkte für das Spiel neu. Dadurch kann sich auch dein Platz in der Rangliste ändern.'
const moved =
  'Wird eine Begegnung innerhalb desselben Spieltags verschoben, bleibt dein Tipp erhalten. Die Punkte zählen nach der Auswertung zum ursprünglichen Spieltag.'
const color =
  'Ausgegraute Farben gehören bereits einem Mitspieler. Wähle eine freie Farbe unter „Konto verwalten“ im Abschnitt „Meine Farbe“. Die Auswahl wird sofort gespeichert.'
const records: Article[] = [
  article(
    'erste-schritte',
    start,
    'Vom ersten Eintrag auf dem Tippschein bis zum Vergleich mit der Runde.',
    [
      {
        id: 'anfang',
        heading: 'Dein erster Spieltag',
        text: 'Unter „Spieltag“ findest du die Begegnungen. Alex tippt im Beispiel für die Heimmannschaft links zwei Tore, für die Gäste rechts eins. Probier es beim zweiten Spiel selbst aus.',
        steps: [
          'Öffne „Tippen“ und prüfe die Frist für den ganzen Spieltag.',
          'Trage für jedes Spiel beide Torzahlen ein. Auch eine Null musst du eintragen.',
          'Wähle bei einem Spiel den Stern für doppelte Punkte. Der Joker ist freiwillig.',
          'Warte auf die Speicherbestätigung und prüfe, ob noch ein Spiel fehlt.',
        ],
        figure: 'tip',
      },
      {
        id: 'vergleich',
        heading: 'Wie hat die Runde getippt?',
        text:
          visibility +
          ' Nach dem Abpfiff siehst du an den Punkten, wie nah du am Ergebnis warst. In der Rangliste kannst du zwischen diesem Spieltag und der Saison wechseln.',
      },
      {
        id: 'konto',
        heading: 'Dein Platz in der Runde',
        text: 'Öffne über dein Profilbild „Konto verwalten“. Such dir eine freie Farbe aus, damit du deine Linie in den Statistiken wiedererkennst. Wenn du deinen Lieblingsclub einträgst, erscheint sein Wappen an deinem Namen.',
        figure: 'tour',
      },
    ],
    ['tippen', 'punkte', 'spielerfarben'],
    ticket,
  ),
  article(
    'smartphone',
    start,
    'Lege die App auf dem Startbildschirm ab und öffne sie direkt über das Kicktipp-Symbol.',
    [
      {
        id: 'navigation',
        heading: 'Wo finde ich mein Konto?',
        text: 'Tippe oben links auf dein Profilbild. In der Leiste unten wechselst du zwischen Spieltag, Tippen, Bundesliga und Statistiken. Oben rechts stellst du die Darstellung um. „System“ übernimmt die Einstellung deines Geräts.',
        figure: 'mobile',
      },
      {
        id: 'installation',
        heading: 'Auf dem Startbildschirm ablegen',
        text: 'Eine Verknüpfung öffnet die Seite im Browser. Als Web-App kann Kicktipp in einem eigenen Fenster starten. Zum Speichern deiner Tipps brauchst du in beiden Fällen eine Internetverbindung.',
        figure: 'phone',
      },
    ],
    ['erste-schritte', 'konto', 'tippen'],
  ),
  article(
    'tippen',
    rules,
    'So gibst du deine Tipps rechtzeitig ab und erkennst, ob noch etwas fehlt.',
    [
      {
        id: 'frist',
        heading: 'Bis wann kann ich tippen?',
        text: notes.abgabefrist,
        keywords: 'Sonntag Sonntagsspiele Freitag Deadline',
        note: 'Spielt die erste Mannschaft schon am Freitag, müssen auch deine Sonntagstipps bis zur angezeigten Frist vorliegen. Die reguläre Frist endet spätestens mit dem ersten Anpfiff.',
      },
      {
        id: 'eingabe',
        heading: 'Heim links, Gast rechts',
        text: 'Für einen Auswärtssieg mit zwei Toren zu null trägst du links 0 und rechts 2 ein. „Nächstes offenes Spiel“ bringt dich direkt zur nächsten Lücke.',
        figure: 'tip',
      },
      {
        id: 'speichern',
        heading: 'Woran erkenne ich, dass alles gespeichert ist?',
        text: notes.speichern,
        keywords: 'nicht gespeichert Fehler Verbindung offline',
        table: [
          ['Anzeige', 'Was du tun kannst'],
          ['Speichert …', 'Lass die Seite geöffnet.'],
          ['Unvollständiger Tipp', 'Ergänze die fehlende Torzahl.'],
          ['Erneut versuchen', 'Prüfe deine Verbindung und starte das Speichern erneut.'],
          ['Alle Tipps gespeichert · gerade eben', 'Deine vollständigen Tipps sind angekommen.'],
        ],
      },
      {
        id: 'aendern',
        heading: 'Kann ich noch etwas ändern?',
        text: 'Ersetze die Torzahlen direkt im Tippschein. Nach Ablauf der Frist geht das nur, wenn der Spielleiter die Eingabe für die Runde wieder freigibt. Dann steht dort „Nachträglich geöffnet“. Für ein Spiel ohne vollständigen Tipp gibt es keine Punkte. Die übrigen Tipps bleiben gültig.',
      },
      { id: 'verlegt', heading: 'Was passiert bei einer Spielverlegung?', text: moved },
    ],
    ['joker', 'punkte', 'tippstrategien'],
    ticket,
  ),
  article(
    'punkte',
    rules,
    'Zwei Punkte für den richtigen Ausgang, drei für die Tordifferenz und vier für das genaue Ergebnis.',
    [
      {
        id: 'rechner',
        heading: 'Wie viele Punkte bringt dein Tipp?',
        text: 'Es zählt die höchste passende Wertung. Bei einem 3:1 bringt dir ein 2:0 drei Punkte, weil du den Vorsprung von zwei Toren getroffen hast. Teste unten weitere Ergebnisse.',
        figure: 'calculator',
      },
      {
        id: 'remis',
        heading: 'Warum gibt es für ein Unentschieden drei Punkte?',
        text:
          draw +
          ' Stimmt auch die Torzahl, sind es vier. Gewinnt eine Mannschaft, geht dein Remistipp leer aus.',
      },
    ],
    ['joker', 'tippstrategien', 'ranglisten'],
    ticket,
  ),
  article(
    'joker',
    rules,
    'Ein Spiel pro Spieltag kann doppelt zählen. Welches das ist, bestimmst du mit dem Stern.',
    [
      {
        id: 'setzen',
        heading: 'Setzen, verschieben und entfernen',
        text: 'Trage zuerst beide Torzahlen ein. Wähle den Stern bei deiner Begegnung. Bis zur Frist kannst du den Stern bei einem anderen Spiel setzen oder über „Joker entfernen“ ganz darauf verzichten.',
        figure: 'joker',
      },
      {
        id: 'bonus',
        heading: 'Was zählt als Joker-Bonus?',
        text: notes.bonus,
        table: [
          ['Treffer', 'Ohne', 'Mit Joker', 'Bonus'],
          ['Exakt', '4', '8', '+4'],
          ['Differenz', '3', '6', '+3'],
          ['Tendenz', '2', '4', '+2'],
          ['Daneben', '0', '0', '0'],
        ],
      },
      {
        id: 'rueckblick',
        heading: 'Wie gut waren deine Joker?',
        text: 'Öffne in den Statistiken die „Joker-Verteilung“ und wähle deinen Namen. Im Spielerprofil findest du unter „Joker-Fokus“ auch deine Erfolgsquote.',
      },
    ],
    ['punkte', 'tippstrategien', 'statistik-tipps'],
    ticket,
  ),
  article(
    'spieltag',
    games,
    'Vor dem Anpfiff siehst du deine Tipps. Nach der Frist kannst du jede Begegnung mit der Runde vergleichen.',
    [
      {
        id: 'sichtbar',
        heading: 'Wann sehe ich die anderen Tipps?',
        text: visibility + ' Wechsle im Beispiel den Zeitpunkt und beobachte die ersten beiden Begegnungen.',
        figure: 'day',
      },
      {
        id: 'bilanz',
        heading: 'Wann stehen meine Punkte fest?',
        text:
          notes.bilanz +
          ' „Live“ kennzeichnet eine laufende Partie. Ein Strich beim Ergebnis bedeutet, dass noch kein Spielstand vorliegt.',
      },
      {
        id: 'vergleich',
        heading: 'Einzelne Spiele vergleichen',
        text: 'Öffne die Begegnung. Am Handy stehen die Tipps der Runde untereinander. Auf dem großen Bildschirm kannst du sie in der Tabelle nebeneinander lesen. Über einen Namen gelangst du zum Spielerprofil.',
      },
      {
        id: 'wechsel',
        heading: 'Einen früheren Spieltag ansehen',
        text: 'Blättere mit den Pfeilen neben der Spieltagsnummer zurück und öffne „Statistiken“. Die Auswertung bezieht sich dann auf den gewählten Spieltag. Unter „Tippen“ bearbeitest du den aktiven Spieltag.',
      },
      { id: 'nachholspiel', heading: 'Wenn ein Spiel verlegt wird', text: moved },
      { id: 'korrektur', heading: 'Warum hat sich mein Punktestand geändert?', text: correction },
    ],
    ['ranglisten', 'punkte', 'bundesliga'],
    dashboard,
  ),
  article(
    'ranglisten',
    games,
    'Wer liegt an diesem Wochenende vorn und wer führt über die gesamte Saison?',
    [
      {
        id: 'zeitraum',
        heading: 'Spieltag oder Saison?',
        text: '„Spieltag“ zeigt die Punkte der ausgewählten Runde. „Saison“ addiert alle gewerteten Spieltage einschließlich Joker. Bis zum letzten Ergebnis kann sich die Reihenfolge noch ändern.',
      },
      {
        id: 'gleichstand',
        heading: 'Was passiert bei Punktgleichheit?',
        text:
          notes.rangliste +
          ' Am achten Beispielspieltag liegen Jonas und Sophie vorn. Marc folgt auf Platz drei.',
        keywords: 'Gleichstand geteilter Platz',
        figure: 'ranking',
      },
      {
        id: 'zeile',
        heading: 'Woran erkenne ich meine Zeile?',
        text: 'Deine Zeile trägt den Zusatz „du“. Der farbige Balken zeigt deinen Punktestand im Verhältnis zur Spitze. Über einen Namen öffnest du das zugehörige Profil.',
      },
    ],
    ['spielerfarben', 'spielerprofile', 'saisonverlauf'],
    dashboard,
  ),
  article(
    'bundesliga',
    games,
    'Hier geht es um die Vereine. Die Punkte eurer Tipprunde findest du in der Rangliste beim Spieltag.',
    [
      {
        id: 'legende',
        heading: 'Was bedeuten die Abkürzungen?',
        text:
          notes.bundesliga +
          ' „Tore“ nennt erzielte Tore und Gegentore. Auf dem Handy sind einige Spalten ausgeblendet.',
        figure: 'league',
      },
      {
        id: 'plaetze',
        heading: 'Welche Plätze sind markiert?',
        text: 'Die Markierungen zeigen die Einordnung der App. Die tatsächliche Europapokal-Qualifikation kann von weiteren Ergebnissen abhängen.',
        table: [
          ['Platz', 'Bedeutung'],
          ['1', 'Tabellenführung'],
          ['2–4', 'Champions League'],
          ['5–6', 'Europa und Conference League'],
          ['16', 'Relegation'],
          ['17–18', 'Direkter Abstieg'],
        ],
      },
      {
        id: 'stand',
        heading: 'Welchen Stand sehe ich?',
        text: 'Die Bundesliga-Tabelle zeigt den aktuellen Stand der gewählten Saison. Auch wenn du zu einem früheren Spieltag blätterst, bleibt die Tabelle auf dem neuesten verfügbaren Stand.',
      },
    ],
    ['spieltag', 'ranglisten'],
    ['/dashboard?ansicht=bundesliga', 'Bundesliga öffnen'],
  ),
  article(
    'statistiken',
    stats,
    'Wähle „Spieltag“ für ein Wochenende oder „Saison“ für die bisherige Spielzeit.',
    [
      {
        id: 'werte',
        heading: 'Was bedeuten Durchschnitt und Rekord?',
        text:
          notes.statistiken +
          ' In der Saisonansicht ist der Durchschnitt der Runde pro gewertetem Spieltag gemeint. „Deine Punkte“ zeigt dagegen nur deinen Stand.',
      },
      {
        id: 'fehlend',
        heading: 'Warum fehlt ein Spieltag?',
        text: missing + ' Vor der Frist bleibt die Spieltagsauswertung gesperrt.',
      },
      {
        id: 'risiko',
        heading: 'Was misst der Risikofaktor?',
        text: notes.risiko + ' Wie gewagt ein einzelner Tipp war, lässt sich daraus allein nicht ablesen.',
      },
      {
        id: 'treffer',
        heading: 'Die Treffer-Verteilung lesen',
        text:
          notes.treffer +
          ' Wähle im Beispiel die Runde oder einen einzelnen Spieler zum Vergleich. Die Tabelle unter dem Balken nennt Anzahl und Anteil.',
        figure: 'distribution',
      },
      {
        id: 'joker',
        heading: 'Wessen Joker-Bonus sehe ich?',
        text:
          'Die Übersicht zeigt die zusätzlichen Punkte der Runde. In der Joker-Verteilung kannst du einen Mitspieler auswählen. ' +
          notes.bonus,
        figure: 'bonus',
      },
    ],
    ['saisonverlauf', 'statistik-tipps', 'spielerprofile'],
    analysis,
  ),
  article(
    'saisonverlauf',
    stats,
    'Wann ist der Abstand zur Spitze kleiner geworden? Im Saisonverlauf kannst du es Spieltag für Spieltag verfolgen.',
    [
      {
        id: 'linien',
        heading: 'Eine Linie hervorheben',
        text:
          notes.verlauf +
          ' Wähle den Namen erneut, um die Hervorhebung aufzuheben. Auch ein schwacher Spieltag lässt die Linie steigen, wenn du Punkte geholt hast. Ein waagerechtes Stück bedeutet, dass keine dazugekommen sind.',
        figure: 'trend',
      },
      {
        id: 'abstand',
        heading: 'Von 14 Punkten Rückstand auf drei',
        text: 'Nach dem zehnten Spieltag liegt Alex 14 Punkte hinter Jonas. Am elften holt er sechs Punkte auf, am zwölften weitere fünf. In der Tabelle „Punkte pro Spieltag“ kannst du die einzelnen Ergebnisse direkt vergleichen.',
      },
      {
        id: 'tabelle',
        heading: 'Wo finde ich die genauen Werte?',
        text: 'In „Punkte pro Spieltag“ sind die höchsten Einzelwerte des jeweiligen Spieltags umrahmt. Auf dem Handy kannst du die Tabelle seitlich verschieben. Unter dem Diagramm öffnet „Alle Werte als Tabelle“ die aufsummierten Punktestände.',
      },
    ],
    ['spielerfarben', 'statistik-tipps', 'ranglisten'],
    analysis,
  ),
  article(
    'spielerprofile',
    stats,
    'Wähle in der Rangliste einen Namen. Dein eigenes Profil findest du im Kontomenü unter „Öffentliches Profil“.',
    [
      {
        id: 'saison',
        heading: 'Deine Saison auf einen Blick',
        text: 'Der Platz bezieht sich auf die Saison. Der beste Spieltag ist dein höchster Einzelwert. Der Durchschnitt zeigt deine Punkte pro gewertetem Spieltag. Die Linie darunter zeigt, wann sie dazugekommen sind.',
        figure: 'profile',
      },
      {
        id: 'qualitaet',
        heading: 'Trefferquote und Exaktquote',
        text:
          notes.quote +
          ' Beide beziehen sich auf alle gewerteten Tipps, auch auf die mit null Punkten. Ein Joker verdoppelt die Punkte, bleibt aber ein einziger Tipp. Dein Risikofaktor zeigt, wie häufig du Heim, Auswärts oder Remis getippt hast.',
      },
      {
        id: 'joker',
        heading: 'Joker-Fokus',
        text:
          notes.erfolg +
          ' „Gesetzt“ zeigt die Zahl der ausgewerteten Einsätze. Ein Joker mit richtiger Tendenz bringt zwei Bonuspunkte, ein Volltreffer vier.',
      },
      {
        id: 'sichtbar',
        heading: 'Was können die anderen sehen?',
        text: 'Mitspieler sehen Spitzname, Name, gewählten Lieblingsclub, Spielerfarbe und die sportliche Auswertung. E-Mail-Adresse und Passwort stehen nicht im Spielerprofil. Bei deinem eigenen Profil führt „Bearbeiten“ zur Kontoverwaltung.',
      },
    ],
    ['konto', 'spielerfarben', 'statistik-tipps'],
    account,
  ),
  article(
    'konto',
    settings,
    'Hier änderst du deinen Spitznamen, deinen Lieblingsclub und deine Anmeldedaten.',
    [
      {
        id: 'menue',
        heading: 'Wo finde ich „Konto verwalten“?',
        text: 'Am Computer öffnest du das Menü unten in der Seitenleiste über deinen Namen. Auf dem Smartphone tippst du oben links auf dein Profilbild.',
        figure: 'menu',
      },
      {
        id: 'profil',
        heading: 'Spitzname und Lieblingsclub',
        text: 'Unter deinem Spitznamen stehst du in der Rangliste. Wähle auf Wunsch deinen Lieblingsclub für das Wappen. Bestätige deine Änderungen mit „Speichern“. In der Vorschau siehst du deine Ranglistenzeile.',
        figure: 'account',
      },
      { id: 'farbe', heading: 'Spielerfarbe ändern', text: color, keywords: 'Nutzerfarbe' },
      {
        id: 'passwort',
        heading: 'E-Mail-Adresse oder Passwort ändern',
        text: 'Für eine neue E-Mail-Adresse trägst du im selben Formular dein aktuelles Passwort ein und wählst „Speichern“. Für ein neues Passwort gibt es ein eigenes Formular. Gib dort dein aktuelles Passwort an, wiederhole das neue und wähle „Passwort ändern“.',
      },
      {
        id: 'modus',
        heading: 'Hell, Dunkel oder System',
        text: 'Wechsle die Darstellung in der Seitenleiste oder über das Symbol oben rechts auf dem Handy. „System“ folgt der Einstellung deines Geräts.',
      },
    ],
    ['spielerfarben', 'spielerprofile', 'smartphone'],
    account,
  ),
  article(
    'spielerfarben',
    settings,
    'An deiner Farbe erkennst du deine Linie im Saisonverlauf wieder. In der Rangliste trägt dein Balken dieselbe Farbe.',
    [
      {
        id: 'beispiel',
        heading: 'Wo taucht meine Farbe auf?',
        text: 'Alex hat Blau gewählt. Probiere einen anderen Farbton aus und beobachte den Ring am Wappen, die Rangliste und die Linie. Deine eigene Einstellung bleibt dabei unverändert.',
        figure: 'colors',
      },
      {
        id: 'auswahl',
        heading: 'Wie kann ich meine Farbe ändern?',
        text: color,
        keywords: 'Nutzerfarbe Spielerfarbe ändern vergeben blockiert',
        steps: [
          'Öffne „Konto verwalten“ und suche „Meine Farbe“.',
          'Tippe auf einen freien Farbkreis.',
          'Warte auf „Farbe gespeichert“. Die anderen sehen deine neue Farbe ebenfalls.',
        ],
      },
      {
        id: 'entfernen',
        heading: 'Wie entferne ich die Farbe?',
        text: 'Wähle den aktiven Farbkreis noch einmal oder tippe auf „Auswahl aufheben“. Sobald „Farbe entfernt“ erscheint, ist die Farbe wieder frei. Ohne Auswahl verwendet die App eine Standarddarstellung.',
      },
      {
        id: 'markierung',
        heading: 'Warum ist meine Zeile zusätzlich hinterlegt?',
        text: 'Die helle Markierung mit „du“ zeigt dir deine eigene Zeile. Deine Spielerfarbe erkennen alle Mitspieler. Ihr Farbwert bleibt im Dunkelmodus gleich, kann auf dem dunklen Hintergrund aber anders wirken. Die Farben der Treffer-Verteilung stehen für die Wertung eines Tipps.',
      },
    ],
    ['spielerprofile', 'saisonverlauf', 'konto'],
    account,
  ),
  article(
    'tippstrategien',
    tips,
    'Was macht ein Tor Unterschied aus? Vergleiche mögliche Ergebnisse, bevor du dich für einen Tipp entscheidest.',
    [
      {
        id: 'vorsprung',
        heading: '1:0 oder 2:0?',
        text: 'Du erwartest einen Heimsieg. Endet das Spiel 2:1, bekommst du für ein 1:0 drei Punkte, für ein 2:0 zwei. Beide Tipps treffen den Sieger. Den Unterschied macht der Vorsprung.',
        figure: 'strategy',
      },
      {
        id: 'remis',
        heading: 'Was ein Remistipp wert ist',
        text: 'Bei jedem Unentschieden bringt ein Remistipp mindestens drei Punkte. Für das genaue Ergebnis gibt es vier. Sobald eine Mannschaft gewinnt, gehst du leer aus.',
      },
      {
        id: 'erwartung',
        heading: 'Wo lohnt sich der Joker?',
        text: 'Schätze für zwei Spiele, wie wahrscheinlich jede Wertung ist. Hier sind die Anteile frei erfunden. Multipliziere jeden Anteil mit dem zugehörigen Bonus und addiere die Werte.',
        table: [
          ['Wertung', 'Spiel A', 'Spiel B'],
          ['Exakt', '10 %', '15 %'],
          ['Differenz', '20 %', '15 %'],
          ['Nur Tendenz', '45 %', '25 %'],
          ['Daneben', '25 %', '45 %'],
          ['Erwarteter Bonus', '1,90 P', '1,55 P'],
        ],
        note: 'Für Spiel A ergeben 0,10 × 4 plus 0,20 × 3 plus 0,45 × 2 zusammen 1,90 Punkte. Spiel B hat die bessere Chance auf einen Volltreffer, Spiel A den höheren erwarteten Bonus.',
      },
      {
        id: 'rueckstand',
        heading: 'Drei Punkte hinter Jonas',
        text: 'Bei identischen Tipps ohne Joker bleibt der Abstand gleich. Tippt Alex 2:1 und Jonas 1:1, überholt Alex ihn bei einem 2:1 um einen Punkt. Bei einem 1:1 wächst der Rückstand auf sieben. Vor der Frist bleiben die anderen Tipps verborgen. Überlege dir deshalb, bei welcher Begegnung du selbst eine Überraschung erwartest.',
      },
      {
        id: 'routine',
        heading: 'Wenn die Zeit knapp wird',
        text: 'Vervollständige zuerst den Tippschein. Über „Nächstes offenes Spiel“ findest du Lücken. Setze dann deinen Joker und warte auf die Speicherbestätigung.',
      },
    ],
    ['punkte', 'joker', 'statistik-tipps'],
    ticket,
  ),
  article(
    'statistik-tipps',
    tips,
    'Mit zwei Ansichten findest du oft schneller heraus, wo du Punkte gewonnen oder verloren hast.',
    [
      {
        id: 'anschluss',
        heading: 'Wann habe ich den Anschluss verloren?',
        text: 'Blättere zum früheren Spieltag oder öffne den Saisonverlauf und hebe den Führenden hervor. Wo gehen eure Linien auseinander? Vergleiche genau diese Spalten unter „Punkte pro Spieltag“. Nähern sich die Linien, hast du aufgeholt.',
      },
      {
        id: 'quote',
        heading: 'Ähnliche Trefferquote, weniger Punkte?',
        text: 'Öffne über die Rangliste beide Profile. Vergleiche zuerst die Anzahl der gewerteten Tipps, dann die exakten Treffer und Differenzen. Zwei Volltreffer bringen genauso viele Punkte wie vier richtige Tendenzen. Prüfe anschließend den Joker-Bonus.',
      },
      {
        id: 'joker',
        heading: 'Wer hat den Joker besser eingesetzt?',
        text: 'Marc hat häufiger mit dem Joker gepunktet. Nina hat sechs Ergebnisse genau getroffen und damit acht Bonuspunkte mehr geholt. Schau in der „Joker-Verteilung“ nach, welche Treffer hinter deiner Erfolgsquote stecken.',
        figure: 'comparison',
      },
      {
        id: 'heim',
        heading: 'Tippe ich oft auf Heimsieg?',
        text: 'Vergleiche den Heim-Anteil deines Profils mit dem Risikofaktor der Saison. Ein höherer Anteil zeigt eine Vorliebe für Heimsiege. Ob sich das gelohnt hat, siehst du erst beim Blick auf die Ergebnisse.',
      },
      {
        id: 'schnitt',
        heading: 'War mein Spieltag wirklich schlecht?',
        text: 'Vergleiche deine Punkte mit „Ø Punkte“ im selben Spieltag. Mit zwölf Punkten kannst du bei einem Schnitt von neun Boden gutmachen, selbst wenn du sonst mehr holst.',
      },
    ],
    ['saisonverlauf', 'spielerprofile', 'statistiken'],
    analysis,
  ),
  article(
    'neu',
    more,
    'Änderungen für die Tipprunde.',
    [
      {
        id: 'v620',
        heading: '13.12.2026 · Version 6.2.0',
        text: 'Unter „Hilfe & Spielregeln“ findest du die Anleitung und einen Punkterechner. Neue Mitspieler bekommen beim ersten Anmelden eine kurze Einführung. Fehler und Vorschläge kannst du direkt dem Spielleiter melden.',
      },
    ],
    ['erste-schritte', 'punkte', 'feedback'],
  ),
  article(
    'feedback',
    more,
    'Deine Nachricht geht mit deinem Spitznamen an die Spielleiter.',
    [
      {
        id: 'nachricht',
        heading: 'Was möchtest du mitteilen?',
        text: 'Bei einem Fehler helfen uns die Seite, der Spieltag und eine kurze Beschreibung, was du zuletzt gemacht hast. Lass Passwörter und andere vertrauliche Angaben weg.',
        figure: 'feedback',
      },
    ],
    ['faq', 'neu'],
  ),
]
const questions = [
  ['tippen#frist', 'Kann ich die Sonntagsspiele noch am Samstag tippen?'],
  ['tippen#speichern', 'Muss ich meine Tipps speichern?'],
  ['spieltag#sichtbar', 'Warum sehe ich die Tipps der anderen noch nicht?'],
  ['punkte#remis', 'Wieso bekomme ich für ein 1:1 beim 2:2 drei Punkte?'],
  ['spielerfarben#auswahl', 'Warum ist meine Farbe ausgegraut?'],
  ['statistiken#fehlend', 'Warum fehlt ein Spieltag in der Statistik?'],
  ['spieltag#korrektur', 'Warum hat sich mein Punktestand geändert?'],
  ['ranglisten#gleichstand', 'Warum gibt es nach zwei Ersten keinen zweiten Platz?'],
  ['joker#bonus', 'Warum ist der Bonus kleiner als die Joker-Punktzahl?'],
]
const faq = article(
  'faq',
  more,
  'Kurze Antworten zu Abgabe, Wertung und persönlichen Einstellungen.',
  questions.map(([target, heading]) => {
    const [slug, id] = target.split('#')
    const original = records.find((a) => a.slug === slug)!.sections.find((s) => s.id === id)!
    return { id: slug + '-' + id, heading, text: original.note ?? original.text, target }
  }),
  ['erste-schritte', 'punkte', 'feedback'],
)
export const articles = [...records.slice(0, -2), faq, ...records.slice(-2)]
const normalize = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss')
export function search(articles: Article[], query: string) {
  const words = normalize(query.trim()).split(/\s+/)
  return articles
    .flatMap((a) =>
      a.sections.flatMap((s) => {
        const title = normalize(a.title + ' ' + s.heading + ' ' + (s.keywords ?? ''))
        const content = normalize(
          [a.intro, s.text, s.note, s.steps?.join(' '), s.table?.flat().join(' ')].join(' '),
        )
        return words.every((w) => title.includes(w) || content.includes(w))
          ? [
              {
                title: a.title,
                heading: s.heading,
                text: s.text,
                href: '/hilfe/' + a.slug + '#' + s.id,
                weight: words.filter((w) => title.includes(w)).length,
              },
            ]
          : []
      }),
    )
    .sort((a, b) => b.weight - a.weight)
}
