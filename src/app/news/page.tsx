import NewsArchive, { type Entry } from './NewsArchive'
export const dynamic = 'force-dynamic'
import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import PublicNav from '@/components/layout/PublicNav'
import Link from '@/components/layout/NavigationLink'
import { announcementPath, articleDescription } from '@/lib/content'
import { isAnnouncementSitemapEligible } from '@/lib/indexing-policy'
import { absoluteUrl, buildMetadata, SITE_NAME } from '@/lib/seo'
import JsonLd from '@/components/content/JsonLd'
import { ANNOUNCEMENT_REVIEW_COLUMNS } from '@/lib/editorial-review'
import { publishedEditorial } from '@/lib/editorial-store'

const featuredNews = [
  {
    href: '/doctrine-support-sombra-roadhog-rework-overwatch',
    title: 'Season 5 de Overwatch y el estreno de Doctrine',
    date: '2026-09-12',
    description: 'El hotfix del 13 de octubre ajusta a Doctrine, Sombra y Roadhog. Balance, Grímsvötn, Halloween y pases recuperados de A Grim Doctrine.',
  },
  {
    href: '/blizzcon-2026-overwatch-horarios-espana',
    title: 'BlizzCon 2026: horarios de Overwatch en España',
    date: '2026-09-02',
    description: 'Horarios de Overwatch en BlizzCon 2026 convertidos a España: ceremonia, directo de desarrolladores, Hero Deep Dive y World Cup.',
  },
  {
    href: '/overwatch-temporada-4-heroes-of-busan',
    title: 'Archivo de Overwatch Season 4: D.Mon, Emerald y reworks',
    date: '2026-08-10',
    description: 'Resumen del lanzamiento de Season 4: D.Mon como nuevo Tank, nueva UI, balance inicial, Emerald, Battle Pass, reworks de mapas, Team Drives y LE SSERAFIM.',
  },
  {
    href: '/dmon-nuevo-heroe-tank-overwatch',
    title: 'D.Mon en Overwatch: gameplay, habilidades y counters',
    date: '2026-08-06',
    description: 'Cómo se jugaba con D.Mon en su estreno y qué la diferenciaba de D.Va al acercarse a un rival.',
  },
  {
    href: '/busan-eichenwalde-paraiso-reworks-overwatch',
    title: 'Qué cambió en Busan, Eichenwalde y Paraíso',
    date: '2026-08-02',
    description: 'Archivo de los reworks de Season 4 en Busan, Eichenwalde y Paraíso: rutas, coberturas, high grounds y primeras claves para ranked.',
  },
  {
    href: '/overwatch-temporada-3-into-the-tigers-den',
    title: "Temporada 3 de Overwatch: Into the Tiger's Den",
    date: '2026-06-15',
    description: 'Resumen editorial de la temporada con Shion, Neon Junction, evento Anima Strike y cambios relevantes para ranked.',
  },
]


export const metadata: Metadata = buildMetadata({
  title: 'Noticias y parches de Overwatch: temporadas, héroes y balance',
  description: 'Archivo de noticias y notas de parche de Overwatch en español, por fecha de publicación: temporadas, héroes, mapas, balance, eventos y BlizzCon.',
  path: '/news',
})

