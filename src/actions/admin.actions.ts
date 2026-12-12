'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth-guards'
import { Role } from '@/generated/prisma/enums'
import { consumeRateLimit, normalizeRequestIp } from '@/lib/rate-limit'
import { backupSchema, validateBackupInvariants, type AppBackup } from '@/lib/backup'

const id = z.string().min(1).max(191)
const MAX_BACKUP_BYTES = 10 * 1024 * 1024
const passwordConfirmationSchema = z.string().min(1).max(1024)

async function verifyAdminStepUp(adminId: string, password: string) {
  const parsedPassword = passwordConfirmationSchema.safeParse(password)
  if (!parsedPassword.success) return 'Aktuelles Passwort ist erforderlich'

  const requestHeaders = await headers()
  const requestIp = normalizeRequestIp(
    requestHeaders.get('x-real-ip') ?? requestHeaders.get('x-forwarded-for'),
  )
  if (!consumeRateLimit(`admin-backup:${adminId}:${requestIp}`, 8, 15 * 60_000)) {
    return 'Zu viele Bestätigungsversuche. Bitte später erneut versuchen.'
  }

  const user = await prisma.user.findUnique({
    where: { id: adminId },
    select: { passwordHash: true },
  })
  if (!user || !(await bcrypt.compare(parsedPassword.data, user.passwordHash))) {
    return 'Aktuelles Passwort ist falsch'
  }
  return null
}

export async function setUserRole(
  userId: string,
  role: Role,
): Promise<{ error?: string; success?: boolean }> {
  try {
    const admin = await requireAdmin()
    const parsed = z.object({ userId: id, role: z.nativeEnum(Role) }).safeParse({ userId, role })
    if (!parsed.success) return { error: 'Ungültige Rolle' }
    if (parsed.data.userId === admin.id && parsed.data.role !== 'ADMIN') {
      return { error: 'Die eigene Adminrolle kann nicht entfernt werden' }
    }

    await prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({
        where: { id: parsed.data.userId },
        select: { role: true },
      })
      if (!target) throw new Error('USER_NOT_FOUND')

      if (target.role === 'ADMIN' && parsed.data.role === 'USER') {
        const adminCount = await tx.user.count({ where: { role: 'ADMIN' } })
        if (adminCount <= 1) throw new Error('LAST_ADMIN')
      }

      await tx.user.update({
        where: { id: parsed.data.userId },
        data: { role: parsed.data.role },
      })
    }, { isolationLevel: 'Serializable' })
    return { success: true }
  } catch (e) {
    if (e instanceof Error && e.message === 'USER_NOT_FOUND') return { error: 'Benutzer nicht gefunden' }
    if (e instanceof Error && e.message === 'LAST_ADMIN') return { error: 'Der letzte Admin kann nicht herabgestuft werden' }
    return { error: 'Rolle konnte nicht geändert werden' }
  }
}

export async function setRegistrationEnabled(
  enabled: boolean,
): Promise<{ error?: string; success?: boolean }> {
  try {
    await requireAdmin()
    const parsedEnabled = z.boolean().safeParse(enabled)
    if (!parsedEnabled.success) return { error: 'Ungültiger Registrierungsstatus' }
    await prisma.appSetting.upsert({
      where:  { key: 'registrationEnabled' },
      update: { value: String(parsedEnabled.data) },
      create: { key: 'registrationEnabled', value: String(parsedEnabled.data) },
    })
    revalidatePath('/admin')
    return { success: true }
  } catch {
    return { error: 'Registrierung konnte nicht geändert werden' }
  }
}

export async function setLateTipEditingEnabled(
  enabled: boolean,
): Promise<{ error?: string; success?: boolean }> {
  try {
    await requireAdmin()
    const parsedEnabled = z.boolean().safeParse(enabled)
    if (!parsedEnabled.success) return { error: 'Ungültiger Freigabestatus' }
    await prisma.appSetting.upsert({
      where: { key: 'lateTipEditingEnabled' },
      update: { value: String(parsedEnabled.data) },
      create: { key: 'lateTipEditingEnabled', value: String(parsedEnabled.data) },
    })
    revalidatePath('/admin')
    revalidatePath('/tippen')
    return { success: true }
  } catch {
    return { error: 'Freigabe für nachträgliche Tipps konnte nicht geändert werden' }
  }
}

export async function exportAppBackup(currentPassword: string): Promise<
  | { error: string }
  | {
      success: true
      backup: z.infer<typeof backupSchema>
    }
