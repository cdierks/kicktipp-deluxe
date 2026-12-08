export type HeaderSyncMatchday = {
  id: string
  matchdayNumber: number
}

/** Future days may already exist in the season, but navigation ends at the active day. */
export function getHeaderMatchdayNavigation({
  displayedMatchdayNumber, activeMatchdayNumber, matchdayNumbers,
}: {
  displayedMatchdayNumber?: number
  activeMatchdayNumber?: number
  matchdayNumbers: number[]
}): { previous: number | null; next: number | null } {
  const available = matchdayNumbers
    .filter(number => activeMatchdayNumber !== undefined && number <= activeMatchdayNumber)
    .sort((a, b) => a - b)
  const index = available.indexOf(displayedMatchdayNumber ?? -1)
  return {
    previous: index > 0 ? available[index - 1] : null,
    next: index >= 0 ? available[index + 1] ?? null : null,
  }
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
