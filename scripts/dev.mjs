import { networkInterfaces } from 'node:os'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export function getDevOrigin(interfaces, port = '3000') {
  const addresses = Object.values(interfaces).flat().filter(address =>
    address && !address.internal && address.family === 'IPv4'
    && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address.address),
  )
  return `http://${addresses[0]?.address ?? 'localhost'}:${port}`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const portIndex = args.findIndex(arg => arg === '--port' || arg === '-p')
  const port = (portIndex >= 0 ? args[portIndex + 1] : undefined)
    ?? args.find(arg => arg.startsWith('--port='))?.split('=')[1]
    ?? process.env.PORT ?? '3000'
  const origin = getDevOrigin(networkInterfaces(), port)
  console.log(`Lokale Anmeldung: ${origin}`)
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', ...args], {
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
