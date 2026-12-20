import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const base = new URL(process.env.PAGES_BASE_URL || 'http://127.0.0.1:4173/')
assert.ok(base.pathname.endsWith('/'))
if (process.argv.includes('--project')) assert.notEqual(base.pathname, '/')
const { papers, relations } = JSON.parse(await readFile('src/generated/content.json', 'utf8'))
const browser = await chromium.launch()
const errors = []
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 915 } })
    page.setDefaultTimeout(5000)
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url())
    })
    async function fits(selector) {
      await page.locator(selector).first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(overflow <= 1, page.url() + ' overflows by ' + overflow + ' at ' + width)
    }
    await page.goto(base.href)
    await fits('.paper-node')
    const months = () => page.locator('.paper-node time').evaluateAll(nodes => nodes.map(el => el.dateTime))
    const dates = await months()
    assert.deepEqual(dates, dates.slice().sort().reverse())
    await page.locator('.order').click()
    const ascending = await months()
    assert.deepEqual(ascending, ascending.slice().sort())
    await page.getByLabel('Search papers').fill('PagedAttention')
    await page.getByLabel('View relations for PagedAttention').click()
    await fits('.relation-graph canvas')
    assert.equal(new URL(page.url()).searchParams.get('paper'), 'vllm')
    assert.equal(await page.locator('.relation-register article').count(), relations.filter(r => [r.from,r.to].includes('vllm')).length)
    await page.getByLabel('Clear paper focus').click()
    await fits('.relation-graph canvas')
    assert.equal(await page.locator('.relation-register article').count(), relations.length)
    await page.locator('.primary-nav').getByText('Papers').click()
    await fits('.paper-table')
    assert.equal(await page.locator('.paper-table tbody tr').count(), papers.length)
    await page.getByLabel('Year').selectOption('2022')
    await page.getByLabel('Read Orca note').click()
    await fits('.paper-note')
    await page.reload()
    await fits('.paper-note')
    assert.equal(await page.locator('.paper-note h2').count(), 6)
    const sibling = page.locator('.paper-note a').filter({hasText: 'PagedAttention'}).first()
    assert.equal(await sibling.getAttribute('href'), base.pathname + 'papers/vllm')
    await sibling.click()
    await fits('.paper-note')
    assert.match(page.url(), /papers\/vllm\/?$/)
    if (width === 390 || width === 1440) {
      for (const p of papers) {
        await page.goto(new URL('papers/' + p.id + '/', base).href)
        await fits('.paper-note')
        assert.equal(await page.locator('h1').textContent(), p.title)
        assert.equal(await page.locator('.paper-metadata__links a').first().getAttribute('href'), p.paper_url)
      }
    }
    await page.goto(new URL('relations/', base).href)
    await fits('.relation-graph canvas')
    await page.getByRole('combobox', { name: 'Type' }).selectOption('concurrent-work')
    await page.reload()
    await fits('.relation-legend')
    assert.equal(await page.locator('.relation-legend span').count(), 1)
    console.log('Passed', base.pathname, width)
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
