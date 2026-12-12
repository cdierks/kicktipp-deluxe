import { Intro } from '@/components/intro'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/app-header'
import { AppSidebar } from '@/components/app-sidebar'
import { MobileBottomNavigation } from '@/components/mobile-bottom-navigation'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { prisma } from '@/lib/prisma'
import { getVerifiedUser } from '@/lib/auth-guards'
import { getEffectiveTipDeadline, isDeadlinePassed } from '@/lib/matchday'

export const dynamic = 'force-dynamic'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [cookieStore, activeMatchday, currentUser] = await Promise.all([
    cookies(),
    prisma.matchday.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { matchdayNumber: 'asc' },
      select: {
        id: true,
        seasonId: true,
        matchdayNumber: true,
        tippDeadline: true,
        season: { select: { year: true } },
        matches: {
          orderBy: { matchDate: 'asc' },
          select: { matchDate: true },
        },
      },
    }),
    getVerifiedUser(),
  ])
  if (!currentUser) redirect('/login')
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false'
  const submittedTips = activeMatchday ? await prisma.tip.count({ where: { userId: currentUser.id, match: { matchdayId: activeMatchday.id } } }) : 0
  const navigationSeasonId = activeMatchday?.seasonId
    ?? (await prisma.season.findFirst({ where: { active: true }, select: { id: true } }))?.id
  const navigationMatchdays = navigationSeasonId ? await prisma.matchday.findMany({
    where: { seasonId: navigationSeasonId },
    select: { id: true, matchdayNumber: true },
    orderBy: { matchdayNumber: 'asc' },
  }) : []
  const matchdayNumbers = navigationMatchdays.map(row => row.matchdayNumber)
  const openTips = activeMatchday && !isDeadlinePassed(getEffectiveTipDeadline(activeMatchday.tippDeadline, activeMatchday.matches.map(match => match.matchDate))) ? Math.max(0, activeMatchday.matches.length - submittedTips) : 0
  const headerMatchday = activeMatchday
    ? (() => {
        const effectiveDeadline = getEffectiveTipDeadline(
          activeMatchday.tippDeadline,
          activeMatchday.matches.map((match) => match.matchDate),
        )
        return {
        id: activeMatchday.id,
        deadlineLabel: new Intl.DateTimeFormat('de-DE', {
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          month: 'short',
          timeZone: 'Europe/Berlin',
          weekday: 'short',
        }).format(effectiveDeadline),
        deadlinePassed: isDeadlinePassed(effectiveDeadline),
        matchdayNumber: activeMatchday.matchdayNumber,
        matchdayNumbers,
        seasonLabel: `Saison ${activeMatchday.season.year}/${parseInt(activeMatchday.season.year, 10) + 1}`,
        }
      })()
    : null

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm outline-none transition-transform focus:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Zum Inhalt springen
      </a>
      <AppSidebar isAdmin={currentUser.role === 'ADMIN'} openTips={openTips} />
      <SidebarInset id="main-content" tabIndex={-1} className="content-shell-surface min-h-dvh overflow-clip min-[760px]:overflow-hidden">
        {!currentUser.introDone && <Intro automatic />}
        <AppHeader
          isAdmin={currentUser.role === 'ADMIN'}
          matchday={headerMatchday}
          syncMatchdays={currentUser.role === 'ADMIN' ? navigationMatchdays : []}
        />
        <div className="app-content-body w-full flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-4 min-[760px]:px-8 min-[760px]:py-6">
          <div className="mx-auto w-full max-w-[85rem]">
            {children}
          </div>
        </div>
      </SidebarInset>
      <MobileBottomNavigation openTips={openTips} />
    </SidebarProvider>
  )
}
