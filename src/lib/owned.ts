import { translate, type Language } from '../i18n'
import type { OwnedItem } from '../types'

/** Meses completos desde la compra hasta hoy. */
export function monthsOwned(item: Pick<OwnedItem, 'purchaseYear' | 'purchaseMonth'>, now = new Date()): number {
  return Math.max(0, (now.getFullYear() - item.purchaseYear) * 12 + (now.getMonth() + 1 - item.purchaseMonth))
}

/** "hace 1 año y 3 meses" / "for 2 years" */
export function ownedForText(item: Pick<OwnedItem, 'purchaseYear' | 'purchaseMonth'>, lang: Language): string {
  const total = monthsOwned(item)
  if (total === 0) return translate(lang, 'time.thisMonth')
  const years = Math.floor(total / 12)
  const months = total % 12
  const parts: string[] = []
  if (years) parts.push(translate(lang, years === 1 ? 'time.year' : 'time.years', { n: years }))
  if (months) parts.push(translate(lang, months === 1 ? 'time.month' : 'time.months', { n: months }))
  return translate(lang, 'time.since', { t: parts.join(translate(lang, 'time.and')) })
}

export function estimatedValue(item: OwnedItem): number {
  return item.currentValue ?? item.price
}

export function ownedTotals(items: OwnedItem[]) {
  return {
    count: items.length,
    invested: items.reduce((s, i) => s + i.price, 0),
    current: items.reduce((s, i) => s + estimatedValue(i), 0),
    ownMoney: items.filter((i) => i.acquisition === 'propio').reduce((s, i) => s + i.price, 0),
  }
}

export function purchaseLabel(item: Pick<OwnedItem, 'purchaseYear' | 'purchaseMonth'>, months: string[]): string {
  return `${months[item.purchaseMonth - 1] ?? ''} ${item.purchaseYear}`.trim()
}
