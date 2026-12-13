import test from 'node:test'
import assert from 'node:assert/strict'
import { backupSchema, validateBackupInvariants } from '../src/lib/backup'
import { feedbackInput } from '../src/lib/feedback'
import { existsSync } from 'node:fs'
import { articles, search } from '../src/lib/help'
import { legacy as bookmarks, titles, tour, destinations, dashboardOrigin } from '../src/lib/help-links'
import { participants, season, sampleDay, standings, quality } from '../src/lib/help-season'
import { calculatePoints } from '../src/lib/points'

test('all help articles, old bookmarks, short hints and FAQ destinations resolve', () => {
  const slugs = articles.map((a) => a.slug)
  assert.deepEqual([...slugs].sort(), Object.keys(titles).sort())
  assert.equal(Object.keys(bookmarks).length, 13)
  for (const slug of Object.values(bookmarks)) assert.ok(slugs.includes(slug))
  assert.equal(tour.length, 4)
  const links: string[] = Object.values(destinations)
  const anchors = new Set<string>()
  for (const article of articles) {
    for (const related of article.related) assert.ok(slugs.includes(related))
    for (const section of article.sections) {
      const anchor = article.slug + '#' + section.id
      assert.ok(!anchors.has(anchor))
      anchors.add(anchor)
      if (section.target) links.push(section.target)
      if (section.figure === 'mobile' || section.figure === 'menu')
        for (const theme of ['light', 'dark'])
          assert.ok(existsSync('public/hilfe/' + section.figure + '-' + theme + '.webp'))
    }
  }
  for (const link of links) assert.ok(anchors.has(link), link)
  assert.equal(dashboardOrigin('/dashboard/12?ansicht=statistiken'), '/dashboard/12?ansicht=statistiken')
  assert.equal(dashboardOrigin('//example.org'), undefined)
})
test('section search finds aliases and excludes protected documents', () => {
  for (const [term, href] of [
    ['  PUNKTERECHNER ', 'punkte#rechner'],
    ['Sonntagsspiele', 'faq#tippen-frist'],
    ['Tordifferenz 2:2', 'punkte#remis'],
    ['Nutzerfarbe', 'spielerfarben#auswahl'],
    ['Farbe ändern', 'spielerfarben#auswahl'],
    ['Stern', 'joker#setzen'],
    ['nicht gespeichert', 'tippen#speichern'],
    ['Gleichstand', 'ranglisten#gleichstand'],
  ]) {
    assert.ok(
      search(articles, term).some((r) => r.href === '/hilfe/' + href),
      term,
    )
  }
  for (const term of ['xyz123', 'Datensicherung']) assert.deepEqual(search(articles, term), [])
})
test('sample season has consistent fixtures, scores, identities and joker counts', () => {
  assert.equal(new Set(participants.map((p) => p.userId)).size, 8)
  assert.equal(new Set(participants.map((p) => p.color)).size, 8)
  assert.equal(season.length, 12)
  for (const d of season) {
    assert.deepEqual(d, sampleDay(d.day))
    assert.equal(d.matches.length, 9)
    assert.equal(new Set(d.matches.flatMap((m) => [m.homeTeam, m.awayTeam])).size, 18)
    for (const p of participants) {
      const tips = d.tips.filter((t) => t.userId === p.userId)
      assert.equal(new Set(tips.map((t) => t.matchId)).size, 9)
      assert.ok(tips.filter((t) => t.isJoker).length <= 1)
      for (const t of tips) {
        const match = d.matches.find((m) => m.id === t.matchId)!
        assert.equal(t.points, calculatePoints(t.homeScore, t.awayScore, match.home, match.away, t.isJoker))
      }
    }
  }
  for (const player of standings())
    assert.equal(
      player.seasonPoints,
      season
        .flatMap((d) => d.tips)
        .filter((t) => t.userId === player.userId)
        .reduce((n, t) => n + t.points, 0),
    )
  assert.equal(sampleDay(14, 0).tips.length, 0)
  assert.equal(sampleDay(13, 6).matches.filter((m) => m.status === 'SCHEDULED').length, 1)
  assert.equal(
    sampleDay(13, 1).tips.some((t) => t.userId === 'demo-Alex' && t.isJoker),
    false,
  )
  assert.equal(sampleDay(13, 1).tips.filter((t) => t.userId === 'demo-Alex').length, 8)
  assert.deepEqual(
    sampleDay(13, 3)
      .matches.slice(0, 3)
      .map((m) => m.status),
    ['COMPLETED', 'LIVE', 'SCHEDULED'],
  )
})
test('the sporting examples follow from the predictions', () => {
  assert.deepEqual(
    standings(8)
      .sort((a, b) => b.matchdayPoints - a.matchdayPoints)
      .slice(0, 4)
      .map((p) => [p.nickname, p.matchdayPoints]),
    [
      ['Jonas', 21],
      ['Sophie', 21],
      ['Marc', 18],
      ['Alex', 16],
    ],
  )
  assert.deepEqual(
    [10, 11, 12].map((i) => standings(i)[1].seasonPoints - standings(i)[0].seasonPoints),
    [14, 8, 3],
  )
  assert.deepEqual(
    standings()
      .slice(0, 2)
      .map((p) => p.daily.slice(-3)),
    [
      [12, 19, 16],
      [17, 13, 11],
    ],
  )
  assert.deepEqual(
    quality('demo-Marc', true).map((d) => d.value),
    [0, 0, 8, 2],
  )
  assert.deepEqual(
    quality('demo-Nina', true).map((d) => d.value),
    [6, 0, 0, 4],
  )
})

