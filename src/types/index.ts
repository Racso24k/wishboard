export type Priority = 'alta' | 'media' | 'baja'
export type WishStatus = 'deseado' | 'ahorrando' | 'comprado'
export type GoalType = 'estudio' | 'personal' | 'laboral'
export type GoalStatus = 'pendiente' | 'en_progreso' | 'logrado'
export type Theme = 'dark' | 'light' | 'system'

export interface Category {
  id: string
  name: string
  /** clave de icono definida en lib/icons.ts */
  icon: string
}

export interface Wish {
  id: string
  name: string
  categoryId: string
  imageUrl?: string
  /** autor y licencia de la imagen si vino de la búsqueda automática */
  imageCredit?: string
  /** precio estimado en soles (PEN) */
  price: number
  link?: string
  priority: Priority
  status: WishStatus
  /** monto ya ahorrado para este deseo */
  saved: number
  notes?: string
  createdAt: string
  purchasedAt?: string
}

export interface Milestone {
  id: string
  title: string
  done: boolean
}

export interface Goal {
  id: string
  title: string
  description?: string
  type: GoalType
  imageUrl?: string
  imageCredit?: string
  targetDate?: string
  status: GoalStatus
  /** progreso manual (0-100), solo se usa si la meta no tiene hitos */
  progress: number
  milestones: Milestone[]
  createdAt: string
  achievedAt?: string
}

export type Acquisition = 'propio' | 'regalo' | 'compartido'

/** Algo que el usuario ya tiene. */
export interface OwnedItem {
  id: string
  name: string
  categoryId: string
  imageUrl?: string
  /** autor y licencia de la imagen si vino de la búsqueda automática */
  imageCredit?: string
  /** lo que pagó, en soles */
  price: number
  /** valor actual estimado, opcional */
  currentValue?: number
  purchaseYear: number
  /** 1 a 12 */
  purchaseMonth: number
  acquisition: Acquisition
  notes?: string
  /** si vino de un deseo marcado como comprado */
  fromWishId?: string
  createdAt: string
}

/** slotKey -> wishId asignado */
export type SetupMap = Record<string, string | undefined>

export interface AppData {
  categories: Category[]
  wishes: Wish[]
  owned: OwnedItem[]
  goals: Goal[]
  setup: SetupMap
}
