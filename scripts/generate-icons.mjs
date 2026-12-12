import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { appleIconUrl } from '../src/apple-icon.mjs'

const publicDir = new URL('../public/', import.meta.url)
const svg = await readFile(new URL('icon.svg', publicDir), 'utf8')
const background = /\s*<rect\b[^>]*\bid="icon-background"[^>]*\/>/
if (!background.test(svg)) throw new Error('icon.svg must contain the icon-background rectangle')
const transparentSvg = svg.replace(background, '')
const lightSvg = await readFile(new URL('icon-v3.svg', publicDir), 'utf8')
if (!background.test(lightSvg)) throw new Error('icon-v3.svg must contain the icon-background rectangle')
const lightTransparentSvg = lightSvg.replace(background, '')

async function png(source, size, opaque = true) {
  const image = sharp(Buffer.from(source), { density: Math.max(72, size / 64 * 72) }).resize(size, size)
  return (opaque ? image.removeAlpha() : image).png().toBuffer()
}

async function save(name, data) {
  await writeFile(new URL(name, publicDir), data)
}

// Render every bitmap directly from the same vector, never from another PNG.
for (const size of [192, 512, 1024]) {
  await save(`web-app-manifest-${size}x${size}.png`, await png(svg, size))
}
await save('apple-touch-icon-v2.png', await png(svg, 180))
await save('apple-touch-icon-transparent-v2.png', await png(transparentSvg, 180, false))
await save('icon-transparent-1024-v2.png', await png(transparentSvg, 1024, false))
await save('favicon-96x96.png', await png(svg, 96))

// ICO directory containing three PNG frames (16, 32 and 48 px).
const sizes = [16, 32, 48]
const frames = []
for (const size of sizes) frames.push(await png(svg, size))
const directory = Buffer.alloc(6 + sizes.length * 16)
directory.writeUInt16LE(1, 2)
directory.writeUInt16LE(sizes.length, 4)
let offset = directory.length
for (const [index, size] of sizes.entries()) {
  const entry = 6 + index * 16
  directory[entry] = directory[entry + 1] = size
  directory.writeUInt16LE(1, entry + 4)
  directory.writeUInt16LE(24, entry + 6)
  directory.writeUInt32LE(frames[index].length, entry + 8)
  directory.writeUInt32LE(offset, entry + 12)
  offset += frames[index].length
}
await save('favicon.ico', Buffer.concat([directory, ...frames]))

// Keep the comparison exports independent of the selected Apple icon.
await save('apple-touch-icon-light-on-dark-v3.png', await png(lightSvg, 180))
await save('apple-touch-icon-light-transparent-v3.png', await png(lightTransparentSvg, 180, false))
for (const size of [192, 512, 1024]) {
  await save(`icon-light-on-dark-${size}-v3.png`, await png(lightSvg, size))
}
await save('icon-light-transparent-1024-v3.png', await png(lightTransparentSvg, 1024, false))

const candidates = [
  {
    variant: 'opaque', label: 'Deckend', version: 2,
    title: 'Deckender Hintergrund',
    appleIcon: '/apple-touch-icon-v2.png',
    largeIcon: '/web-app-manifest-1024x1024.png?v=2',
    alt: 'Dunkelgrüner Fußball auf hellgrünem Hintergrund',
    description: 'Dunkelgrüner Fußball auf vollständig deckendem Hellgrün.',
    previewBackground: '#F7FDFD',
  },
  {
    variant: 'transparent', label: 'Transparent', version: 2,
    title: 'Transparenter Hintergrund',
    appleIcon: '/apple-touch-icon-transparent-v2.png',
    largeIcon: '/icon-transparent-1024-v2.png',
    alt: 'Dunkelgrüner Fußball ohne Hintergrund',
    description: 'Dunkelgrüner Fußball mit transparenten Zwischenräumen und transparentem Hintergrund.',
    previewBackground: '#F7FDFD',
  },
  {
    variant: 'light-on-dark', label: 'Hell deckend', version: 3,
    title: 'Heller Ball auf Dunkelgrün',
    appleIcon: '/apple-touch-icon-light-on-dark-v3.png',
    largeIcon: '/icon-light-on-dark-1024-v3.png',
    alt: 'Hellgrüner Fußball auf dunkelgrünem Hintergrund',
    description: 'Hellgrüner Fußball auf deckendem Dunkelgrün mit feinen Konturen und gleichmäßigen Zwischenräumen.',
    previewBackground: '#183132',
  },
  {
    variant: 'light-transparent', label: 'Hell frei', version: 3,
    title: 'Heller Ball ohne Hintergrund',
    appleIcon: '/apple-touch-icon-light-transparent-v3.png',
    largeIcon: '/icon-light-transparent-1024-v3.png',
    alt: 'Hellgrüner Fußball ohne Hintergrund',
    description: 'Hellgrüner Fußball mit transparenten Zwischenräumen und transparentem Hintergrund.',
    previewBackground: '#183132',
  },
]

