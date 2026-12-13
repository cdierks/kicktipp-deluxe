'use client'

import { useState, useTransition } from 'react'
import { sendFeedback } from '@/actions/help.actions'
import { categories } from '@/lib/feedback'
import { Button } from '@/components/ui/button'

export function FeedbackForm({ subject }: { subject?: string }) {
  const [pending, start] = useTransition()
  const [notice, setNotice] = useState('')
  return (
    <form
      className="grid gap-3"
      onChange={() => setNotice('')}
      onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        start(async () => {
          try {
            const error = await sendFeedback(data)
            if (!error) {
              form.reset()
              const field = form.elements.namedItem('message')
              if (field instanceof HTMLTextAreaElement) field.value = ''
            }
            setNotice(error ?? 'Deine Nachricht ist beim Spielleiter eingegangen.')
          } catch {
            setNotice('Die Nachricht konnte nicht verschickt werden. Versuch es später noch einmal.')
          }
        })
      }}
    >
      <label>
        Kategorie
        <select
          name="category"
          disabled={pending}
          className="mt-1 block min-h-11 w-full rounded-lg border bg-background px-2"
        >
          {Object.entries(categories).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nachricht
        <textarea
          defaultValue={subject ? 'Zur Hilfe „' + subject + '“\n' : ''}
          required
          disabled={pending}
          name="message"
          rows={5}
          maxLength={3000}
          className="mt-1 block w-full rounded-lg border bg-background p-3 text-base"
        />
      </label>
      <Button className="justify-self-start" disabled={pending}>
        {pending ? 'Wird verschickt …' : 'Nachricht senden'}
      </Button>
      <p role="status">{notice}</p>
    </form>
  )
}
