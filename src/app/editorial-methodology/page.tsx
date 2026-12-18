import type { Metadata } from 'next'
import Link from 'next/link'
import PublicNav from '@/components/layout/PublicNav'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Cómo usar y cómo revisamos las guías de Overwatch y Deadlock',
  description: 'Aprende a preparar un enfrentamiento, interpretar una build y practicar con tus partidas. Consulta quién publica las guías y cómo corregir un error.',
  path: '/editorial-methodology',
})

export default function EditorialMethodologyPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <PublicNav />
      <main className="trust-page">
        <div className="eyebrow">TU PRÓXIMA PARTIDA</div>
        <h1>Cómo usar las guías</h1>
        <p className="trust-lead">
          Empieza por una situación que quieras resolver: sobrevivir a una entrada, aprovechar mejor una habilidad o llegar a un objetivo con recursos. Elige una decisión para practicar y comprueba después si te ayudó en partida.
        </p>

        <section>
          <h2>Elige tu juego y tu héroe</h2>
          <p>
            Entra en <Link href="/overwatch">Overwatch</Link> o <Link href="/deadlock">Deadlock</Link> desde la portada o el selector superior. En el catálogo puedes buscar el nombre del héroe o su alias en inglés. Abre su ficha para repasar habilidades y reconocer qué quieres conseguir con ellas.
          </p>
        </section>

        <section>
          <h2>Prepara una respuesta al rival</h2>
          <p>
            Desde una ficha puedes pasar a sus counters. Fíjate en la amenaza, el momento de responder y el límite de esa respuesta. Si necesitas guardar una habilidad defensiva, decide también qué cobertura usarás mientras esperas. Elegir un héroe favorable no garantiza ganar el duelo.
          </p>
        </section>

        <section>
          <h2>Importa una build de Deadlock y adáptala</h2>
          <p>
            Abre una de las <Link href="/deadlock/builds">builds de Deadlock</Link> y busca el código de importación. Cuando aparezca, cópialo y búscalo entre las builds públicas de la tienda del juego. También puedes seguir la tabla de compras directamente y adelantar el objeto que te ayude contra el daño, el control o la curación del rival.
          </p>
        </section>

        <section>
          <h2>Une tus decisiones con el mapa</h2>
          <p>
            En Overwatch, consulta <Link href="/maps">el mapa</Link> y la <Link href="/team-comps">composición</Link> para elegir un acceso y reconocer dónde necesita ayuda tu equipo. En Deadlock, combina las guías de <Link href="/deadlock/guides/economia-almas">economía</Link> y <Link href="/deadlock/guides/rotaciones-objetivos">rotaciones y objetivos</Link> para decidir cuándo seguir consiguiendo almas y cuándo reunirte.
          </p>
        </section>

        <section>
          <h2>Practica un cambio y vuelve a mirar</h2>
          <p>
            Prueba una pauta concreta durante varias situaciones comparables: conservar una salida, esperar un control enemigo o llegar con una compra útil. Al revisar la partida, mira qué ocurrió antes de la pelea, además de su resultado. Consulta también la fecha y el parche que figuran en la guía si ha cambiado una habilidad.
          </p>
        </section>

        <section id="revision">
          <h2>Quién escribe y cómo se revisan las guías</h2>
          <p>
            <Link href="/about">Replaid Lab</Link> se hace responsable de las guías firmadas por la web. Usamos asistentes de IA para localizar cambios, preparar borradores y contrastar el texto. Parte de la revisión está automatizada. La firma de Replaid Lab no implica que un jugador profesional haya probado cada consejo.
          </p>
          <p>
            Para actualizar una ficha contrastamos los cambios de la versión con la descripción de las habilidades y comprobamos qué ejemplos siguen siendo útiles. En las revisiones automatizadas se guarda un registro de las comprobaciones de datos, enlaces y presentación en móvil y escritorio. Si cambia el texto, el registro anterior deja de validar esa versión.
          </p>
          <p>
            Una cifra de coste se puede comprobar en la tienda. Elegir entre dos compras depende de tu partida. Por eso las tablas explican cuándo puede servir un objeto y dónde está su límite. El <Link href="/#practica">entrenador de decisiones</Link> plantea situaciones simuladas y te propone ejercicios para tus propias partidas.
          </p>
        </section>

        <section>
          <h2>Si el juego ya ha cambiado</h2>
          <p>
            Compara el parche indicado en la guía con el que estás jugando. Las noticias conservan el contexto de su publicación. Si un precio ha cambiado o un código ha dejado de funcionar, <Link href="/contact">avísanos</Link> con el enlace, el apartado y lo que ves en el juego. Evita incluir datos de tu cuenta.
          </p>
        </section>

        <div className="trust-links">
          <Link href="/about">Sobre Replaid Lab</Link>
          <Link href="/privacy">Privacidad</Link>
          <Link href="/guides/como-mejorar-en-overwatch">Cómo mejorar en Overwatch</Link>
        </div>
      </main>
    </div>
  )
}
