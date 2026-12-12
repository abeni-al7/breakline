// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://breakline-api.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector, offset = 72) =>
  page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'smooth' })
    },
    [selector, offset],
  )

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=orders')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3600)

// The inspection chart: each operation gauged for clients sending and clients reading.
await scrollTo(page, '#chart', 24)
await pause(4000)

// Open POST /orders: the new required field.
await page.getByRole('button', { name: /POST \/orders/ }).click()
await pause(4400)
await page.evaluate(() => window.scrollBy({ top: 260, behavior: 'smooth' }))
await pause(2600)

// The renamed path parameter is safe.
await scrollTo(page, '#chart', 24)
await pause(900)
await page.getByRole('button', { name: /GET \/orders\/\{orderId\}/ }).click()
await pause(4200)

// The changelog.
await page.getByRole('button', { name: 'Show every operation' }).click()
await pause(600)
await scrollTo(page, '#changelog', 24)
await pause(3400)

// Additions only.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1200)
await page.getByRole('button', { name: /profiles API/ }).click()
await page.locator('.verdict').waitFor()
await pause(4200)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
