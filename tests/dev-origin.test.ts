import assert from 'node:assert/strict'
import test from 'node:test'
import { getDevOrigin, useWindowsDev } from '../scripts/dev.mjs'

test('local development follows the current LAN address instead of a saved IP', () => {
  const interfaces = (address: string) => ({
    lo0: [{ address: '127.0.0.1', internal: true, family: 'IPv4' }],
    en0: [{ address, internal: false, family: 'IPv4' }],
  })
  assert.equal(getDevOrigin(interfaces('192.168.0.224')), 'http://192.168.0.224:3000')
  assert.equal(getDevOrigin(interfaces('192.168.0.42'), '3001'), 'http://192.168.0.42:3001')
  assert.equal(getDevOrigin(interfaces('10.0.0.5')), 'http://10.0.0.5:3000')
  assert.equal(getDevOrigin(interfaces('172.16.0.5')), 'http://172.16.0.5:3000')
  assert.equal(getDevOrigin(interfaces('172.32.0.5')), 'http://localhost:3000')
  assert.equal(getDevOrigin({}), 'http://localhost:3000')
})

test('Windows MySQL startup is opt-in and limited to the local development database', () => {
  const env = { DEV_WINDOWS_MYSQL_DIR: 'C:/mysql', DATABASE_URL: 'mysql://127.0.0.1:3307/db' }
  assert.equal(useWindowsDev(env, 'win32'), true)
  assert.equal(useWindowsDev(env, 'linux'), false)
  const wsl = { ...env, WSL_DISTRO_NAME: 'Fedora' }
  assert.equal(useWindowsDev(wsl, 'linux'), true)
  assert.equal(useWindowsDev({ ...wsl, DEV_WINDOWS_MYSQL_DIR: '' }, 'linux'), false)
  assert.equal(useWindowsDev({ ...wsl, DATABASE_URL: 'mysql://db:3307/db' }, 'linux'), false)
})
