'use client'

import { useState } from 'react'
import Link from '@/components/layout/NavigationLink'
import { ArrowUpRight } from 'lucide-react'
import styles from '@/components/content/EditorialUpdates.module.css'
import filters from './archive.module.css'

export type Entry = {
  href: string
  title: string
  description: string
  date: string
  kind: 'Noticia' | 'Parche' | 'Archivo'
}

const format = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export default function NewsArchive({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const terms = normalize(query).split(/\s+/)
  const visible = entries.filter(entry => {
    if (kind && kind !== entry.kind) return false
    const text = normalize([entry.title, entry.description, format.format(new Date(entry.date))].join(' '))
    return terms.every(term => text.includes(term))
  })

  return <section className={styles.root} aria-labelledby="archive-title">
    <header className={styles.heading}>
      <h2 id="archive-title">Archivo de noticias y parches de Overwatch</h2>
      <span>Por fecha de publicación</span>
    </header>
    <div className={filters.controls}>
      <label>Buscar en la hemeroteca
        <input type="search" placeholder="Héroe, mapa o evento" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <label>Tipo de publicación
        <select value={kind} onChange={event => setKind(event.target.value)}>
          <option value="">Todas</option>
          {[...new Set(entries.map(entry => entry.kind))].map(type => <option key={type}>{type}</option>)}
        </select>
      </label>
    </div>
    <div className={filters.summary}>
      <span role="status">{visible.length ? visible.length + ' de ' + entries.length + ' publicaciones' : 'No hay coincidencias. Prueba con otro nombre.'}</span>
      {(query || kind) && <button type="button" onClick={() => { setKind(''); setQuery('') }}>Quitar filtros</button>}
    </div>
    {visible.length > 0 && <div className={styles.list}>
      {visible.map(entry => <Link className={styles.card} key={entry.href} href={entry.href} prefetch={false}>
        <div className={styles.meta}>
          <span className={styles.kind}>{entry.kind}</span>
          <time dateTime={entry.date}>{format.format(new Date(entry.date))}</time>
        </div>
        <div className={styles.copy}><h3>{entry.title}</h3><p>{entry.description}</p></div>
        <span className={styles.action}>Leer artículo <ArrowUpRight size={20} aria-hidden="true" /></span>
      </Link>)}
    </div>}
  </section>
}
