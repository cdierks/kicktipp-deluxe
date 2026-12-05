import { notFound, redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { userTone } from '@/lib/user-tone'
import { getEvaluatedSeasonMatchdays } from '@/lib/matchday'
import type { LinePoint, QualitySlice } from './player-charts'
import { PlayerProfileView } from './player-profile-view'

const HIT_COLORS = {
  exact: 'var(--chart-hit-exact)',
  diff: 'var(--chart-hit-diff)',
  outcome: 'var(--chart-hit-outcome)',
  miss: 'var(--chart-miss)',
}

function normalizeHexColor(color: string | null | undefined) {
  if (!color) return null
  const value = color.trim()
  if (/^#[0-9a-f]{6}$/i.test(value)) return value
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
  }
  return null
}

function pct(value: number, total: number) {
  return total > 0 ? (value / total) * 100 : 0
}

export default async function SpielerPage({
  params,
}: {
  params: Promise<{ nickname: string }>
}) {
  const { nickname } = await params

  const session = await getSession()
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { nickname },
    select: { id: true, nickname: true, name: true, favoriteTeam: true, color: true },
  })
  if (!user) notFound()

  const isMe = session.user.id === user.id
  const playerColor = userTone(normalizeHexColor(user.color) ?? 'var(--color-neutral-500)', 'dark')

  const activeSeason = await prisma.season.findFirst({
    where: { active: true },
    select: { id: true, year: true },
  })

  let seasonTotal = 0
  let rank = 0
  let lineData: LinePoint[] = []
  let qualityData: QualitySlice[] = []
  let avgPerMatchday = 0
  let record: { points: number; matchdayNumber: number } | null = null
  let risk = { home: 0, away: 0, draw: 0 }
  let total = 0
  let hitRate = 0
  let exactPct = 0
  let jokerSummary = { used: 0, bonus: 0, exact: 0, diff: 0, outcome: 0, miss: 0 }

  if (activeSeason) {
    const now = new Date()
    const evaluatedMatchdays = await getEvaluatedSeasonMatchdays(activeSeason.id, now)
    const evaluatedMatchdayIds = evaluatedMatchdays.map((matchday) => matchday.id)
    const [seasonPointsAll, allSeasonTips, allEvaluatedMatchdays] = await Promise.all([
      prisma.tip.groupBy({
        by: ['userId'],
        where: {
          match: {
            matchdayId: { in: evaluatedMatchdayIds },
          },
          points: { not: null },
        },
        _sum: { points: true },
        orderBy: { _sum: { points: 'desc' } },
      }),
      prisma.tip.findMany({
        where: {
          userId: user.id,
          // Public profiles use the same effective deadline as the dashboard.
          match: { matchdayId: { in: evaluatedMatchdayIds } },
          points: { not: null },
        },
        select: {
          homeScore: true,
          awayScore: true,
          points: true,
          isJoker: true,
          match: { select: { matchdayId: true } },
        },
      }),
      prisma.matchday.findMany({
        where: {
          id: { in: evaluatedMatchdayIds },
        },
        orderBy: { matchdayNumber: 'asc' },
        select: { id: true, matchdayNumber: true },
      }),
    ])

    const myEntry = seasonPointsAll.find((e) => e.userId === user.id)
    seasonTotal = myEntry?._sum.points ?? 0
    if (evaluatedMatchdayIds.length > 0) {
      rank = 1 + seasonPointsAll.filter(entry => (entry._sum.points ?? 0) > seasonTotal).length
    }

    let exact = 0
    let diff = 0
    let outcome = 0
    let miss = 0
    let home = 0
    let away = 0
    let draw = 0

    const pointsByMatchdayId: Record<string, number> = {}

    for (const t of allSeasonTips) {
      const points = t.points ?? 0

      if (t.isJoker) {
        jokerSummary.used += 1
        if (points === 8) {
          jokerSummary.exact += 1
          jokerSummary.bonus += 4
        } else if (points === 6) {
          jokerSummary.diff += 1
          jokerSummary.bonus += 3
        } else if (points === 4) {
          jokerSummary.outcome += 1
          jokerSummary.bonus += 2
        } else {
          jokerSummary.miss += 1
        }
      }

      const basePoints = t.isJoker && points > 0 ? points / 2 : points
      if (basePoints === 4) exact += 1
      else if (basePoints === 3) diff += 1
      else if (basePoints === 2) outcome += 1
      else miss += 1

      const scoreDelta = t.homeScore - t.awayScore
      if (scoreDelta > 0) home += 1
      else if (scoreDelta < 0) away += 1
      else draw += 1

      const mdId = t.match.matchdayId
      pointsByMatchdayId[mdId] = (pointsByMatchdayId[mdId] ?? 0) + points
    }

    total = allSeasonTips.length
    hitRate = total > 0 ? Math.round(((exact + diff + outcome) / total) * 100) : 0
    exactPct = pct(exact, total)

    if (total > 0) {
      qualityData = [
        { name: 'Exakt (4P)', value: exact, pct: pct(exact, total), color: HIT_COLORS.exact },
        { name: 'Differenz (3P)', value: diff, pct: pct(diff, total), color: HIT_COLORS.diff },
        { name: 'Tendenz (2P)', value: outcome, pct: pct(outcome, total), color: HIT_COLORS.outcome },
        { name: 'Falsch (0P)', value: miss, pct: pct(miss, total), color: HIT_COLORS.miss },
      ]
    }

    const riskTotal = home + away + draw
    if (riskTotal > 0) {
      risk = {
        home: Math.round((home / riskTotal) * 100),
        away: Math.round((away / riskTotal) * 100),
        draw: Math.round((draw / riskTotal) * 100),
      }
    }

    for (const md of allEvaluatedMatchdays) {
      const pts = pointsByMatchdayId[md.id] ?? 0
      if (!record || pts > record.points) {
        record = { points: pts, matchdayNumber: md.matchdayNumber }
      }
    }

    avgPerMatchday =
      allEvaluatedMatchdays.length > 0
        ? Math.round((seasonTotal / allEvaluatedMatchdays.length) * 10) / 10
        : 0

    let cumulative = 0
    lineData = allEvaluatedMatchdays.map((md) => {
      cumulative += pointsByMatchdayId[md.id] ?? 0
      return { st: `ST ${md.matchdayNumber}`, cumulative, points: pointsByMatchdayId[md.id] ?? 0 }
    })
  }

  return <PlayerProfileView user={user} isMe={isMe} seasonYear={activeSeason?.year ?? null}
    seasonTotal={seasonTotal} rank={rank} lineData={lineData} qualityData={qualityData}
    playerColor={playerColor} avgPerMatchday={avgPerMatchday} record={record} risk={risk}
    total={total} hitRate={hitRate} exactPct={exactPct} jokerSummary={jokerSummary} />
}
