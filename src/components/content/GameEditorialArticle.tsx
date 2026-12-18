import Link from '@/components/layout/NavigationLink'
import Image from 'next/image'
import NextLink from 'next/link'
import PublicNav from '@/components/layout/PublicNav'
import JsonLd from './JsonLd'
import DeadlockAbilityKit from './DeadlockAbilityKit'
import DeadlockBuildImport from './DeadlockBuildImport'
import DeadlockMapAtlas from './DeadlockMapAtlas'
import PracticeForGuide, { hasPractice } from './PracticeForGuide'
import ModTroubleshooter from './ModTroubleshooter'
import BuildBudget from './BuildBudget'
import { purchaseOptions } from '@/lib/build-budget'
import styles from './GuideTools.module.css'
import { DEADLOCK_SECTIONS, GAMES, gamePath } from '@/lib/games'
import { SECTION_KIND, editorialVersion, type EditorialArticle } from '@/lib/editorial-record'
import { publishedEditorial } from '@/lib/editorial-store'
import { DEADLOCK_MEDIA_VERSION, deadlockAbilityForHeading, deadlockAbilityHeadingTitle, getDeadlockCellMedia, getDeadlockHeroMedia } from '@/lib/deadlock-media'
import { absoluteUrl, SITE_NAME } from '@/lib/seo'
import { deadlockBreadcrumbs, deadlockHeroLabel } from '@/lib/deadlock-seo'
import ArticleAd from './ArticleAd'
import ArticleAdLayout from './ArticleAdLayout'
import { isPathAdEligible } from '@/lib/ad-inventory-policy'
import { isReviewedGameArticleAdEligible } from '@/lib/game-article-ad-policy'

const sectionLabels: Record<string, string> = { heroes: 'Héroes', counters: 'Counters', builds: 'Builds', guides: 'Guías', news: 'Noticias', 'patch-notes': 'Parches', maps: 'Mapas', 'team-comps': 'Composiciones' }
const deadlockHubPaths = new Set(['/deadlock', ...DEADLOCK_SECTIONS
  .filter(section => Object.hasOwn(SECTION_KIND, section.slug))
  .map(section => gamePath('deadlock', section.slug))])

function referencedEditorialPaths(article: EditorialArticle, heroLinks: readonly { href: string }[], preview: boolean) {
  const paths = new Set<string>()
  if (!preview && isPathAdEligible(article.path, true)) paths.add(article.path)
  if (article.game !== 'deadlock') return [...paths]

  for (const link of heroLinks) paths.add(link.href)
  for (const link of [...(article.related ?? []), ...article.sections.flatMap(section => section.links ?? [])]) {
    if (!deadlockHubPaths.has(link.href)) paths.add(link.href)
  }
  for (const section of article.sections) {
    for (const cell of section.table?.rows.flat() ?? []) {
      const media = getDeadlockCellMedia(cell)
      if (media?.type === 'hero') paths.add(gamePath('deadlock', 'heroes', media.slug))
    }
  }
  return [...paths]
}

function TableCellContent({ text, game, publishedPaths }: { text: string; game: EditorialArticle['game']; publishedPaths: ReadonlySet<string> | null }) {
  const media = game === 'deadlock' ? getDeadlockCellMedia(text) : undefined
  if (!media) return <>{text}</>
  const content = <><Image src={media.icon} alt="" width={40} height={40} unoptimized /><span>{text}</span></>
  const href = media.type === 'hero' ? gamePath('deadlock', 'heroes', media.slug) : null
  return href && publishedPaths?.has(href)
    ? <Link className="deadlock-cell-media deadlock-cell-hero deadlock-cell-link" href={href}>{content}</Link>
    : <span className={`deadlock-cell-media deadlock-cell-${media.type}`}>{content}</span>
}

