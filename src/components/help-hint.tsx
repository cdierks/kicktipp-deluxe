'use client'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { dashboardOrigin, notes, destinations, titles, type Slug } from '@/lib/help-links'

export function HelpHint({ name, label }: { name: keyof typeof notes; label: string }) {
  const mobile = useIsMobile()
  const path = usePathname()
  const view = useSearchParams().get('ansicht')
  const origin = dashboardOrigin(path + (view ? '?ansicht=' + view : ''))
  const [slug, section] = destinations[name].split('#')
  const trigger = (
    <button
      type="button"
      className="-my-2 inline-flex size-11 shrink-0 items-center justify-center align-middle rounded-full hover:bg-current/10 focus-visible:outline-2"
      aria-label={'Hilfe zu ' + label}
    >
      <Info size={17} strokeWidth={1.7} aria-hidden />
    </button>
  )
  const link = (
    <Link
      href={'/hilfe/' + slug + (origin ? '?von=' + encodeURIComponent(origin) : '') + '#' + section}
      className="inline-flex min-h-11 items-center underline underline-offset-4"
    >
      {titles[slug as Slug]}
    </Link>
  )
  if (mobile)
    return (
      <Sheet>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl p-5 pb-[max(20px,env(safe-area-inset-bottom))] [&>button]:size-11"
        >
          <SheetTitle className="pr-10">{label}</SheetTitle>
          <SheetDescription className="text-base leading-relaxed text-foreground">
            {notes[name]}
          </SheetDescription>
          {link}
        </SheetContent>
      </Sheet>
    )
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="max-w-[90vw] space-y-2 text-sm" aria-label={label}>
        <strong>{label}</strong>
        <p>{notes[name]}</p>
        {link}
      </PopoverContent>
    </Popover>
  )
}
