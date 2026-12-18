'use client'

import { useState } from 'react'
import { remainingSouls, type Purchase } from '@/lib/build-budget'
import styles from './GuideTools.module.css'

export default function BuildBudget({ options }: { options: Purchase[] }) {
  const [souls, setSouls] = useState('')
  const [selected, setSelected] = useState(0)
  const item = options[selected]
  const balance = remainingSouls(souls, item.cost)
  const choices = options.filter(option => option.cost <= Number(souls) && option !== item)
  return <details className={styles.tool} id="presupuesto">
    <summary>¿Me alcanzan las almas para la próxima compra?</summary>
    <div className={styles.inputs}>
      <label>Almas disponibles
        <input inputMode="numeric" placeholder="Ej. 1200" value={souls} onChange={e => setSouls(e.target.value.trim())} />
      </label>
      <label>Objeto de la tabla
        <select value={selected} onChange={e => setSelected(Number(e.target.value))}>
          {options.map((option, i) => <option key={i} value={i}>{option.name} · {option.cost}</option>)}
        </select>
      </label>
    </div>
    <div role="status" aria-atomic="true" className={styles.result}>
      {balance === null ? (souls ? 'Introduce un número entero de hasta nueve cifras, sin separadores.' : 'Escribe tu saldo para comparar las opciones de la tabla.')
        : balance === -1 ? 'Te falta 1 alma.' : balance === 1 ? 'Te queda 1 alma.'
        : balance < 0 ? 'Te faltan ' + -balance + ' almas.' : balance === 0 ? 'Te alcanza justo.' : 'Te quedan ' + balance + ' almas.'}
      {balance !== null && balance < 0 && choices.length > 0 && <p>Con tu saldo puedes valorar {choices.map(o => o.name.split(' (')[0]).join(', ')}.</p>}
    </div>
    <p><strong>{item.name} · {item.cost} almas</strong><br />{item.use} {item.limit}</p>
    <small>El cálculo usa el precio de la tabla para una compra individual. Si ya tienes componentes, comprueba el importe de la mejora en la tienda.</small>
  </details>
}
