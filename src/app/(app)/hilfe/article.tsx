import Link from 'next/link'
import { LeagueTable } from '../dashboard/standings-table'
import { ArrowLeft, ChevronRight, Info, ArrowRight } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FeedbackForm } from '@/components/feedback-form'
import { Intro } from '@/components/intro'
import { PointsCalculator } from '@/components/points-calculator'
import type { Article, Figure } from '@/lib/help'
import { dashboardOrigin, titles } from '@/lib/help-links'
import {
  standings,
  quality,
  participants,
  palette,
  sampleDay,
  phases,
  exampleLeague,
} from '@/lib/help-season'
import { calculatePoints } from '@/lib/points'
import { Example, HelpImage, OpenQuestion } from './examples'
import { Share, SquarePlus, Check, EllipsisVertical, Smartphone } from 'lucide-react'
const devices = [
  {
    title: 'iPhone · Safari',
    href: 'https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios',
    steps: [
      [Share, 'Öffne „Teilen“. Je nach Ansicht findest du die Funktion unter „Mehr“.'],
      [SquarePlus, 'Wähle „Zu Home-Bildschirm hinzufügen“.'],
      [Check, 'Aktiviere „Als Web-App öffnen“ und tippe auf „Hinzufügen“.'],
    ],
  },
  {
    title: 'Android · Chrome',
    href: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=de-DE',
    steps: [
      [EllipsisVertical, 'Öffne oben rechts das Menü mit den drei Punkten.'],
      [Smartphone, 'Wähle „Zum Startbildschirm hinzufügen“ oder „Installieren und Verknüpfung erstellen“.'],
      [Check, 'Tippe auf „Installieren“ oder „Verknüpfung erstellen“ und bestätige die Auswahl.'],
    ],
  },
] as const

export function PhoneGuide() {
  return (
    <div className="grid gap-4 @min-[36rem]:grid-cols-2">
      {devices.map((device) => (
        <section key={device.title} className="rounded-xl border p-4">
          <h3>{device.title}</h3>
          <ol className="my-4 space-y-4">
            {device.steps.map(([Icon, text], i) => (
              <li key={text} className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <Icon aria-hidden size={21} />
                </span>
                <span>
                  {i + 1}. {text}
                </span>
              </li>
            ))}
          </ol>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={device.href}>
            Anleitung für {device.title}
          </a>
        </section>
      ))}
    </div>
  )
}

