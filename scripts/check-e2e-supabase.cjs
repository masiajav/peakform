const { loadEnvConfig } = require('@next/env')

// Resolve the same production-mode dotenv files that the Playwright build uses.
loadEnvConfig(process.cwd(), false)
const value = process.env.NEXT_PUBLIC_SUPABASE_URL
const url = value ? URL.parse(value) : null
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]'])

if (!url || !['http:', 'https:'].includes(url.protocol) || !loopbackHosts.has(url.hostname)) {
  console.error('Las pruebas completas requieren un Supabase local con datos de prueba. Configura NEXT_PUBLIC_SUPABASE_URL con una URL de loopback, por ejemplo http://127.0.0.1:54321.')
  process.exitCode = 1
}
