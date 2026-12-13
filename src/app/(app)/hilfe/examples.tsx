'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Expand, RotateCcw } from 'lucide-react'
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  ScoreInput,
  JokerButton,
  Scoreboard,
  RankingRow,
  PlayerAvatar,
  type RankingPlayer,
  PointsToken,
  JokerMark,
} from '@/components/design-primitives'
import { ColorOptions } from '@/components/color-options'
import { DistributionChart, type DistributionEntry } from '@/components/distribution-chart'
import { calculatePoints } from '@/lib/points'
import { formatPercent } from '@/lib/number-format'
const Trend = dynamic(() => import('./trend'), {
  ssr: false,
  loading: () => <div className="h-52" aria-label="Diagramm lädt" />,
})
export type DemoPlayer = RankingPlayer & { daily: number[] }
type Match = {
  homeTeam: string
  awayTeam: string
  home: number
  away: number
  picks: { name: string; score: string; joker: boolean }[]
}
type Props =
  | { kind: 'day' | 'joker' | 'tip'; matches: Match[]; phases: readonly string[] }
  | { kind: 'distribution' | 'bonus'; options: { name: string; data: DistributionEntry[] }[] }
  | {
      kind: 'profile' | 'account' | 'ranking' | 'trend' | 'colors'
      players: DemoPlayer[]
      options?: { name: string; data: DistributionEntry[] }[]
      palette?: { hex: string; label: string; available: boolean }[]
    }

