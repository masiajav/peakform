import { describe, expect, it } from 'vitest'
import { purchaseOptions, remainingSouls } from '@/lib/build-budget'
import type { EditorialSection } from '@/lib/editorial-record'

function section(phase: string, price = '800'): EditorialSection {
  const prefix = phase ? [phase] : []
  return { title: 'Compras', body: [], table: {
    columns: [...prefix, 'Objeto', 'Almas', 'Cuándo ayuda', 'Límite'],
    rows: [
      [...prefix, 'A', price, 'Inicio', 'Alcance'],
      [...prefix, 'B', '1600', 'Defensa', 'Duración'],
    ],
  } }
}

describe('Deadlock prices in reviewed tables', () => {
  it.each(['', 'Momento', 'Fase'])('reads a single purchase with prefix "%s" without changing the table', phase => {
    const input = section(phase)
    const snapshot = structuredClone(input)
    expect(purchaseOptions([input])).toEqual([
      { name: 'A', cost: 800, use: 'Inicio', limit: 'Alcance' },
      { name: 'B', cost: 1600, use: 'Defensa', limit: 'Duración' },
    ])
    expect(input).toEqual(snapshot)
  })

  it('omits unsupported tables and uncertain, zero and malformed prices', () => {
    expect(purchaseOptions([section('Rango')])).toEqual([])
    for (const price of ['0', '1.600', '200–400', 'gratis', '-1', 'Infinity']) {
      expect(purchaseOptions([section('Fase', price)])).toEqual([])
    }
    const incomplete = section('')
    incomplete.table!.rows[0].pop()
    expect(purchaseOptions([incomplete])).toEqual([])
  })

  it('distinguishes an empty balance from zero and never rounds a fractional input', () => {
    for (const value of ['', ' ', '-3', '1.5', '12e2', '9999999999']) expect(remainingSouls(value, 800)).toBeNull()
    expect(remainingSouls('0', 800)).toBe(-800)
    expect(remainingSouls('800', 800)).toBe(0)
    expect(remainingSouls('1000', 800)).toBe(200)
  })
})
