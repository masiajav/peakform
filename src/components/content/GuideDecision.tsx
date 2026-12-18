'use client'

import { useState } from 'react'
import styles from './GuideTools.module.css'

export type Exercise = {
  title: string
  situation: string
  choices: [string, string]
  feedback: [string, string]
  review: string
}

export default function GuideDecision({ exercise, diagram = false }: { exercise: Exercise; diagram?: boolean }) {
  const [picked, setPicked] = useState<number>()
  return <aside className={styles.tool} aria-label="Ejercicio de decisión" id="ejercicio">
    <strong className={styles.label}>Jugada de práctica</strong>
    <h3>{exercise.title}</h3>
    <p>{exercise.situation}</p>
    {diagram && <svg viewBox="0 0 340 162" role="img" aria-label="Esquema de la línea. La ruta A te lleva solo hacia el rival bajo su guardián. La ruta B vuelve a la cobertura junto a tus soldados.">
      <path fill="#202c20" d="M0 49h340v78H0z"/>
      <path stroke="#465741" strokeDasharray="5 6" d="M0 88h340"/>
      <path fill="#667060" d="M50 32h79v29H50zM170 112h47v50h-47zM231 0h44v42h-44z"/>
      <g fill="#cfe6a2">
        <circle cx="146" cy="85" r="7"/><circle cx="59" cy="95" r="4"/><circle cx="70" cy="84" r="4"/><circle cx="59" cy="73" r="4"/>
      </g>
      <g fill="#ff956e"><circle cx="254" cy="85" r="7"/><path d="M289 63l20 8v22l-20 15-20-15V71z"/></g>
      <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="#ff956e" opacity={picked === 1 ? .35 : 1} d="M159 82Q202 49 240 80m-2-12 2 12-12 1"/>
        <path stroke="#cfe6a2" opacity={picked === 0 ? .35 : 1} d="M134 90Q110 103 91 72m-2 12 2-12 12 4"/>
      </g>
      <g fontSize="13" fill="#f3f5eb" textAnchor="middle">
        <text x="89" y="23">Cobertura</text><text x="54" y="118">Soldados</text>
        <text x="146" y="110">Tú</text><text x="288" y="125">Guardián rival</text>
        <text x="202" y="54" fill="#ffad8b">A</text><text x="104" y="112" fill="#cfe6a2">B</text>
      </g>
    </svg>}
    <div className={styles.choices}>
      {exercise.choices.map((choice, i) => <button key={choice} type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>{choice}</button>)}
    </div>
    <div aria-live="polite">
      {picked !== undefined && <div className={styles.result}>{exercise.feedback[picked]}<p><strong>Pruébalo en partida.</strong> {exercise.review}</p></div>}
    </div>
  </aside>
}
