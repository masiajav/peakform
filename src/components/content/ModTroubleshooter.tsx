'use client'

import { useState } from 'react'
import styles from './GuideTools.module.css'

export default function ModTroubleshooter() {
  const [clean, setClean] = useState<boolean>()
  const [together, setTogether] = useState<boolean>()
  return <details className={styles.tool}>
    <summary>¿Qué está fallando? Comprueba tu caso paso a paso</summary>
    <p>Cierra el juego, elige <strong>Launch without mods</strong> y repite la acción que fallaba con el mismo héroe. ¿Se ha resuelto?</p>
    <div className={styles.choices}>
      {['Sí, funciona sin mods', 'No, sigue fallando'].map((text, i) => <button type="button" key={text} aria-pressed={clean === (i === 0)} onClick={() => { setClean(i === 0); setTogether(undefined) }}>{text}</button>)}
    </div>
    <div aria-live="polite">
      {clean === false && <p className={styles.result}>El error también ocurre sin mods. Guarda tus cambios manuales y comprueba las opciones de lanzamiento y los archivos del juego en Steam antes de reinstalar nada.</p>}
      {clean && <>
        <p>En Mods Library, abre el menú de tres puntos y elige <strong>Find a broken mod</strong>. Repite siempre la misma prueba con los grupos que te proponga el gestor. ¿Qué observas al probar los mods sospechosos?</p>
        <div className={styles.choices}>
          {['Solo fallan juntos', 'Uno falla por separado'].map((text, i) => <button type="button" key={text} aria-pressed={together === (i === 0)} onClick={() => setTogether(i === 0)}>{text}</button>)}
        </div>
        {together !== undefined && <p className={styles.result}>{together
          ? 'Parece un conflicto. Deja una sola sustitución activa, repite la prueba y anota qué combinación provoca el fallo.'
          : 'Desactiva ese mod y repite la prueba con el resto. Si empezó tras un parche, consulta el aviso de compatibilidad antes de volver a activarlo.'}</p>}
      </>}
    </div>
  </details>
}
