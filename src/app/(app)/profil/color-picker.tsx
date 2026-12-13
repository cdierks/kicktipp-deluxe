'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { setUserColor } from '@/actions/color.actions'
import { ColorOptions } from '@/components/color-options'

interface PaletteColor {
  hex: string
  label: string
  available: boolean // false = taken by another user
}

interface Props {
  palette: PaletteColor[]
  currentColor: string | null
}

export function ColorPicker({ palette, currentColor }: Props) {
  const [selected, setSelected] = useState<string | null>(currentColor)
  const [pending, startTransition] = useTransition()

  function pick(hex: string) {
    if (pending) return
    const next = selected === hex ? null : hex
    setSelected(next)
    startTransition(async () => {
      try {
        const res = await setUserColor(next)
        if (res.error) {
          toast.error(res.error)
          setSelected(selected)
          return
        }
        toast.success(next ? 'Farbe gespeichert' : 'Farbe entfernt')
      } catch {
        setSelected(selected)
        toast.error('Die Farbe konnte nicht gespeichert werden. Bitte versuche es erneut.')
      }
    })
  }

  return <ColorOptions palette={palette} selected={selected} pick={pick} pending={pending} />
}