export default async function GameEditorialArticle({ article: a, preview = false }: { article: EditorialArticle; preview?: boolean }) {
  const section = Object.keys(SECTION_KIND).find(section => SECTION_KIND[section] === a.kind)!
  const heroSections = a.game === 'deadlock' ? ['heroes', 'counters', 'builds'] : ['heroes', 'counters', 'team-comps']
  const heroLinks = a.hero ? heroSections.filter(item => item !== section).map(item => ({ section: item, href: gamePath(a.game, item, a.hero) })) : []
  const published = await publishedEditorial(a.game, referencedEditorialPaths(a, heroLinks, preview))
  const publishedPaths = a.game === 'deadlock' ? new Set(published.map(article => article.path)) : null
  const allowAds = isReviewedGameArticleAdEligible(a, published, preview)
  const links = heroLinks.filter(link => !publishedPaths || publishedPaths.has(link.href))
  const isPublicLink = (link: { href: string }) => !publishedPaths || deadlockHubPaths.has(link.href) || publishedPaths.has(link.href)
  const related = a.related?.filter(isPublicLink)
  const heroResources = links.length > 0 && <nav className={`game-related${a.game === 'deadlock' ? ' game-hero-resources' : ''}`} aria-label="Sigue aprendiendo">{links.map(({ section, href }) => <Link key={href} href={href}>{a.game === 'deadlock' ? `${section === 'heroes' ? 'Guía de' : section === 'counters' ? 'Counters de' : 'Build de'} ${deadlockHeroLabel(a.hero)}` : section === 'heroes' ? 'Guía del héroe' : section === 'counters' ? 'Cómo responder a este héroe' : section === 'team-comps' ? 'Composiciones y sinergias' : 'Build y compras'}</Link>)}</nav>
  const fallbackHero = a.game === 'deadlock' ? getDeadlockHeroMedia(a.hero) : undefined
  const hero = fallbackHero ? { ...fallbackHero, abilities: a.abilities ?? fallbackHero.abilities } : undefined
  const illustrated = a.kind === 'hero' && Boolean(hero)
  const showReferences = a.game !== 'deadlock'
  const articleImages = [...new Set([a.image, ...a.sections.map(section => section.image?.src)]
    .filter((path): path is string => Boolean(path)))]
  const practice = hasPractice(a.path)
  const purchases = a.game === 'deadlock' && (a.kind === 'build' || a.kind === 'counter') ? purchaseOptions(a.sections) : []
  const contents = <nav aria-label="En este artículo" className="game-toc">
    {a.sections.map((section, i) => <NextLink key={i} href={`#apartado-${i}`} prefetch={false}>{section.title}</NextLink>)}
    {practice && <a href="#ejercicio">Practicar una decisión</a>}
  </nav>
  const title = <>
    <p className="eyebrow">{GAMES[a.game].name} · {sectionLabels[section]}</p>
    <h1>{a.title}</h1><p className="game-lead">{a.description}</p>
    <p className="game-meta">Actualizado el {new Date(a.updatedAt).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' })} · {a.patch}</p>
    <div className={styles.byline}>
      <span>Por <NextLink href="/about" prefetch={false}>{SITE_NAME}</NextLink></span>
      <NextLink href="/editorial-methodology#revision" prefetch={false}>Cómo revisamos las guías</NextLink>
    </div>
  </>

  return <div className={`game-page game-${a.game}`}><PublicNav />
    {!preview && a.game === 'deadlock' && <JsonLd data={deadlockBreadcrumbs([{ name: SITE_NAME, path: '/' }, { name: 'Deadlock', path: '/deadlock' }, { name: sectionLabels[section], path: gamePath(a.game, section) }, { name: a.title, path: a.path }])} />}
    {!preview && <JsonLd data={{ '@context': 'https://schema.org', '@type': a.kind === 'news' ? 'NewsArticle' : 'Article', headline: a.title, description: a.description, url: absoluteUrl(a.path), mainEntityOfPage: absoluteUrl(a.path), ...(articleImages.length ? { image: articleImages.map(absoluteUrl) } : {}), datePublished: a.publishedAt, dateModified: a.updatedAt, inLanguage: 'es', author: { '@type': 'Organization', name: SITE_NAME }, publisher: { '@type': 'Organization', name: SITE_NAME }, ...(showReferences ? { citation: a.sources.map(source => source.url) } : {}) }} />}
    <main className={`game-article${illustrated ? ' game-article-illustrated' : ''}${a.mapAtlas ? ' game-article-atlas' : ''}`} data-editorial-version={editorialVersion(a)} data-media-version={a.game === 'deadlock' ? DEADLOCK_MEDIA_VERSION : undefined}>
      <nav className="game-breadcrumb" aria-label="Ruta de navegación"><Link href="/">Replaid Lab</Link><span>/</span><Link href={GAMES[a.game].href}>{GAMES[a.game].name}</Link><span>/</span><Link href={gamePath(a.game, section)}>{sectionLabels[section]}</Link></nav>
      {preview && <p role="status">Vista previa de revisión · aún no publicada</p>}
      {illustrated && hero ? <header className="deadlock-hero-header">
        <div>{title}<ul className="deadlock-hero-tips">{a.checklist.map(tip => <li key={tip}>{tip}</li>)}</ul></div>
        <figure className="deadlock-hero-portrait"><Image src={hero.portrait} alt={hero.name} fill sizes="(max-width: 700px) 280px, 340px" priority /><figcaption>{hero.name}{hero.aliases.filter(alias => alias !== hero.name).length > 0 && <small>{hero.aliases.filter(alias => alias !== hero.name).join(' · ')}</small>}</figcaption></figure>
      </header> : <>{title}{a.image && !a.mapAtlas && <Image className="game-article-image" src={a.image} alt={a.aliases?.[0] ?? a.title} width={200} height={260} />}</>}

      <ArticleAdLayout allowAds={allowAds}>
      <div className="game-article-reading">
        <p className="game-article-intro">{a.intro}</p>
        {a.path === '/deadlock/guides/mods-deadlock' && (
          <>
            <p><a href="https://deadlockmods.app/download">Ver instaladores de Deadlock Mod Manager</a></p>
            <ModTroubleshooter />
          </>
        )}
        {a.game === 'deadlock' && heroResources}
        <ArticleAd position="summary" allowAds={allowAds} />
        {a.mapAtlas && <DeadlockMapAtlas atlas={a.mapAtlas} />}
        {a.game === 'deadlock' && a.kind === 'build' && a.buildImport && <DeadlockBuildImport build={a.buildImport} heroName={hero?.name ?? a.aliases?.[0] ?? a.hero ?? a.slug} />}
        {a.buildImportUnavailable && <p role="note">El código de importación anterior ya no estaba disponible al comprobarlo el {new Date(a.buildImportUnavailable.checkedAt).toLocaleDateString('es-ES', { timeZone: 'UTC' })}. Puedes seguir la guía de compras de abajo y adaptar los objetos a tu partida.</p>}
        {illustrated && hero && <DeadlockAbilityKit hero={hero} sections={a.sections} />}
        {purchases.length > 0 && <BuildBudget key={editorialVersion(a)} options={purchases} />}
        {a.mapAtlas ? <details className="game-map-toc"><summary>Índice de la guía · {a.sections.length} apartados</summary>{contents}</details> : contents}
        {a.sections.map((section, i) => {
          const ability = illustrated ? deadlockAbilityForHeading(hero, section.title) : undefined
          const sectionLinks = section.links?.filter(isPublicLink)
          return <section id={`apartado-${i}`} key={i}>
            <h2 className={ability ? 'deadlock-ability-heading' : undefined}>{ability && <Image src={ability.icon} alt="" width={52} height={52} unoptimized />}<span>{deadlockAbilityHeadingTitle(ability, section.title)}</span></h2>
            {section.image && <figure className={`deadlock-map-figure${section.image.src.startsWith('/deadlock/diagrams/') ? ' deadlock-diagram-figure' : ''}`}><Image src={section.image.src} alt={section.image.alt} width={section.image.width} height={section.image.height} sizes={section.image.src.startsWith('/deadlock/diagrams/') ? '(max-width: 536px) calc(100vw - 56px), 480px' : '(max-width: 840px) 100vw, 840px'} />{section.image.caption && <figcaption>{section.image.caption}</figcaption>}</figure>}
            {section.body.map((paragraph, j) => <p key={j}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((bullet, j) => <li key={j}>{bullet}</li>)}</ul>}
            {sectionLinks && sectionLinks.length > 0 && (
              <nav className="game-related" aria-label={section.title}>
                {sectionLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
              </nav>
            )}
            {section.table && <div className="game-table-scroll" role="region" aria-label={section.title} tabIndex={0}><table className="game-data-table" role="table">
              <thead><tr>{section.table.columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
              <tbody>{section.table.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => k === 0
                ? <th scope="row" key={k} data-label={section.table!.columns[k]}><TableCellContent text={cell} game={a.game} publishedPaths={publishedPaths} /></th>
                : <td key={k} data-label={section.table!.columns[k]}><TableCellContent text={cell} game={a.game} publishedPaths={publishedPaths} /></td>)}</tr>)}</tbody>
            </table></div>}
          </section>
        })}
        {practice && <PracticeForGuide path={a.path} />}
        {a.faq && a.faq.length > 0 && <section><h2>Preguntas frecuentes</h2>{a.faq.map(faq => <details className="game-faq" key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>}
        {!illustrated && <section className="game-checklist"><h2>Antes de tu próxima partida</h2><ul>{a.checklist.map((tip, i) => <li key={i}>{tip}</li>)}</ul></section>}
        {a.game !== 'deadlock' && heroResources}
        {related && related.length > 0 && <nav className="game-related" aria-label="Guías relacionadas">{related.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>}
        {showReferences && <details className="game-sources"><summary>Referencias</summary><ul>{a.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>)}</ul></details>}
        <div className={styles.correction}>¿Ha cambiado algo en el juego? <NextLink href="/contact" prefetch={false}>Avisar de un error</NextLink></div>
      </div>
      </ArticleAdLayout>
    </main>
  </div>
}
