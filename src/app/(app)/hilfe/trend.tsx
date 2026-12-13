'use client'
import { LineChart, Line, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import type { DemoPlayer } from './examples'
export default function Trend({ players, focus }: { players: DemoPlayer[]; focus: string }) {
  const data = Array.from({ length: 5 }, (_, i) => ({
    st: i + 8,
    ...Object.fromEntries(
      players.map((p) => [p.nickname, p.daily.slice(0, i + 8).reduce((a, b) => a + b, 0)]),
    ),
  }))
  const ticks = { fill: 'var(--color-neutral-200)', fontSize: 12 }
  return (
    <ChartContainer
      config={{}}
      className="h-52 w-full aspect-auto"
      aria-label="Saisonpunkte vom achten bis zwölften Spieltag"
    >
      <LineChart data={data} margin={{ right: 12, top: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--color-neutral-700)" />
        <XAxis dataKey="st" tick={ticks} />
        <YAxis width={34} tick={ticks} domain={['dataMin - 5', 'dataMax + 5']} />
        {players.map((p, i) => (
          <Line
            key={p.nickname}
            type="linear"
            dataKey={p.nickname}
            stroke={p.color ?? '#788383'}
            strokeDasharray={['', '6 4', '2 3'][i]}
            strokeWidth={focus === p.nickname ? 4 : 2.5}
            strokeOpacity={focus && focus !== p.nickname ? 0.3 : 1}
            isAnimationActive={false}
            dot={{ r: 3 }}
          />
        ))}
      </LineChart>
    </ChartContainer>
  )
}
