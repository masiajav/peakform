import { publishedEditorial, publishedOverwatchPatches } from '@/lib/editorial-store'
import { DEADLOCK_SECTIONS } from '@/lib/games'
import type { MetadataRoute } from 'next'
import { ANNOUNCEMENT_REVIEW_COLUMNS, GUIDE_REVIEW_COLUMNS } from '@/lib/editorial-review'
import { createAdminClient } from '@/lib/supabase/admin'
import { announcementPath, ROLE_SLUGS, type GuideContent } from '@/lib/content'
import { COUNTER_HEROES } from '@/lib/overwatch-counters'
import { MAP_PILLARS } from '@/lib/overwatch-maps'
import { TEAM_COMP_HEROES } from '@/lib/overwatch-team-comps'
import {
  PILLAR_COUNTER_SLUGS,
  PILLAR_HERO_SLUGS,
  PILLAR_MAP_SLUGS,
  RANKED_EDITORIAL_GUIDE_SLUGS,
  STATIC_EDITORIAL_GUIDE_SLUGS,
  PILLAR_TEAM_COMP_SLUGS,
  TRUST_ROUTES,
  expertQualityDecision,
  editorialTopicQualityDecision,
  isAnnouncementSitemapEligible,
  isGuideSitemapEligible,
  topicQualityDecision,
  rankedGuideQualityDecision,
  evergreenGuideQualityDecision,
} from '@/lib/indexing-policy'
import { evergreenGuides } from '@/lib/evergreen-guides'
import { absoluteUrl } from '@/lib/seo'
import { deadlockHubModified } from '@/lib/deadlock-seo'
import { getCounterPillar, getTeamCompPillar } from '@/lib/seo-clusters'
import { getHeroPillar } from '@/lib/hero-pillars'
import { getRankedHeroGuide } from '@/lib/ranked-hero-guides'
import { PRIVACY_REVIEW_DATE, TRUST_REVIEW_DATE } from '@/lib/site-operator'
import { flexRoleGuide } from '@/lib/flex-role-guide'
import { mergeReviewedGuideVideo, reviewedGuideVideoSource } from '@/lib/reviewed-guide-revisions'

export const dynamic = 'force-dynamic'

const STATIC_LAST_MODIFIED: Record<string, string> = {
  '/': '2026-12-18',
  '/overwatch': '2026-11-25',
  '/editorial-methodology': '2026-12-18',
  '/about': '2026-12-18',
  '/guides': '2026-10-18',
  '/experts': '2026-10-17',
  '/heroes': '2026-11-18',
  '/counters': '2026-10-03',
  '/news': '2026-12-18',
  '/privacy': PRIVACY_REVIEW_DATE,
  '/legal': TRUST_REVIEW_DATE,
  '/blizzcon-2026-overwatch-horarios-espana': '2026-10-01',
  '/doctrine-support-sombra-roadhog-rework-overwatch': '2026-10-15',
  '/heroes/doctrine': '2026-10-09',
  '/overwatch-temporada-4-heroes-of-busan': '2026-08-11',
  '/dmon-nuevo-heroe-tank-overwatch': '2026-08-11',
  '/heroes/dmon': '2026-10-01',
  '/busan-eichenwalde-paraiso-reworks-overwatch': '2026-08-11',
  '/overwatch-temporada-3-into-the-tigers-den': '2026-06-16',
  '/counters/shion': '2026-06-28',
  '/team-comps/shion': '2026-06-28',
  '/counters/ana': '2026-06-28',
  '/team-comps/ana': '2026-06-28',
  '/counters/genji': '2026-06-28',
  '/team-comps/genji': '2026-06-28',
  '/counters/kiriko': '2026-06-28',
  '/team-comps/kiriko': '2026-07-01',
  '/counters/reinhardt': '2026-07-01',
  '/team-comps/reinhardt': '2026-07-01',
  '/counters/dva': '2026-07-01',
  '/team-comps/dva': '2026-07-01',
  '/counters/winston': '2026-07-01',
  '/team-comps/winston': '2026-07-01',
  '/counters/cassidy': '2026-07-01',
  '/team-comps/cassidy': '2026-07-01',
  '/team-comps/tracer': '2026-09-05',
  '/team-comps/zarya': '2026-09-05',
  '/pick-lab': '2026-09-09',
  '/arcade/oversvivors': '2026-10-15',
  '/roles/tank': '2026-09-05',
  '/roles/dps': '2026-09-05',
  '/roles/support': '2026-09-05',
  '/roles/flex': flexRoleGuide.schemaDate,
  '/counters/zarya': '2026-07-12',
  '/counters/tracer': '2026-07-12',
  '/counters/domina': '2026-07-12',
  '/maps/neon-junction': '2026-07-04',
  '/maps/kings-row': '2026-07-04',
  '/maps/lijiang-tower': '2026-07-04',
  '/maps/dorado': '2026-07-04',
  '/maps/antarctic-peninsula': '2026-07-04',
  '/maps/busan': '2026-07-04',
  '/maps/ilios': '2026-07-04',
  '/maps/nepal': '2026-07-04',
  '/maps/oasis': '2026-07-04',
  '/maps/samoa': '2026-07-04',
  '/maps/circuit-royal': '2026-07-04',
  '/maps/havana': '2026-07-04',
  '/maps/junkertown': '2026-07-04',
  '/maps/rialto': '2026-07-04',
  '/maps/route-66': '2026-07-04',
  '/maps/shambali-monastery': '2026-07-04',
  '/maps/watchpoint-gibraltar': '2026-07-04',
  '/maps/aatlis': '2026-07-04',
  '/maps/new-junk-city': '2026-07-04',
  '/maps/suravasa': '2026-07-04',
  '/maps/blizzard-world': '2026-07-04',
  '/maps/eichenwalde': '2026-07-04',
  '/maps/hollywood': '2026-07-04',
  '/maps/midtown': '2026-07-04',
  '/maps/numbani': '2026-07-04',
  '/maps/paraiso': '2026-07-04',
  '/maps/colosseo': '2026-07-04',
  '/maps/esperanca': '2026-07-04',
  '/maps/new-queen-street': '2026-07-04',
  '/maps/runasapi': '2026-07-04',
}