export function HelpTable({ rows }: { rows: string[][] }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={rows[0].join(', ')}
      className="overflow-x-auto rounded-xl border"
    >
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="bg-muted">
          <tr>
            {rows[0].map((t) => (
              <th key={t} scope="col" className="px-3 py-3">
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.slice(1).map((row) => (
            <tr key={row[0]}>
              <th scope="row" className="px-3 py-3 font-medium">
                {row[0]}
              </th>
              {row.slice(1).map((cell, i) => (
                <td key={i} className="px-3 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function FigureBlock({ kind, subject }: { kind: Figure; subject?: string }) {
  switch (kind) {
    case 'phone':
      return <PhoneGuide />
    case 'menu':
    case 'mobile':
      return <HelpImage name={kind} />
    case 'feedback':
      return <FeedbackForm subject={subject} />
    case 'tour':
      return <Intro />
    case 'calculator':
      return <PointsCalculator />
    case 'strategy':
      return (
        <HelpTable
          rows={[
            ['Ergebnis', 'Tipp 1:0', 'Tipp 2:0', 'Tipp 2:1'],
            ...[
              [1, 0],
              [2, 0],
              [2, 1],
              [3, 1],
              [3, 2],
              [1, 1],
            ].map(([h, a]) => [
              h + ':' + a,
              ...[
                [1, 0],
                [2, 0],
                [2, 1],
              ].map(([x, y]) => String(calculatePoints(x, y, h, a))),
            ]),
          ]}
        />
      )
    case 'comparison': {
      const players = participants.slice(3, 5)
      const details = players.map((p) => quality(p.userId, true).map((x) => x.value))
      return (
        <HelpTable
          rows={[
            ['Joker', ...players.map((p) => p.nickname)],
            ...['Gesetzt', 'Erfolgreich', 'Exakt', 'Nur Tendenz', 'Bonus'].map((label, i) => [
              label,
              ...details.map(([a, b, c, d]) =>
                String([a + b + c + d, a + b + c, a, c, 4 * a + 3 * b + 2 * c][i]),
              ),
            ]),
          ]}
        />
      )
    }
    case 'league': {
      return (
        <>
          <p className="text-sm text-secondary-text">Beispiel · nach zwölf Spieltagen</p>
          <LeagueTable table={exampleLeague().slice(0, 3)} />
        </>
      )
    }
    case 'tip':
    case 'joker':
    case 'day': {
      const sample = sampleDay(13)
      return (
        <Example
          kind={kind}
          phases={phases}
          matches={sample.matches.slice(0, 2).map((m) => ({
            ...m,
            picks: sample.tips
              .filter((t) => t.matchId === m.id)
              .slice(0, 2)
              .map((t, i) => ({
                name: participants[i].nickname,
                score: t.homeScore + ':' + t.awayScore,
                joker: t.isJoker,
              })),
          }))}
        />
      )
    }
    case 'distribution':
    case 'bonus':
      return (
        <Example
          kind={kind}
          options={['Runde', ...participants.map((p) => p.nickname)].map((name, i) => ({
            name,
            data: quality(participants[i - 1]?.userId, kind === 'bonus'),
          }))}
        />
      )
    case 'ranking':
      return <Example kind={kind} players={standings(8)} />
    case 'colors':
    case 'trend':
      return (
        <Example
          kind={kind}
          players={standings().slice(0, 3)}
          palette={
            kind === 'colors'
              ? palette.map((c) => ({
                  ...c,
                  available: !participants.slice(1).some((p) => p.color === c.hex),
                }))
              : []
          }
        />
      )
    case 'profile':
    case 'account':
      return (
        <Example
          kind={kind}
          players={standings().slice(0, 1)}
          options={kind === 'profile' ? [{ name: 'Alex', data: quality(participants[0].userId) }] : []}
        />
      )
  }
}

export function HelpArticle({
  article: a,
  origin,
  query,
  subject,
}: {
  article: Article
  origin?: string
  query?: string
  subject?: string
}) {
  const from = dashboardOrigin(origin)
  const params = new URLSearchParams()
  if (from) params.set('von', from)
  if (query) params.set('q', query)
  const suffix = params.size ? '?' + params : ''
  const toc =
    a.sections.length >= 3 && a.slug !== 'faq' ? (
      <nav aria-label="Abschnitte">
        {a.sections.map((s) => (
          <a
            className="flex min-h-11 items-center border-b py-2 text-sm leading-5 hover:underline"
            key={s.id}
            href={'#' + s.id}
          >
            {s.heading}
          </a>
        ))}
      </nav>
    ) : null
  const related = (
    <nav aria-label="Weitere Themen">
      <h2 className="mb-2 text-base">Weitere Themen</h2>
      {a.related.map((k) => (
        <Link
          className="flex min-h-11 items-center justify-between gap-2 border-b py-2 text-sm hover:underline"
          key={k}
          href={'/hilfe/' + k + suffix}
        >
          {titles[k]}
          <ChevronRight className="shrink-0" size={16} />
        </Link>
      ))}
    </nav>
  )
  return (
    <div className="@container mx-auto max-w-[1128px] pb-10">
      <div className="mb-4 flex flex-wrap justify-between gap-x-4 text-sm">
        <Link
          className="inline-flex min-h-11 items-center gap-2 hover:underline"
          href={'/hilfe' + (query ? '?q=' + encodeURIComponent(query) : '')}
        >
          <ArrowLeft size={16} />
          {query ? 'Suchergebnisse' : 'Hilfe & Spielregeln'}
        </Link>
        {from && (
          <Link className="inline-flex min-h-11 items-center hover:underline" href={from}>
            Zurück zur Ansicht <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <div className="grid items-start gap-8 @min-[55rem]:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="surface-raised min-w-0 space-y-10 rounded-2xl px-4 py-6 leading-7 @min-[34rem]:p-9 [&_p]:max-w-[72ch]">
          <header className="space-y-3 border-b pb-6">
            <p className="text-sm font-medium text-secondary-text">{a.category}</p>
            <h1 className="text-2xl leading-tight wrap-anywhere sm:text-3xl">{a.title}</h1>
            <p className="text-secondary-text sm:text-lg">{a.intro}</p>
            {toc && (
              <details className="@min-[55rem]:hidden">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">Auf dieser Seite</summary>
                {toc}
              </details>
            )}
          </header>
          {a.slug === 'faq' && <OpenQuestion />}
          {a.sections.map((s) =>
            a.slug === 'faq' && s.target ? (
              <details key={s.id} id={s.id} className="mb-3 scroll-mt-24 border-b pb-2">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">{s.heading}</summary>
                <p>{s.text}</p>
                <Link
                  className="inline-flex min-h-11 items-center underline"
                  href={'/hilfe/' + s.target.replace('#', suffix + '#')}
                >
                  Zum Artikel
                </Link>
              </details>
            ) : (
              <section id={s.id} key={s.id} className="scroll-mt-24 space-y-4">
                <h2 className="text-xl leading-snug sm:text-2xl">{s.heading}</h2>
                <p>{s.text}</p>
                {s.steps && (
                  <ol className="space-y-3">
                    {s.steps.map((step, i) => (
                      <li className="flex items-start gap-3" key={step}>
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-wide text-sm"
                        >
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
                {s.table && <HelpTable rows={s.table} />}
                {s.note && (
                  <Alert role="note" className="bg-muted py-4 text-base leading-6">
                    <Info />
                    <p>{s.note}</p>
                  </Alert>
                )}
                {s.figure && <FigureBlock kind={s.figure} subject={subject} />}
                {s.target && (
                  <Link href={s.target} className="inline-flex min-h-11 items-center underline">
                    Zur Verwaltung
                    <ArrowRight size={16} />
                  </Link>
                )}
              </section>
            ),
          )}
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
            {a.action && (
              <Button asChild className="min-h-11">
                <Link href={a.action[0]}>
                  {a.action[1]}
                  <ArrowRight />
                </Link>
              </Button>
            )}
            {a.slug !== 'feedback' && (
              <Link
                href={'/hilfe/feedback?artikel=' + a.slug}
                className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                Rückmeldung zum Artikel
              </Link>
            )}
          </footer>
        </article>
        <aside className="hidden space-y-8 @min-[55rem]:sticky @min-[55rem]:top-24 @min-[55rem]:block @min-[55rem]:max-h-[calc(100dvh-8rem)] @min-[55rem]:overflow-auto">
          {toc && (
            <div>
              <h2 className="mb-2 text-base">Auf dieser Seite</h2>
              {toc}
            </div>
          )}
          {related}
        </aside>
        <div className="@min-[55rem]:hidden">{related}</div>
      </div>
    </div>
  )
}
