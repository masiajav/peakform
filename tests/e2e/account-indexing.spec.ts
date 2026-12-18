import { expect, test } from '@playwright/test'

// Request the server HTML only. Hydrating /refresh would POST to Stripe onboarding.
const routes = [
  { path: '/login', title: 'Accede a tu cuenta' },
  { path: '/login?next=%2Fdashboard&error=Prueba', title: 'Accede a tu cuenta' },
  { path: '/stripe/connect/return', title: 'Configuración de pagos' },
  { path: '/stripe/connect/refresh', title: 'Configuración de pagos' },
]

for (const { path, title } of routes) {
  test(`server HTML excludes ${path} from indexing`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/html')
    const html = await response.text()
    expect(html).toContain(`<title>${title} - Replaid Lab</title>`)

    const metaTags = html.match(/<meta\b[^>]*>/gi) ?? []
    for (const name of ['robots', 'googlebot']) {
      const tags = metaTags.filter(tag => new RegExp(`name=["']${name}["']`, 'i').test(tag))
      expect(tags, `${path}: ${name} metadata`).toHaveLength(1)
      const content = tags[0].match(/content=["']([^"']*)["']/i)?.[1] ?? ''
      const directives = content.toLowerCase().split(',').map(value => value.trim())
      expect(directives).toContain('noindex')
      expect(directives).not.toContain('index')
    }

    if (path.startsWith('/login')) {
      expect(html).toMatch(/<a\b[^>]*href="\/privacy"[^>]*>Privacidad<\/a>/)
      expect(html).toMatch(/<a\b[^>]*href="\/legal"[^>]*>Aviso legal<\/a>/)
    }
  })
}
