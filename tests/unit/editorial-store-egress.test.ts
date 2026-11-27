import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import approvals from '@/lib/deadlock-launch-reviews.json'
import { editorialVersion, type EditorialEvidence } from '@/lib/editorial-record'

const { fetchRows } = vi.hoisted(() => ({ fetchRows: vi.fn<typeof fetch>() }))
vi.mock('@/lib/supabase/admin', async () => {
  const { createClient } = await import('@supabase/supabase-js')
  return {
    createAdminClient: () => createClient('http://127.0.0.1:54321', 'test-only-key', {
      global: { fetch: fetchRows },
      auth: { persistSession: false },
    }),
  }
})

import { editorialForPath, publishedEditorial, verifiedLaunchArticles } from '@/lib/editorial-store'

const [first, second] = verifiedLaunchArticles()
const reviewed = approvals as Record<string, EditorialEvidence>

beforeEach(() => {
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-only-key')
  fetchRows.mockReset()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('editorial storefront egress', () => {
  it('requests just the current page and keeps its exact-version check', async () => {
    const updated = { ...first, title: first.title + ' revisada' }
    const evidence = { ...reviewed[first.path], version: editorialVersion(updated) }
    fetchRows.mockResolvedValue(Response.json([{ path: first.path, payload: updated, evidence, status: 'published' }]))

    expect(await editorialForPath('deadlock', first.path)).toEqual(updated)
    expect(fetchRows).toHaveBeenCalledTimes(1)
    const url = new URL(String(fetchRows.mock.calls[0][0]))
    expect(url.pathname).toBe('/rest/v1/editorial_pages')
    expect(url.searchParams.get('game')).toBe('eq.deadlock')
    expect(url.searchParams.get('path')).toBe(`in.(${first.path})`)
  })

  it('deduplicates requested links and keeps staged or unverified entries hidden', async () => {
    fetchRows.mockResolvedValue(Response.json([
      { path: first.path, payload: first, evidence: reviewed[first.path], status: 'staged' },
      { path: second.path, payload: { ...second, title: 'Revisión no verificada' }, evidence: reviewed[second.path], status: 'published' },
    ]))

    expect(await publishedEditorial('deadlock', [first.path, second.path, first.path])).toEqual([])
    const url = new URL(String(fetchRows.mock.calls[0][0]))
    expect(url.searchParams.get('path')).toBe(`in.(${first.path},${second.path})`)
  })

  it('keeps the reviewed fallback within the requested paths when Supabase is restricted', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fetchRows.mockResolvedValue(Response.json({ message: 'exceed_egress_quota' }, { status: 402 }))

    expect(await publishedEditorial('deadlock', [])).toEqual([])
    expect(fetchRows).not.toHaveBeenCalled()
    expect(await publishedEditorial('deadlock', [second.path])).toEqual([second])
    expect(console.error).toHaveBeenCalledWith('editorial-store', 402)
  })

  it('still loads the complete catalogue for catalogue routes', async () => {
    fetchRows.mockResolvedValue(Response.json([]))
    const catalogue = await publishedEditorial('deadlock')

    expect(catalogue.map(article => article.path)).toEqual(expect.arrayContaining([first.path, second.path]))
    expect(new URL(String(fetchRows.mock.calls[0][0])).searchParams.has('path')).toBe(false)
  })
})
