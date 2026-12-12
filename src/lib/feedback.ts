import { z } from 'zod'
import { FeedbackCategory, FeedbackStatus } from '@/generated/prisma/enums'

export const categories = {
  ERROR: 'Fehler melden', IDEA: 'Verbesserungsvorschlag', OTHER: 'Sonstiges',
} satisfies Record<FeedbackCategory, string>

export const states = {
  NEW: 'Neu', ACTIVE: 'In Bearbeitung', DONE: 'Erledigt',
} satisfies Record<FeedbackStatus, string>

export const feedbackInput = z.object({
  category: z.nativeEnum(FeedbackCategory),
  message: z.string().trim().min(1).max(3000),
})
