export type Topic = {
  id: string
  title: string
  items: [question: string, answer: string][]
  link?: [href: string, label: string]
}

export const notes = {
  abgabefrist: 'Die Abgabefrist gilt für den gesamten Spieltag, also auch für die Spiele am Samstag und Sonntag. Den genauen Zeitpunkt findest du unter „Tippen“. Bis dahin kannst du deine Tipps beliebig oft ändern.',
  speichern: 'Die App speichert deinen Tipp automatisch, sobald du für beide Mannschaften die Tore eingetragen hast. Warte vor dem Verlassen der Seite auf die Bestätigung.',
  joker: 'An jedem Spieltag kannst du für eine Begegnung den Joker setzen. Damit verdoppeln sich deine Punkte für dieses Spiel. Für ein genaues Ergebnis bekommst du acht Punkte.',
  rangliste: 'Bei gleicher Punktzahl teilen sich die Mitspieler den Platz. Die Namen stehen dann in alphabetischer Reihenfolge. Sind zwei gemeinsam Erster, folgt Platz drei.',
  bundesliga: 'Sp steht für Spiele, S für Siege, U für Unentschieden und N für Niederlagen. Diff. ist die Tordifferenz, Pkt. sind die Punkte.',
  statistiken: 'Unter „Ø Punkte“ siehst du den Durchschnitt der Tipprunde. Der Rekord ist die höchste Punktzahl, die ein Mitspieler an einem einzelnen Spieltag erreicht hat.',
  risiko: 'Der Risikofaktor zeigt, wie oft die Runde auf Heimsieg, Auswärtssieg oder Unentschieden getippt hat.',
  bonus: 'Der Joker-Bonus gibt an, wie viele Punkte durch den Joker dazugekommen sind. Bei einem Volltreffer sind das vier der acht Punkte.',
}

export const tour = [
  ['Spieltag', 'Unter „Spieltag“ findest du die Begegnungen und Ergebnisse. Nach der Abgabefrist kannst du nachsehen, was die anderen getippt haben.'],
  ['Tippen', 'Trage unter „Tippen“ für beide Mannschaften die Tore ein. Deine Tipps werden automatisch gespeichert. Die Abgabefrist gilt für den ganzen Spieltag.'],
  ['Joker und Punkte', 'Für die richtige Tendenz gibt es zwei Punkte, für die richtige Tordifferenz drei und für das genaue Ergebnis vier. Mit dem Stern kannst du die Punkte für ein Spiel verdoppeln.'],
  ['Ranglisten und Statistiken', 'In der Rangliste kannst du zwischen Spieltag und Saison wechseln. Unter „Statistiken“ siehst du, wie sich deine Punktzahl im Laufe der Saison entwickelt hat.'],
]

const profile = 'Öffne „Konto verwalten“ und ändere deinen Spitznamen oder wähle eine freie Spielerfarbe. Dort kannst du auch deinen Lieblingsverein angeben. Speichere anschließend deine Änderungen.'
const draw = 'Auch für ein Unentschieden gibt es drei Punkte, wenn du das genaue Ergebnis verfehlt hast. Das ist beispielsweise der Fall, wenn du ein 1:1 getippt hast und das Spiel 2:2 endet.'
const move = 'Solange die Abgabefrist noch nicht abgelaufen ist, kannst du deinen Joker auch auf ein anderes Spiel setzen.'
const visibility = 'Sobald die Abgabefrist abgelaufen ist, kannst du unter „Spieltag“ die Tipps der anderen mit deinen vergleichen.'
const postponed = 'Wird ein Spiel innerhalb desselben Spieltags verschoben, bleibt dein Tipp für die Begegnung erhalten. Die Punkte zählen nach der Auswertung zum ursprünglichen Spieltag.'
const change = 'Wird ein Ergebnis korrigiert, berechnet die App die Punkte für das Spiel neu. Dadurch kann sich auch dein Platz in der Rangliste ändern.'
const missing = 'Ein Spieltag zählt für die Saisonstatistik, sobald die Abgabefrist vorbei ist und mindestens ein Tipp ausgewertet wurde. Auch ein Tipp mit null Punkten zählt.'
const forgotten = 'Für ein Spiel ohne vollständigen Tipp bekommst du keine Punkte. Die übrigen Tipps bleiben gültig.'

