'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getVerifiedUser, requireAdmin } from '@/lib/auth-guards'
import { prisma } from '@/lib/prisma'
import { feedbackInput } from '@/lib/feedback'
import { FeedbackStatus } from '@/generated/prisma/enums'
import { consumeRateLimit } from '@/lib/rate-limit'

export async function finishIntro() {
  const user = await getVerifiedUser()
  if (!user) throw new Error('Bitte melde dich erneut an.')
  await prisma.user.update({ where: { id: user.id }, data: { introDone: true } })
}

export async function sendFeedback(data: FormData) {
  const user = await getVerifiedUser()
  if (!user) return 'Bitte melde dich erneut an.'
  const input = feedbackInput.safeParse({
    category: data.get('category'), message: data.get('message'),
  })
  if (!input.success) return 'Wähle eine Kategorie und gib eine Nachricht mit bis zu 3.000 Zeichen ein.'
  if (!consumeRateLimit('feedback:' + user.id, 5, 10 * 60_000)) {
    return 'Du hast schon mehrere Nachrichten verschickt. Versuch es in zehn Minuten noch einmal.'
  }
  await prisma.feedback.create({ data: { ...input.data, userId: user.id } })
  revalidatePath('/admin/feedback')
  return null
}

export async function manageFeedback(id: string, operation: string) {
  await requireAdmin()
  const where = { id: z.string().min(1).max(191).parse(id) }
  if (operation === 'delete') {
    await prisma.feedback.delete({ where })
  } else {
    const status = z.nativeEnum(FeedbackStatus).parse(operation)
    await prisma.feedback.update({ where, data: { status } })
  }
  revalidatePath('/admin/feedback')
}
