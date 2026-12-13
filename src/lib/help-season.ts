import { calculatePoints } from './points'
import { CLUBS } from './clubs'

export const palette = [
  'Blau #2b7fff',
  'Amber #fe9a00',
  'Lila #ad46ff',
  'Cyan #00b8db',
  'Pink #f6339a',
  'Effzeh #E20613',
  'Emerald #00bc7d',
  'Borussia #FDE100',
  'Indigo #615fff',
  'Limette #7ccf00',
].map((item) => {
  const [label, hex] = item.split(' ')
  return { label, hex }
})
export const participants = ['Alex', 'Jonas', 'Lena', 'Marc', 'Nina', 'David', 'Sophie', 'Ben'].map(
  (nickname, i) => ({
    nickname,
    userId: 'demo-' + nickname,
    color: i === 7 ? null : palette[i].hex,
    isCurrentUser: i === 0,
    favoriteTeam: [
      'Borussia Dortmund',
      'SV Werder Bremen',
      'SC Freiburg',
      'Eintracht Frankfurt',
      'VfB Stuttgart',
      '1. FC Köln',
      'FC Bayern München',
      null,
    ][i],
  }),
)
// Desired daily totals. The score for each prediction is always recomputed below.
const targets = [
  [17, 13, 16, 14, 12, 17, 14, 16, 15, 12, 19, 16],
  [13, 17, 15, 16, 15, 16, 13, 21, 17, 17, 13, 11],
  [15, 14, 17, 14, 16, 15, 15, 13, 14, 16, 13, 15],
  [11, 14, 13, 12, 14, 12, 13, 18, 14, 10, 12, 11],
  [14, 15, 12, 16, 14, 16, 12, 12, 14, 15, 12, 13],
  [8, 18, 11, 17, 6, 12, 18, 9, 16, 8, 15, 10],
  [11, 12, 14, 11, 13, 13, 11, 21, 10, 11, 12, 15],
  [9, 13, 10, 14, 13, 10, 14, 11, 10, 14, 12, 10],
]
const results = [
  [3, 1],
  [2, 1],
  [2, 2],
  [0, 1],
  [1, 0],
  [1, 1],
  [0, 2],
  [3, 2],
  [1, 3],
]
// Keep fixtures stable when the club list is updated for a later season.
const teams = [
  '1. FC Köln',
  '1. FC Union Berlin',
  '1. FSV Mainz 05',
  'Bayer 04 Leverkusen',
  'Borussia Dortmund',
  'Borussia Mönchengladbach',
  'Eintracht Frankfurt',
  'FC Augsburg',
  'FC Bayern München',
  'FC Schalke 04',
  'Hamburger SV',
  'RB Leipzig',
  'SC Freiburg',
  'SC Paderborn 07',
  'SV 07 Elversberg',
  'SV Werder Bremen',
  'TSG Hoffenheim',
  'VfB Stuttgart',
]
export const phases = [
  'Vor der Frist',
  'Kurz vor Abgabe',
  'Frist vorbei',
  'Live',
  'Abpfiff',
  'Nachträglich geöffnet',
  'Nachholspiel',
] as const
export function sampleDay(day: number, phase = 4) {
  const circle = [teams[0], ...teams.slice(day), ...teams.slice(1, day)]
  const matches = results.map((_, i) => {
    const index = (i + day - 13 + 18) % 9
    const [home, away] = results[index]
    const pair = [circle[i], circle[17 - i]]
    if ((day + i) % 2 === 0) pair.reverse()
    const status =
      phase === 4 || (phase === 6 && i !== 1) || (phase === 3 && i === 0)
        ? 'COMPLETED'
        : phase === 3 && i === 1
          ? 'LIVE'
          : 'SCHEDULED'
    return { id: 'demo-' + day + '-' + i, homeTeam: pair[0], awayTeam: pair[1], home, away, status, index }
  })
  if (day === 14) return { day, matches, tips: [] }
  const tips = participants.flatMap(({ userId }, p) => {
    let joker =
      ((p === 3 || p === 4) && day > 10) || (phase === 1 && p === 0)
        ? -1
        : day === 13 && p === 0
          ? 1
          : (p * 2 + day) % 9
    const jokerTier =
      p === 3 ? (day <= 8 ? 2 : 0) : p === 4 ? (day <= 6 ? 4 : 0) : [0, 2, 3, 4][(p + day) % 4]
    if (joker >= 0 && matches[joker].home === matches[joker].away) joker = (joker + 1) % 9
    const tiers = matches.map(() => 0)
    if (joker >= 0) tiers[joker] = jokerTier
    let rest = (targets[p][day - 1] ?? 15) - (joker >= 0 ? 2 * jokerTier : 0)
    // Prefer different kinds of hits, leaving enough games for the remaining points.
    const slots = matches.map((_, i) => (i + day * 5 + p * 4) % 9).filter((i) => i !== joker)
    for (const [k, i] of slots.entries()) {
      if (!rest) break
      const options =
        p === 3
          ? [2, 3, 4]
          : [
              [4, 3, 2],
              [3, 2, 4],
              [2, 4, 3],
            ][(p + day + k) % 3]
      const amount = options.find(
        (n) =>
          rest >= n &&
          rest - n !== 1 &&
          rest - n <= 4 * (slots.length - k - 1) &&
          !(n === 2 && matches[i].home === matches[i].away),
      )
      if (amount) {
        tiers[i] = amount
        rest -= amount
      }
    }
    return matches.flatMap(({ home, away, id }, i) => {
      if (phase === 1 && p === 0 && i === 1) return []
      const sign = Math.sign(home - away)
      const tier = tiers[i]
      const [homeScore, awayScore] =
        day === 13 && p === 0 && i < 2
          ? [2, 1]
          : tier === 4
            ? [home, away]
            : tier === 3
              ? Math.min(home, away) > 0
                ? [home - 1, away - 1]
                : [home + 1, away + 1]
              : tier === 2
                ? Math.abs(home - away) === 1
                  ? [1 + sign, 1 - sign]
                  : [Number(sign > 0), Number(sign < 0)]
                : sign === 0
                  ? [2, 1]
                  : p % 2
                    ? [1, 1]
                    : [Number(sign < 0), Number(sign > 0)]
      const isJoker = i === joker
      return [
        {
          userId,
          matchId: id,
          homeScore,
          awayScore,
          isJoker,
          points: calculatePoints(homeScore, awayScore, home, away, isJoker),
        },
      ]
    })
  })
  return { day, matches, tips }
}
export const season = Array.from({ length: 12 }, (_, i) => sampleDay(i + 1))
export function standings(day = 12) {
  return participants.map((player) => {
    const daily = season
      .slice(0, day)
      .map((d) => d.tips.reduce((n, t) => n + (t.userId === player.userId ? t.points : 0), 0))
    return { ...player, daily, matchdayPoints: daily.at(-1)!, seasonPoints: daily.reduce((a, b) => a + b, 0) }
  })
}
export function exampleLeague() {
  const matches = season.flatMap((d) => d.matches)
  return teams
    .map((teamName, i) => {
      const club = CLUBS.find((c) => c.name === teamName)
      const games = matches
        .filter((m) => [m.homeTeam, m.awayTeam].includes(teamName))
        .map((m) => (m.homeTeam === teamName ? [m.home, m.away] : [m.away, m.home]))
      const won = games.filter(([h, a]) => h > a).length,
        draw = games.filter(([h, a]) => h === a).length
      const goals = games.reduce((s, [h]) => s + h, 0),
        opponentGoals = games.reduce((s, [, a]) => s + a, 0)
      return {
        teamName,
        teamInfoId: i + 1,
        shortName: club?.shortName ?? teamName,
        teamIconUrl: club?.iconUrl ?? '',
        won,
        draw,
        lost: games.length - won - draw,
        points: 3 * won + draw,
        goals,
        opponentGoals,
        goalDiff: goals - opponentGoals,
      }
    })
    .sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff || b.goals - a.goals)
}
export function quality(id?: string, joker = false) {
  const tips = season.flatMap((d) => d.tips).filter((t) => (!id || id === t.userId) && (!joker || t.isJoker))
  return [4, 3, 2, 0].map((score, i) => {
    const value = tips.filter((t) => t.points === (t.isJoker ? 2 : 1) * score).length
    return {
      name: ['Exakt', 'Differenz', 'Tendenz', 'Daneben'][i],
      value,
      pct: (value / tips.length) * 100,
      color: [
        'var(--chart-hit-exact)',
        'var(--chart-hit-diff)',
        'var(--chart-hit-outcome)',
        'var(--chart-miss)',
      ][i],
    }
  })
}
