import { networkInterfaces } from 'node:os'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createConnection } from 'node:net'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import dotenv from 'dotenv'

export function useWindowsDev(env, platform) {
  if (!env.DEV_WINDOWS_MYSQL_DIR || !env.DATABASE_URL) return false
  const url = new URL(env.DATABASE_URL)
  return url.hostname === '127.0.0.1' && url.port === '3307'
    && (platform === 'win32' || (platform === 'linux' && !!env.WSL_DISTRO_NAME))
}

function mysqlListening() {
  return new Promise(resolve => {
    const socket = createConnection(3307, '127.0.0.1')
    socket.once('connect', () => { socket.destroy(); resolve(true) })
    socket.once('error', () => resolve(false))
    socket.setTimeout(500, () => { socket.destroy(); resolve(false) })
  })
}

async function ensureMysql(dir) {
  if (await mysqlListening()) return
  console.log('Starte lokales MySQL auf 127.0.0.1:3307 …')
  const mysql = spawn(join(dir, 'bin', 'mysqld.exe'), [
    '--no-defaults', '--datadir=' + join(dir, '..', 'mysql-data'),
    '--bind-address=127.0.0.1', '--port=3307', '--mysqlx=OFF',
  ], { detached: true, windowsHide: true, stdio: 'ignore' })
  let failure
  mysql.on('error', error => { failure = error })
  mysql.unref()
  for (let i = 0; i < 60; i++) {
    await delay(250)
    if (failure) throw failure
    if (await mysqlListening()) return
  }
  throw new Error('MySQL auf 127.0.0.1:3307 ist nicht erreichbar. Bitte mysql-data/*.err prüfen.')
}

export function getDevOrigin(interfaces, port = '3000') {
  const addresses = Object.values(interfaces).flat().filter(address =>
    address && !address.internal && address.family === 'IPv4'
    && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address.address),
  )
  return `http://${addresses[0]?.address ?? 'localhost'}:${port}`
}

async function main() {
  const args = process.argv.slice(2)
  const portIndex = args.findIndex(arg => arg === '--port' || arg === '-p')
  const port = (portIndex >= 0 ? args[portIndex + 1] : undefined)
    ?? args.find(arg => arg.startsWith('--port='))?.split('=')[1]
    ?? process.env.PORT ?? '3000'
  const env = { ...process.env }
  dotenv.config({ path: ['.env.development.local', '.env.local', '.env.development', '.env'], processEnv: env, quiet: true })
  // Keep the local bundler override out of production builds and respect CLI flags.
  if (env.DEV_BUNDLER === 'webpack' && !args.some(arg => ['--turbo', '--turbopack', '--webpack'].includes(arg))) {
    args.push('--webpack')
  }
  const windows = useWindowsDev(env, process.platform)
  const relay = windows && process.platform === 'linux'
  if (windows && !relay) await ensureMysql(env.DEV_WINDOWS_MYSQL_DIR)
  const origin = getDevOrigin(networkInterfaces(), port)
  if (relay) console.log('Starte Next.js über Windows-Node für die lokale MySQL-Verbindung.')
  else console.log(`Lokale Anmeldung: ${origin}`)
  const child = spawn(relay ? 'node.exe' : process.execPath,
    relay ? ['scripts/dev.mjs', ...args] : ['node_modules/next/dist/bin/next', 'dev', ...args], {
    stdio: 'inherit',
    env: { ...process.env, NEXTAUTH_URL: origin },
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => child.kill(signal))
  }
  child.on('error', error => {
    console.error(error)
    process.exitCode = 1
  })
  child.on('exit', code => { process.exitCode = code ?? 1 })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
