import {HelpHint} from '@/components/help-hint'
import Link from 'next/link'
import { ClubIcon } from '@/components/club-icon'
import { getClubByName } from '@/lib/clubs'
import { cn } from '@/lib/utils'
import { IconPencil, IconChartBar, IconFlame, IconScale, IconPokerChip, IconTrophy } from '@/components/app-icons'
import { PlayerCharts } from './player-charts'
import type { LinePoint, QualitySlice } from './player-charts'
import { PlayerAvatar, HeroPanel } from '@/components/design-primitives'
import { formatDecimal, formatPercent } from '@/lib/number-format'
import { PageFrame } from '@/components/page-frame'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { DistributionChart } from '@/components/distribution-chart'

export interface PlayerProfileProps {
  user: { nickname: string; name: string | null; favoriteTeam: string | null; color: string | null }
  isMe: boolean
  seasonYear: string | null
  seasonTotal: number
  rank: number
  lineData: LinePoint[]
  qualityData: QualitySlice[]
  playerColor: string
  avgPerMatchday: number
  record: { points: number; matchdayNumber: number } | null
  risk: { home: number; away: number; draw: number }
  total: number
  hitRate: number
  exactPct: number
  jokerSummary: { used: number; bonus: number; exact: number; diff: number; outcome: number; miss: number }
}

