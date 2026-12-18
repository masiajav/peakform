import type { Metadata } from 'next'
import Link from 'next/link'
import PublicNav from '@/components/layout/PublicNav'
import JsonLd from '@/components/content/JsonLd'
import { absoluteUrl, buildMetadata, SITE_NAME } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Sobre Replaid Lab',
  description: 'Replaid Lab reúne guías, héroes, counters y noticias de Overwatch y Deadlock en español, junto al servicio de revisión de partidas de Overwatch.',
  path: '/about',
})

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Sobre Replaid Lab',
    url: absoluteUrl('/about'),
    inLanguage: 'es',
    publisher: { '@type': 'Organization', name: SITE_NAME },
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <JsonLd data={jsonLd} />
      <PublicNav />
      <main className="trust-page">
        <div className="eyebrow">REPLAID LAB</div>
        <h1>Sobre Replaid Lab</h1>
        <p className="trust-lead">
          Replaid Lab es una web en español dedicada a entender mejor Overwatch y Deadlock. Reúne guías de héroes, counters, builds y noticias para tomar decisiones con un plan. Overwatch cuenta además con mapas, composiciones, Pick Lab y un servicio de revisión de partidas.
        </p>

        <section>
          <h2>Qué encontrarás aquí</h2>
          <p>
            Las guías parten de problemas que aparecen de verdad en ranked: entrar antes que el equipo, gastar una habilidad defensiva demasiado pronto, pelear desde un ángulo sin salida o cambiar de héroe sin entender qué está fallando. La intención es que cada página termine en una decisión que puedas probar, no en una lista de consejos aislados.
          </p>
        </section>

        <section>
          <h2>Un plan para cada juego</h2>
          <p>
            En Overwatch puedes preparar un enfrentamiento, elegir un acceso en el mapa y reconocer cuándo necesita ayuda tu equipo. En Deadlock puedes estudiar habilidades, comparar compras y decidir cómo repartir tu tiempo entre almas, rotaciones y objetivos.
          </p>
          <p>
            Replaid Lab no está afiliada a Blizzard Entertainment ni a Valve. Overwatch, Deadlock, sus héroes y sus materiales pertenecen a sus respectivos propietarios. El contenido de esta web es análisis independiente para jugadores.
          </p>
        </section>

        <section>
          <h2>Correcciones y responsabilidad</h2>
          <p>
            Replaid Lab firma las guías del equipo. Las revisiones de partidas que ofrecen los <Link href="/experts">analistas de Overwatch</Link> son un servicio aparte. Puedes consultar <Link href="/editorial-methodology#revision">cómo preparamos y comprobamos las guías</Link> y <Link href="/contact">avisarnos de un error</Link> con la URL y el apartado afectado.
          </p>
        </section>

        <section>
          <h2>Contacto</h2>
          <p>
            Para correcciones, colaboraciones, dudas de privacidad o soporte puedes escribir a <a href="mailto:soporte@replaidlab.com">soporte@replaidlab.com</a>.
          </p>
        </section>

        <div className="trust-links">
          <Link href="/editorial-methodology">Cómo usar las guías</Link>
          <Link href="/privacy">Privacidad y cookies</Link>
          <Link href="/legal">Términos</Link>
        </div>
      </main>
    </div>
  )
}
