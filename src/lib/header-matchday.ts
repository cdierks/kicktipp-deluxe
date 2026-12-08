export type HeaderSyncMatchday = {
  id: string
  matchdayNumber: number
}

/** Resolve only real matchday routes; never fall back to the active day on an invalid URL. */
export function getHeaderSyncMatchday({
  pathname, view, isAdmin, activeMatchdayId, matchdays,
}: {
  pathname: string
  view: string
  isAdmin: boolean
  activeMatchdayId?: string
  matchdays: HeaderSyncMatchday[]
}): HeaderSyncMatchday | null {
  if (!isAdmin || view !== 'spieltag') return null
  if (pathname === '/dashboard') {
    return matchdays.find(day => day.id === activeMatchdayId) ?? null
  }
  const historical = /^\/dashboard\/([1-9]|[12]\d|3[0-4])$/.exec(pathname)
  return historical
    ? matchdays.find(day => day.matchdayNumber === Number(historical[1])) ?? null
    : null
}
