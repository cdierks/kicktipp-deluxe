'use client'

import { HelpHint } from '@/components/help-hint'
import { useMemo, useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { listStagger, panelEnter } from '@/lib/motion'
import Link from 'next/link'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip } from '@/components/ui/chart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { userTone } from '@/lib/user-tone'
import { HeroPanel, PlayerAvatar } from '@/components/design-primitives'
import type { CSSProperties } from 'react'
import { layoutEndLabels } from '@/lib/chart-labels'
import { formatDecimal, formatPercent } from '@/lib/number-format'
import './stats-charts.css'
import { DistributionChart } from '@/components/distribution-chart'
import { IconChartBar, IconTrophy, IconScale, IconPokerChip } from '@/components/app-icons'

/* ── Exported types (used in page.tsx) ── */

export interface SeasonTipEntry {
  userId: string
  homeScore: number
  awayScore: number
  points: number | null
  isJoker: boolean
}

export interface SeasonMatchdayStat {
  matchdayNumber: number
  pointsPerUser: Record<string, number>
  tips: SeasonTipEntry[]
}

/* ── Internal types ── */

interface Match {
  id: string
  homeTeam: string
  awayTeam: string
  homeScore: number | null
  awayScore: number | null
  matchDate: Date
  status: string
}

interface Matchday {
  id: string
  matchdayNumber: number
  status: string
  tippDeadline: Date
  season: { year: string }
  matches: Match[]
}

interface User {
  id: string
  nickname: string
  favoriteTeam: string | null
  color: string | null
}

interface TipEntry {
  homeScore: number
  awayScore: number
  points: number | null
  isJoker: boolean
}

interface Props {
  matchday: Matchday
  matchdayUnlocked: boolean
  users: User[]
  tipIndex: Record<string, Record<string, TipEntry>>
  matchdayPointsMap: Record<string, number>
  seasonPointsMap: Record<string, number>
  seasonStats: SeasonMatchdayStat[]
  currentUserId: string
}

/* ── Constants ── */

// For accounts without a selected palette color, generate a stable display hue.
function fallbackUserColor(index: number): string {
  return `hsl(${(index * 137.508 + 195) % 360} 65% 48%)`
}

const HIT_COLORS = {
  exact:   'var(--chart-hit-exact)',
  diff:    'var(--chart-hit-diff)',
  outcome: 'var(--chart-hit-outcome)',
  miss:    'var(--chart-miss)',
}

const JOKER_COLORS = {
  fail: 'var(--chart-miss)',
  outcome: HIT_COLORS.outcome,
  diff: HIT_COLORS.diff,
  exact: HIT_COLORS.exact,
}

const LINE_PATTERNS = [undefined, '7 3', '2 3', '9 3 2 3', '5 2 1 2'] as const

const TICK_STYLE = {
  fontSize: 12,
  fill: 'var(--muted-foreground)',
  fontFamily: 'var(--font-sans)',
} as const

/* ── Helper functions (module-level, no closure over component state) ── */

function computeRiskFactor(tips: Array<{ homeScore: number; awayScore: number }>) {
  let home = 0, away = 0, draw = 0
  for (const t of tips) {
    const d = t.homeScore - t.awayScore
    if (d > 0) home++; else if (d < 0) away++; else draw++
  }
  const total = home + away + draw
  if (!total) return { home: 0, away: 0, draw: 0 }
  return {
    home: Math.round((home / total) * 100),
    away: Math.round((away / total) * 100),
    draw: Math.round((draw / total) * 100),
  }
}

function buildPieData(
  accuracy: Array<{ exact: number; diff: number; outcome: number; miss: number }>,
) {
  const t = accuracy.reduce(
    (a, r) => ({
      exact: a.exact + r.exact,
      diff: a.diff + r.diff,
      outcome: a.outcome + r.outcome,
      miss: a.miss + r.miss,
    }),
    { exact: 0, diff: 0, outcome: 0, miss: 0 },
  )
  const total = t.exact + t.diff + t.outcome + t.miss
  if (!total) return []
  return [
    { name: 'Exakt (4P)',     value: t.exact,   pct: (t.exact / total) * 100,   color: HIT_COLORS.exact },
    { name: 'Differenz (3P)', value: t.diff,    pct: (t.diff / total) * 100,    color: HIT_COLORS.diff },
    { name: 'Tendenz (2P)',   value: t.outcome, pct: (t.outcome / total) * 100, color: HIT_COLORS.outcome },
    { name: 'Falsch (0P)',    value: t.miss,    pct: (t.miss / total) * 100,    color: HIT_COLORS.miss },
  ]
}

