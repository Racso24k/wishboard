const pen = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formato de moneda: S/ 1,234.00 */
export function formatPEN(value: number): string {
  return `S/ ${pen.format(Number.isFinite(value) ? value : 0)}`
}

export function formatDate(iso?: string, locale = 'es-PE'): string {
  if (!iso) return ''
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  return date.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function newId(): string {
  return crypto.randomUUID()
}