export default async function NewsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('role, display_name, avatar_url').eq('id', user.id).single()
    profile = data
  }

  const admin = createAdminClient()
  const [{ data: announcements }, editorial] = await Promise.all([
    admin.from('announcements')
      .select(ANNOUNCEMENT_REVIEW_COLUMNS)
      .eq('game', 'overwatch')
      .eq('published', true)
      .neq('content_type', 'patch_note')
      .order('created_at', { ascending: false }),
    publishedEditorial('overwatch'),
  ])
  const listedPaths = new Set(editorial.map(article => article.path))
  const uniqueFeaturedNews = featuredNews.filter(item => {
    if (listedPaths.has(item.href)) return false
    listedPaths.add(item.href)
    return true
  })
  const indexableAnnouncements = (announcements ?? []).filter((item: any) => {
    const path = announcementPath(item)
    if (!isAnnouncementSitemapEligible(item) || listedPaths.has(path)) return false
    listedPaths.add(path)
    return true
  })
  const entries: Entry[] = [
    ...editorial.filter(a => a.kind === 'news' || a.kind === 'patch_note').map((a): Entry => ({
      href: a.path, title: a.title, description: a.description, date: a.publishedAt,
      kind: a.kind === 'news' ? 'Noticia' : 'Parche',
    })),
    ...uniqueFeaturedNews.map((item): Entry => ({ ...item, kind: 'Archivo' })),
    ...indexableAnnouncements.map((a): Entry => ({
      href: announcementPath(a), title: a.title, description: articleDescription(a),
      date: a.created_at, kind: 'Noticia',
    })),
  ]
  entries.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Noticias y parches de Overwatch',
    description: 'Archivo de noticias y notas de parche de Overwatch en español, ordenado por fecha de publicación y con contexto para jugadores.',
    url: absoluteUrl('/news'),
    inLanguage: 'es',
    publisher: { '@type': 'Organization', name: SITE_NAME },
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <JsonLd data={collectionJsonLd} />
      <PublicNav
        ctaHref={user ? profile?.role === 'admin' ? '/admin' : profile?.role === 'expert' ? '/expert/dashboard' : '/dashboard' : '/login'}
        ctaLabel={user ? 'MI PANEL' : 'ENTRAR'}
      />
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '64px 24px 80px' }}>
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: 'var(--accent)', fontFamily: 'Bebas Neue, sans-serif', marginBottom: 8 }}>
            HEMEROTECA
          </div>
          <h1 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 42, letterSpacing: 1, color: 'var(--text)', margin: '0 0 12px' }}>
            NOTICIAS Y PARCHES DE OVERWATCH
          </h1>
          <p style={{ fontSize: 14, color: '#bbbbb6', margin: 0, lineHeight: 1.6 }}>
            Busca por nombre en los titulares y resúmenes para comparar parches o localizar un evento. Cada artículo conserva su fecha de publicación.
          </p>
          {editorial.some(article => article.kind === 'patch_note') && (
            <p style={{ fontSize: 14, margin: '12px 0 0' }}><Link href="/patch-notes">Ver los últimos parches de Overwatch</Link></p>
          )}
        </div>

        <NewsArchive entries={entries} />

        <section style={{ borderTop: '1px solid var(--border)', marginTop: 38, paddingTop: 28 }}>
          <div className="eyebrow">PARA SEGUIR JUGANDO</div>
          <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 28, letterSpacing: 1, margin: '8px 0 12px' }}>Del anuncio a la partida</h2>
          <p style={{ color: '#bbbbb6', fontSize: 14, lineHeight: 1.7, margin: '0 0 16px', maxWidth: 780 }}>
            Para probar un cambio de equilibrio, compara dos partidas en el mismo mapa con las mismas habilidades. Puedes consultar las <Link href="/guides" style={{ color: 'var(--accent)' }}>guías de héroes y ranked</Link> o las <Link href="/maps" style={{ color: 'var(--accent)' }}>rutas de cada mapa</Link>.
          </p>
          <p style={{ color: '#bbbbb6', fontSize: 14, lineHeight: 1.7, margin: '0 0 16px', maxWidth: 780 }}>
            Un héroe nuevo puede llamar mucho la atención sin ser la respuesta a todos tus duelos. Antes de cambiar de pick, mira qué te está impidiendo jugar: una altura que no puedes alcanzar, una entrada sin seguimiento o un cooldown que gastas demasiado pronto. Puedes comparar esas situaciones en las <Link href="/counters" style={{ color: 'var(--accent)' }}>guías de matchups</Link>.
          </p>
          <p style={{ color: '#bbbbb6', fontSize: 14, lineHeight: 1.7, margin: '0 0 16px', maxWidth: 780 }}>
            Las noticias anteriores conservan la fecha de publicación. Comprueba las fechas de pruebas, eventos y recompensas antes de entrar al juego: una noticia sobre su anuncio no implica que sigan disponibles hoy.
          </p>
        </section>
      </main>
    </div>
  )
}