function buildJokerBreakdownData({
  miss,
  outcome,
  diff,
  exact,
}: {
  miss: number
  outcome: number
  diff: number
  exact: number
}) {
  const total = miss + outcome + diff + exact
  if (!total) return []
  return [
    { key: 'miss', name: 'Erfolglos (0P)', value: miss, pct: (miss / total) * 100, color: JOKER_COLORS.fail },
    { key: 'outcome', name: 'Tendenz (4P)', value: outcome, pct: (outcome / total) * 100, color: JOKER_COLORS.outcome },
    { key: 'diff', name: 'Differenz (6P)', value: diff, pct: (diff / total) * 100, color: JOKER_COLORS.diff },
    { key: 'exact', name: 'Exakt (8P)', value: exact, pct: (exact / total) * 100, color: JOKER_COLORS.exact },
  ]
}

function buildLineData(seasonStats: SeasonMatchdayStat[], users: User[]) {
  const running: Record<string, number> = {}
  return seasonStats.map((md) => {
    const entry: Record<string, number | string> = { st: `ST ${md.matchdayNumber}` }
    for (const u of users) {
      running[u.id] = (running[u.id] ?? 0) + (md.pointsPerUser[u.id] ?? 0)
      entry[u.id] = running[u.id]
    }
    return entry
  })
}

function getAccuracyBucket(points: number | null, isJoker: boolean) {
  if (points === null) return null
  const basePoints = isJoker && points > 0 ? points / 2 : points
  if (basePoints === 4) return 'exact'
  if (basePoints === 3) return 'diff'
  if (basePoints === 2) return 'outcome'
  return 'miss'
}

function getBasePoints(points: number | null, isJoker: boolean) {
  if (points === null) return 0
  return isJoker && points > 0 ? points / 2 : points
}

/* ── Sub-components (module-level to prevent remounting on parent re-render) ── */

function CountUp({ to, duration = 900 }: { to: number; duration?: number }) {
  const [val, setVal] = useState(0)
  const shouldReduce = useReducedMotion()
  useEffect(() => {
    if (shouldReduce) { setVal(to); return }
    const start = Date.now()
    let frameId = 0
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1)
      setVal(Math.round((1 - (1 - p) ** 3) * to * 10) / 10)
      if (p < 1) frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [to, duration, shouldReduce])
  return <>{formatDecimal(val)}</>
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon?: React.ReactNode
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="surface flex h-full flex-col overflow-hidden rounded-xl px-4 py-3">
      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
        <span className="flex size-5 shrink-0 items-center justify-center">
          {icon}
        </span>
        <p className="text-xs font-medium">{label}{label === "Ø Punkte" && <HelpHint name="statistiken" label="Durchschnitt und Rekord" />}</p>
      </div>
      <div className="flex flex-1 flex-col">
        <p className="text-2xl font-bold leading-none text-foreground">
        {typeof value === 'number' ? <CountUp to={value} /> : value}
        </p>
        {sub && <p className="mt-auto pt-3 text-xs font-medium text-muted-foreground truncate">{sub}</p>}
      </div>
    </div>
  )
}

// Recharts clones the `content` element and injects { active, payload, label } — userMap is forwarded via props
function ChartTooltipContent({
  active,
  payload,
  label,
  userMap,
}: {
  active?: boolean
  payload?: Array<{ name: string; color: string; value: number }>
  label?: string
  userMap: Map<string, string>
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="max-w-[min(20rem,80vw)] rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground font-sans">
      {label && (
        <p className="mb-1 font-semibold">{label}</p>
      )}
      {[...payload].sort((a, b) => b.value - a.value).map((e) => (
        <div key={e.name} className="flex items-center gap-2 py-1">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: e.color }} />
          <span className="min-w-0 break-words">{userMap.get(e.name) ?? e.name}</span>
          <span className="ml-auto font-semibold">{e.value} P</span>
        </div>
      ))}
    </div>
  )
}

function AccessibleSeriesTable({
  caption,
  data,
  users,
}: {
  caption: string
  data: Array<Record<string, number | string>>
  users: User[]
}) {
  return (
    <details className="mt-3 text-sm"><summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:outline-2 focus-visible:outline-ring">Alle Werte als Tabelle</summary><div className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-ring" role="region" aria-label={caption} tabIndex={0}><table className="w-full text-left text-xs tabular-nums [&_th]:whitespace-nowrap [&_th]:p-3 [&_td]:p-3 [&_tbody_tr]:border-t [&_tbody_tr]:border-border">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Spieltag</th>
          {users.map((user) => <th key={user.id} scope="col">{user.nickname}</th>)}
        </tr>
      </thead>
      <tbody>
        {data.map((entry) => (
          <tr key={String(entry.st)}>
            <th scope="row">{entry.st}</th>
            {users.map((user) => <td key={user.id}>{entry[user.id] ?? 0}</td>)}
          </tr>
        ))}
      </tbody>
    </table></div></details>
  )
}

/* ── Main component ── */