export function PlayerProfileView({ user, isMe, seasonYear, seasonTotal, rank, lineData, qualityData, playerColor, avgPerMatchday, record, risk, total, hitRate, exactPct, jokerSummary }: PlayerProfileProps) {
  const club = user.favoriteTeam ? getClubByName(user.favoriteTeam) : undefined
  const jokerTotal = jokerSummary.used
  const jokerSuccess = jokerSummary.exact + jokerSummary.diff + jokerSummary.outcome
  const jokerSuccessPct = jokerTotal > 0 ? jokerSuccess / jokerTotal * 100 : 0
  const jokerData = [
    { name: 'Exakt (8P)', value: jokerSummary.exact, color: 'var(--chart-hit-exact)' },
    { name: 'Differenz (6P)', value: jokerSummary.diff, color: 'var(--chart-hit-diff)' },
    { name: 'Tendenz (4P)', value: jokerSummary.outcome, color: 'var(--chart-hit-outcome)' },
    { name: 'Erfolglos (0P)', value: jokerSummary.miss, color: 'var(--chart-miss)' },
  ].map(entry => ({ ...entry, pct: jokerTotal > 0 ? entry.value / jokerTotal * 100 : 0 }))

  return (
    <PageFrame className="min-w-0">
      <PageHeader
        eyebrow="Spielerprofil"
        title={<span className="break-words [overflow-wrap:anywhere]">{user.nickname}</span>}
        leading={<PlayerAvatar nickname={user.nickname} favoriteTeam={user.favoriteTeam} color={user.color} />}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span>{user.name}</span>
            {club ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1">
                <ClubIcon src={club.iconUrl} fallbackSrc={club.iconSourceUrl} label={club.name} className="h-4 w-4 shrink-0 object-contain" />
                <span className="font-medium text-foreground">{club.name}</span>
                <span className="text-xs text-muted-foreground">BL{club.league}</span>
              </span>
            ) : user.favoriteTeam ? (
              <span className="text-foreground">{user.favoriteTeam}</span>
            ) : null}
          </span>
        }
        aside={isMe ? (
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <Link href="/profil">
              <IconPencil className="h-3.5 w-3.5" />
              Bearbeiten
            </Link>
          </Button>
        ) : undefined}
      />

      {seasonYear ? (
        <>
          <HeroPanel label="Saisonpunkte" value={seasonTotal} aside={<div className="space-y-3"><p className="text-lg font-wide">{rank > 0 ? `${rank}. Platz` : 'Noch kein Rang'}</p><p className="text-sm text-hero-foreground/75">Ø {formatDecimal(avgPerMatchday)} Punkte pro Spieltag</p><p className="text-sm text-hero-foreground/75">Joker-Bonus +{jokerSummary.bonus}</p></div>}><p className="mt-3 break-words text-sm text-hero-foreground/75 [overflow-wrap:anywhere]">{user.nickname}</p></HeroPanel>
          <div className="flex items-center gap-2 px-1">
            <span className="text-sm font-medium text-muted-foreground">
              Saison {seasonYear}/{parseInt(seasonYear) + 1}
            </span>
          </div>

          <div className="surface-raised grid min-w-0 grid-cols-2 overflow-hidden rounded-xl sm:grid-cols-2 xl:grid-cols-4 [&>*]:border-b [&>*]:border-border sm:[&>*]:border-r xl:[&>*]:border-b-0">
            <KpiCard icon={<IconFlame className="h-3.5 w-3.5" />} label="Bester Spieltag" value={record ? `${record.points} P` : '–'} sub={record ? `Spieltag ${record.matchdayNumber}` : 'Noch kein gewerteter Spieltag'} />
            <KpiCard icon={<IconChartBar className="h-3.5 w-3.5" />} label="Gewertete Tipps" value={total} />
            <KpiCard icon={<IconTrophy className="h-3.5 w-3.5" />} label="Trefferquote" value={total > 0 ? formatPercent(hitRate) : '–'} sub="Tendenz, Differenz oder exakt" />
            <KpiCard icon={<IconChartBar className="h-3.5 w-3.5" />} label="Exaktquote" value={total > 0 ? formatPercent(exactPct) : '–'} />
          </div>

          <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.95fr)] 2xl:gap-8">
            <PlayerCharts lineData={lineData} qualityData={qualityData} lineColor={playerColor} />

            <div className="grid min-w-0 gap-6 2xl:gap-8">
              <section className="surface-raised overflow-hidden rounded-xl px-4 py-4">
                <div className="mb-4 flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">
                    <IconScale className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-base font-semibold text-foreground">
                    Tippverhalten
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground">{total > 0 ? `So verteilen sich die ${total} gewerteten Tipps auf Heimsieg, Auswärtssieg und Remis.` : 'Noch keine gewerteten Tipps für diese Auswertung.'}</p>
                <div className="mt-4 grid gap-2">
                  <RiskBar label="Heim" value={risk.home} tone="primary" />
                  <RiskBar label="Auswärts" value={risk.away} tone="accent" />
                  <RiskBar label="Remis" value={risk.draw} tone="muted" />
                </div>
              </section>

              <section className="surface-raised overflow-hidden rounded-xl px-4 py-4">
                <div className="mb-4 flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center text-warning-700 dark:text-warning-300">
                    <IconPokerChip className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-base font-semibold text-foreground">
                    Joker-Fokus<HelpHint name="erfolg" label="Joker-Fokus" />
                  </h2>
                </div>

                {jokerTotal > 0 ? (
                  <>
                    <div className="mb-4 grid grid-cols-3 gap-2 border-b border-border pb-4">
                      <SummaryChip label="Gesetzt" value={jokerTotal} />
                      <SummaryChip label="Bonus" value={`+${jokerSummary.bonus}`} />
                      <SummaryChip label="Erfolg" value={formatPercent(jokerSuccessPct)} />
                    </div>
                    <DistributionChart data={jokerData} caption="Verteilung der gewerteten Joker" />
                  </>
                ) : (
                  <div className="rounded-lg bg-muted px-4 py-5 text-sm text-muted-foreground">
                    In dieser Saison wurde noch kein Joker gesetzt.
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      ) : (
        <section className="surface-muted rounded-xl border border-border px-6 py-10 text-center text-sm text-muted-foreground">
          Keine aktive Saison gefunden.
        </section>
      )}
    </PageFrame>
  )
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="flex min-h-[6.5rem] flex-col px-4 py-3">
      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
        <span className="flex size-5 shrink-0 items-center justify-center">
          {icon}
        </span>
        <p className="text-xs font-medium">
          {label}
        </p>
      </div>
      <p className="text-2xl leading-none text-foreground tabular-nums sm:text-3xl">
        {value}
      </p>
      {sub && <p className="mt-auto pt-2 text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

function SummaryChip({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 py-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl leading-none tabular-nums">{value}</p>
    </div>
  )
}

function RiskBar({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'primary' | 'accent' | 'muted'
}) {
  const labelClass = tone === 'primary'
    ? 'text-primary-readable'
    : tone === 'accent'
      ? 'text-foreground'
      : 'text-muted-foreground'

  const trackClass = tone === 'primary'
    ? 'bg-pitch-100 dark:bg-pitch-900'
    : tone === 'accent'
      ? 'bg-muted'
      : 'bg-neutral-200 dark:bg-neutral-700'

  const fillClass = tone === 'primary'
    ? 'bg-primary'
    : tone === 'accent'
      ? 'bg-coral-400'
      : 'bg-muted-foreground/70'

  return (
    <div className="py-2">
      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
        <span className={cn('font-medium', labelClass)}>{label}</span>
        <span className={cn('font-semibold', labelClass)}>{formatPercent(value)}</span>
      </div>
      <div className={cn('h-1.5 overflow-hidden rounded-full', trackClass)}>
        <div className={cn('h-full rounded-full', fillClass)} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