for (const [variant, label, title, description] of [
  ['bold', 'Kräftig', 'Kräftige Konturen', 'Die breiteren Linien sollen den Ball auch bei kleinen Symbolen erkennbar halten.'],
  ['solid', 'Fläche', 'Flächiger Fußball', 'Die helle Ballfläche mit dunklen Feldern soll auch bei schwachem Kontrast erkennbar bleiben.'],
]) {
  const source = await readFile(new URL(`icon-${variant}-v4.svg`, publicDir), 'utf8')
  const appleIcon = `apple-touch-icon-${variant}-v4.png`
  const largeIcon = `icon-${variant}-1024-v4.png`
  await save(appleIcon, await png(source, 180))
  await save(largeIcon, await png(source, 1024))
  candidates.push({
    variant, label, title, description, version: 4,
    appleIcon: '/' + appleIcon, largeIcon: '/' + largeIcon,
    alt: title + ' auf Dunkelgrün', previewBackground: '#183132',
  })
}

if (!candidates.some(candidate => candidate.appleIcon === appleIconUrl)) {
  throw new Error(`Unknown Apple icon: ${appleIconUrl}`)
}
await save('apple-touch-icon.png', await readFile(new URL(appleIconUrl.slice(1), publicDir)))

await mkdir(new URL('icon-tests/', publicDir), { recursive: true })
await save('icon-tests/index.html', `<!doctype html>
<!-- Generated by npm run generate:icons. Edit scripts/generate-icons.mjs. -->
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>iPhone-Symbole vergleichen · Kicktipp Deluxe</title>
  <style>
    :root { font: 100%/1.5 system-ui, sans-serif; background: #183132; color: #f7fdfd; }
    main { max-width: 46rem; margin: auto; padding: 2rem 1rem; }
    h1 { font-size: clamp(2rem, 6vw, 3rem); line-height: 1.08; margin: .5rem 0 1rem; text-wrap: balance; }
    small, a { color: #d0ff71; }
    nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .75rem; margin: 2rem 0; }
    nav a { display: grid; justify-items: center; padding: 1.25rem .5rem; border-radius: 1rem; background: #244243; text-decoration: none; text-align: center; }
    nav a:hover, a:focus-visible { outline: 2px solid #d0ff71; outline-offset: 2px; }
    img { margin-bottom: 1rem; }
    strong { color: white; }
  </style>
</head>
<body>
  <main>
    <small>Kicktipp Deluxe · iOS</small>
    <h1>App-Symbole vergleichen</h1>
    <p>Öffne in Safari für jedes Symbol die jeweilige Testseite. Wähle erst dort „Teilen → Zum Home-Bildschirm“ und aktiviere „Als Web-App öffnen“. Behalte deine bisherige App zum Vergleich.</p>
    <nav aria-label="Testseiten">
${candidates.map(c => `      <a href="/icon-tests/${c.variant}/index.html">
        <img src="${c.appleIcon}" width="90" height="90" style="background:${c.previewBackground}" alt="${c.alt}">
        <strong>KTD ${c.label}</strong>
        <small>v${c.version}${c.appleIcon === appleIconUrl ? ' · Aktuelle App' : c.variant.includes('transparent') ? ' · Transparent' : ' · Deckend'}</small>
      </a>`).join('\n')}
    </nav>
    <h2>Auf dem iPhone prüfen</h2>
    <p>Lege die Symbole nebeneinander. Vergleiche unter „Bearbeiten → Anpassen“ die normale, gläserne und eingefärbte Darstellung jeweils in Hell und Dunkel. Wechsle auch Hintergrundbild und Symbolgröße.</p>
    <p>Nur auf dem Home-Bildschirm siehst du die iOS-Effekte. Transparente Motive zeigen wir hier auf einer Kontrastfläche.</p>
    <a href="/">Zur App</a>
  </main>
</body>
</html>
`)

