'use client'

import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { HeaderSyncMatchday } from '@/lib/header-matchday'

export function MatchdaySyncButton({ matchday, pending, onSync, compact = false }: {
  matchday: HeaderSyncMatchday
  pending: boolean
  onSync: () => void
  compact?: boolean
}) {
  const label = pending
    ? `Spieltag ${matchday.matchdayNumber} wird aktualisiert`
    : `Spieltag ${matchday.matchdayNumber} aktualisieren`

  return <Button
    type="button"
    variant="outline"
    size={compact ? 'icon' : 'default'}
    className={compact ? 'size-11' : 'h-11'}
    disabled={pending}
    aria-busy={pending}
    aria-label={label}
    title={label}
    onClick={onSync}
  >
    <RefreshCw aria-hidden="true" className={`size-4 ${pending ? 'animate-spin motion-reduce:animate-none' : ''}`} strokeWidth={1.5} />
    {!compact && (pending ? 'Wird aktualisiert…' : label)}
  </Button>
}

