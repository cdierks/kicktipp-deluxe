'use client'

import {HelpHint} from '@/components/help-hint'
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { DistributionChart } from '@/components/distribution-chart'
import type { DistributionEntry } from '@/components/distribution-chart'
import './player-charts.css'

export interface LinePoint {
  st: string
  cumulative: number
  points: number
}

export type QualitySlice = DistributionEntry

const TICK_STYLE = { fontSize: 12, fontFamily: 'var(--font-sans)' } as const

export function PlayerCharts({ lineData, qualityData, lineColor }: {
  lineData: LinePoint[]
  qualityData: QualitySlice[]
  lineColor: string
}) {
  const latest = lineData.at(-1)
  return (
    <div className="grid min-w-0 gap-6">
      <section className="surface-raised min-w-0 rounded-xl p-4">
        <h2 className="text-base font-semibold">Saisonverlauf</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Punkte insgesamt nach jedem gewerteten Spieltag</p>
        {latest ? <>
          <div className="player-season-chart rounded-xl bg-well-surface p-3 text-neutral-100 sm:p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2"><span className="h-0.5 w-6" style={{ backgroundColor: lineColor }} aria-hidden="true" />Gesamtpunkte</span>
              <span className="font-semibold tabular-nums">{latest.cumulative} P · {latest.st}</span>
            </div>
            <p className="mb-1 text-xs text-neutral-300">Punkte</p>
            <ChartContainer config={{}} className="h-64 w-full aspect-auto" aria-label="Kumulativer Punkteverlauf des Spielers nach Spieltag">
              <LineChart accessibilityLayer data={lineData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid vertical={false} strokeOpacity={.5} />
                <XAxis dataKey="st" tick={TICK_STYLE} tickLine={false} axisLine={false} minTickGap={24} interval="preserveStartEnd" tickMargin={10} />
                <YAxis domain={[0, (max: number) => Math.max(10, Math.ceil(max / 10) * 10)]} allowDecimals={false} width={40} tick={TICK_STYLE} tickLine={false} axisLine={false} />
                <ChartTooltip cursor={{ stroke: 'var(--color-neutral-300)', strokeDasharray: '4 4' }} content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const point = payload[0].payload as LinePoint
                  return <div className="max-w-[75vw] rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground">
                    <p className="mb-2 font-semibold">{label}</p>
                    <p className="font-semibold">{point.cumulative} Punkte insgesamt</p>
                    <p className="mt-1">+{point.points} Punkte am Spieltag</p>
                  </div>
                }} />
                <Line type="linear" dataKey="cumulative" name="Gesamtpunkte" stroke={lineColor} strokeWidth={3} isAnimationActive={false}
                  dot={props => props.index === lineData.length - 1 ? <circle key={props.key} cx={props.cx} cy={props.cy} r={4} fill={lineColor} stroke="var(--well)" strokeWidth={2} /> : <g key={props.key} />}
                  activeDot={{ r: 5, fill: lineColor, stroke: 'var(--well)', strokeWidth: 2 }} />
              </LineChart>
            </ChartContainer>
          </div>
          <details className="mt-3 text-sm">
            <summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:outline-2 focus-visible:outline-ring">Alle Spieltage als Tabelle</summary>
            <div className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-ring" role="region" aria-label="Saisonverlauf als Tabelle" tabIndex={0}>
              <table className="w-full text-left text-sm tabular-nums [&_th]:p-3 [&_td]:p-3">
                <caption className="sr-only">Punkte am Spieltag und kumulativer Punkteverlauf</caption>
                <thead><tr><th scope="col">Spieltag</th><th scope="col" className="text-right">Punkte</th><th scope="col" className="text-right">Gesamt</th></tr></thead>
                <tbody>{lineData.map(point => <tr key={point.st} className="border-t border-border"><th scope="row" className="whitespace-nowrap font-medium">{point.st}</th><td className="text-right">{point.points}</td><td className="text-right">{point.cumulative}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </> : <p className="rounded-lg bg-muted px-4 py-6 text-sm text-muted-foreground">Sobald ein Spieltag gewertet ist, erscheint hier der Punkteverlauf.</p>}
      </section>
      <section className="surface-raised min-w-0 rounded-xl p-4">
        <h2 className="text-base font-semibold">Tippqualität<HelpHint name="quote" label="Tippqualität" /></h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Gewertete Tipps nach Trefferart · Punkte ohne Joker-Bonus</p>
        {qualityData.length > 0 ? <DistributionChart data={qualityData} caption="Trefferarten der gewerteten Tipps" /> : <p className="rounded-lg bg-muted px-4 py-6 text-sm text-muted-foreground">Noch keine gewerteten Tipps in dieser Saison.</p>}
      </section>
    </div>
  )
}