export function StatsTab({
  matchday,
  matchdayUnlocked,
  users,
  tipIndex,
  matchdayPointsMap,
  seasonPointsMap,
  seasonStats,
  currentUserId,
}: Props) {
  const [view, setView] = useState<'spieltag' | 'saison'>(
    matchdayUnlocked ? 'spieltag' : 'saison',
  )
  const [selectedJokerUserId, setSelectedJokerUserId] = useState(currentUserId)
  const [focusedUserId, setFocusedUserId] = useState<string | null>(null)
  const shouldReduce = useReducedMotion()
  const chartRef = useRef<HTMLDivElement>(null)
  const [wideChart, setWideChart] = useState(false)

  useEffect(() => {
    const element = chartRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWideChart(entry.contentRect.width >= 600))
    observer.observe(element)
    return () => observer.disconnect()
  }, [view, seasonStats.length])

  useEffect(() => {
    if (!matchdayUnlocked) setView('saison')
  }, [matchdayUnlocked, matchday.id])

  const userColorMap = useMemo(
    () => new Map(users.map((u, i) => [u.id, userTone(u.color ?? fallbackUserColor(i), 'dark')])),
    [users],
  )

  // O(1) lookups for chart formatters
  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u.nickname])), [users])

  // Tooltip element — stable reference since ChartTooltipContent is module-level and userMap is memoized
  const tooltipContent = useMemo(() => <ChartTooltipContent userMap={userMap} />, [userMap])

  /* ── Spieltag-scope calculations ── */
  const matchdayAccuracy = useMemo(() => users.map((u) => {
    let exact = 0, diff = 0, outcome = 0, miss = 0
    for (const match of matchday.matches) {
      const tip = tipIndex[match.id]?.[u.id]
      if (!tip || tip.points === null) continue
      const bucket = getAccuracyBucket(tip.points, tip.isJoker)
      if (bucket === 'exact') exact++
      else if (bucket === 'diff') diff++
      else if (bucket === 'outcome') outcome++
      else miss++
    }
    return { user: u, exact, diff, outcome, miss }
  }), [users, matchday.matches, tipIndex])

  const mdKpis = useMemo(() => {
    const tippingUsers = users.filter((u) => matchdayPointsMap[u.id] !== undefined)
    const avg =
      tippingUsers.length > 0
        ? Math.round(
            (tippingUsers.reduce((s, u) => s + (matchdayPointsMap[u.id] ?? 0), 0) /
              tippingUsers.length) * 10,
          ) / 10
        : 0
    const best = users.reduce<{ nickname: string; points: number } | null>((b, u) => {
      const pts = matchdayPointsMap[u.id] ?? 0
      return !b || pts > b.points ? { nickname: u.nickname, points: pts } : b
    }, null)
    const risk = computeRiskFactor(
      matchday.matches.flatMap((m) =>
        users.map((u) => tipIndex[m.id]?.[u.id]).filter(Boolean) as TipEntry[],
      ),
    )
    return { avg, best, risk }
  }, [users, matchday.matches, tipIndex, matchdayPointsMap])

  const matchdayJokers = useMemo(() => {
    const byUser = Object.fromEntries(
      users.map((u) => [u.id, { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 }]),
    ) as Record<string, { used: number; hit: number; bonus: number; miss: number; outcome: number; diff: number; exact: number }>

    for (const match of matchday.matches) {
      for (const u of users) {
        const tip = tipIndex[match.id]?.[u.id]
        if (!tip?.isJoker || tip.points === null) continue
        const basePoints = getBasePoints(tip.points, tip.isJoker)
        byUser[u.id].used += 1
        if (tip.points === 8) byUser[u.id].exact += 1
        else if (tip.points === 6) byUser[u.id].diff += 1
        else if (tip.points === 4) byUser[u.id].outcome += 1
        else byUser[u.id].miss += 1
        if (basePoints > 0) byUser[u.id].hit += 1
        byUser[u.id].bonus += Math.max(0, (tip.points ?? 0) - basePoints)
      }
    }

    const summary = Object.values(byUser).reduce(
      (acc, entry) => ({
        used: acc.used + entry.used,
        hit: acc.hit + entry.hit,
        bonus: acc.bonus + entry.bonus,
        miss: acc.miss + entry.miss,
        outcome: acc.outcome + entry.outcome,
        diff: acc.diff + entry.diff,
        exact: acc.exact + entry.exact,
      }),
      { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 },
    )

    return { byUser, summary }
  }, [users, matchday.matches, tipIndex])

  /* ── Saison-scope calculations (memoized independently of view) ── */
  const seasonData = useMemo(() => {
    const accuracy = users.map((u) => {
      let exact = 0, diff = 0, outcome = 0, miss = 0
      for (const md of seasonStats) {
        for (const tip of md.tips) {
          if (tip.userId !== u.id || tip.points === null) continue
          const bucket = getAccuracyBucket(tip.points, tip.isJoker)
          if (bucket === 'exact') exact++
          else if (bucket === 'diff') diff++
          else if (bucket === 'outcome') outcome++
          else miss++
        }
      }
      return { user: u, exact, diff, outcome, miss }
    })

    const completedCount = seasonStats.length
    const snTippingUsers = users.filter((u) => seasonPointsMap[u.id] !== undefined)
    const avg =
      snTippingUsers.length > 0 && completedCount > 0
        ? Math.round(
            (snTippingUsers.reduce((s, u) => s + (seasonPointsMap[u.id] ?? 0), 0) /
              snTippingUsers.length / completedCount) * 10,
          ) / 10
        : 0

    let record: { nickname: string; points: number; matchdayNumber: number } | null = null
    for (const md of seasonStats) {
      for (const u of users) {
        const pts = md.pointsPerUser[u.id] ?? 0
        if (!record || pts > record.points)
          record = { nickname: u.nickname, points: pts, matchdayNumber: md.matchdayNumber }
      }
    }

    const risk = computeRiskFactor(seasonStats.flatMap((md) => md.tips))

    const last3 = seasonStats.slice(-3)
    const prev3 = seasonStats.slice(-6, -3)
    const formkurve: Record<string, { sum: number; trend: 'up' | 'down' | 'flat' }> = {}
    for (const u of users) {
      const recent = last3.reduce((s, md) => s + (md.pointsPerUser[u.id] ?? 0), 0)
      const prior = prev3.reduce((s, md) => s + (md.pointsPerUser[u.id] ?? 0), 0)
      formkurve[u.id] = {
        sum: recent,
        trend: recent > prior ? 'up' : recent < prior ? 'down' : 'flat',
      }
    }

    const lineData = buildLineData(seasonStats, users)
    const barData = seasonStats.map((md) => {
      const entry: Record<string, number | string> = { st: String(md.matchdayNumber) }
      for (const u of users) entry[u.id] = md.pointsPerUser[u.id] ?? 0
      return entry
    })

    const jokerByUser = Object.fromEntries(
      users.map((u) => [u.id, { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 }]),
    ) as Record<string, { used: number; hit: number; bonus: number; miss: number; outcome: number; diff: number; exact: number }>

    for (const md of seasonStats) {
      for (const tip of md.tips) {
        if (!tip.isJoker || tip.points === null) continue
        const basePoints = getBasePoints(tip.points, tip.isJoker)
        jokerByUser[tip.userId].used += 1
        if (tip.points === 8) jokerByUser[tip.userId].exact += 1
        else if (tip.points === 6) jokerByUser[tip.userId].diff += 1
        else if (tip.points === 4) jokerByUser[tip.userId].outcome += 1
        else jokerByUser[tip.userId].miss += 1
        if (basePoints > 0) jokerByUser[tip.userId].hit += 1
        jokerByUser[tip.userId].bonus += Math.max(0, (tip.points ?? 0) - basePoints)
      }
    }

    const jokerSummary = Object.values(jokerByUser).reduce(
      (acc, entry) => ({
        used: acc.used + entry.used,
        hit: acc.hit + entry.hit,
        bonus: acc.bonus + entry.bonus,
        miss: acc.miss + entry.miss,
        outcome: acc.outcome + entry.outcome,
        diff: acc.diff + entry.diff,
        exact: acc.exact + entry.exact,
      }),
      { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 },
    )

    return { accuracy, avg, record, risk, formkurve, lineData, barData, jokerByUser, jokerSummary }
  }, [seasonStats, users, seasonPointsMap])

  /* ── Derived display values ── */
  const chartHeight = Math.max(260, users.length * 22 + 70)
  const chartMax = Math.max(10, Math.ceil(Math.max(0, ...seasonData.lineData.flatMap(row => users.map(user => Number(row[user.id] ?? 0)))) / 10) * 10)
  const endLabels = layoutEndLabels(users.map(user => ({ id: user.id, nickname: user.nickname, value: Number(seasonData.lineData.at(-1)?.[user.id] ?? 0) })), chartHeight - 48, 22, chartMax)
  const activeAccuracy = view === 'spieltag' ? matchdayAccuracy : seasonData.accuracy
  const pieData = useMemo(() => buildPieData(activeAccuracy), [activeAccuracy])
  const activeRisk = view === 'spieltag' ? mdKpis.risk : seasonData.risk
  const activeJokers = view === 'spieltag' ? matchdayJokers : {
    byUser: seasonData.jokerByUser,
    summary: seasonData.jokerSummary,
  }
  const jokerUserOptions = users.map((u) => ({
    id: u.id,
    nickname: u.nickname,
    color: userColorMap.get(u.id) ?? userTone(fallbackUserColor(0), 'dark'),
  }))
  const effectiveJokerUserId =
    jokerUserOptions.some((u) => u.id === selectedJokerUserId)
      ? selectedJokerUserId
      : (jokerUserOptions.find((u) => u.id === currentUserId)?.id ?? jokerUserOptions[0]?.id ?? '')
  const selectedJokerUser = jokerUserOptions.find((u) => u.id === effectiveJokerUserId) ?? null
  const selectedJokerStats = effectiveJokerUserId
    ? activeJokers.byUser[effectiveJokerUserId] ?? { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 }
    : { used: 0, hit: 0, bonus: 0, miss: 0, outcome: 0, diff: 0, exact: 0 }
  const jokerBreakdownData = useMemo(
    () => buildJokerBreakdownData({
      miss: selectedJokerStats.miss,
      outcome: selectedJokerStats.outcome,
      diff: selectedJokerStats.diff,
      exact: selectedJokerStats.exact,
    }),
    [
      selectedJokerStats.miss,
      selectedJokerStats.outcome,
      selectedJokerStats.diff,
      selectedJokerStats.exact,
    ],
  )

  useEffect(() => {
    if (!jokerUserOptions.length) return
    if (!jokerUserOptions.some((u) => u.id === selectedJokerUserId)) {
      setSelectedJokerUserId(jokerUserOptions.find((u) => u.id === currentUserId)?.id ?? jokerUserOptions[0].id)
    }
  }, [currentUserId, jokerUserOptions, selectedJokerUserId])

  return (
    <div className="min-w-0 space-y-6 2xl:space-y-8">


      <div
        className="flex min-h-11 w-fit items-center gap-1 rounded-lg border border-border bg-muted p-0.5"
        role="group"
        aria-label="Statistikzeitraum"
      >
        {(['spieltag', 'saison'] as const).map((v) => (
          <Button
            key={v}
            type="button"
            variant={view === v ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={view === v}
            disabled={v === 'spieltag' && !matchdayUnlocked}
            onClick={() => setView(v)}
            className={cn(
              'min-h-11 rounded-md px-3 text-xs font-semibold transition-all',
              view === v
                ? 'bg-background text-foreground shadow-sm hover:bg-background'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {v === 'spieltag' ? 'Spieltag' : 'Saison'}
          </Button>
        ))}
      </div>

      {!matchdayUnlocked && (
        <div className="surface-muted rounded-xl px-4 py-3 text-sm text-muted-foreground">
          Spieltagstatistiken werden nach Ablauf der Tipp-Deadline freigeschaltet.
        </div>
      )}

      {/* ── Leer-Zustand ── */}
      {view === 'saison' && seasonStats.length === 0 && (
        <div className="surface-muted rounded-xl px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground font-sans">
            Noch keine abgeschlossenen Spieltage in dieser Saison.
          </p>
        </div>
      )}

      {(view === 'spieltag' || seasonStats.length > 0) && <HeroPanel label={view === 'saison' ? 'Saisonrennen' : 'So sind die Punkte entstanden'} value={view === 'saison' ? seasonPointsMap[currentUserId] ?? 0 : matchdayPointsMap[currentUserId] ?? 0} aside={<div className="space-y-4"><p className="text-lg font-wide">{view === 'saison' ? `${seasonStats.length} Spieltage gewertet` : `Spieltag ${matchday.matchdayNumber}`}</p><p className="text-sm text-hero-foreground/75">{view === 'saison' ? `Ø ${formatDecimal(seasonData.avg)} Punkte pro Spieltag` : `Ø ${formatDecimal(mdKpis.avg)} Punkte im Feld`}</p><p className="text-sm text-hero-foreground/75">Joker-Bonus +{activeJokers.summary.bonus}</p></div>}><p className="mt-3 text-sm text-hero-foreground/75">Deine Punkte</p></HeroPanel>}

      {/* ── KPI-Karten ── */}
      {(view === 'spieltag' || seasonStats.length > 0) && (
        <motion.div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          variants={shouldReduce ? undefined : listStagger}
          initial={shouldReduce ? false : 'hidden'}
          animate="show"
        >
          <motion.div variants={panelEnter} className="h-full">
            <KpiCard
              icon={<IconChartBar className="h-3.5 w-3.5" strokeWidth={1} />}
              label="Ø Punkte"
              value={view === 'spieltag' ? mdKpis.avg : seasonData.avg}
              sub={view === 'saison' ? 'pro Spieltag' : undefined}
            />
          </motion.div>
          <motion.div variants={panelEnter} className="h-full">
            <KpiCard
              icon={<IconTrophy className="h-3.5 w-3.5" strokeWidth={1} />}
              label="Rekord"
              value={
                view === 'spieltag'
                  ? mdKpis.best ? `${mdKpis.best.points}P` : '–'
                  : seasonData.record ? `${seasonData.record.points}P` : '–'
              }
              sub={
                view === 'spieltag'
                  ? (mdKpis.best && mdKpis.best.points > 0 ? mdKpis.best.nickname : undefined)
                  : seasonData.record
                    ? `${seasonData.record.nickname} · ST ${seasonData.record.matchdayNumber}`
                    : undefined
              }
            />
          </motion.div>
          {/* Risikofaktor */}
          <motion.div variants={panelEnter} className="h-full">
            <div className="surface flex h-full flex-col overflow-hidden rounded-xl px-4 py-3">
              <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center">
                  <IconScale className="h-3.5 w-3.5" strokeWidth={1} />
                </span>
                <p className="text-xs font-medium">
                  Risikofaktor<HelpHint name="risiko" label="Risikofaktor" />
                </p>
              </div>
              <div className="mt-auto grid gap-2">
                <div className="px-1 py-1">
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs font-sans">
                    <span className="font-medium text-primary-readable">Heim</span>
                    <span className="font-semibold text-primary-readable">{formatPercent(activeRisk.home)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-pitch-100 dark:bg-pitch-900">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${activeRisk.home}%` }} />
                  </div>
                </div>
                <div className="px-1 py-1">
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs font-sans">
                    <span className="font-medium text-foreground">Auswärts</span>
                    <span className="font-semibold text-foreground">{formatPercent(activeRisk.away)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-coral-400" style={{ width: `${activeRisk.away}%` }} />
                  </div>
                </div>
                <div className="px-1 py-1">
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs font-sans">
                    <span className="font-medium text-muted-foreground">Remis</span>
                    <span className="font-semibold text-muted-foreground">{formatPercent(activeRisk.draw)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-muted-foreground/70" style={{ width: `${activeRisk.draw}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div variants={panelEnter} className="h-full">
            <KpiCard
              icon={<IconPokerChip className="h-3.5 w-3.5 text-warning-700 dark:text-warning-300" strokeWidth={1} />}
              label="Joker-Bonus"
              value={`+${activeJokers.summary.bonus}`}
              sub={
                activeJokers.summary.used > 0
                  ? `${activeJokers.summary.used} gesetzt · ${activeJokers.summary.hit} erfolgreich`
                  : 'Noch kein Joker gesetzt'
              }
            />
          </motion.div>
        </motion.div>
      )}

      {view === 'saison' && seasonStats.length > 0 && (
        <section className="surface-raised min-w-0 rounded-xl p-4">
          <h2 className="text-base font-semibold">Saisonverlauf<HelpHint name="verlauf" label="Saisonverlauf" /></h2>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">Punkte insgesamt · Spieler antippen, um ihren Verlauf hervorzuheben</p>
          <div ref={chartRef} className="stats-season-chart on-well min-w-0 rounded-xl bg-well-surface p-3 text-neutral-100 sm:p-4">
            <div className="mb-4 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Spieler im Saisonverlauf">
              {users.map((u, index) => (
                <button key={u.id} type="button" aria-pressed={focusedUserId === u.id}
                  onClick={() => setFocusedUserId(focusedUserId === u.id ? null : u.id)}
                  className={cn('flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300', focusedUserId === u.id ? 'border-neutral-100 bg-neutral-800' : 'border-neutral-600 hover:bg-neutral-800')}>
                  <svg width="28" height="12" className="shrink-0" aria-hidden="true"><path d="M0 6h28" stroke={userColorMap.get(u.id)} strokeWidth="3" strokeDasharray={LINE_PATTERNS[index % LINE_PATTERNS.length]} /></svg>
                  <span className="min-w-0 break-words">{u.nickname}{u.id === currentUserId ? ' (du)' : ''}</span>
                  <span className="ml-auto shrink-0 tabular-nums">{seasonData.lineData.at(-1)?.[u.id] ?? 0} P</span>
                </button>
              ))}
            </div>
            <div className="relative">
              <p className="mb-1 text-xs text-neutral-300">Punkte</p>
              <ChartContainer config={{}} className="w-full aspect-auto" style={{ height: chartHeight }} aria-label="Kumulativer Punkteverlauf aller Spieler nach Spieltag">
                <LineChart accessibilityLayer data={seasonData.lineData} margin={{ top: 8, right: wideChart ? 138 : 10, left: 0, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="var(--color-neutral-700)" strokeOpacity={.5} />
                  <XAxis dataKey="st" tick={TICK_STYLE} tickLine={false} axisLine={false} minTickGap={24} interval="preserveStartEnd" tickMargin={10} />
                  <YAxis domain={[0, chartMax]} allowDecimals={false} width={40} tick={TICK_STYLE} tickLine={false} axisLine={false} />
                  <ChartTooltip content={tooltipContent} cursor={{ stroke: 'var(--color-neutral-300)', strokeDasharray: '4 4' }} />
                  {[...users].sort((a, b) => Number(a.id === (focusedUserId ?? currentUserId)) - Number(b.id === (focusedUserId ?? currentUserId))).map(u => {
                    const index = users.findIndex(user => user.id === u.id)
                    return <Line key={u.id} type="linear" dataKey={u.id} name={u.id} stroke={userColorMap.get(u.id)} strokeOpacity={focusedUserId && focusedUserId !== u.id ? .18 : 1} strokeWidth={u.id === currentUserId || focusedUserId === u.id ? 3 : 2} strokeDasharray={LINE_PATTERNS[index % LINE_PATTERNS.length]} isAnimationActive={false} dot={props => props.index === seasonData.lineData.length - 1 ? <circle key={props.key} cx={props.cx} cy={props.cy} r={4} fill={userColorMap.get(u.id)} stroke="var(--well)" strokeWidth={2} /> : <g key={props.key} />} activeDot={{ r: 5, stroke: 'var(--well)', strokeWidth: 2 }} />
                  })}
                </LineChart>
              </ChartContainer>
              {wideChart && <div className="pointer-events-none absolute right-0 top-7 w-32" style={{ height: chartHeight - 48 }} aria-hidden="true">
                {endLabels.map(label => <span key={label.id} className="absolute right-0 flex w-32 items-center gap-1 text-xs" style={{ top: label.top, opacity: focusedUserId && focusedUserId !== label.id ? .3 : 1 }}><span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: userColorMap.get(label.id) }} /><span className="truncate">{label.nickname}</span><span className="ml-auto tabular-nums">{label.value}</span></span>)}
              </div>}
            </div>
          </div>
          <AccessibleSeriesTable caption="Kumulativer Punkteverlauf aller Spieler nach Spieltag" data={seasonData.lineData} users={users} />
        </section>
      )}

      {(pieData.length > 0 || selectedJokerUser) && (
        <div className="grid min-w-0 gap-6 xl:grid-cols-2 2xl:gap-8">
          {pieData.length > 0 && (
            <div className="surface-raised min-w-0 rounded-xl p-4">
              <h2 className="mb-3 text-base font-semibold text-foreground">
                Treffer-Verteilung<HelpHint name="treffer" label="Treffer-Verteilung" />
              </h2>
              <p className="mb-4 text-sm text-muted-foreground">Alle gewerteten Tipps · Punkte ohne Joker-Bonus</p>
              <DistributionChart data={pieData} caption="Treffer-Verteilung aller gewerteten Tipps" />
            </div>
          )}

          {selectedJokerUser && (
            <div className="surface-raised min-w-0 rounded-xl p-4">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Joker-Verteilung<HelpHint name="bonus" label="Joker-Verteilung" />
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground font-sans">
                    Auswertung für {selectedJokerUser.nickname} in der aktuellen Ansicht
                  </p>
                </div>
                {jokerUserOptions.length <= 5 ? <div className="flex flex-wrap gap-1" role="group" aria-label="Spieler für Joker-Auswertung">{jokerUserOptions.map(user => <button key={user.id} type="button" aria-pressed={effectiveJokerUserId === user.id} onClick={() => setSelectedJokerUserId(user.id)} className={cn('flex min-h-11 items-center gap-1 rounded-lg border border-border px-2 text-xs focus-visible:outline-2 focus-visible:outline-ring', effectiveJokerUserId === user.id && 'bg-you-soft')}><span className="size-2 rounded-full" style={{ backgroundColor: user.color }} />{user.nickname}</button>)}</div> : <Select value={effectiveJokerUserId} onValueChange={setSelectedJokerUserId}>
                  <SelectTrigger aria-label="Spieler für Joker-Auswertung" className="min-h-11 w-full sm:w-48">
                    <SelectValue placeholder="Nutzer wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {jokerUserOptions.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.nickname}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>}
              </div>

              {jokerBreakdownData.length > 0 ? (
                <div className="space-y-4">
                  <DistributionChart data={jokerBreakdownData} caption={`Joker-Verteilung für ${selectedJokerUser.nickname}`} />
                  <div className="grid grid-cols-2 divide-x divide-border border-t border-border pt-3">
                    <div className="px-3 py-1">
                      <p className="text-xs font-medium text-muted-foreground">Gesetzt</p>
                      <p className="mt-1 text-lg font-bold text-foreground">{selectedJokerStats.used}</p>
                    </div>
                    <div className="px-3 py-1">
                      <p className="text-xs font-medium text-muted-foreground">Bonus</p>
                      <p className="mt-1 text-lg font-bold text-foreground">+{selectedJokerStats.bonus}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-border bg-lime-100 px-6 text-center dark:bg-lime-950">
                  <p className="text-sm text-muted-foreground font-sans">
                    {selectedJokerUser.nickname} hat in dieser Ansicht noch keinen Joker gesetzt.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {view === 'saison' && seasonData.barData.length > 0 && (
        <section className="stats-points-matrix surface-raised min-w-0 rounded-xl p-4">
          <h2 className="text-base font-semibold">Punkte pro Spieltag</h2>
          <p className="mb-3 mt-1 text-sm text-muted-foreground">Kräftigere Fläche = mehr Punkte · Umrahmt = Bestwert des Spieltags</p>
          <p className="mb-2 text-xs text-muted-foreground">Alle Spieltage durch seitliches Scrollen anzeigen · Ø = Durchschnitt</p>
          <div className="isolate overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-ring" role="region" aria-label="Punkte pro Spieltag, seitlich scrollbar" tabIndex={0}>
            <table className="w-full border-separate border-spacing-1 text-sm tabular-nums">
              <caption className="sr-only">Punkte je Spieler und Spieltag; umrahmte Werte sind Spieltagsbestwerte</caption>
              <thead><tr>
                <th scope="col" className="sticky left-0 z-10 min-w-28 bg-card py-2 pr-2 text-left text-xs sm:min-w-36">Spieler</th>
                {seasonData.barData.map(row => <th scope="col" key={String(row.st)} className="min-w-12 text-xs font-medium">ST {row.st}</th>)}
                <th scope="col" className="min-w-14 text-xs">Ø</th>
              </tr></thead>
              <tbody>{users.map(user => <tr key={user.id}>
                <th scope="row" className="sticky left-0 z-10 max-w-36 bg-card py-2 pr-3 text-left text-xs font-medium"><span className="block break-words">{user.nickname}{user.id === currentUserId && <span className="text-muted-foreground"> (du)</span>}</span></th>
                {seasonData.barData.map(row => {
                  const points = Number(row[user.id] ?? 0)
                  const best = Math.max(...users.map(u => Number(row[u.id] ?? 0)))
                  const isBest = points > 0 && points === best
                  const heat = Math.min(100, Math.max(0, points / 24 * 100))
                  return <td key={String(row.st)} className="p-0"><span
                    className={cn('matrix-cell flex h-11 min-w-12 items-center justify-center rounded-lg font-semibold', isBest && 'ring-2 ring-ring ring-inset')}
                    data-light-ink={points >= 17}
                    data-dark-ink={points >= 9}
                    aria-label={`${points} Punkte${isBest ? ', Bestwert des Spieltags' : ''}`}
                    style={{ '--heat': `${heat}%` } as CSSProperties}>{points}</span></td>
                })}
                <td className="text-center font-semibold">{formatDecimal(seasonData.barData.reduce((sum, row) => sum + Number(row[user.id] ?? 0), 0) / seasonData.barData.length)}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      {/* ── Accuracy-Tabelle ── */}
      {(view === 'spieltag' || seasonStats.length > 0) && (
        <div className="surface-raised overflow-hidden rounded-xl">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nutzer</TableHead>
                <TableHead className="text-center">Exakt</TableHead>
                <TableHead className="text-center">Differenz</TableHead>
                <TableHead className="text-center">Tendenz</TableHead>
                <TableHead className="text-center">Falsch</TableHead>
                <TableHead className="text-center">Joker</TableHead>
                <TableHead className="text-right">Bonus</TableHead>
                <TableHead className="text-right">Quote</TableHead>
                {view === 'saison' && (
                  <TableHead className="text-center">Form</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeAccuracy.map(({ user, exact, diff, outcome, miss }) => {
                const total = exact + diff + outcome + miss
                const rate = total > 0 ? Math.round(((exact + diff + outcome) / total) * 100) : 0
                const form = seasonData.formkurve[user.id]
                const joker = activeJokers.byUser[user.id] ?? { used: 0, hit: 0, bonus: 0 }
                return (
                  <TableRow key={user.id} className={user.id === currentUserId ? 'bg-you-soft hover:bg-you-soft' : ''}>
                    <TableCell className="font-medium font-sans">
                      <span className="mr-2 inline-flex align-middle"><PlayerAvatar nickname={user.nickname} favoriteTeam={user.favoriteTeam} color={user.color} small /></span><Link
                        href={`/spieler/${user.nickname}`}
                        className={cn(
                          'hover:underline underline-offset-4 transition-colors',
                          user.id === currentUserId ? 'text-primary-readable' : 'text-foreground',
                        )}
                      >
                        {user.nickname}
                      </Link>
                      {user.id === currentUserId && (
                        <span className="ml-1 text-xs text-muted-foreground">(du)</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">{exact}</TableCell>
                    <TableCell className="text-center">{diff}</TableCell>
                    <TableCell className="text-center">{outcome}</TableCell>
                    <TableCell className="text-center">{miss}</TableCell>
                    <TableCell className="text-center">
                      {joker.used > 0 ? `${joker.hit}/${joker.used}` : '–'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {joker.bonus > 0 ? `+${joker.bonus}` : '–'}
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatPercent(rate)}</TableCell>
                    {view === 'saison' && form && (
                      <TableCell className="text-center">
                        <span
                          className={cn(
                            'text-xs font-sans whitespace-nowrap',
                            form.trend === 'up' && 'text-success-800 dark:text-success-300',
                            form.trend === 'down' && 'text-error-readable',
                            form.trend === 'flat' && 'text-muted-foreground',
                          )}
                        >
                          {form.sum}{' '}
                          {form.trend === 'up' ? '↑' : form.trend === 'down' ? '↓' : '→'}
                        </span>
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          {view === 'saison' && (
            <div className="border-t border-border px-4 py-3">
              <p className="text-xs text-muted-foreground font-sans">
                Joker zeigt <span className="font-medium text-foreground">erfolgreich / gesetzt</span>. Beispiel:{' '}
                <span className="font-medium text-foreground">13/17</span> bedeutet 17 Joker gesetzt, davon 13 erfolgreich.
                Bonus sind die zusätzlichen Punkte, die nur durch den Joker entstanden sind.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
