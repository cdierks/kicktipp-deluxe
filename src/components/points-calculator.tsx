'use client'

import { useState } from 'react'
import { PointsToken, ScoreInput } from '@/components/design-primitives'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { calculatePoints } from '@/lib/points'

const example = ['2', '0', '3', '1']
const labels = { 4: 'Exaktes Ergebnis', 3: 'Tordifferenz', 2: 'Tendenz', 0: 'Daneben' }
const reasons = {
  4: 'Du hast das genaue Ergebnis getippt.',
  3: 'Du hast die richtige Tordifferenz getippt.',
  2: 'Die Tendenz stimmt.',
  0: 'Die Tendenz stimmt nicht.',
}

export function PointsCalculator() {
  const [values, setValues] = useState(example)
  const [joker, setJoker] = useState(false)
  const [a, b, c, d] = values.map(Number)
  const base = calculatePoints(a, b, c, d) as keyof typeof reasons
  const score = calculatePoints(a, b, c, d, joker)
  return (
    <>
      <table className="w-full text-left text-xs min-[400px]:text-sm">
        <caption className="pb-2 text-left font-semibold">Das Spiel endet 3:1.</caption>
        <thead>
          <tr>
            {['Dein Tipp', 'Wertung', 'Punkte', 'Mit Joker'].map((name) => (
              <th key={name} className="py-2 pr-1 font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            [3, 1],
            [2, 0],
            [2, 1],
            [1, 1],
            [0, 2],
          ].map(([home, away]) => {
            const tier = calculatePoints(home, away, 3, 1) as keyof typeof labels
            return (
              <tr key={home + ':' + away} className="border-t">
                <td className="py-2">
                  {home}:{away}
                </td>
                <td>{labels[tier]}</td>
                <td>
                  <PointsToken small points={tier} />
                </td>
                <td>
                  <PointsToken small points={calculatePoints(home, away, 3, 1, true)} tier={tier} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <section className="space-y-3 rounded-xl bg-muted p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-lg">Punkterechner</h3>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11"
            onClick={() => {
              setValues(['', '', '', ''])
              setJoker(false)
            }}
          >
            Zurücksetzen
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Exakt', 'Differenz', 'Tendenz', 'Remis'].map((name, i) => (
            <Button
              key={name}
              className="min-h-11"
              variant="outline"
              onClick={() => setValues(['3131', '2031', '2131', '1122'][i].split(''))}
            >
              {name}
            </Button>
          ))}
        </div>
        {['Dein Tipp', 'Endergebnis'].map((name, row) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-2">
            {name}
            <div className="flex items-center gap-1">
              {['Heim', 'Gast'].map((side, col) => {
                const index = row * 2 + col
                return (
                  <span key={side} className="flex items-center gap-1">
                    {col === 1 && ':'}
                    <ScoreInput
                      label={name + ' ' + side}
                      value={values[index]}
                      onChange={(value) => setValues((prev) => prev.map((v, i) => (i === index ? value : v)))}
                    />
                  </span>
                )
              })}
            </div>
          </div>
        ))}
        <label className="flex min-h-11 items-center justify-between">
          Joker
          <Switch checked={joker} onCheckedChange={setJoker} aria-label="Joker" />
        </label>
        <div role="status" className="border-t pt-3">
          {values.every(Boolean) ? (
            <>
              <div className="flex items-center gap-2">
                <PointsToken points={score} tier={base} /> Punkte
              </div>
              <p className="mt-2">
                {reasons[base]}
                {joker && score > 0 && ' Der Joker verdoppelt deine Punkte.'}
              </p>
            </>
          ) : (
            'Trage für beide Mannschaften den Tipp und das Endergebnis ein.'
          )}
        </div>
      </section>
    </>
  )
}
