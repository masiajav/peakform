import { describe, expect, it, vi } from 'vitest'
import { generateMetadata } from '@/app/team-comps/[hero]/page'
import { absoluteUrl } from '@/lib/seo'
import { STATIC_EDITORIAL_REVIEWS } from '@/lib/static-editorial-reviews'

// Exercise the static review registry independently of which revisions happen
// to be present in Supabase. The published branch is covered in guide-tools.spec.ts.
vi.mock('@/lib/editorial-store', () => ({ editorialForPath: vi.fn(async () => null) }))

describe('static composition metadata follows the publication decision', () => {
  it('explicitly indexes only the individually approved compositions', async () => {
    for (const hero of ['shion', 'ana', 'genji', 'kiriko', 'reinhardt', 'dva', 'winston', 'cassidy', 'tracer', 'zarya', 'sombra', 'roadhog', 'doctrine', 'domina', 'jetpack-cat', 'wuyang']) {
      const metadata = await generateMetadata({ params: Promise.resolve({ hero }) })
      expect(metadata.robots).toEqual({ index: true, follow: true })
      expect(metadata.alternates?.canonical).toBe(absoluteUrl(`/team-comps/${hero}`))
    }
  })

  it('does not index an existing composition without an exact review', async () => {
    const reviews = STATIC_EDITORIAL_REVIEWS as Record<string, unknown>
    for (const hero of ['orisa', 'ana']) {
      const path = `/team-comps/${hero}`
      const original = reviews[path]
      expect(original).toBeDefined()
      try {
        delete reviews[path]
        const metadata = await generateMetadata({ params: Promise.resolve({ hero }) })
        expect(metadata.robots).toEqual({ index: false, follow: true })
        expect(metadata.alternates?.canonical).toBe(absoluteUrl(path))
      } finally { reviews[path] = original }
      const restored = await generateMetadata({ params: Promise.resolve({ hero }) })
      expect(restored.robots).toEqual({ index: true, follow: true })
    }
  })

  it('does not generate indexable metadata for an unknown hero', async () => {
    expect(await generateMetadata({ params: Promise.resolve({ hero: 'unknown-hero' }) })).toEqual({})
  })
})
