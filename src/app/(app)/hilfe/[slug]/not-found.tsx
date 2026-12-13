import Link from 'next/link'
export default function Missing() {
  return (
    <div className="space-y-4">
      <h1>Hilfeseite nicht gefunden</h1>
      <Link className="underline" href="/hilfe">
        Zur Hilfeübersicht
      </Link>
    </div>
  )
}
