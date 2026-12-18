import { expect, test, type Page } from '@playwright/test'

async function openGuide(page: Page, path: string) {
  expect((await page.goto(path))?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.replaidlab.com' + path)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\bindex\b/)
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('main a[href="/about"]')).toContainText('Replaid Lab')
  await expect(page.locator('main a[href="/contact"]')).toContainText('Avisar')
  await expect(page.locator('ins.adsbygoogle, #adsense-script')).toHaveCount(0)
}

test('published Doctrine composition keeps search metadata and a single sitemap entry', async ({ page, request }) => {
  const path = '/team-comps/doctrine'
  await openGuide(page, path)
  await expect(page.locator('main[data-editorial-version]')).toHaveCount(1)
  await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute('content', /\bindex\b.*max-image-preview:large/)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect((await sitemap.text()).split('<loc>https://www.replaidlab.com' + path + '</loc>')).toHaveLength(2)
})

for (const path of ['/deadlock/guides/como-jugar-deadlock', '/deadlock/guides/economia-almas', '/heroes/doctrine', '/heroes/dmon']) {
  test('exercise and byline for ' + path, async ({ page }) => {
    await openGuide(page, path)
    await page.getByText('Practicar una decisión', { exact: true }).click()
    const drill = page.locator('#ejercicio')
    await expect(drill).toBeInViewport()
    if (path.endsWith('como-jugar-deadlock')) await expect(drill.getByRole('img')).toBeVisible()
    const choices = drill.getByRole('button')
    await choices.first().click()
    const answer = drill.locator('[aria-live]')
    await expect(answer).toContainText('Pruébalo en partida')
    const first = await answer.innerText()
    await choices.last().click()
    await expect(choices.first()).toHaveAttribute('aria-pressed', 'false')
    await expect(choices.last()).toHaveAttribute('aria-pressed', 'true')
    expect(await answer.innerText()).not.toBe(first)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.locator('main a[href="/editorial-methodology#revision"]').click()
    await expect(page.locator('#revision')).toBeInViewport()
  })
}

for (const path of ['/deadlock/builds/abrams', '/deadlock/counters/abrams']) {
  test('compares one purchase without removing the price table on ' + path, async ({ page }) => {
    await openGuide(page, path)
    const budget = page.locator('#presupuesto')
    await budget.locator('summary').click()
    const select = budget.getByRole('combobox')
    const cost = Number((await select.locator('option').first().innerText()).split(' · ').pop())
    const input = budget.getByRole('textbox')
    await input.fill(String(cost - 1))
    await expect(budget.getByRole('status')).toContainText('Te falta 1 alma.')
    await input.fill(String(cost))
    await expect(budget.getByRole('status')).toContainText('Te alcanza justo.')
    await select.selectOption({ index: 1 })
    await input.fill('abc')
    await expect(budget.getByRole('status')).toContainText('número entero')
    await expect(page.locator('main table').first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('mod check handles conflicts and failures without mods separately', async ({ page }) => {
  await openGuide(page, '/deadlock/guides/mods-deadlock')
  await page.getByText('¿Qué está fallando?', { exact: false }).first().click()
  await page.getByRole('button', { name: 'Sí, funciona sin mods' }).click()
  await page.getByRole('button', { name: 'Solo fallan juntos' }).click()
  await expect(page.getByText('Parece un conflicto.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'No, sigue fallando' }).click()
  await expect(page.getByText('Parece un conflicto.', { exact: false })).toHaveCount(0)
  await expect(page.getByText('El error también ocurre', { exact: false })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