const MAP_LAST_MODIFIED = Object.fromEntries(
  MAP_PILLARS.map(map => [`/maps/${map.slug}`, map.updatedAtIso]),
)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [overwatchEditorial, deadlockEditorial, overwatchPatches] = await Promise.all([
    publishedEditorial('overwatch'), publishedEditorial('deadlock'), publishedOverwatchPatches(),
  ])
  const patchHubLastModified = overwatchPatches.reduce<number | undefined>((latest, patch) => {
    const modified = Date.parse(patch.updatedAt)
    return latest === undefined ? modified : Math.max(latest, modified)
  }, undefined)
  const newsHubDate = overwatchEditorial.reduce((latest, article) => {
    if (article.kind !== 'news' && article.kind !== 'patch_note') return latest
    const timestamp = Date.parse(article.updatedAt)
    return timestamp > latest ? timestamp : latest
  }, Date.parse(STATIC_LAST_MODIFIED['/news']))
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/overwatch',
    '/deadlock',
    ...DEADLOCK_SECTIONS.map(s=>`/deadlock/${s.slug}`),
    '/experts',
    '/heroes',
    '/guides',
    '/counters',
    '/team-comps',
    '/pick-lab',
    '/arcade/oversvivors',
    '/maps',
    '/news',
    ...(overwatchPatches.length ? ['/patch-notes'] : []),
    '/blizzcon-2026-overwatch-horarios-espana',
    '/doctrine-support-sombra-roadhog-rework-overwatch',
    '/overwatch-temporada-4-heroes-of-busan',
    '/dmon-nuevo-heroe-tank-overwatch',
    '/busan-eichenwalde-paraiso-reworks-overwatch',
    '/overwatch-temporada-3-into-the-tigers-den',
    ...STATIC_EDITORIAL_GUIDE_SLUGS.filter(slug => evergreenGuideQualityDecision(evergreenGuides[slug] ?? null).indexable).map(slug => `/guides/${slug}`),
    ...RANKED_EDITORIAL_GUIDE_SLUGS.filter(slug => rankedGuideQualityDecision(getRankedHeroGuide(slug)).indexable).map(slug => `/guides/${slug}`),
    ...TRUST_ROUTES,
    ...[...ROLE_SLUGS, 'flex'].filter(role => topicQualityDecision('role', role).indexable).map(role => `/roles/${role}`),
    ...PILLAR_HERO_SLUGS.filter(hero => topicQualityDecision('hero', hero).indexable).map(hero => `/heroes/${hero}`),
    ...PILLAR_MAP_SLUGS.filter(map => topicQualityDecision('map', map).indexable).map(map => `/maps/${map}`),
    ...COUNTER_HEROES.filter(hero => PILLAR_COUNTER_SLUGS.includes(hero.slug) && editorialTopicQualityDecision('counter', hero.slug, getCounterPillar(hero.slug)).indexable).map(hero => `/counters/${hero.slug}`),
    ...TEAM_COMP_HEROES.filter(hero => PILLAR_TEAM_COMP_SLUGS.includes(hero.slug) && editorialTopicQualityDecision('team_comp', hero.slug, getTeamCompPillar(hero.slug)).indexable).map(hero => `/team-comps/${hero.slug}`),
  ].map(path => {
    const normalizedPath = path || '/'
    const counterSlug = normalizedPath.match(/^\/counters\/([^/]+)$/)?.[1]
    const reviewedCounterDate = counterSlug ? getCounterPillar(counterSlug)?.schemaDate : undefined
    const compositionSlug = normalizedPath.match(/^\/team-comps\/([^/]+)$/)?.[1]
    const reviewedCompositionDate = compositionSlug ? getTeamCompPillar(compositionSlug)?.schemaDate : undefined
    const heroSlug = normalizedPath.match(/^\/heroes\/([^/]+)$/)?.[1]
    const reviewedHeroDate = heroSlug ? getHeroPillar(heroSlug)?.schemaDate : undefined
    const guideSlug = normalizedPath.match(/^\/guides\/([^/]+)$/)?.[1]
    const reviewedRankedDate = guideSlug ? getRankedHeroGuide(guideSlug)?.modifiedAt : undefined
    const reviewedEvergreenDate = guideSlug && Object.hasOwn(evergreenGuides, guideSlug) ? evergreenGuides[guideSlug].modifiedAtIso : undefined
    const patchHubDate = normalizedPath === '/patch-notes' ? patchHubLastModified : undefined
    const lastModified = normalizedPath === '/news' ? newsHubDate : patchHubDate ?? deadlockHubModified(normalizedPath, deadlockEditorial) ?? reviewedEvergreenDate ?? reviewedRankedDate ?? reviewedHeroDate ?? reviewedCounterDate ?? reviewedCompositionDate ?? MAP_LAST_MODIFIED[normalizedPath] ?? STATIC_LAST_MODIFIED[normalizedPath]
    return {
      url: absoluteUrl(normalizedPath),
      ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
      changeFrequency: path === '' ? 'daily' as const : 'weekly' as const,
      priority: path === '' ? 1 : path.startsWith('/counters/') || path.startsWith('/team-comps/') ? 0.74 : 0.7,
    }
  })

  const admin = createAdminClient()
  const [{ data: guides }, { data: announcements }, { data: experts }] = await Promise.all([
    admin.from('guides').select(GUIDE_REVIEW_COLUMNS).eq('game','overwatch').eq('published', true),
    admin.from('announcements').select(ANNOUNCEMENT_REVIEW_COLUMNS).eq('game','overwatch').eq('published', true),
    admin.from('experts').select('id, slug, display_name, bio, specialties, avatar_url, peak_rank, main_role, status, tier_starter_enabled, tier_pro_enabled, tier_deep_dive_enabled, updated_at, created_at').eq('status', 'active'),
  ])

  // Supabase cannot infer the exported, dynamically joined column projection.
  const guideRows = (guides ?? []) as unknown as GuideContent[]
  const guideBySlug = new Map(guideRows.map(guide => [guide.slug, guide]))
  const guideRoutes = guideRows
    .filter(guide => !Object.hasOwn(evergreenGuides, guide.slug) && !getRankedHeroGuide(guide.slug)
      && isGuideSitemapEligible(mergeReviewedGuideVideo(guide, guideBySlug.get(reviewedGuideVideoSource(guide.slug) ?? '') ?? null)))
    .map(guide => ({
      url: absoluteUrl(`/guides/${guide.slug}`),
      lastModified: new Date(guide.updated_at || guide.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))

  const announcementRoutes = (announcements ?? [])
    .filter((item: any) => item.content_type !== 'patch_note' && isAnnouncementSitemapEligible(item))
    .map((item: any) => ({
      url: absoluteUrl(announcementPath(item)),
      lastModified: new Date(item.updated_at || item.created_at),
      changeFrequency: item.content_type === 'patch_note' ? 'weekly' as const : 'daily' as const,
      priority: item.content_type === 'patch_note' ? 0.72 : 0.65,
    }))

  const expertRoutes = (experts ?? [])
    .filter((expert: any) => expertQualityDecision(expert).indexable)
    .map((expert: any) => ({
      url: absoluteUrl(`/experts/${expert.slug || expert.id}`),
      lastModified: new Date(expert.updated_at || expert.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

  const editorial = [...overwatchEditorial, ...deadlockEditorial].map(a=>({url:absoluteUrl(a.path),lastModified:new Date(a.updatedAt),changeFrequency:'weekly' as const,priority:0.75}))
  const routes = [...staticRoutes, ...guideRoutes, ...announcementRoutes, ...expertRoutes, ...editorial]
  return Array.from(new Map(routes.map(route => [route.url, route])).values())
}
