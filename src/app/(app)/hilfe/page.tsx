import { getVerifiedUser } from '@/lib/auth-guards'
import { articles } from '@/lib/help'
import { guide } from './guide'
import { Help } from './help'
export const metadata = { title: 'Hilfe & Spielregeln' }
export default async function HelpPage() {
  const user = await getVerifiedUser()
  return <Help articles={user?.role === 'ADMIN' ? [...articles, guide] : articles} />
}
