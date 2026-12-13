import {HelpHint} from '@/components/help-hint'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { PlayerAvatar, RankingRow } from '@/components/design-primitives'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getClubByName } from '@/lib/clubs'
import { ClubIcon } from '@/components/club-icon'
import { IconPalette, IconMail, IconBallFootball, IconUser } from '@/components/app-icons'
import { Button } from '@/components/ui/button'
import { ProfileForm } from './profile-form'
import { ColorPicker } from './color-picker'
import { PageHeader } from '@/components/page-header'
import { PageFrame } from '@/components/page-frame'
import { userColorVars } from '@/lib/user-tone'

export default async function ProfilPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const [user, palette, takenColors] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, nickname: true, favoriteTeam: true, email: true, color: true },
    }),
    prisma.colorPalette.findMany({ orderBy: { order: 'asc' } }),
    prisma.user.findMany({
      where: { color: { not: null }, NOT: { id: session.user.id } },
      select: { color: true },
    }),
  ])
  if (!user) redirect('/login')

  const takenSet = new Set(takenColors.map((u) => u.color!))
  const paletteWithAvailability = palette.map((c) => ({
    hex: c.hex,
    label: c.label,
    available: !takenSet.has(c.hex),
  }))

  const club = user.favoriteTeam ? getClubByName(user.favoriteTeam) : undefined
  const colorLabel = palette.find((c) => c.hex === user.color)?.label

  return (
    <PageFrame>
      <PageHeader
        eyebrow="Dein Bereich"
        title="Konto verwalten"
        description="Ändere deine Angaben und sieh nach, wie dein Profil in der Runde erscheint."
      />
      <section className="flex flex-wrap items-center gap-5 rounded-2xl bg-hero p-6 text-hero-foreground" aria-label="Dein Profil">
        <PlayerAvatar nickname={user.nickname} favoriteTeam={user.favoriteTeam} color={user.color} />
        <div className="min-w-0 flex-1"><p className="text-sm text-hero-foreground/75">Dein Profil</p><h2 className="truncate text-3xl font-wide text-lime-300">{user.nickname}</h2><p className="mt-1 text-sm wrap-anywhere text-hero-foreground/75">{club?.name ?? 'Noch kein Lieblingsclub'} · {colorLabel ?? 'Noch keine Spielerfarbe'}</p></div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] lg:items-start 2xl:gap-8">
        <div className="min-w-0 space-y-6 2xl:space-y-8">
          <div className="surface rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <IconPalette className="h-4 w-4 text-primary-readable" strokeWidth={1.5} />
              <h2 className="text-sm font-bold text-foreground">
                Meine Farbe<HelpHint name="farbe" label="Meine Farbe" />
              </h2>
            </div>
            <ColorPicker
              palette={paletteWithAvailability}
              currentColor={user.color}
            />
          </div>

          <ProfileForm user={user} />
        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-24 2xl:space-y-8">
          <div className="surface-raised rounded-xl p-4">
            <div className="flex items-start gap-4">
              <PlayerAvatar nickname={user.nickname} favoriteTeam={user.favoriteTeam} color={user.color} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-primary-readable">
                  Öffentliche Ansicht
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight wrap-anywhere text-foreground">
                  {user.nickname}
                </h2>
                <p className="mt-0.5 text-sm wrap-anywhere text-muted-foreground">{user.name}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sm">
                <IconMail className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                <span className="truncate text-muted-foreground">{user.email}</span>
              </div>

              {club ? (
                <div className="flex items-center gap-2.5 text-sm">
                  <ClubIcon src={club.iconUrl} fallbackSrc={club.iconSourceUrl} label={club.name} className="h-5 w-5 shrink-0 object-contain" />
                  <span className="font-medium text-foreground">{club.shortName}</span>
                  <span className="text-xs text-muted-foreground">Lieblingsclub</span>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-sm">
                  <IconBallFootball className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                  <span className="text-muted-foreground">Kein Lieblingsclub</span>
                </div>
              )}

              {user.color && (
                <div className="flex items-center gap-2.5 text-sm">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full bg-(--uc) ring-1 ring-neutral-50/20 dark:bg-(--uc-dark)"
                    style={userColorVars(user.color) as CSSProperties}
                  />
                  <span className="font-medium text-foreground">{colorLabel ?? user.color}</span>
                  <span className="text-xs text-muted-foreground">Spielerfarbe</span>
                </div>
              )}
            </div>

            <div className="mt-5">
              <Button asChild variant="outline" size="sm" className="h-auto min-h-11 max-w-full gap-1.5 whitespace-normal text-center">
                <Link href={`/spieler/${user.nickname}`}>
                  <IconUser className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Öffentliches Profil öffnen
                </Link>
              </Button>
            </div>
          </div>

          <section className="surface overflow-hidden rounded-xl" aria-labelledby="ranking-preview-title">
            <div className="flex flex-wrap items-center justify-between gap-2 p-4">
              <h2 id="ranking-preview-title" className="text-sm font-semibold text-foreground">
                Ansicht in der Rangliste
              </h2>
              <span className="text-xs text-muted-foreground">Beispiel</span>
            </div>
            <ol aria-label="Beispiel deiner Ranglistenzeile">
              <RankingRow
                player={{
                  userId: session.user.id,
                  nickname: user.nickname,
                  favoriteTeam: user.favoriteTeam,
                  color: user.color,
                  isCurrentUser: true,
                  matchdayPoints: 12,
                  seasonPoints: 128,
                }}
                rank={1}
                mode="matchday"
                leadingPoints={12}
              />
            </ol>
            <p className="p-4 text-xs text-muted-foreground">
              So erscheinst du mit deinem Spitznamen und deiner Spielerfarbe in der Rangliste.
              Platzierung und Punkte sind Beispielwerte.
            </p>
          </section>

        </div>
      </div>
    </PageFrame>
  )
}
