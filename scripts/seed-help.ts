import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient, type MatchStatus } from '../src/generated/prisma/client'
import { participants, palette, sampleDay, phases } from '../src/lib/help-season'

async function run() {
  const url = new URL(process.env.HELP_DATABASE_URL ?? '')
  const password = process.env.HELP_PASSWORD
  const phase = Number(process.argv[2] ?? 1)
  if (
    url.protocol !== 'mysql:' ||
    url.hostname !== '127.0.0.1' ||
    url.pathname !== '/kicktipp_hilfe' ||
    url.username !== 'hilfe' ||
    (process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).pathname === url.pathname)
  )
    throw Error('Separate lokale Datenbank kicktipp_hilfe mit Benutzer hilfe erforderlich')
  if (!password || password.length < 12 || !phases[phase])
    throw Error('HELP_PASSWORD (mindestens 12 Zeichen) und Phase 0–6 prüfen')
  const db = new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: url.username,
      password: decodeURIComponent(url.password),
      cachingRsaPublicKey: process.env.MYSQL_PUBLIC_KEY_PATH || undefined,
      database: 'kicktipp_hilfe',
    }),
  })
  const passwordHash = await bcrypt.hash(password, 12)
  const hour = 3600000
  const now = process.env.HELP_NOW ? Date.parse(process.env.HELP_NOW) : Date.now()
  if (!Number.isFinite(now)) throw Error('HELP_NOW ist kein gültiger ISO-Zeitpunkt')
  const deadline = now + [24, 1, -1, -21, -72, -1, -72][phase] * hour
  try {
    await db.$transaction(
      async (tx) => {
        const marker = await tx.appSetting.findUnique({ where: { key: 'helpDemo' } })
        if (
          !marker &&
          ((await tx.user.count()) || (await tx.season.count()) || (await tx.appSetting.count()))
        )
          throw Error('Keine leere Beispieldatenbank')
        if (
          (await tx.user.count({ where: { id: { notIn: participants.map((p) => p.userId) } } })) ||
          (await tx.season.count({ where: { id: { not: 'demo' } } }))
        )
          throw Error('Fremde Daten gefunden')
        // Only replace the sample season. Leave accounts, settings and feedback intact.
        await tx.tip.deleteMany({ where: { match: { matchday: { seasonId: 'demo' } } } })
        await tx.match.deleteMany({ where: { matchday: { seasonId: 'demo' } } })
        await tx.matchday.deleteMany({ where: { seasonId: 'demo' } })
        for (const [key, value] of Object.entries({
          helpDemo: 'true',
          registrationEnabled: 'false',
          lateTipEditingEnabled: String(phase === 5),
        })) {
          await tx.appSetting.upsert({ where: { key }, create: { key, value }, update: { value } })
        }
        for (const [order, c] of palette.entries())
          await tx.colorPalette.upsert({ where: { hex: c.hex }, create: { ...c, order }, update: { order } })
        for (const { userId, nickname, color, favoriteTeam } of participants) {
          const user = {
            nickname,
            color,
            favoriteTeam,
            name: nickname + ' Muster',
            email: nickname.toLowerCase() + '@example.test',
            passwordHash,
            introDone: true,
          }
          await tx.user.upsert({ where: { id: userId }, create: { id: userId, ...user }, update: user })
        }
        await tx.season.upsert({
          where: { id: 'demo' },
          create: { id: 'demo', year: '2026', active: true },
          update: { active: true },
        })
        for (let day = 1; day <= 14; day++) {
          const { matches, tips } = sampleDay(day, day === 13 ? phase : day === 14 ? 0 : 4)
          const id = 'demo-' + day
          const start = deadline + (day - 13) * 168 * hour
          await tx.matchday.create({
            data: {
              id,
              seasonId: 'demo',
              matchdayNumber: day,
              status: day < 13 ? 'COMPLETED' : day === 13 ? 'ACTIVE' : 'UPCOMING',
              tippDeadline: new Date(start),
            },
          })
          await tx.match.createMany({
            data: matches.map(({ id: matchId, homeTeam, awayTeam, home, away, status }, i) => ({
              id: matchId,
              matchdayId: id,
              homeTeam,
              awayTeam,
              openligaMatchId: 900000 + day * 10 + i,
              matchDate: new Date(
                start +
                  (day === 13 && phase === 6 && i === 1 ? 120 : [0, 20, 23, 23, 23, 23, 25, 43, 46][i]) *
                    hour,
              ),
              status: status as MatchStatus,
              homeScore: status === 'SCHEDULED' ? null : status === 'LIVE' ? 1 : home,
              awayScore: status === 'SCHEDULED' ? null : status === 'LIVE' ? 0 : away,
            })),
          })
          if (day < 14)
            await tx.tip.createMany({
              data: tips.map((t) => ({
                ...t,
                id: t.matchId + t.userId,
                points: matches.find((m) => m.id === t.matchId)?.status === 'COMPLETED' ? t.points : null,
              })),
            })
        }
      },
      { timeout: 30000 },
    )
    console.log('Beispielsaison eingerichtet · ' + phases[phase])
  } finally {
    await db.$disconnect()
  }
}
run().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
