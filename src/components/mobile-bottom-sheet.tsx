'use client'

import { FocusScope } from '@radix-ui/react-focus-scope'
import { GlassSheet } from '@zakisheriff/liquid-glass'
import { useEffect, useState, type ReactNode } from 'react'
import { IconX } from '@/components/app-icons'

type MobileBottomSheetProps = {
  title: string
  header: ReactNode
  children: ReactNode
  trigger: HTMLButtonElement
  onDismiss: () => void
}

// GlassSheet owns the scroll container and keeps it mounted during dismissal.
function trackSheetScroll(header: HTMLDivElement | null) {
  const sheet = header?.closest('.lg-sheet')
  if (!header || !sheet) return

  const update = () => header.toggleAttribute('data-scrolled', sheet.scrollTop > 0)
  update()
  sheet.addEventListener('scroll', update, { passive: true })
  return () => sheet.removeEventListener('scroll', update)
}

export function MobileBottomSheet({ title, header, children, trigger, onDismiss }: MobileBottomSheetProps) {
  const [open, setOpen] = useState(true)
  const close = () => setOpen(false)

  // The portal lives outside the mobile list, so hiding the list alone is insufficient.
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 759px)')
    const checkViewport = () => {
      if (!mobile.matches) onDismiss()
    }
    checkViewport()
    mobile.addEventListener('change', checkViewport)
    return () => mobile.removeEventListener('change', checkViewport)
  }, [onDismiss])

  return (
    <GlassSheet open={open} onClose={close} aria-label={title}>
      <FocusScope
        className="matchday-sheet"
        trapped
        loop
        onUnmountAutoFocus={event => {
          // GlassSheet keeps its content mounted until the exit spring finishes.
          event.preventDefault()
          if (!open) {
            trigger.focus({ preventScroll: true })
            onDismiss()
          }
        }}
      >
        <div ref={trackSheetScroll} className="matchday-sheet-header flex items-center justify-between gap-2 px-5 pb-1 text-sm text-secondary-text">
          {header}
          <button type="button" onClick={close} aria-label="Details schließen" className="flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <IconX className="size-5" />
          </button>
        </div>
        {children}
      </FocusScope>
    </GlassSheet>
  )
}
