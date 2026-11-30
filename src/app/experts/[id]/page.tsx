import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import AppNav from '@/components/layout/AppNav'
import PublicNav from '@/components/layout/PublicNav'
import TierSelector from './TierSelector'
import JsonLd from '@/components/content/JsonLd'
import { cache } from 'react'
import { REPLAID_DISCORD_URL } from '@/lib/community'
import { absoluteUrl, buildMetadata, SITE_NAME } from '@/lib/seo'
import type { Metadata } from 'next'
import { expertQualityDecision, robotsForQuality } from '@/lib/indexing-policy'
import { getStripeConnectStatus, isStripeAccountReadyForCheckout } from '@/lib/stripe-connect'
import ExpertPriceSummary from '@/components/content/ExpertPriceSummary'
import { lowestStandardOffer } from '@/lib/expert-public-pricing'
import styles from '@/components/content/ExpertService.module.css'

const ROLE_LABELS: Record<string, string> = {
  tank: 'Tank', dps: 'DPS', support: 'Support', flex: 'Flex',
}

const EXPERT_DETAIL_COLUMNS = `
  id,
  user_id,
  slug,
  display_name,
  avatar_url,
  battletag,
  bio,
  peak_rank,
  peak_sr,
  main_role,
  specialties,
  avg_rating,
  total_reviews,
  avg_delivery_hours,
  price_starter,
  price_pro,
  price_deep_dive,
  description_starter,
  description_pro,
  description_deep_dive,
  tier_starter_enabled,
  tier_pro_enabled,
  tier_deep_dive_enabled,
  trial_enabled,
  trial_price,
  trial_refundable,
  trial_deadline_hours,
  stripe_account_id,
  service_paused,
  service_paused_at,
  service_pause_reason,
  discord_handle,
  status,
  created_at,
  updated_at
`

