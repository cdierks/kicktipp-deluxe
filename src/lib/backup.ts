import { z } from 'zod'
import { Role, MatchStatus, MatchdayStatus, FeedbackStatus } from '@/generated/prisma/enums'
import { calculatePoints } from './points'
import { feedbackInput } from './feedback'

const isoDate = z.string().datetime()
const id = z.string().min(1).max(191)
const dbText = z.string().max(191)
const bcryptHash = z.string().regex(
  /^\$2[aby]\$(?:1[0-4])\$[./A-Za-z0-9]{53}$/,
  'Ungültiger Passwort-Hash',
)
const legacy = z.object({
  exportedAt: isoDate,
  version: z.literal(1),
  users: z.array(z.object({
    id,
    email: z.string().max(191).email(),
    passwordHash: bcryptHash,
    name: dbText,
    nickname: z.string().min(2).max(20).regex(/^[A-Za-z0-9_]+$/),
    favoriteTeam: dbText.nullable(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
    role: z.nativeEnum(Role),
    createdAt: isoDate,
    updatedAt: isoDate,
  })).max(10_000),
  colorPalettes: z.array(z.object({
    id,
    hex: z.string().regex(/^#[0-9a-f]{6}$/i),
    label: z.string().min(1).max(50),
    order: z.number().int(),
  })).max(1_000),
  seasons: z.array(z.object({
    id,
    year: z.string().regex(/^\d{4}$/),
    active: z.boolean(),
  })).max(100),
  matchdays: z.array(z.object({
    id,
    seasonId: id,
    matchdayNumber: z.number().int().min(1).max(34),
    status: z.nativeEnum(MatchdayStatus),
    tippDeadline: isoDate,
    syncedAt: isoDate.nullable(),
  })).max(5_000),
  matches: z.array(z.object({
    id,
    matchdayId: id,
    homeTeam: dbText,
    awayTeam: dbText,
    homeScore: z.number().int().min(0).max(99).nullable(),
    awayScore: z.number().int().min(0).max(99).nullable(),
    matchDate: isoDate,
    openligaMatchId: z.number().int(),
    status: z.nativeEnum(MatchStatus),
  })).max(50_000),
  tips: z.array(z.object({
    id,
    userId: id,
    matchId: id,
    homeScore: z.number().int().min(0).max(99),
    awayScore: z.number().int().min(0).max(99),
    points: z.number().int().min(0).max(8).nullable(),
    isJoker: z.boolean(),
  })).max(1_000_000),
  appSettings: z.array(z.object({
    key: id,
    value: dbText,
  })).max(1_000),
})

const current = legacy.extend({
  version: z.literal(2),
  users: z.array(legacy.shape.users.element.extend({ introDone: z.boolean() })).max(10_000),
  feedback: z.array(z.object({
    id, userId: id, createdAt: isoDate, updatedAt: isoDate,
    status: z.nativeEnum(FeedbackStatus),
    ...feedbackInput.shape,
  })),
})

export const backupSchema = z.discriminatedUnion('version', [legacy, current]).transform(data =>
  data.version === 2 ? data : {
    ...data, version: 2 as const, feedback: [],
    users: data.users.map(user => ({ ...user, introDone: true })),
  }
)

export type AppBackup = z.infer<typeof backupSchema>

function hasDuplicates<T>(values: T[]) {
  return new Set(values).size !== values.length
}

/**
 * Validates relationships and uniqueness rules that Zod cannot express in the
 * structural schema. Export and import share this gate so every generated file
 * is guaranteed to be accepted by the restore path.
 */
export function validateBackupInvariants(backup: AppBackup): string | null {
  if (!backup.users.some((user) => user.role === 'ADMIN')) return 'Backup enthält keinen Admin-Benutzer'
  if (backup.seasons.filter((season) => season.active).length > 1) return 'Backup enthält mehrere aktive Saisons'
  if (backup.matchdays.filter((matchday) => matchday.status === 'ACTIVE').length > 1) return 'Backup enthält mehrere aktive Spieltage'

  const assignedColors = backup.users
    .map((user) => user.color?.toLowerCase())
    .filter((color): color is string => Boolean(color))
  if (hasDuplicates(assignedColors)) return 'Backup weist dieselbe Spielerfarbe mehrfach zu'

  const registrationSettings = backup.appSettings.filter((setting) => setting.key === 'registrationEnabled')
  if (registrationSettings.length !== 1 || !/^(?:true|false)$/.test(registrationSettings[0].value)) {
    return 'Backup enthält keine gültige Registrierungseinstellung'
  }

  const uniqueGroups: Array<[unknown[], string]> = [
    [backup.feedback.map(entry => entry.id), 'Feedback-IDs'],
    [backup.users.map((user) => user.id), 'Benutzer-IDs'],
    [backup.users.map((user) => user.email.toLowerCase()), 'E-Mail-Adressen'],
    [backup.users.map((user) => user.nickname.toLowerCase()), 'Spitznamen'],
    [backup.colorPalettes.map((color) => color.id), 'Farb-IDs'],
    [backup.colorPalettes.map((color) => color.hex.toLowerCase()), 'Farben'],
    [backup.seasons.map((season) => season.id), 'Saison-IDs'],
    [backup.seasons.map((season) => season.year), 'Saisonjahre'],
    [backup.matchdays.map((matchday) => matchday.id), 'Spieltag-IDs'],
    [backup.matchdays.map((matchday) => `${matchday.seasonId}:${matchday.matchdayNumber}`), 'Spieltage'],
    [backup.matches.map((match) => match.id), 'Spiel-IDs'],
    [backup.matches.map((match) => match.openligaMatchId), 'OpenLigaDB-IDs'],
    [backup.tips.map((tip) => tip.id), 'Tipp-IDs'],
    [backup.tips.map((tip) => `${tip.userId}:${tip.matchId}`), 'Benutzer-Tipps'],
    [backup.appSettings.map((setting) => setting.key), 'App-Einstellungen'],
  ]
  const duplicateGroup = uniqueGroups.find(([values]) => hasDuplicates(values))
  if (duplicateGroup) return `Backup enthält doppelte ${duplicateGroup[1]}`

  const userIds = new Set(backup.users.map((user) => user.id))
  if (backup.feedback.some(entry => !userIds.has(entry.userId))) return 'Unbekannter Absender im Backup'
  const seasonIds = new Set(backup.seasons.map((season) => season.id))
  const matchdayIds = new Set(backup.matchdays.map((matchday) => matchday.id))
  const matchIds = new Set(backup.matches.map((match) => match.id))
  const paletteColors = new Set(backup.colorPalettes.map((color) => color.hex.toLowerCase()))

  if (backup.users.some((user) => user.color && !paletteColors.has(user.color.toLowerCase()))) {
    return 'Backup enthält eine Spielerfarbe außerhalb der Farbpalette'
  }
  if (backup.matchdays.some((matchday) => !seasonIds.has(matchday.seasonId))) {
    return 'Backup enthält einen Spieltag ohne Saison'
  }
  if (backup.matches.some((match) => !matchdayIds.has(match.matchdayId))) {
    return 'Backup enthält ein Spiel ohne Spieltag'
  }
  if (backup.matches.some((match) => (match.homeScore === null) !== (match.awayScore === null))) {
    return 'Backup enthält ein unvollständiges Spielergebnis'
  }
  if (backup.tips.some((tip) => !userIds.has(tip.userId) || !matchIds.has(tip.matchId))) {
    return 'Backup enthält einen Tipp ohne Benutzer oder Spiel'
  }

  const matchById = new Map(backup.matches.map((match) => [match.id, match]))
  for (const tip of backup.tips) {
    const match = matchById.get(tip.matchId)
    if (!match) continue
    const expectedPoints = match.homeScore === null || match.awayScore === null
      ? null
      : calculatePoints(
          tip.homeScore,
          tip.awayScore,
          match.homeScore,
          match.awayScore,
          tip.isJoker,
        )
    if (tip.points !== expectedPoints) return 'Backup enthält inkonsistente Tipp-Punkte'
  }

  const matchdayByMatch = new Map(backup.matches.map((match) => [match.id, match.matchdayId]))
  const jokerGroups = backup.tips
    .filter((tip) => tip.isJoker)
    .map((tip) => `${tip.userId}:${matchdayByMatch.get(tip.matchId)}`)
  if (hasDuplicates(jokerGroups)) return 'Backup enthält mehrere Joker eines Benutzers am selben Spieltag'

  return null
}
