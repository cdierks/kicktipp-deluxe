import test from 'node:test'
import assert from 'node:assert/strict'
import { backupSchema, validateBackupInvariants } from '../src/lib/backup'
import { feedbackInput } from '../src/lib/feedback'
import { matchesTopic, topics, tour } from '../src/lib/help'

test('help anchors are unique and the search includes titles, questions and answers', () => {
  const anchors = new Set(topics.map(t => t.id))
  assert.equal(anchors.size, topics.length)
  for (const id of ['punkte', 'joker', 'abgabefrist', 'statistiken', 'rangliste', 'bundesliga']) assert.ok(anchors.has(id))
  for (const { link } of topics) if (link?.[0].startsWith('#')) assert.ok(anchors.has(link[0].slice(1)))
  for (const [query, id] of [['  PUNKTERECHNER ', 'punkte'], ['Sonntagsspiele', 'faq'], ['Tordifferenz 2:2', 'punkte']]) {
    assert.ok(topics.some(t => t.id === id && matchesTopic(t, query)))
  }
  assert.ok(!topics.some(t => matchesTopic(t, 'xyz123')))
  assert.equal(tour.length, 4)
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
  id: 'a', name: 'Test', nickname: 'Test', email: 'test@example.org',
  role: 'ADMIN', passwordHash: '$2b$10$' + 'a'.repeat(53),
  color: null, favoriteTeam: null, createdAt: date, updatedAt: date,
}
const legacy = {
  version: 1, exportedAt: date, users: [user], seasons: [], colorPalettes: [],
  matches: [], tips: [], matchdays: [], appSettings: [{ key: 'registrationEnabled', value: 'false' }],
}

test('older backups skip onboarding and restore an empty inbox', () => {
  const restored = backupSchema.parse(legacy)
  assert.equal(validateBackupInvariants(restored), null)
  assert.equal(restored.users[0].introDone, true)
  assert.deepEqual(restored.feedback, [])
})

test('v2 preserves feedback and onboarding and rejects invalid records', () => {
  const entry = {
    id: 'f', userId: 'a', category: 'OTHER', status: 'ACTIVE',
    message: 'Rückmeldung', createdAt: date, updatedAt: date,
  }
  const data = { ...legacy, version: 2, users: [{ ...user, introDone: false }], feedback: [entry] }
  const restored = backupSchema.parse(JSON.parse(JSON.stringify(data)))
  assert.deepEqual(restored, data)
  assert.equal(validateBackupInvariants(restored), null)
  assert.ok(validateBackupInvariants(backupSchema.parse({ ...data, feedback: [entry, entry] })))
  assert.ok(validateBackupInvariants(backupSchema.parse({ ...data, feedback: [{ ...entry, userId: 'unknown' }] })))
  assert.equal(backupSchema.safeParse({ ...data, feedback: undefined }).success, false)
  assert.equal(backupSchema.safeParse({ ...data, users: [user] }).success, false)
  assert.equal(backupSchema.safeParse({ ...data, feedback: [{ ...entry, status: 'INVALID' }] }).success, false)
})
