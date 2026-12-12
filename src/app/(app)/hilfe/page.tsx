import { getVerifiedUser } from '@/lib/auth-guards'
import { topics } from '@/lib/help'
import { Help } from './help'

export default async function HelpPage() {
  const user = await getVerifiedUser()
  return <Help title="Hilfe & Spielregeln" sections={topics} admin={user?.role === 'ADMIN'} />
}
