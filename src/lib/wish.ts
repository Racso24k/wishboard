import type { Goal, Priority, Wish } from '../types'
import { clampPercent } from './format'

/** Monto cubierto: si ya se compró cuenta el precio completo, si no lo ahorrado. */
export function coveredAmount(wish: Wish): number {
  if (wish.status === 'comprado') return wish.price
  return Math.min(wish.saved, wish.price)
}

export function wishProgress(wish: Wish): number {
  if (wish.price <= 0) return wish.status === 'comprado' ? 100 : 0
  return clampPercent((coveredAmount(wish) / wish.price) * 100)
}

export function canAfford(wish: Wish): boolean {
  return wish.status !== 'comprado' && wish.price > 0 && wish.saved >= wish.price
}

export const PRIORITY_WEIGHT: Record<Priority, number> = { alta: 3, media: 2, baja: 1 }

export function goalProgress(goal: Goal): number {
  if (goal.status === 'logrado') return 100
  if (goal.milestones.length === 0) return clampPercent(goal.progress)
  const done = goal.milestones.filter((m) => m.done).length
  return clampPercent((done / goal.milestones.length) * 100)
}

export const STATUS_LABEL = {
  deseado: 'Deseado',
  ahorrando: 'Ahorrando',
  comprado: 'Comprado',
} as const

export const PRIORITY_LABEL = { alta: 'Alta', media: 'Media', baja: 'Baja' } as const

export const GOAL_STATUS_LABEL = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  logrado: 'Logrado',
} as const

export const GOAL_TYPE_LABEL = {
  estudio: 'Estudio',
  personal: 'Personal',
  laboral: 'Laboral',
} as const
