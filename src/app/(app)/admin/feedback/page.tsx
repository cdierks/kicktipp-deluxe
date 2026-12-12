import { redirect } from 'next/navigation'
import { getVerifiedUser } from '@/lib/auth-guards'
import { prisma } from '@/lib/prisma'
import { Inbox } from './inbox'

export default async function FeedbackPage() {
  const user = await getVerifiedUser()
  if (user?.role !== 'ADMIN') redirect('/dashboard')
  const entries = await prisma.feedback.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, message: true, category: true, status: true, createdAt: true,
      user: { select: { nickname: true } } },
  })
  return <div className="mx-auto max-w-3xl space-y-5">
    <h1 className="text-2xl">Rückmeldungen</h1>
    <Inbox entries={entries} />
  </div>
}
