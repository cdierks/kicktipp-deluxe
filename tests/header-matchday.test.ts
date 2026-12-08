import assert from 'node:assert/strict'
import test from 'node:test'
import { getHeaderMatchdayNavigation, getHeaderSyncMatchday } from '../src/lib/header-matchday'

test('mobile header navigation stops at the active day even when future days exist', () => {
  const context = { activeMatchdayNumber: 12, matchdayNumbers: [13, 11, 12, 14] }
  assert.deepEqual(getHeaderMatchdayNavigation({ ...context, displayedMatchdayNumber: 12 }), { previous: 11, next: null })
  assert.deepEqual(getHeaderMatchdayNavigation({ ...context, displayedMatchdayNumber: 11 }), { previous: null, next: 12 })
  assert.deepEqual(getHeaderMatchdayNavigation({ ...context, activeMatchdayNumber: 13, displayedMatchdayNumber: 12 }), { previous: 11, next: 13 })
})

test('mobile header navigation disables arrows for missing or unavailable days', () => {
  for (const displayedMatchdayNumber of [undefined, 10, 13]) {
    assert.deepEqual(getHeaderMatchdayNavigation({ activeMatchdayNumber: 12, matchdayNumbers: [11, 12, 13], displayedMatchdayNumber }), { previous: null, next: null })
  }
  assert.deepEqual(getHeaderMatchdayNavigation({ displayedMatchdayNumber: 12, matchdayNumbers: [12] }), { previous: null, next: null })
  assert.deepEqual(getHeaderMatchdayNavigation({ displayedMatchdayNumber: 12, activeMatchdayNumber: 12, matchdayNumbers: [] }), { previous: null, next: null })
})

const days = [
  { id: 'previous-season-day', matchdayNumber: 11 },
  { id: 'active-day', matchdayNumber: 12 },
]
const defaults = {
  pathname: '/dashboard', view: 'spieltag', isAdmin: true,
  activeMatchdayId: 'active-day', matchdays: days,
}

test('header refresh targets the active day on the dashboard and the displayed day on historical routes', () => {
  assert.equal(getHeaderSyncMatchday(defaults)?.id, 'active-day')
  assert.equal(getHeaderSyncMatchday({ ...defaults, pathname: '/dashboard/11' })?.id, 'previous-season-day')
  // Historical navigation also works with only an active season and no active day.
  assert.equal(getHeaderSyncMatchday({ ...defaults, pathname: '/dashboard/11', activeMatchdayId: undefined })?.id, 'previous-season-day')
  assert.equal(getHeaderSyncMatchday({ ...defaults, activeMatchdayId: undefined }), null)
})

test('header refresh is absent for players, other views, missing days and invalid routes', () => {
  assert.equal(getHeaderSyncMatchday({ ...defaults, isAdmin: false }), null)
  for (const view of ['statistiken', 'bundesliga']) {
    assert.equal(getHeaderSyncMatchday({ ...defaults, view }), null)
  }
  for (const pathname of ['/admin/spieltage', '/tippen', '/dashboard/10', '/dashboard/0', '/dashboard/35', '/dashboard/011', '/dashboard/11/extra']) {
    assert.equal(getHeaderSyncMatchday({ ...defaults, pathname }), null)
  }
  assert.equal(getHeaderSyncMatchday({ ...defaults, matchdays: [] }), null)
})
