'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ChevronDown, Search, Share, SquarePlus, EllipsisVertical, Smartphone, Check, ArrowUpRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Intro } from '@/components/intro'
import { FeedbackForm } from '@/components/feedback-form'
import { PointsCalculator } from '@/components/points-calculator'
import { matchesTopic, type Topic } from '@/lib/help'

const devices = [
  { title: 'iPhone · Safari', href: 'https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios',
    steps: [[Share, 'Öffne „Teilen“. Je nach Ansicht findest du die Funktion unter „Mehr“.'],
      [SquarePlus, 'Wähle „Zu Home-Bildschirm hinzufügen“.'],
      [Check, 'Aktiviere „Als Web-App öffnen“ und tippe auf „Hinzufügen“.']] },
  { title: 'Android · Chrome', href: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=de-DE',
    steps: [[EllipsisVertical, 'Öffne oben rechts das Menü mit den drei Punkten.'],
      [Smartphone, 'Wähle „Zum Startbildschirm hinzufügen“ oder „Installieren und Verknüpfung erstellen“.'],
      [Check, 'Tippe auf „Installieren“ oder „Verknüpfung erstellen“ und bestätige die Auswahl.']] },
] as const

function PhoneGuide() {
  return <div className="grid gap-4 sm:grid-cols-2">{devices.map(device =>
    <section key={device.title} className="rounded-xl border p-4">
      <h3>{device.title}</h3>
      <ol className="my-4 space-y-4">{device.steps.map(([Icon, text], i) =>
        <li key={text} className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><Icon aria-hidden size={21}/></span>
          <span>{i + 1}. {text}</span>
        </li>)}</ol>
      <a className="underline underline-offset-4" href={device.href}>Anleitung für {device.title}</a>
    </section>)}</div>
}

type Props = { title: string; sections: Topic[]; admin?: boolean; guide?: boolean }

export function Help({ title, sections, admin, guide }: Props) {
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState('')
  const [expanded, setExpanded] = useState<string[]>([])
  const searching = Boolean(query.trim())
  const visible = sections.filter(topic => matchesTopic(topic, query))
  const showGuide = admin && matchesTopic({ id: 'guide', title: 'Hilfe für Spielleiter Admin', items: [] }, query)
  const count = visible.length + (showGuide ? 1 : 0)
  function jump(id: string) {
    setQuery('')
    setExpanded(prev => prev.includes(id) ? prev : [...prev, id])
    setTarget(id)
  }

  useEffect(() => {
    if (!target) return
    const section = document.getElementById(target)
    section?.querySelector('summary')?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
    setTarget('')
  }, [target])

  useEffect(() => {
    function follow() {
      const id = location.hash.slice(1)
      if (sections.some(topic => topic.id === id)) jump(id)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [sections])

  return <div className="mx-auto max-w-4xl space-y-5 pb-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {guide ? <Link className="underline" href="/hilfe">Hilfe & Spielregeln</Link> : <Intro />}
    </div>
    <div className="relative">
      <Search className="absolute left-3 top-3 size-5 text-muted-foreground" aria-hidden />
      <Input type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Hilfe durchsuchen" aria-label="Hilfe durchsuchen" className="h-11 pl-10" />
    </div>
    {searching && <p role="status" className="text-sm">{count === 1 ? 'Ein passendes Thema' : count ? count + ' passende Themen' : 'Kein passendes Thema gefunden.'}</p>}
    <div className="surface-raised divide-y divide-border rounded-2xl">
      {sections.map(topic => {
        const { id, title, items, link } = topic
        const open = searching || expanded.includes(id)
        const hits = searching ? items.filter(item => matchesTopic({ ...topic, items: [item] }, query)) : items
        return <details key={id} id={id} hidden={!visible.includes(topic)} open={open}
          className="group scroll-mt-24">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 font-medium hover:bg-muted focus-visible:outline-2 sm:px-6 [&::-webkit-details-marker]:hidden"
            onClick={event => {
              event.preventDefault()
              if (searching) return jump(id)
              if (open) {
                setExpanded(prev => prev.filter(value => value !== id))
                if (location.hash === '#' + id) history.replaceState(null, '', location.pathname)
              } else {
                history.replaceState(null, '', '#' + id)
                setExpanded(prev => [...prev, id])
              }
            }}>
            {title}<ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-5 px-4 pb-6 pt-1 text-[15px] leading-relaxed sm:px-6">
            {(hits.length ? hits : items).map(([question, answer]) => <div key={question}>
              <h3 className="mb-1 text-base font-semibold">{question}</h3>
              <p className="max-w-prose text-secondary-text">{answer}</p>
            </div>)}
            {id === 'punkte' && <PointsCalculator />}
            {id === 'smartphone' && <PhoneGuide />}
            {id === 'feedback' && <FeedbackForm />}
            {link && <Link className="inline-block underline underline-offset-4" href={link[0]}
              onClick={() => { if (link[0].startsWith('#')) jump(link[0].slice(1)) }}>{link[1]}</Link>}
          </div>
        </details>
      })}
      {showGuide &&
        <Link className="flex min-h-14 items-center justify-between px-4 font-medium hover:bg-muted sm:px-6" href="/hilfe/spielleiter">
          Hilfe für Spielleiter<ArrowUpRight size={17} aria-hidden />
        </Link>}
    </div>
  </div>
}
