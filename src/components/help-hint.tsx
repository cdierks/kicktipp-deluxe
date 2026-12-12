'use client'

import Link from 'next/link'
import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { notes } from '@/lib/help'

export function HelpHint({ name, label }: { name: keyof typeof notes; label: string }) {
  const topic = name === 'speichern' ? 'abgabefrist' : name === 'risiko' || name === 'bonus' ? 'statistiken' : name
  return <Popover>
    <PopoverTrigger asChild>
      <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded text-sm text-secondary-text hover:underline focus-visible:outline-2">
        <Info size={16} aria-hidden />{label}
      </button>
    </PopoverTrigger>
    <PopoverContent className="max-w-[90vw] space-y-3 text-sm" aria-label={label}>
      <p>{notes[name]}</p>
      <Link href={'/hilfe#' + topic} className="inline-block underline underline-offset-4">Mehr dazu</Link>
    </PopoverContent>
  </Popover>
}
