'use client'

import { useState } from 'react'
import Link from '@/components/layout/NavigationLink'
import { GAMES, type GameId } from '@/lib/games'
import styles from './home-practice.module.css'

type Decision = {
  title: string
  situation: string
  options: [string, string]
  best: 0 | 1
  reason: string
  drill: string
  href: string
  label: string
}

const rounds: Record<GameId, Decision[]> = {
  overwatch: [
    {
      title: 'El salto de Winston',
      situation: 'Ves a un apoyo solo en el balcón. Si saltas ahora, el techo te ocultará de Ana. Tracer aún está rodeando el edificio y queda tiempo. ¿Cuándo entras?',
      options: ['Ahora, antes de que se escape', 'Cuando Tracer alcance la otra entrada'],
      best: 1,
      reason: 'Si saltas solo, el techo corta los disparos de Ana y nadie puede seguirte. Con Tracer en la otra entrada podéis presionar al mismo rival desde dos lados.',
      drill: 'Pausa tu próxima repetición al despegar. Desde la cámara de tu apoyo, comprueba si se ve el lugar donde aterrizas.',
      href: '/team-comps/winston', label: 'Cómo entrar con Winston',
    },
    {
      title: 'Dos aliados heridos',
      situation: 'Juegas con Ana. Tu tanque se ha cubierto y está a salvo. Tu compañera sigue bajo fuego en la calle. Ambos están a media vida y a tiro. ¿A quién curas primero?',
      options: ['A quien sigue bajo fuego', 'Al tanque que está a salvo'],
      best: 0,
      reason: 'La cobertura le da tiempo al tanque. Un disparo de curación puede darle a tu compañera el instante que necesita para alcanzar la esquina.',
      drill: 'En la siguiente pelea, antes de cambiar de objetivo, identifica quién sigue recibiendo disparos y quién ha llegado a cubierto.',
      href: '/heroes/ana', label: 'Guía de Ana',
    },
    {
      title: 'El cruce con D.Va',
      situation: 'Tu equipo tiene que cruzar una calle. Llegan proyectiles del balcón izquierdo. A la derecha hay una puerta vacía. Te queda poca Matriz de defensa. ¿Cómo la usas?',
      options: ['Miro al balcón mientras cruzan', 'Cubro la puerta por si sale alguien'],
      best: 0,
      reason: 'La matriz intercepta proyectiles delante de D.Va. Si miras a la puerta, dejas libre el ángulo que ya amenaza a tus compañeros.',
      drill: 'Revisa el cruce desde arriba. Traza una línea entre el tirador y el último aliado que cruzó. ¿Pasó por delante de tu matriz?',
      href: '/heroes/dva', label: 'Guía de D.Va',
    },
  ],
  deadlock: [
    {
      title: 'La carga de Abrams',
      situation: 'Tienes al rival al alcance de la carga. Si avanzas de frente lo empujas calle abajo. Con un paso lateral puedes alinearlo con la pared. Buscas aturdirlo. ¿Qué eliges?',
      options: ['Alinear la carga con la pared', 'Empujarlo hacia la calle abierta'],
      best: 0,
      reason: 'Para aturdir con la carga de Abrams tienes que estampar al rival contra una pared. En mitad de la calle podrías alejarlo de tus compañeros.',
      drill: 'En la próxima esquina, elige primero la pared y después busca el ángulo desde el que puedes empujar al rival hacia ella.',
      href: '/deadlock/heroes/abrams', label: 'Cómo jugar con Abrams',
    },
    {
      title: 'Seven te ha marcado',
      situation: 'Tienes encima Carga Estática. Hay dos refugios igual de cerca. En uno se recuperan dos compañeros y en el otro no hay nadie. ¿Hacia dónde vas?',
      options: ['Hacia mis compañeros', 'Al refugio vacío'],
      best: 1,
      reason: 'La carga tarda en estallar y aturde en área. Si te juntas con tus aliados justo antes de que estalle, los tres podéis perder el control a la vez.',
      drill: 'Cuando veas la marca, elige una salida que te separe del grupo sin dejarte a la vista del equipo rival.',
      href: '/deadlock/counters/seven', label: 'Cómo responder a Seven',
    },
    {
      title: 'Una columna en la tormenta',
      situation: 'Juegas con Seven. Los rivales pueden defender la entrada detrás de una columna. Desde el lateral ves a todos y tus aliados ya cubren ese paso. ¿Desde dónde usas la definitiva?',
      options: ['Desde el centro, junto a la columna', 'Desde el lateral con visión de la entrada'],
      best: 1,
      reason: 'Aunque la nube cubra la entrada, la columna corta la línea de visión. Desde el lateral obligas al rival a moverse si quiere evitar el daño.',
      drill: 'Antes de canalizar, identifica el primer sitio donde se escondería un rival y comprueba si desde ahí podría seguir defendiendo.',
      href: '/deadlock/heroes/seven', label: 'Cómo usar la definitiva de Seven',
    },
  ],
}

function Round({ game }: { game: GameId }) {
  const [questions, setQuestions] = useState(rounds[game])
  const [answers, setAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const current = questions[index]
  const choice = answers[index]
  const missed = questions.filter((item, i) => answers[i] !== item.best)
  function restart(items: Decision[]) {
    setQuestions(items)
    setAnswers([])
    setIndex(0)
  }

  return <div aria-live="polite">
    {current ? <>
      <p className={styles.step}>Jugada {index + 1} de {questions.length}</p>
      <h3>{current.title}</h3>
      <p>{current.situation}</p>
      {choice === undefined ? <div className={styles.answers}>
        {current.options.map((option, i) => <button key={option} type="button" onClick={() => setAnswers([...answers, i])}>{option}</button>)}
      </div> : <>
        <p><strong>{choice === current.best ? 'Buena lectura.' : 'Mejor jugada en este caso · ' + current.options[current.best] + '.'}</strong> {current.reason}</p>
        <button type="button" onClick={() => setIndex(index + 1)}>{index + 1 === questions.length ? 'Ver mi plan de práctica' : 'Siguiente jugada →'}</button>
      </>}
    </> : <>
      <h3>{questions.length - missed.length} de {questions.length} {questions.length - missed.length === 1 ? 'acierto' : 'aciertos'}</h3>
      <p>{missed.length ? 'Repasa estas decisiones en tu próxima partida.' : 'Ronda completa. Lleva lo que has aprendido a tu próxima partida.'}</p>
      {(missed.length ? missed : questions).map(item => <p key={item.title}>{item.drill} <Link prefetch={false} href={item.href}>{item.label} ↗</Link></p>)}
      <div className={styles.answers}>
        {missed.length > 0 && <button type="button" onClick={() => restart(missed)}>Repetir fallos</button>}
        <button type="button" onClick={() => restart(rounds[game])}>Nueva ronda</button>
      </div>
    </>}
  </div>
}

export default function PracticeRound() {
  const [game, setGame] = useState<GameId>('overwatch')
  return <section id="practica" aria-labelledby="round-title" className={styles.round}>
    <h2 id="round-title">¿Qué harías aquí?</h2>
    <div className={styles.games}>
      {(['overwatch', 'deadlock'] as const).map(id => <button type="button" key={id} aria-pressed={game === id} onClick={() => setGame(id)}>{GAMES[id].name}</button>)}
    </div>
    {(['overwatch', 'deadlock'] as const).map(id =>
      <div key={id} hidden={game !== id} className={styles[id]}><Round game={id} /></div>)}
  </section>
}
