'use client'
import {titles,type Slug} from '@/lib/help-links'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTheme } from '@/components/theme-provider'
import { ChevronLeft, ChevronRight, Monitor, Moon, Sun } from 'lucide-react'
import { MobileAccountSheet } from '@/components/mobile-account-sheet'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { dashboardViewLabels, getDashboardViewHref, parseDashboardView } from '@/lib/dashboard-view'
import { toast } from 'sonner'
import { syncMatchday } from '@/actions/sync.actions'
import { getHeaderMatchdayNavigation, getHeaderSyncMatchday, type HeaderSyncMatchday } from '@/lib/header-matchday'
import { MatchdaySyncButton } from '@/components/matchday-sync-control'

export type AppHeaderMatchdayContext = {
  id: string
  deadlineLabel: string
  deadlinePassed: boolean
  matchdayNumber: number
  matchdayNumbers: number[]
  seasonLabel: string
}

const routeLabels: Record<string, string> = {
  dashboard: 'Spieltag', tippen: 'Tippen', profil: 'Konto verwalten', spieler: 'Spielerprofil',
  hilfe: 'Hilfe & Spielregeln', spielleiter: 'Hilfe für Spielleiter', feedback: 'Rückmeldungen',
  admin: 'Admin', benutzer: 'Benutzer', spieltage: 'Spieltage', ergebnisse: 'Ergebnisse', farben: 'Farben',
}

export function AppHeader({ isAdmin, matchday, syncMatchdays = [] }: {
  isAdmin: boolean
  matchday?: AppHeaderMatchdayContext | null
  syncMatchdays?: HeaderSyncMatchday[]
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [syncPending, startSync] = useTransition()
  const syncInFlight = useRef(false)
  const searchParams = useSearchParams()
  const { theme = 'system', setTheme } = useTheme()
  const [themeMounted, setThemeMounted] = useState(false)
  const segments = pathname.split('/').filter(Boolean)
  const root = segments[0] ?? 'dashboard'
  const view = parseDashboardView(searchParams.get('ansicht'))
  const syncTarget = getHeaderSyncMatchday({
    pathname, view, isAdmin, activeMatchdayId: matchday?.id, matchdays: syncMatchdays,
  })
  function handleSync() {
    if (!syncTarget || syncInFlight.current) return
    const target = syncTarget
    syncInFlight.current = true
    startSync(async () => {
      try {
        const result = await syncMatchday(target.id)
        if ('error' in result) {
          toast.error(result.error)
          return
        }
        toast.success(`Spieltag ${target.matchdayNumber} aktualisiert · ${result.upserted} Spiele synchronisiert`)
        router.refresh()
      } catch {
        toast.error('Der Spieltag konnte nicht aktualisiert werden. Bitte versuche es erneut.')
      } finally {
        syncInFlight.current = false
      }
    })
  }
  const rootLabel = root === 'dashboard' ? dashboardViewLabels[view] : routeLabels[root] ?? 'Kicktipp Deluxe'
  const current = segments.at(-1) ?? root
  const currentLabel = (root === "hilfe" && Object.hasOwn(titles,current) ? titles[current as Slug] : undefined) ?? routeLabels[current] ?? (root === 'dashboard' ? `Spieltag ${current}` : rootLabel)
  const hasParent = segments.length > 1 && currentLabel !== rootLabel
  const matchdayNumber = root === 'dashboard' && /^\d+$/.test(segments[1] ?? '') ? Number(segments[1]) : matchday?.matchdayNumber
  const mobileTitle = view === 'spieltag' && root === 'dashboard' && matchdayNumber ? `Spieltag ${matchdayNumber}` : currentLabel
  const { previous, next } = getHeaderMatchdayNavigation({
    displayedMatchdayNumber: matchdayNumber,
    activeMatchdayNumber: matchday?.matchdayNumber,
    matchdayNumbers: matchday?.matchdayNumbers ?? [],
  })
  const matchdayHref = (number: number) => getDashboardViewHref(number === matchday?.matchdayNumber ? '/dashboard' : `/dashboard/${number}`, view)
  const displayedTheme = themeMounted ? theme : 'system'
  const ThemeIcon = displayedTheme === 'light' ? Sun : displayedTheme === 'dark' ? Moon : Monitor
  const cycleTheme = () => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light')
  useEffect(() => setThemeMounted(true), [])
  return <header className="app-content-header sticky top-0 z-30 border-b">
    <div className="flex h-(--mobile-app-header-height) items-center gap-1 px-3 min-[400px]:gap-3 min-[400px]:px-4 min-[760px]:hidden">
      <MobileAccountSheet isAdmin={isAdmin} />
      {root === 'dashboard' && matchdayNumber ? <div className="flex min-w-0 flex-1 items-center gap-0.5">{previous ? <Link href={matchdayHref(previous)} className="mobile-matchday-arrow" aria-label={`Spieltag ${previous} anzeigen`}><ChevronLeft className="size-5" /></Link> : <button type="button" className="mobile-matchday-arrow" aria-label="Kein vorheriger Spieltag verfügbar" disabled><ChevronLeft className="size-5" /></button>}<span className="min-w-0 flex-1 truncate text-center text-base font-wide">{mobileTitle}</span>{next ? <Link href={matchdayHref(next)} className="mobile-matchday-arrow" aria-label={`Spieltag ${next} anzeigen`}><ChevronRight className="size-5" /></Link> : <button type="button" className="mobile-matchday-arrow" aria-label="Kein weiterer Spieltag verfügbar" disabled><ChevronRight className="size-5" /></button>}</div> : <div className="min-w-0 flex-1"><p className="truncate text-lg font-wide">{mobileTitle}</p><p className="truncate text-xs text-secondary-text">{matchday?.seasonLabel ?? 'Kicktipp Deluxe'}</p></div>}
      {syncTarget && <MatchdaySyncButton matchday={syncTarget} pending={syncPending} onSync={handleSync} compact />}
      <button type="button" onClick={cycleTheme} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-secondary-text hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" aria-label={`Darstellung ändern, aktuell ${displayedTheme === 'light' ? 'Hell' : displayedTheme === 'dark' ? 'Dunkel' : 'System'}`}><ThemeIcon className="size-5" strokeWidth={1.5} /></button>
    </div>
    <div className="hidden h-16 items-center gap-3 px-8 min-[760px]:flex">
      <SidebarTrigger className="app-sidebar-trigger size-10" aria-label="Seitenleiste ein- oder ausklappen" />
      <Breadcrumb><BreadcrumbList>{hasParent ? <><BreadcrumbItem><BreadcrumbLink asChild><Link href={root === 'dashboard' ? getDashboardViewHref('/dashboard', view) : `/${root}`}>{rootLabel}</Link></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{currentLabel}</BreadcrumbPage></BreadcrumbItem></> : <BreadcrumbItem><BreadcrumbPage>{rootLabel}</BreadcrumbPage></BreadcrumbItem>}</BreadcrumbList></Breadcrumb>
      {syncTarget && <div className="ml-auto flex items-center gap-3">
        <MatchdaySyncButton matchday={syncTarget} pending={syncPending} onSync={handleSync} />
      </div>}
    </div>
  </header>
}