// Static pages deliberately avoid the application layout's production icon
// links and authentication. Each manifest has a separate installation identity.
for (const candidate of candidates) {
  const { variant, label, version, title, appleIcon, largeIcon, alt, description, previewBackground } = candidate
  const base = `/icon-tests/${variant}/`
  await mkdir(new URL(`icon-tests/${variant}/`, publicDir), { recursive: true })
  await save(`icon-tests/${variant}/site.webmanifest`, JSON.stringify({
    id: base,
    name: `Kicktipp Icon · ${label}`,
    short_name: `KTD ${label}`,
    lang: 'de',
    start_url: `${base}index.html`,
    scope: base,
    display: 'standalone',
    background_color: '#DEE5E6',
    theme_color: '#183132',
    icons: [{ src: largeIcon, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
  }, null, 2) + '\n')
  await save(`icon-tests/${variant}/index.html`, `<!doctype html>
<!-- Generated by npm run generate:icons. Edit scripts/generate-icons.mjs. -->
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#183132">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="KTD ${label}">
  <title>Icon-Test: ${label} · Kicktipp Deluxe</title>
  <link rel="apple-touch-icon" sizes="180x180" href="${appleIcon}">
  <link rel="icon" type="image/png" sizes="180x180" href="${appleIcon}">
  <link rel="manifest" href="${base}site.webmanifest">
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; background: #DEE5E6; color: #151E1E; }
    * { box-sizing: border-box; }
    body { margin: 0; }
    main { max-width: 40rem; margin: auto; padding: 48px 24px; }
    h1 { margin: 12px 0 24px; font-size: 2rem; line-height: 1.15; text-wrap: balance; }
    h2 { margin-top: 32px; font-size: 1.25rem; }
    p, li { line-height: 1.6; }
    li + li { margin-top: 12px; }
    ol { padding-left: 24px; }
    .preview { display: block; width: 120px; height: 120px; margin: 24px 0; background: ${previewBackground}; }
    a { color: #004D43; text-underline-offset: 4px; }
    nav { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-top: 32px; }
    nav a { display: inline-flex; align-items: center; min-height: 44px; }
    a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
    @media (prefers-color-scheme: dark) {
      :root { background: #151E1E; color: #EEF4F4; }
      a { color: #D0FF71; }
    }
  </style>
</head>
<body>
  <main>
    <p>Kicktipp Deluxe · Icon-Test v${version}</p>
    <h1>${title}</h1>
    <img class="preview" src="${appleIcon}" width="120" height="120" alt="${alt}">
    <p>${description}</p>
    <p>Die Vorschau liegt auf einer ${version >= 3 ? 'dunkelgrünen' : 'hellen'} Fläche. Die tatsächlichen Glas- und Farbeffekte erzeugt iOS auf dem Homescreen.</p>
    <h2>Zum Homescreen hinzufügen</h2>
    <ol>
      <li>Öffne diese Seite in Safari und wähle im Teilen-Menü „Zum Home-Bildschirm“.</li>
      <li>Lass „Als Web-App öffnen“ aktiviert und behalte den Namen „KTD ${label}“ zur Unterscheidung bei.</li>
      <li>Installiere auch die Vergleichskandidaten unten. Vergleiche die Symbole über „Bearbeiten → Anpassen“ auf dem Homescreen.</li>
    </ol>
    <h2>Darstellungen vergleichen</h2>
    <p>Prüfe farbig hell/dunkel, Glas hell/dunkel und eingefärbt hell/dunkel. Wiederhole den Vergleich mit hellem und dunklem Wallpaper sowie kleinen und großen Symbolen.</p>
    <p>Achte auf erkennbare Ballkonturen, offene Zwischenräume, ausreichenden Kontrast und unerwartete Hintergrundflächen. Nach einer Icon-Änderung entferne die Testverknüpfung und füge sie frisch hinzu.</p>
    <nav aria-label="Icon-Testnavigation">
      <a href="/icon-tests/">Alle Symbole im Überblick</a>
${candidates.filter(other => other.variant !== variant).map(other => `      <a href="/icon-tests/${other.variant}/index.html">${other.title} (v${other.version})</a>`).join('\n')}
      <a href="/">Zur App</a>
    </nav>
  </main>
</body>
</html>
`)
}

console.log(`Generated icons and installation test pages in ${fileURLToPath(publicDir)}`)
