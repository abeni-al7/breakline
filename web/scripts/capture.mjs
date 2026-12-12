// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5240/').replace(/\/$/, '')
const out = process.argv[3] ?? '.impeccable/review'
const errors = []
const browser = await chromium.launch()

async function page(width, height, path = '/', wait = '.verdict') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  await p.addStyleTag({ content: '.topbar { position: static !important; }' })
  await p.evaluate(() => document.fonts.ready)
  await p.locator(wait).waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })

const d = await page(1440, 900, '/?e=orders')
await shot(d, 'desktop')
await shot(d, 'desktop-full', { fullPage: true })
await d.locator('#chart').screenshot({ path: `${out}/desktop-chart.png` })
await d.locator('.op-btn').first().click()
await d.waitForTimeout(500)
await d.locator('#chart').screenshot({ path: `${out}/desktop-chart-open.png` })
await d.locator('#changes').screenshot({ path: `${out}/desktop-changes-open.png` })
await d.locator('#changelog').screenshot({ path: `${out}/desktop-changelog.png` })
await d.evaluate(() => window.scrollTo(0, 0))
await d.getByRole('button', { name: 'Examples' }).click()
await shot(d, 'desktop-examples')
await d.keyboard.press('Escape')

for (const id of ['profiles', 'catalog']) {
  const p = await page(1440, 900, `/?e=${id}`)
  await shot(p, `desktop-${id}`, { fullPage: true })
  await p.close()
}

const same = await page(1440, 900, '/')
await same.locator('#new-input').fill(await same.locator('#old-input').inputValue())
await same.waitForTimeout(400)
await shot(same, 'desktop-same')

const check = await page(1440, 900, '/')
const oldText = await check.locator('#old-input').inputValue()
await check.locator('#new-input').fill(oldText.replace('enum: [pending, paid, shipped, cancelled]', 'enum: [pending, paid, on_hold, shipped, cancelled]'))
await check.waitForTimeout(400)
await check.locator('#chart').screenshot({ path: `${out}/desktop-chart-check.png` })

const empty = await page(1440, 900, '/')
await empty.locator('#old-input').fill('')
await empty.waitForTimeout(300)
await shot(empty, 'desktop-empty')

const bad = await page(1440, 900, '/')
await bad.locator('#new-input').fill('swagger: "2.0"\npaths: [\n')
await bad.waitForTimeout(400)
await bad.locator('.col-left').screenshot({ path: `${out}/desktop-problems.png` })

const t = await page(1024, 768, '/?e=orders')
await shot(t, 'tablet', { fullPage: true })
const m = await page(390, 844, '/?e=orders')
await shot(m, 'mobile')
await shot(m, 'mobile-full', { fullPage: true })
await m.locator('#chart').screenshot({ path: `${out}/mobile-chart.png` })
await t.locator('#chart').screenshot({ path: `${out}/tablet-chart.png` })
const mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

await browser.close()
console.log(JSON.stringify({ errors, mobileOverflow }))