export function OpenQuestion() {
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(location.hash.slice(1))
      if (el instanceof HTMLDetailsElement) el.open = true
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])
  return null
}
export function HelpImage({ name }: { name: 'menu' | 'mobile' }) {
  const mobile = name === 'mobile'
  const alt = mobile
    ? 'Oben links öffnet das Wappen das Kontomenü. Die vier Ansichten stehen unten.'
    : 'Über Alex unten links öffnet sich das Menü mit „Konto verwalten“ und „Öffentliches Profil“.'
  const picture = (large = false) => (
    <>
      {['light', 'dark'].map((theme) => (
        <Image
          key={theme}
          unoptimized
          src={'/hilfe/' + name + '-' + theme + '.webp'}
          width={mobile ? 390 : 552}
          height={mobile ? 540 : 310}
          alt={alt}
          className={
            'mx-auto w-full rounded-xl object-contain ' +
            (large ? 'max-h-[78dvh] ' : mobile ? 'max-w-[280px] ' : 'max-w-[480px] ') +
            (theme === 'dark' ? 'hidden dark:block' : 'dark:hidden')
          }
        />
      ))}
    </>
  )
  return (
    <figure>
      <Dialog>
        <DialogTrigger
          className="relative block w-full rounded-xl bg-muted p-3"
          aria-label="Abbildung vergrößern"
        >
          {picture()}
          <span className="absolute top-2 right-2 rounded-full bg-card p-3">
            <Expand size={18} />
          </span>
        </DialogTrigger>
        <DialogContent className="sm:max-w-3xl [&>button]:size-11" aria-describedby={undefined}>
          <DialogTitle>Kontomenü · Beispiel</DialogTitle>
          {picture(true)}
        </DialogContent>
      </Dialog>
      <figcaption className="mt-2 text-sm text-secondary-text">{alt}</figcaption>
    </figure>
  )
}
function Slip({ matches, joker }: { matches: Match[]; joker: boolean }) {
  const [scores, setScores] = useState(
    matches.map((m, i) => (i && !joker ? ['', ''] : m.picks[0].score.split(':'))),
  )
  const [star, setStar] = useState(joker ? 1 : -1)
  const complete = scores.filter((row) => row.every(Boolean)).length
  const points = matches.map((m, i) =>
    calculatePoints(+scores[i][0], +scores[i][1], m.home, m.away, i === star),
  )
  return (
    <>
      <p className="text-sm">13. Spieltag · Ausschnitt aus Alex’ Tippschein</p>
      {matches.map((m, i) => (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" key={m.homeTeam}>
          <div className="text-sm">
            <p>
              {m.homeTeam} – {m.awayTeam}
            </p>
            {joker && (
              <p className="text-secondary-text">
                Endstand {m.home}:{m.away}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {scores[i].map((v, j) => (
              <ScoreInput
                key={j}
                label={'Tore ' + (j ? m.awayTeam : m.homeTeam)}
                value={v}
                onChange={(n) => {
                  if (!n && star === i) setStar(-1)
                  setScores(scores.map((r, k) => (k === i ? r.map((x, l) => (l === j ? n : x)) : r)))
                }}
              />
            ))}
            <JokerButton
              active={star === i}
              label={'Joker für ' + m.homeTeam + ' gegen ' + m.awayTeam}
              disabled={!scores[i].every(Boolean)}
              onClick={() => setStar(i === star ? -1 : i)}
            />
            {joker && <PointsToken small points={scores[i].every(Boolean) ? points[i] : null} />}
          </div>
        </div>
      ))}
      <p role="status" className="font-semibold">
        {complete < 2
          ? complete + ' von 2 vollständig'
          : joker
            ? points[0] + points[1] + ' Punkte insgesamt'
            : 'Beide Tipps vollständig · ' + (star < 0 ? 'Joker noch frei' : 'Joker gesetzt')}
      </p>
      {complete < 2 && (
        <Button
          variant="outline"
          className="min-h-11"
          onClick={(e) =>
            e.currentTarget
              .closest('figure')
              ?.querySelector<HTMLInputElement>('input:placeholder-shown')
              ?.focus()
          }
        >
          Nächstes offenes Spiel
        </Button>
      )}
      {!joker && complete === 2 && (
        <p className="text-sm">
          Im echten Tippschein wartest du jetzt auf „Alle Tipps gespeichert · gerade eben“.
        </p>
      )}
    </>
  )
}
function Day({ matches, phases }: Extract<Props, { kind: 'day' | 'joker' | 'tip' }>) {
  const [phase, setPhase] = useState(0)
  return (
    <>
      <label className="block text-sm">
        13. Spieltag
        <select
          className="mt-1 block min-h-11 w-full rounded-lg border bg-card px-2 text-base"
          value={phase}
          onChange={(e) => setPhase(+e.target.value)}
        >
          {phases.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <div className="space-y-4" aria-live="polite">
        <p className="text-sm text-secondary-text">
          {
            [
              'Noch 24 Stunden · Tipps offen',
              'Noch eine Stunde · ein Tipp fehlt',
              'Tipps geschlossen',
              'Zwischenstand',
              'Endstand',
              'Tipps wieder offen · fremde Tipps sichtbar',
              'Ein Spiel wird nachgeholt. Dein Tipp bleibt gültig.',
            ][phase]
          }
        </p>
        {matches.map((m, i) => {
          const live = phase === 3 && i === 1,
            done = phase === 4 || ((phase === 3 || phase === 6) && !i)
          return (
            <div key={m.homeTeam} className="border-t pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>
                  {m.homeTeam} – {m.awayTeam}
                </strong>
                <div>
                  {live && 'Live '}
                  {phase === 6 && i === 1 && 'Verlegt '}
                  <Scoreboard live={live} result={live ? '1:0' : done ? m.home + ':' + m.away : null} />
                </div>
              </div>
              {m.picks.slice(0, phase < 2 ? 1 : 2).map((p) => (
                <p key={p.name} className="mt-2 flex items-center justify-between text-sm">
                  {p.name}
                  <span className="flex items-center gap-2">
                    {p.joker && phase !== 1 && <JokerMark compact />}
                    {i && phase === 1 ? 'Offen' : p.score}
                  </span>
                </p>
              ))}
            </div>
          )
        })}
      </div>
    </>
  )
}
function Rankings({ players, day = false }: { players: DemoPlayer[]; day?: boolean }) {
  const value = (p: DemoPlayer) => (day ? p.matchdayPoints : p.seasonPoints)
  const ordered = [...players].sort(
    (a, b) => value(b) - value(a) || a.nickname.localeCompare(b.nickname, 'de'),
  )
  return (
    <ol className="divide-y overflow-hidden rounded-xl bg-card">
      {ordered.map((p) => (
        <RankingRow
          preview
          key={p.nickname}
          mode={day ? 'matchday' : 'season'}
          player={p}
          leadingPoints={value(ordered[0])}
          rank={ordered.findIndex((x) => value(x) === value(p)) + 1}
        />
      ))}
    </ol>
  )
}
function Body(props: Props) {
  const [selected, setSelected] = useState(0)
  const [focus, setFocus] = useState('')
  const [color, setColor] = useState('players' in props ? props.players[0].color : null)
  const { kind } = props
  if ('matches' in props)
    return kind === 'day' ? <Day {...props} /> : <Slip matches={props.matches} joker={kind === 'joker'} />
  if (!('players' in props))
    return (
      <>
        <label className="block text-sm">
          Auswertung für
          <select
            value={selected}
            onChange={(e) => setSelected(+e.target.value)}
            className="mt-1 block min-h-11 w-full rounded-lg border bg-card px-2 text-base"
          >
            {props.options.map((o, i) => (
              <option value={i} key={o.name}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <DistributionChart
          data={props.options[selected].data}
          caption={kind === 'bonus' ? 'Joker-Verteilung' : 'Treffer-Verteilung'}
        />
      </>
    )
  const players = props.players.map((p, i) => (i ? p : { ...p, color }))
  const alex = players[0]
  if (kind === 'ranking')
    return (
      <>
        <strong>8. Spieltag</strong>
        <Rankings players={players} day />
      </>
    )
  const identity = (
    <div className="flex items-center gap-3">
      <PlayerAvatar {...alex} />
      <div>
        <strong>{alex.nickname}</strong>
        <p className="text-sm">{alex.favoriteTeam}</p>
      </div>
    </div>
  )
  if (kind === 'account')
    return (
      <>
        {identity}
        <dl>
          {[
            ['Spitzname', alex.nickname],
            ['Lieblingsclub', alex.favoriteTeam],
            ['E-Mail', 'alex@example.test'],
          ].map(([label, v]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2 border-t py-2 text-sm">
              <dt>{label}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </>
    )
  if (kind === 'profile' && props.options) {
    const data = props.options[0].data,
      total = data.reduce((n, x) => n + x.value, 0)
    const best = Math.max(...alex.daily)
    return (
      <>
        {identity}
        <dl className="grid grid-cols-2 gap-3">
          {[
            ['Saisonpunkte', alex.seasonPoints],
            ['Bester Spieltag', best + ' P · ' + (alex.daily.indexOf(best) + 1) + '. ST'],
            ['Trefferquote', formatPercent(100 - data[3].pct)],
            ['Exaktquote', formatPercent(data[0].pct)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-card p-3">
              <dt className="text-sm text-secondary-text">{k}</dt>
              <dd className="font-wide">{v}</dd>
            </div>
          ))}
        </dl>
        <DistributionChart data={data} caption="Alex’ Tippqualität" />
        <p className="text-sm">
          Alex hat mit {total - data[3].value} von {total} Tipps gepunktet. Bei {data[0].value} stimmte das
          Ergebnis genau.
        </p>
      </>
    )
  }
  return (
    <>
      {kind === 'colors' && (
        <>
          <ColorOptions
            palette={props.palette!}
            selected={color}
            pick={(hex) => setColor(color === hex ? null : hex)}
          />
          {identity}
          <Rankings players={players} />
        </>
      )}
      <div className="on-well rounded-xl bg-well-surface p-3 text-neutral-100">
        <div className="mb-2 flex flex-wrap gap-2">
          {players.map((p, i) => (
            <button
              type="button"
              key={p.nickname}
              aria-pressed={p.nickname === focus}
              onClick={() => setFocus(focus === p.nickname ? '' : p.nickname)}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-neutral-600 px-2 text-sm aria-pressed:border-neutral-100"
            >
              <svg width="24" height="8" aria-hidden>
                <path
                  d="M0 4H24"
                  stroke={p.color ?? '#788383'}
                  strokeWidth={3}
                  strokeDasharray={['', '6 4', '2 3'][i]}
                />
              </svg>
              {p.nickname}
            </button>
          ))}
        </div>
        <Trend players={players} focus={focus} />
        <p className="text-center text-xs">Saisonpunkte · 8. bis 12. Spieltag</p>
      </div>
      <details>
        <summary className="min-h-11 cursor-pointer py-2">Alle Werte als Tabelle</summary>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>Spieltag</th>
              {players.map((p) => (
                <th key={p.nickname}>{p.nickname}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[8, 9, 10, 11, 12].map((i) => (
              <tr key={i}>
                <th>{i}</th>
                {players.map((p) => (
                  <td key={p.nickname}>{p.daily.slice(0, i).reduce((a, b) => a + b, 0)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {kind === 'trend' && (
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="mb-2 text-left font-semibold">Punkte pro Spieltag</caption>
          <thead>
            <tr>
              <th>Spieltag</th>
              <th>Alex</th>
              <th>Jonas</th>
              <th>Rückstand</th>
            </tr>
          </thead>
          <tbody>
            {[10, 11, 12].map((i) => (
              <tr className="border-t" key={i}>
                <th>{i}</th>
                <td>{alex.daily[i - 1]}</td>
                <td>{players[1].daily[i - 1]}</td>
                <td>{alex.daily.slice(0, i).reduce((n, v, k) => n + players[1].daily[k] - v, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
export function Example(props: Props) {
  const [key, reset] = useState(0)
  return (
    <figure className="min-w-0 space-y-4 rounded-xl bg-muted p-3 @min-[34rem]:p-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-1 text-sm text-secondary-text">
        Beispiel · fiktive Runde
        {!['profile', 'ranking', 'account'].includes(props.kind) && (
          <Button variant="ghost" className="min-h-11 px-2" onClick={() => reset(key + 1)}>
            <RotateCcw />
            Zurücksetzen
          </Button>
        )}
      </figcaption>
      <Body key={key} {...props} />
    </figure>
  )
}