> {
  try {
    const admin = await requireAdmin()
    const stepUpError = await verifyAdminStepUp(admin.id, currentPassword)
    if (stepUpError) return { error: stepUpError }

    // A repeatable-read snapshot prevents relationships from changing between
    // table reads and producing a backup that cannot be restored.
    const [users, colorPalettes, seasons, matchdays, matches, tips, appSettings, feedback] = await prisma.$transaction([
      prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.colorPalette.findMany({ orderBy: [{ order: 'asc' }, { hex: 'asc' }] }),
      prisma.season.findMany({ orderBy: { year: 'asc' } }),
      prisma.matchday.findMany({ orderBy: [{ seasonId: 'asc' }, { matchdayNumber: 'asc' }] }),
      prisma.match.findMany({ orderBy: [{ matchdayId: 'asc' }, { matchDate: 'asc' }] }),
      prisma.tip.findMany({ orderBy: [{ userId: 'asc' }, { matchId: 'asc' }] }),
      prisma.appSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.feedback.findMany({ orderBy: { createdAt: 'asc' } }),
    ], { isolationLevel: 'RepeatableRead' })

    const backup: AppBackup = {
      version: 2,
      feedback: feedback.map(entry => ({
        ...entry, createdAt: entry.createdAt.toISOString(), updatedAt: entry.updatedAt.toISOString(),
      })),
      exportedAt: new Date().toISOString(),
      users: users.map((user) => ({
        ...user,
        favoriteTeam: user.favoriteTeam ?? null,
        color: user.color ?? null,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      })),
      colorPalettes,
      seasons,
      matchdays: matchdays.map((matchday) => ({
        ...matchday,
        tippDeadline: matchday.tippDeadline.toISOString(),
        syncedAt: matchday.syncedAt?.toISOString() ?? null,
      })),
      matches: matches.map((match) => ({
        ...match,
        homeScore: match.homeScore ?? null,
        awayScore: match.awayScore ?? null,
        matchDate: match.matchDate.toISOString(),
      })),
      tips: tips.map((tip) => ({
        ...tip,
        points: tip.points ?? null,
      })),
      appSettings,
    }

    const parsedBackup = backupSchema.safeParse(backup)
    if (!parsedBackup.success) return { error: 'Datenbestand kann nicht konsistent exportiert werden' }
    const invariantError = validateBackupInvariants(parsedBackup.data)
    if (invariantError) return { error: invariantError }

    if (new TextEncoder().encode(JSON.stringify(backup)).byteLength > MAX_BACKUP_BYTES) {
      return { error: 'Backup ist größer als 10 MB und kann nicht sicher übertragen werden' }
    }

    return { success: true, backup }
  } catch {
    return { error: 'Fehler beim Export' }
  }
}

export async function importAppBackup(
  rawBackup: string,
  currentPassword: string,
): Promise<{ error?: string; success?: boolean; summary?: { seasons: number; matchdays: number; matches: number; tips: number } }> {
  try {
    const admin = await requireAdmin()
    const stepUpError = await verifyAdminStepUp(admin.id, currentPassword)
    if (stepUpError) return { error: stepUpError }

    if (new TextEncoder().encode(rawBackup).byteLength > MAX_BACKUP_BYTES) {
      return { error: 'Backup-Datei ist größer als 10 MB' }
    }

    const parsedJson = JSON.parse(rawBackup)
    const parsed = backupSchema.safeParse(parsedJson)
    if (!parsed.success) {
      return { error: 'Ungültige Backup-Datei' }
    }

    const backup = parsed.data
    const invariantError = validateBackupInvariants(backup)
    if (invariantError) return { error: invariantError }

    await prisma.$transaction(async (tx) => {
      await tx.feedback.deleteMany()
      await tx.tip.deleteMany()
      await tx.match.deleteMany()
      await tx.matchday.deleteMany()
      await tx.season.deleteMany()
      await tx.user.deleteMany()
      await tx.colorPalette.deleteMany()
      await tx.appSetting.deleteMany()

      if (backup.users.length > 0) {
        await tx.user.createMany({
          data: backup.users.map((user) => ({
            ...user,
            favoriteTeam: user.favoriteTeam ?? undefined,
            color: user.color ?? undefined,
            createdAt: new Date(user.createdAt),
            updatedAt: new Date(user.updatedAt),
          })),
        })
      }

      if (backup.feedback.length) {
        await tx.feedback.createMany({
          data: backup.feedback.map(entry => ({
            ...entry, createdAt: new Date(entry.createdAt), updatedAt: new Date(entry.updatedAt),
          })),
        })
      }

      if (backup.colorPalettes.length > 0) {
        await tx.colorPalette.createMany({ data: backup.colorPalettes })
      }

      if (backup.seasons.length > 0) {
        await tx.season.createMany({ data: backup.seasons })
      }

      if (backup.matchdays.length > 0) {
        await tx.matchday.createMany({
          data: backup.matchdays.map((matchday) => ({
            ...matchday,
            tippDeadline: new Date(matchday.tippDeadline),
            syncedAt: matchday.syncedAt ? new Date(matchday.syncedAt) : null,
          })),
        })
      }

      if (backup.matches.length > 0) {
        await tx.match.createMany({
          data: backup.matches.map((match) => ({
            ...match,
            homeScore: match.homeScore ?? undefined,
            awayScore: match.awayScore ?? undefined,
            matchDate: new Date(match.matchDate),
          })),
        })
      }

      if (backup.tips.length > 0) {
        await tx.tip.createMany({
          data: backup.tips.map((tip) => ({
            ...tip,
            points: tip.points ?? undefined,
          })),
        })
      }

      if (backup.appSettings.length > 0) {
        await tx.appSetting.createMany({ data: backup.appSettings })
      }
    }, { maxWait: 10_000, timeout: 120_000 })

    revalidatePath('/admin')
    revalidatePath('/admin/spieltage')
    revalidatePath('/admin/ergebnisse')
    revalidatePath('/admin/benutzer')
    revalidatePath('/admin/farben')
    revalidatePath('/admin/feedback')
    revalidatePath('/dashboard')

    return {
      success: true,
      summary: {
        seasons: backup.seasons.length,
        matchdays: backup.matchdays.length,
        matches: backup.matches.length,
        tips: backup.tips.length,
      },
    }
  } catch {
    return { error: 'Fehler beim Import' }
  }
}
