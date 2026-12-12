import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import sharp from 'sharp'
import { appleIconUrl } from '../src/apple-icon.mjs'

const asset = (url: string) => readFile('public' + url.split('?')[0])

test('Apple fallback matches the selected installation icon', async () => {
  assert.deepEqual(await asset('/apple-touch-icon.png'), await asset(appleIconUrl))
})

test('each iPhone comparison has its own icon, identity and launch page', async () => {
  const index = (await asset('/icon-tests/index.html')).toString()
  const pages = [...index.matchAll(/href="(\/icon-tests\/[^/"]+\/index\.html)"/g)]
  assert.equal(pages.length, 6)
  const icons = new Set<string>()
  const names = new Set<string>()
  for (const [, page] of pages) {
    const base = page.slice(0, -'index.html'.length)
    const html = (await asset(page)).toString()
    const links = [...html.matchAll(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/g)]
    assert.equal(links.length, 1)
    const icon = links[0][1]
    icons.add(icon)
    assert.ok(index.includes(`src="${icon}"`))
    assert.ok(html.includes(`rel="manifest" href="${base}site.webmanifest"`))
    const manifest = JSON.parse((await asset(base + 'site.webmanifest')).toString())
    assert.equal(manifest.id, base)
    assert.equal(manifest.scope, base)
    assert.equal(manifest.start_url, page)
    names.add(manifest.short_name)
    for (const [url, size] of [[icon, 180], [manifest.icons[0].src, 1024]] as const) {
      const meta = await sharp(await asset(url)).metadata()
      assert.equal(meta.format, 'png')
      assert.equal(meta.width, size)
      assert.equal(meta.height, size)
      assert.equal(meta.hasAlpha, base.includes('transparent'))
    }
  }
  assert.equal(icons.size, pages.length)
  assert.equal(names.size, pages.length)
  assert.ok(icons.has(appleIconUrl))
})
