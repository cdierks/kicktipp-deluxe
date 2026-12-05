import * as React from 'react'
import type { CSSProperties } from 'react'
import { formatPercent } from '../lib/number-format'

export type DistributionEntry = { name: string; value: number; pct: number; color: string }

// Patterns carry the same meaning as colors, including in monochrome.
function distributionStyle(entry: DistributionEntry): CSSProperties {
  const pattern = entry.name.startsWith('Exakt') ? 'exact'
    : entry.name.startsWith('Differenz') ? 'diff'
    : entry.name.startsWith('Tendenz') ? 'outcome' : 'miss'
  const marks = {
    exact: '<circle cx="3" cy="3" r="1.3"/>',
    diff: '<path d="M1 3h5" stroke="%23183132" stroke-width="1.4"/>',
    outcome: '<circle cx="4" cy="4" r="2.5" fill="none" stroke="%23183132"/>',
    miss: '',
  }
  return {
    backgroundColor: entry.color,
    backgroundImage: marks[pattern] ? `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="%23183132" opacity=".55">${marks[pattern]}</svg>')` : undefined,
  }
}

export function DistributionChart({ data, caption }: { data: DistributionEntry[]; caption: string }) {
  return (
    <div>
      <div className="mb-4 flex h-8 gap-0.5 overflow-hidden rounded-lg bg-muted" aria-hidden="true">
        {data.filter(entry => entry.value > 0).map(entry => (
          <span key={entry.name} style={{ ...distributionStyle(entry), width: `${entry.pct}%` }} />
        ))}
      </div>
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="text-xs text-muted-foreground">
          <th scope="col" className="pb-2 text-left font-medium">Ergebnis</th>
          <th scope="col" className="pb-2 text-right font-medium">Anzahl</th>
          <th scope="col" className="pb-2 pl-3 text-right font-medium">Anteil</th>
        </tr></thead>
        <tbody>{data.map(entry => (
          <tr key={entry.name} className="border-t border-border">
            <th scope="row" className="py-3 text-left font-medium">
              <span className="flex items-center gap-2"><span aria-hidden="true" className="size-4 shrink-0 rounded-sm border border-foreground/20" style={distributionStyle(entry)} />{entry.name}</span>
            </th>
            <td className="text-right">{entry.value}</td>
            <td className="pl-3 text-right">{formatPercent(entry.pct)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

