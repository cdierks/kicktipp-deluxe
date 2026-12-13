'use client'

import { useState, useTransition } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { finishIntro } from '@/actions/help.actions'
import { tour } from '@/lib/help-links'

export function Intro({ automatic = false }: { automatic?: boolean }) {
  const [open, setOpen] = useState(automatic)
  const [step, setStep] = useState(0)
  const [pending, start] = useTransition()
  const [error, setError] = useState(false)
  function close() {
    if (!automatic || error) return setOpen(false)
    if (pending) return
    start(async () => {
      try {
        await finishIntro()
        setOpen(false)
      } catch {
        setError(true)
      }
    })
  }
  return <Dialog open={open} onOpenChange={show => {
    if (!show) return close()
    setStep(0)
    setOpen(true)
  }}>
    {!automatic && <DialogTrigger asChild><Button variant="outline">Einführung ansehen</Button></DialogTrigger>}
    <DialogContent showCloseButton={false}>
      <DialogHeader aria-live="polite">
        <p className="text-sm text-muted-foreground">Einführung · {step + 1} von {tour.length}</p>
        <DialogTitle>{tour[step][0]}</DialogTitle>
        <DialogDescription className="text-base leading-relaxed">{tour[step][1]}</DialogDescription>
      </DialogHeader>
      {error && <p role="alert">Die Einstellung konnte nicht gespeichert werden. Die Einführung kann beim nächsten Anmelden erneut erscheinen.</p>}
      <div className="flex flex-wrap items-center justify-end gap-2 max-sm:[&>button]:px-2 max-sm:[&>button]:text-xs">
        <Button className="mr-auto" variant="ghost" disabled={pending} onClick={close}>{error ? 'Schließen' : 'Überspringen'}</Button>
        {step > 0 && <Button variant="outline" disabled={pending} onClick={() => setStep(step - 1)}>Zurück</Button>}
        <Button disabled={pending} onClick={() => step + 1 === tour.length ? close() : setStep(step + 1)}>
          {step + 1 === tour.length ? 'Fertig' : 'Weiter'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
}
