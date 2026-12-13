export const titles = {
  'erste-schritte': 'Die erste Tipprunde',
  smartphone: 'Kicktipp auf dem Smartphone',
  tippen: 'Tipps abgeben und ändern',
  punkte: 'Punktevergabe und Punkterechner',
  joker: 'Den Joker einsetzen',
  spieltag: 'Den Spieltag verfolgen',
  ranglisten: 'Ranglisten verstehen',
  bundesliga: 'Die Bundesliga-Tabelle',
  statistiken: 'Statistiken lesen',
  saisonverlauf: 'Den Saisonverlauf analysieren',
  spielerprofile: 'Spielerprofile verstehen',
  konto: 'Konto verwalten',
  spielerfarben: 'Spielerfarben',
  tippstrategien: 'Strategien beim Tippen',
  'statistik-tipps': 'Mehr aus den Statistiken herausholen',
  faq: 'Häufige Fragen',
  neu: 'Was ist neu?',
  feedback: 'Feedback & Fehler melden',
}
export type Slug = keyof typeof titles
export const legacy: Record<string, Slug> = {
  start: 'erste-schritte',
  abgabefrist: 'tippen',
  punkte: 'punkte',
  joker: 'joker',
  spieltag: 'spieltag',
  rangliste: 'ranglisten',
  bundesliga: 'bundesliga',
  statistiken: 'statistiken',
  tipps: 'statistik-tipps',
  smartphone: 'smartphone',
  faq: 'faq',
  neu: 'neu',
  feedback: 'feedback',
}
export const notes = {
  farbe:
    'An deiner Farbe erkennst du deinen Avatar, deinen Balken in der Rangliste und deine Linie im Saisonverlauf. Jede Farbe ist nur einmal verfügbar.',
  bilanz:
    'Solange noch Ergebnisse fehlen, ist die Bilanz ein Zwischenstand. Abgerechnet wird mit den übermittelten Endergebnissen.',
  verlauf:
    'Jeder Punkt auf der Linie zeigt die Summe bis zu diesem Spieltag. Wähle einen Namen, um eine Linie hervorzuheben.',
  treffer:
    'Die Verteilung zählt jeden gewerteten Tipp einmal. Ein Volltreffer mit Joker zählt als ein exaktes Ergebnis.',
  quote:
    'Die Trefferquote zählt alle Tipps mit Punkten. Die Exaktquote zählt nur die genau getroffenen Ergebnisse.',
  erfolg:
    'Erfolg ist der Anteil gewerteter Joker, die Punkte gebracht haben. Der Bonus zählt die zusätzlichen Punkte.',
  abgabefrist:
    'Die Abgabefrist gilt für den gesamten Spieltag, also auch für die Spiele am Samstag und Sonntag. Den genauen Zeitpunkt findest du unter „Tippen“. Bis dahin kannst du deine Tipps beliebig oft ändern.',
  speichern:
    'Die App speichert deinen Tipp automatisch, sobald du für beide Mannschaften die Tore eingetragen hast. Warte vor dem Verlassen der Seite auf die Bestätigung.',
  joker:
    'An jedem Spieltag kannst du für eine Begegnung den Joker setzen. Damit verdoppeln sich deine Punkte für dieses Spiel. Für ein genaues Ergebnis bekommst du acht Punkte.',
  rangliste:
    'Bei gleicher Punktzahl teilen sich die Mitspieler den Platz. Die Namen stehen dann in alphabetischer Reihenfolge. Sind zwei gemeinsam Erster, folgt Platz drei.',
  bundesliga:
    'Sp steht für Spiele, S für Siege, U für Unentschieden und N für Niederlagen. Diff. ist die Tordifferenz, Pkt. sind die Punkte.',
  statistiken:
    'Unter „Ø Punkte“ siehst du den Durchschnitt der Tipprunde. Der Rekord ist die höchste Punktzahl, die ein Mitspieler an einem einzelnen Spieltag erreicht hat.',
  risiko:
    'Der Risikofaktor zeigt, wie oft die Runde auf Heimsieg, Auswärtssieg oder Unentschieden getippt hat.',
  bonus:
    'Der Joker-Bonus gibt an, wie viele Punkte durch den Joker dazugekommen sind. Bei einem Volltreffer sind das vier der acht Punkte.',
}

export const tour = [
  [
    'Spieltag',
    'Unter „Spieltag“ findest du die Begegnungen und Ergebnisse. Nach der Abgabefrist kannst du nachsehen, was die anderen getippt haben.',
  ],
  [
    'Tippen',
    'Trage unter „Tippen“ für beide Mannschaften die Tore ein. Deine Tipps werden automatisch gespeichert. Die Abgabefrist gilt für den ganzen Spieltag.',
  ],
  [
    'Joker und Punkte',
    'Für die richtige Tendenz gibt es zwei Punkte, für die richtige Tordifferenz drei und für das genaue Ergebnis vier. Mit dem Stern kannst du die Punkte für ein Spiel verdoppeln.',
  ],
  [
    'Ranglisten und Statistiken',
    'In der Rangliste kannst du zwischen Spieltag und Saison wechseln. Unter „Statistiken“ siehst du, wie sich deine Punktzahl im Laufe der Saison entwickelt hat.',
  ],
]

export const destinations = {
  abgabefrist: 'tippen#frist',
  speichern: 'tippen#speichern',
  joker: 'joker#setzen',
  rangliste: 'ranglisten#gleichstand',
  bundesliga: 'bundesliga#legende',
  statistiken: 'statistiken#werte',
  risiko: 'statistiken#risiko',
  bonus: 'statistiken#joker',
  farbe: 'spielerfarben#auswahl',
  bilanz: 'spieltag#bilanz',
  verlauf: 'saisonverlauf#linien',
  treffer: 'statistiken#treffer',
  quote: 'spielerprofile#qualitaet',
  erfolg: 'spielerprofile#joker',
} satisfies Record<keyof typeof notes, `${Slug}#${string}`>
export function dashboardOrigin(path: string | undefined) {
  return path &&
    /^\/dashboard(?:\/(?:[1-9]|[12]\d|3[0-4]))?(?:\?ansicht=(?:statistiken|bundesliga|spieltag))?$/.test(path)
    ? path
    : undefined
}