test('feedback accepts only supported categories and non-empty messages up to 3000 characters', () => {
  const parse = (message: string, category = 'ERROR') => feedbackInput.safeParse({ category, message })
  assert.equal(parse('  ').success, false)
  assert.equal(parse('Test', 'INVALID').success, false)
  assert.equal(parse('a'.repeat(3001)).success, false)
  assert.equal(parse('a'.repeat(3000)).success, true)
  assert.deepEqual(parse(' Test ', 'IDEA').data, { category: 'IDEA', message: 'Test' })
})

const date = '2026-12-13T10:00:00.000Z'
const user = {
  id: 'a',
  name: 'Test',
  nickname: 'Test',
  email: 'test@example.org',
  role: 'ADMIN',
  passwordHash: '$2b$10$' + 'a'.repeat(53),
  color: null,
  favoriteTeam: null,
  createdAt: date,
  updatedAt: date,
}
const legacy = {
  version: 1,
  exportedAt: date,
  users: [user],
  seasons: [],
  colorPalettes: [],
  matches: [],
  tips: [],
  matchdays: [],
  appSettings: [{ key: 'registrationEnabled', value: 'false' }],
}

test('older backups skip onboarding and restore an empty inbox', () => {
  const restored = backupSchema.parse(legacy)
  assert.equal(validateBackupInvariants(restored), null)
  assert.equal(restored.users[0].introDone, true)
  assert.deepEqual(restored.feedback, [])
})

test('v2 preserves feedback and onboarding and rejects invalid records', () => {
  const entry = {
    id: 'f',
    userId: 'a',
    category: 'OTHER',
    status: 'ACTIVE',
    message: 'Rückmeldung',
    createdAt: date,
    updatedAt: date,
  }
  const data = { ...legacy, version: 2, users: [{ ...user, introDone: false }], feedback: [entry] }
  const restored = backupSchema.parse(JSON.parse(JSON.stringify(data)))
  assert.deepEqual(restored, data)
  assert.equal(validateBackupInvariants(restored), null)
  assert.ok(validateBackupInvariants(backupSchema.parse({ ...data, feedback: [entry, entry] })))
  assert.ok(
    validateBackupInvariants(backupSchema.parse({ ...data, feedback: [{ ...entry, userId: 'unknown' }] })),
  )
  assert.equal(backupSchema.safeParse({ ...data, feedback: undefined }).success, false)
  assert.equal(backupSchema.safeParse({ ...data, users: [user] }).success, false)
  assert.equal(
    backupSchema.safeParse({ ...data, feedback: [{ ...entry, status: 'INVALID' }] }).success,
    false,
  )
})
