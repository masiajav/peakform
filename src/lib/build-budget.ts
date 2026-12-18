import type { EditorialSection } from './editorial-record'

export type Purchase = { name: string; cost: number; use: string; limit: string }

// Only expose a calculator for reviewed tables with unambiguous single-item prices.
export function purchaseOptions(sections: EditorialSection[]): Purchase[] {
  const table = sections.find(s => s.table && /^(?:(?:Fase|Momento)\|)?Objeto\|Almas\|(?:Cuándo elegirlo|Cuándo ayuda)\|Límite$/.test(s.table.columns.join('|')))?.table
  if (!table || table.rows.length < 2) return []
  const options: Purchase[] = []
  for (const row of table.rows) {
    if (row.length !== table.columns.length) return []
    const [name, price, use, limit] = row.slice(-4)
    if (!name || !use || !limit || !/^[1-9]\d*$/.test(price) || !Number.isSafeInteger(Number(price))) return []
    options.push({ name, cost: Number(price), use, limit })
  }
  return options
}

export function remainingSouls(input: string, cost: number) {
  if (!/^\d{1,9}$/.test(input)) return null
  return Number(input) - cost
}