function Stars({ rating }: { rating: number }) {
  return (
    <span style={{ color: 'var(--yellow)', fontSize: 13 }}>
      {Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆').join('')}
    </span>
  )
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

const fetchExpert = cache(async (identifier: string) => {
  const admin = createAdminClient()
  let query = admin
    .from('experts')
    .select(EXPERT_DETAIL_COLUMNS)
    .eq('status', 'active')

  query = isUuid(identifier) ? query.or(`id.eq.${identifier},slug.eq.${identifier}`) : query.eq('slug', identifier)

  const { data } = await query.single()
  return data
})

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const expert = await fetchExpert(params.id)
  if (!expert) return {}
  const quality = expertQualityDecision(expert)

  return buildMetadata({
    title: `${expert.display_name} - Coach de Overwatch`,
    description: `${expert.display_name} revisa replays de Overwatch. Peak ${expert.peak_rank}, rol ${ROLE_LABELS[expert.main_role] ?? expert.main_role}. Reviews desde su perfil de experto.`,
    path: `/experts/${expert.slug || expert.id}`,
    image: expert.avatar_url,
    robots: robotsForQuality(quality),
  })
}

export default async function ExpertDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('role, display_name, avatar_url')
      .eq('id', user.id)
      .single()
    profile = data
  }

  const admin = createAdminClient()
  const expert = await fetchExpert(params.id)

  if (!expert) notFound()

  const stripeStatus = await getStripeConnectStatus(expert.stripe_account_id)
  const publicOffer = lowestStandardOffer(expert)

  // Check if this user has used the trial for this expert
  let hasUsedTrial = false
  if (user) {
    const { data: existingTrial } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', user.id)
      .eq('expert_id', expert.id)
      .eq('tier', 'trial')
      .maybeSingle()
    hasUsedTrial = !!existingTrial
  }

  // Fetch public ratings (rating + comment only, not review content)
  const { data: ratings } = await admin
    .from('reviews')
    .select('rating, rating_comment, created_at')
    .eq('expert_id', expert.id)
    .not('rating', 'is', null)
    .order('created_at', { ascending: false })
    .limit(5)

  const expertJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: expert.display_name,
    url: absoluteUrl(`/experts/${expert.slug || expert.id}`),
    image: expert.avatar_url ? absoluteUrl(expert.avatar_url) : undefined,
    description: expert.bio || `Experto de Overwatch especializado en ${ROLE_LABELS[expert.main_role] ?? expert.main_role}.`,
    knowsAbout: ['Overwatch', ROLE_LABELS[expert.main_role] ?? expert.main_role, ...(expert.specialties || [])],
    aggregateRating: expert.total_reviews > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: Number(expert.avg_rating).toFixed(1),
      reviewCount: expert.total_reviews,
    } : undefined,
    makesOffer: publicOffer && !stripeStatus.statusCheckFailed && isStripeAccountReadyForCheckout(stripeStatus) ? {
      '@type': 'Offer',
      name: `${publicOffer.label} por ${expert.display_name}`,
      priceCurrency: 'EUR',
      price: (publicOffer.total / 100).toFixed(2),
      url: absoluteUrl(`/experts/${expert.slug || expert.id}`),
      availability: 'https://schema.org/InStock',
      offeredBy: { '@type': 'Organization', name: SITE_NAME },
    } : undefined,
  }

  return (
    <div className={styles.page} style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <JsonLd data={expertJsonLd} />

      <PublicNav
        ctaHref={user ? profile?.role === 'admin' ? '/admin' : profile?.role === 'expert' ? '/expert/dashboard' : '/dashboard' : '/login'}
        ctaLabel={user ? 'MI PANEL' : 'ENTRAR'}
      />
      {false && (user ? (
        <AppNav
          role={profile?.role || 'user'}
          displayName={profile?.display_name || user?.email}
          avatarUrl={profile?.avatar_url}
        />
      ) : (
        <nav style={{
          height: 52, background: 'var(--bg)', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', padding: '0 24px', gap: 20,
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <Link href="/" style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 26, color: 'var(--accent)', letterSpacing: 3, textDecoration: 'none' }}>
            REPLAID LAB
          </Link>
          <div style={{ flex: 1 }} />
          <Link href="/guides" className="hide-mobile" style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none' }}>Guías</Link>
          <Link href="/pick-lab" className="hide-mobile" style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none' }}>Pick Lab</Link>
          <Link href="/team-comps" className="hide-mobile" style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none' }}>Composiciones</Link>
          <Link href="/experts" className="hide-mobile" style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none' }}>Expertos</Link>
          <a href={REPLAID_DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hide-mobile" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>Discord</a>
          <Link href="/apply" className="hide-mobile" style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none' }}>Ser experto</Link>
          <Link href="/login" className="btn btn-primary btn-sm">ENTRAR</Link>
        </nav>
      ))}

      <main style={{ maxWidth: 860, margin: '0 auto', padding: '32px 24px' }}>

        {/* Breadcrumb */}
        <Link href="/experts" style={{ fontSize: 13, color: 'var(--text3)', textDecoration: 'none' }}>
          ← Todos los expertos
        </Link>

        {/* Expert header */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          padding: '28px', marginTop: 20, marginBottom: 24,
        }}>
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            <div style={{
              width: 72, height: 72, background: 'var(--surface3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, flexShrink: 0, overflow: 'hidden',
              position: 'relative',
            }}>
              {expert.avatar_url
                ? <Image src={expert.avatar_url} alt="" fill sizes="72px" style={{ objectFit: 'cover' }} />
                : <span style={{ color: 'var(--text2)' }}>{expert.display_name[0]}</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{
                fontFamily: 'Bebas Neue, sans-serif', fontSize: 28,
                color: 'var(--text)', margin: '0 0 4px', letterSpacing: 1,
              }}>
                {expert.display_name}
              </h1>
              <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 8 }}>
                {expert.peak_rank} · {ROLE_LABELS[expert.main_role] ?? expert.main_role} · {expert.battletag}
              </div>
              {expert.total_reviews > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
                  <Stars rating={Math.round(Number(expert.avg_rating))} />
                  <span>{Number(expert.avg_rating).toFixed(1)} · {expert.total_reviews} valoraciones</span>
                  {expert.avg_delivery_hours > 0 && (
                    <span style={{ color: 'var(--text3)' }}>· entrega media {Math.round(expert.avg_delivery_hours)}h</span>
                  )}
                </div>
              )}
              {expert.discord_handle && (
                <div style={{ marginTop: 10, display: 'inline-flex', border: '1px solid var(--border2)', background: 'var(--surface2)', padding: '5px 10px', color: 'var(--text2)', fontSize: 12 }}>
                  Discord: <span style={{ color: 'var(--text)', marginLeft: 5 }}>{expert.discord_handle}</span>
                </div>
              )}
            </div>
          </div>

          {expert.bio && (
            <p style={{ fontSize: 14, color: 'var(--text2)', margin: '20px 0 0', lineHeight: 1.7 }}>
              {expert.bio}
            </p>
          )}

          {expert.service_paused && (
            <div style={{
              marginTop: 18,
              background: 'rgba(255,214,0,0.06)',
              border: '1px solid rgba(255,214,0,0.24)',
              padding: '12px 14px',
              color: 'var(--text2)',
              fontSize: 13,
              lineHeight: 1.6,
            }}>
              <strong style={{ color: 'var(--yellow)' }}>Servicio pausado.</strong>{' '}
              Ahora mismo no acepta nuevos pedidos.
              {expert.service_pause_reason ? ` ${expert.service_pause_reason}` : ''}
            </div>
          )}

          {expert.specialties?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
              {expert.specialties.map((s: string) => (
                <span key={s} style={{
                  fontSize: 12, color: 'var(--text2)', background: 'var(--surface3)',
                  border: '1px solid var(--border2)', padding: '4px 10px',
                }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Ratings */}
        {ratings && ratings.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'Bebas Neue, sans-serif', marginBottom: 14 }}>
              VALORACIONES DE JUGADORES
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ratings.map((r: any, i: number) => (
                <div key={i} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  padding: '14px 18px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: r.rating_comment ? 8 : 0 }}>
                    <Stars rating={r.rating} />
                    <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                      {new Date(r.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  {r.rating_comment && (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
                      {r.rating_comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tier selector (client) */}
        <div style={{ marginBottom: 20 }}><ExpertPriceSummary expert={expert} /></div>
        <TierSelector
          expert={expert}
          hasUsedTrial={hasUsedTrial}
          isLoggedIn={!!user}
          stripeConnected={isStripeAccountReadyForCheckout(stripeStatus)}
          stripeStatusUnavailable={stripeStatus.statusCheckFailed}
        />

      </main>
    </div>
  )
}
