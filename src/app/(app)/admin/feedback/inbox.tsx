'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { manageFeedback } from '@/actions/help.actions'
import { states, categories } from '@/lib/feedback'
import { Button } from '@/components/ui/button'

type Entry = {
  id: string
  message: string
  category: keyof typeof categories
  status: keyof typeof states
  createdAt: Date
  user: { nickname: string }
}

const format = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin',
})

export function Inbox({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState('')
  const [pending, start] = useTransition()
  const visible = entries.filter(entry => !filter || entry.status === filter)
  const options = Object.entries(states).map(([key, name]) => <option key={key} value={key}>{name}</option>)
  function change(id: string, operation: string) {
    if (operation === 'delete' && !window.confirm('Diese Nachricht endgültig löschen?')) return
    start(async () => {
      try {
        await manageFeedback(id, operation)
        toast.success(operation === 'delete' ? 'Nachricht gelöscht' : 'Status geändert')
      } catch {
        toast.error('Die Änderung konnte nicht gespeichert werden. Lade die Seite erneut.')
      }
    })
  }
  return <>
    <label className="flex items-center gap-3">Status
      <select className="min-h-11 rounded-lg border bg-background px-3" value={filter}
        onChange={event => setFilter(event.target.value)}><option value="">Alle</option>{options}</select>
    </label>
    {!visible.length && <p>Keine Nachrichten vorhanden.</p>}
    {visible.map(entry => <article key={entry.id} className="surface-raised space-y-4 rounded-xl p-4">
      <header>
        <h2 className="text-lg">{entry.user.nickname} · {categories[entry.category]}</h2>
        <p className="text-sm text-muted-foreground">{format.format(entry.createdAt)}</p>
      </header>
      <p className="whitespace-pre-wrap wrap-anywhere">{entry.message}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select aria-label={'Status der Nachricht von ' + entry.user.nickname}
          className="min-h-11 rounded-lg border bg-background px-2" value={entry.status}
          disabled={pending} onChange={event => change(entry.id, event.target.value)}>{options}</select>
        <Button variant="outline" disabled={pending} onClick={() => change(entry.id, 'delete')}>Löschen</Button>
      </div>
    </article>)}
  </>
}
