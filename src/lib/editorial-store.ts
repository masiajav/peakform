import 'server-only'
import { cache } from 'react'
import { createAdminClient } from './supabase/admin'
import { evidenceMatches, type EditorialArticle, type EditorialEvidence } from './editorial-record'
import launch from './deadlock-launch.json'
import approvals from './deadlock-launch-reviews.json'
import type { GameId } from './games'
export const launchArticles = launch as EditorialArticle[]
export const verifiedLaunchArticles = () => launchArticles.filter(a => evidenceMatches(a, (approvals as Record<string, EditorialEvidence>)[a.path]))
async function loadPublishedEditorial(game: GameId, paths?: readonly string[]): Promise<EditorialArticle[]> {
  const requested = paths && new Set(paths)
  if (requested?.size === 0) return []
  const fallback = game === 'deadlock'
    ? verifiedLaunchArticles().filter(article => !requested || requested.has(article.path))
    : []
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return fallback
  try {
    const query = createAdminClient().from('editorial_pages').select('path, payload, evidence, status').eq('game', game)
    const { data, error, status } = await (requested ? query.in('path', [...requested]) : query)
    if (error) {
      if (!['PGRST205', '42P01'].includes(error.code)) console.error('editorial-store', error.code || status)
      return fallback
    }
    const merged = new Map(fallback.map(a => [a.path, a]))
    for (const row of data ?? []) {
      if (requested && !requested.has(row.path)) continue
      if (row.status === 'published' && row.payload?.path === row.path && row.payload.game === game && evidenceMatches(row.payload, row.evidence)) merged.set(row.path, row.payload)
      else merged.delete(row.path)
    }
    return [...merged.values()]
  } catch { return fallback }
}
const readEditorialCatalog = cache((game: GameId) => loadPublishedEditorial(game))
const readEditorialPath = cache((game: GameId, path: string) => loadPublishedEditorial(game, [path]))

export function publishedEditorial(game: GameId, paths?: readonly string[]) {
  if (!paths) return readEditorialCatalog(game)
  if (paths.length === 1) return readEditorialPath(game, paths[0])
  return loadPublishedEditorial(game, paths)
}

export async function editorialForPath(game: GameId, path: string) {
  return (await readEditorialPath(game, path))[0] ?? null
}

export const publishedOverwatchPatches = cache(async () => (await publishedEditorial('overwatch'))
  .filter(article => article.kind === 'patch_note')
  .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)))
