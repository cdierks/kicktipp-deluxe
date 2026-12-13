'use client'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  ChevronRight,
  Search,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Lightbulb,
  UserRound,
  LifeBuoy,
  SquarePen,
} from 'lucide-react'
import { Intro } from '@/components/intro'
import { Input } from '@/components/ui/input'
import { legacy, titles } from '@/lib/help-links'
import { search, type Article } from '@/lib/help'

const icons = [BookOpen, SquarePen, CalendarDays, ChartNoAxesCombined, UserRound, Lightbulb, LifeBuoy]
export function Help({ articles }: { articles: Article[] }) {
  const router = useRouter()
  const q = useSearchParams().get('q') ?? ''
  const [query, setQuery] = useState(q)
  useEffect(() => setQuery(q), [q])
  useEffect(() => {
    function follow() {
      const key = location.hash.slice(1)
      if (Object.hasOwn(legacy, key)) router.replace('/hilfe/' + legacy[key])
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [router])
  const hits = query.trim() ? search(articles, query) : null
  return (
    <div className="@container mx-auto max-w-[1128px] pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">Hilfe & Spielregeln</h1>
        <Intro />
      </div>
      <div className="relative my-5">
        <Search aria-hidden className="absolute top-4 left-4 size-5 text-secondary-text" />
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            const v = e.target.value
            setQuery(v)
            history.replaceState(null, '', v ? '/hilfe?q=' + encodeURIComponent(v) : '/hilfe')
          }}
          className="h-13 rounded-xl bg-card pl-12 text-base"
          aria-label="Hilfe durchsuchen"
          placeholder="Hilfe durchsuchen"
        />
      </div>
      {hits ? (
        <>
          <p role="status" className="mb-4 text-secondary-text">
            {hits.length
              ? hits.length + ' passende Abschnitte'
              : 'Kein Treffer. Versuche es mit „Joker“ oder „Farbe“.'}
          </p>
          <div className="surface-raised divide-y rounded-2xl">
            {hits.map((h) => (
              <Link
                className="block p-5 hover:bg-muted"
                key={h.href}
                href={h.href.replace('#', '?q=' + encodeURIComponent(query) + '#')}
              >
                <span className="text-sm text-secondary-text">{h.title}</span>
                <strong className="my-1 block">{h.heading}</strong>
                <span className="line-clamp-2 text-sm">{h.text}</span>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <>
          <nav aria-label="Direkt zu" className="mb-8 flex flex-wrap gap-2">
            {(['tippen', 'punkte', 'spielerfarben'] as const).map((s) => (
              <Link
                key={s}
                href={'/hilfe/' + s}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium hover:bg-muted"
              >
                {s === 'punkte' ? 'Punkterechner' : s === 'tippen' ? 'Abgabefrist' : titles[s]}
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </nav>
          <div className="grid gap-x-10 gap-y-8 @min-[46rem]:grid-cols-2">
            {Array.from(new Set(articles.map((a) => a.category))).map((group, i) => {
              const Icon = icons[i]
              return (
                <section key={group}>
                  <h2 className="mb-3 flex items-center gap-3 text-lg">
                    <Icon size={20} strokeWidth={1.6} />
                    {group}
                  </h2>
                  <div className="surface-raised divide-y overflow-hidden rounded-xl">
                    {articles
                      .filter((a) => a.category === group)
                      .map((a) => (
                        <Link
                          key={a.slug}
                          href={'/hilfe/' + a.slug}
                          className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-muted focus-visible:outline-offset-[-3px]"
                        >
                          <div>
                            <span className="font-semibold">{a.title}</span>
                            <p className="mt-1 text-sm leading-5 text-secondary-text">{a.intro}</p>
                          </div>
                          <ChevronRight size={18} className="shrink-0 text-secondary-text" />
                        </Link>
                      ))}
                  </div>
                </section>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