export const topics: Topic[] = [
  { id: 'start', title: 'Erste Schritte', items: [
    ['Wo finde ich mein Konto?', 'Auf dem Handy öffnest du das Menü über dein Profilbild oben links. Am Computer findest du dein Konto unten in der Seitenleiste.'],
    ['Wie richte ich mein Profil ein?', profile],
    ['Wie gebe ich meinen ersten Tipp ab?', 'Öffne „Tippen“. Die linke Zahl gehört zur Heimmannschaft, die rechte zur Gastmannschaft. Bei einem 2:0 trägst du also links die 2 und rechts die 0 ein.'],
  ], link: ['/tippen', 'Zum Tippschein'] },
  { id: 'abgabefrist', title: 'Tipps abgeben', items: [
    ['Bis wann kann ich tippen?', notes.abgabefrist],
    ['Kann ich die Sonntagsspiele noch am Samstag tippen?', 'Nur wenn die Abgabefrist noch läuft. Sie endet spätestens mit dem Anpfiff des ersten Spiels. Findet das erste Spiel am Freitag statt, musst du bis dahin auch die Sonntagsspiele getippt haben.'],
    ['Muss ich meine Tipps speichern?', notes.speichern],
    ['Kann ich bereits abgegebene Tipps ändern?', 'Ändere die Tore direkt unter „Tippen“. Nach Ablauf der Frist geht das nur, wenn der Spielleiter die Eingabe noch einmal freigibt. Dann steht dort „Nachträglich geöffnet“.'],
    ['Was passiert, wenn ich ein Spiel vergessen habe?', forgotten],
  ] },
  { id: 'punkte', title: 'Punktevergabe und Punkterechner', items: [
    ['Wie werden Punkte berechnet?', 'Für die richtige Tendenz gibt es zwei Punkte. Stimmt auch die Tordifferenz, sind es drei. Hast du das genaue Ergebnis getippt, bekommst du vier Punkte. Es zählt jeweils nur die höchste zutreffende Wertung.'],
    ['Wie werden Unentschieden gewertet?', draw],
  ] },
  { id: 'joker', title: 'Joker', items: [
    ['Was bringt mir der Joker?', notes.joker + ' Für die richtige Tordifferenz gibt es sechs Punkte, für die Tendenz vier. Liegst du daneben, bleibt es bei null Punkten.'],
    ['Wie setze ich den Joker?', 'Trage zuerst beide Torzahlen ein und wähle den Stern beim gewünschten Spiel. Mit „Joker entfernen“ nimmst du ihn wieder zurück. Du kannst auch ohne Joker tippen.'],
    ['Kann ich meinen Joker ändern?', move + ' Wähle dazu den Stern bei der anderen Begegnung.'],
  ] },
  { id: 'spieltag', title: 'Spieltag', items: [
    ['Wo sehe ich die Ergebnisse?', 'Unter „Spieltag“ siehst du die Anstoßzeiten. Laufende Spiele sind mit „Live“ gekennzeichnet. Die Punkte stehen erst fest, wenn das Endergebnis vorliegt und die App es abgerufen hat.'],
    ['Wann sehe ich die Tipps der anderen?', visibility],
    ['Was passiert, wenn ein Spiel verlegt wird?', postponed],
    ['Warum hat sich meine Punktzahl nachträglich geändert?', change],
  ] },
  { id: 'rangliste', title: 'Ranglisten', items: [
    ['Wer hat den Spieltag gewonnen?', 'Schalte in der Rangliste auf „Spieltag“. Oben steht, wer an diesem Spieltag die meisten Punkte gesammelt hat. Solange Ergebnisse ausstehen, kann sich die Reihenfolge noch ändern.'],
    ['Wie setzt sich die Gesamtwertung zusammen?', 'Unter „Saison“ werden die Punkte aller gewerteten Spieltage der Saison zusammengerechnet. Die Joker sind darin schon enthalten.'],
    ['Was passiert bei Punktgleichheit?', notes.rangliste],
  ] },
  { id: 'bundesliga', title: 'Bundesliga', items: [
    ['Was bedeuten die Abkürzungen?', notes.bundesliga + ' Unter „Tore“ stehen die erzielten Tore und die Gegentore. Auf dem Handy sind einige Spalten ausgeblendet.'],
    ['Welche Plätze sind farbig markiert?', 'Die Tabelle kennzeichnet Platz eins und die Plätze für die europäischen Wettbewerbe. Die Plätze zwei bis vier stehen für die Champions League, fünf und sechs für Europa und Conference League. Platz 16 ist der Relegationsplatz. Die letzten beiden Mannschaften steigen direkt ab.'],
  ] },
  { id: 'statistiken', title: 'Statistiken', items: [
    ['Was bedeuten Durchschnitt und Rekord?', notes.statistiken + ' In der Saisonansicht wird der Durchschnitt pro gewertetem Spieltag angegeben.'],
    ['Was bedeutet Risikofaktor?', notes.risiko],
    ['Wie lese ich die Verteilung?', 'Die Treffer-Verteilung zeigt, wie oft die Runde das Ergebnis, die Tordifferenz oder nur die Tendenz getroffen hat und wie viele Tipps danebenlagen. Für die Joker-Verteilung kannst du einen Mitspieler auswählen.'],
    ['Wie hoch ist der Joker-Bonus?', notes.bonus],
    ['Wie vergleiche ich die Mitspieler?', 'Im Saisonverlauf zeigt jede Linie den Punktestand nach dem jeweiligen Spieltag. Wähle einen Namen, um die Linie hervorzuheben. Unter „Punkte pro Spieltag“ sind die höchsten Einzelwerte umrahmt. Auf dem Handy kannst du die Tabelle seitlich verschieben.'],
    ['Warum fehlen einzelne Spieltage?', missing],
  ] },
  { id: 'tipps', title: 'Tipps zur Nutzung', items: [
    ['Wie komme ich zu einem früheren Spieltag?', 'Mit den Pfeilen neben der Spieltagsnummer kannst du durch die Spieltage blättern. Wechsle anschließend zu „Statistiken“, um die Auswertung des ausgewählten Spieltags zu sehen.'],
    ['Wie schaue ich mir ein Spielerprofil an?', 'Wähle in der Rangliste den Namen eines Mitspielers. Dein eigenes öffentliches Profil findest du auch im Kontomenü.'],
    ['Wie ändere ich die Darstellung?', 'Wähle in der Seitenleiste oder im Kontomenü „Hell“, „Dunkel“ oder „System“. Bei „System“ übernimmt die App die Einstellung deines Geräts.'],
  ], link: ['/profil', 'Konto verwalten'] },
  { id: 'smartphone', title: 'App auf dem Smartphone', items: [
    ['Wie lege ich die App auf dem Startbildschirm ab?', 'Öffne Kicktipp Deluxe im Browser und folge den Schritten für dein Gerät. Je nach Version können die Menüpunkte etwas anders heißen. Zum Tippen brauchst du eine Internetverbindung.'],
  ] },
  { id: 'faq', title: 'Häufige Fragen', items: [
    ['Bis wann kann ich tippen?', notes.abgabefrist],
    ['Kann ich die Sonntagsspiele noch am Samstag tippen?', 'Wenn am Freitag schon gespielt wurde, ist die reguläre Abgabefrist vorbei. Sie gilt für alle Spiele zusammen.'],
    ['Muss ich meine Tipps speichern?', notes.speichern],
    ['Kann ich bereits abgegebene Tipps ändern?', notes.abgabefrist],
    ['Was passiert, wenn ich ein Spiel vergessen habe?', forgotten],
    ['Kann ich meinen Joker nachträglich ändern?', move],
    ['Wann sehe ich die Tipps der anderen?', visibility],
    ['Warum bekomme ich für ein Unentschieden drei Punkte?', draw],
    ['Was passiert bei Punktgleichheit?', notes.rangliste],
    ['Warum hat sich meine Punktzahl nachträglich geändert?', change],
    ['Was passiert, wenn ein Spiel verlegt wird?', postponed],
    ['Warum fehlen in der Statistik einzelne Spieltage?', missing],
    ['Wie kann ich meinen Spitznamen oder meine Spielerfarbe ändern?', profile],
  ] },
  { id: 'neu', title: 'Was ist neu?', items: [
    ['13.12.2026 · Version 6.2.0', 'Unter „Hilfe & Spielregeln“ findest du die Anleitung und einen Punkterechner. Neue Mitspieler bekommen beim ersten Anmelden eine kurze Einführung. Fehler und Vorschläge kannst du direkt dem Spielleiter melden.'],
  ], link: ['#punkte', 'Zum Punkterechner'] },
  { id: 'feedback', title: 'Feedback & Fehler melden', items: [
    ['Was möchtest du dem Spielleiter mitteilen?', 'Bei einem Fehler hilft es, wenn du die Seite und gegebenenfalls den Spieltag angibst. Die Spielleiter sehen deine Nachricht mit deinem Spitznamen.'],
  ] },
]

export function matchesTopic(topic: Topic, query: string) {
  const text = [topic.title, ...topic.items.flat(), ...(topic.link ?? [])].join(' ').toLowerCase()
  return query.toLowerCase().trim().split(/\s+/).every(word => text.includes(word))
}
