import { redirect } from 'next/navigation'
import { getVerifiedUser } from '@/lib/auth-guards'
import { guide } from '../guide'
import { HelpArticle } from '../article'
export const metadata = { title: guide.title }
export default async function GuidePage() {
  const user = await getVerifiedUser()
  if (user?.role !== 'ADMIN') redirect('/dashboard')
  return <HelpArticle article={guide} />
}
