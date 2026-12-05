import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DistributionChart } from '../src/components/distribution-chart'

test('fractional shares render valid CSS percentages and German display values', () => {
  const html = renderToStaticMarkup(createElement(DistributionChart, {
    caption: 'Tippqualität',
    data: [
      { name: 'Exakt (4P)', value: 1, pct: 100 / 3, color: '#d0ff71' },
      { name: 'Falsch (0P)', value: 2, pct: 200 / 3, color: '#d2d9d9' },
      { name: 'Differenz (3P)', value: 0, pct: 0, color: '#27eaa6' },
    ],
  }))
  const widths = [...html.matchAll(/width:([^;" ]+)/g)].map(match => match[1])
  assert.deepEqual(widths, [`${100 / 3}%`, `${200 / 3}%`])
  assert.match(html, /33,3 %/)
  assert.match(html, /66,7 %/)
  assert.match(html, /<caption class="sr-only">Tippqualität<\/caption>/)
  assert.match(html, /scope="row"/)
  assert.match(html, /Differenz \(3P\)/)
})
