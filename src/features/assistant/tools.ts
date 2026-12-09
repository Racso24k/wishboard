import { SETUP_SLOTS } from '../../data/setupSlots'
import { FALLBACK_CATEGORY_ID } from '../../data/seed'
import { translate, type Language } from '../../i18n'
import { formatPEN, newId } from '../../lib/format'
import { CATEGORY_ICONS } from '../../lib/icons'
import { firstImage } from '../../lib/imageSearch'
import { useAssistantStore } from '../../store/useAssistantStore'
import { useWishStore } from '../../store/useWishStore'
import type { Acquisition, Goal, GoalStatus, GoalType, OwnedItem, Priority, Wish, WishStatus } from '../../types'
import type { FunctionDeclaration } from './gemini'

const PRIORITIES = ['alta', 'media', 'baja']
const WISH_STATUSES = ['deseado', 'ahorrando', 'comprado']
const GOAL_TYPES = ['estudio', 'personal', 'laboral']
const GOAL_STATUSES = ['pendiente', 'en_progreso', 'logrado']
const SLOT_KEYS = SETUP_SLOTS.map((s) => s.key)
const ACQUISITIONS = ['propio', 'regalo', 'compartido']

const str = (description: string, extra: Record<string, unknown> = {}) => ({ type: 'STRING', description, ...extra })
const num = (description: string) => ({ type: 'NUMBER', description })
const obj = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'OBJECT', properties, required })

const wishFields = {
  name: str('Nombre del deseo'),
  price: num('Precio estimado en soles peruanos (PEN)'),
  category: str('Id o nombre de la categoría'),
  priority: str('Prioridad', { enum: PRIORITIES }),
  status: str('Estado', { enum: WISH_STATUSES }),
  saved: num('Monto total ya ahorrado en soles'),
  link: str('URL de dónde comprarlo'),
  image_url: str('URL de una imagen del producto'),
  notes: str('Notas'),
}

export const FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'add_wish',
    description: 'Crea un nuevo deseo material (algo que el usuario quiere comprar).',
    parameters: obj(
      { ...wishFields, setup_slot: str('Pieza del setup a la que pertenece, si aplica', { enum: SLOT_KEYS }) },
      ['name', 'price'],
    ),
  },
  {
    name: 'update_wish',
    description: 'Modifica campos de un deseo existente. Solo envía los campos que cambian. Para marcarlo como comprado usa status "comprado".',
    parameters: obj({ wish_id: str('Id del deseo'), ...wishFields }, ['wish_id']),
  },
  {
    name: 'delete_wish',
    description: 'Elimina un deseo. Úsalo solo si el usuario lo pide explícitamente.',
    parameters: obj({ wish_id: str('Id del deseo') }, ['wish_id']),
  },
  {
    name: 'add_savings',
    description: 'Suma (o resta con un monto negativo) dinero ahorrado a un deseo.',
    parameters: obj({ wish_id: str('Id del deseo'), amount: num('Monto en soles; negativo para retirar') }, ['wish_id', 'amount']),
  },
  {
    name: 'add_owned_item',
    description: 'Registra algo que el usuario YA TIENE (ya lo compró o se lo regalaron), en la sección Mis cosas.',
    parameters: obj(
      {
        name: str('Qué es'),
        price: num('Cuánto pagó en soles (0 si fue regalo y no sabe)'),
        category: str('Id o nombre de la categoría'),
        purchase_year: num('Año de compra, ej. 2024'),
        purchase_month: num('Mes de compra 1-12'),
        acquisition: str('Cómo lo consiguió', { enum: ACQUISITIONS }),
        current_value: num('Valor actual estimado en soles, si el usuario lo dice'),
        image_url: str('URL de una imagen'),
        notes: str('Notas'),
      },
      ['name', 'price', 'purchase_year', 'purchase_month'],
    ),
  },
  {
    name: 'update_owned_item',
    description: 'Modifica algo de Mis cosas. Solo envía los campos que cambian.',
    parameters: obj(
      {
        owned_id: str('Id de la cosa'),
        name: str('Qué es'),
        price: num('Precio pagado'),
        category: str('Id o nombre de la categoría'),
        purchase_year: num('Año de compra'),
        purchase_month: num('Mes de compra 1-12'),
        acquisition: str('Cómo lo consiguió', { enum: ACQUISITIONS }),
        current_value: num('Valor actual estimado'),
        notes: str('Notas'),
      },
      ['owned_id'],
    ),
  },
  {
    name: 'delete_owned_item',
    description: 'Quita algo de Mis cosas. Úsalo solo si el usuario lo pide explícitamente.',
    parameters: obj({ owned_id: str('Id de la cosa') }, ['owned_id']),
  },
  {
    name: 'add_goal',
    description: 'Crea una meta (no material: estudios, carrera, vida personal) con hitos opcionales.',
    parameters: obj(
      {
        title: str('Título de la meta'),
        description: str('Descripción'),
        type: str('Tipo', { enum: GOAL_TYPES }),
        status: str('Estado', { enum: GOAL_STATUSES }),
        target_date: str('Fecha objetivo en formato YYYY-MM-DD'),
        milestones: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Lista de hitos' },
      },
      ['title'],
    ),
  },
  {
    name: 'update_goal',
    description: 'Modifica una meta existente. Solo envía los campos que cambian.',
    parameters: obj(
      {
        goal_id: str('Id de la meta'),
        title: str('Título'),
        description: str('Descripción'),
        type: str('Tipo', { enum: GOAL_TYPES }),
        status: str('Estado', { enum: GOAL_STATUSES }),
        target_date: str('Fecha objetivo YYYY-MM-DD'),
        progress: num('Progreso manual 0-100 (solo si la meta no tiene hitos)'),
      },
      ['goal_id'],
    ),
  },
  {
    name: 'delete_goal',
    description: 'Elimina una meta. Úsalo solo si el usuario lo pide explícitamente.',
    parameters: obj({ goal_id: str('Id de la meta') }, ['goal_id']),
  },
  {
    name: 'add_milestone',
    description: 'Agrega un hito a una meta.',
    parameters: obj({ goal_id: str('Id de la meta'), title: str('Texto del hito') }, ['goal_id', 'title']),
  },
  {
    name: 'set_milestone',
    description: 'Marca o desmarca un hito de una meta como hecho.',
    parameters: obj(
      { goal_id: str('Id de la meta'), milestone_id: str('Id del hito'), done: { type: 'BOOLEAN', description: 'true si está hecho' } },
      ['goal_id', 'milestone_id', 'done'],
    ),
  },
  {
    name: 'assign_setup_slot',
    description: 'Asigna un deseo a una pieza del setup, o la deja vacía si no se envía wish_id.',
    parameters: obj({ slot: str('Pieza del setup', { enum: SLOT_KEYS }), wish_id: str('Id del deseo') }, ['slot']),
  },
  {
    name: 'add_category',
    description: 'Crea una categoría nueva para los deseos.',
    parameters: obj({ name: str('Nombre'), icon: str('Icono', { enum: Object.keys(CATEGORY_ICONS) }) }, ['name']),
  },
  {
    name: 'save_memory',
    description: 'Guarda en la memoria un dato breve para recordarlo en futuras conversaciones.',
    parameters: obj({ text: str('Dato a recordar, breve y en tercera persona') }, ['text']),
  },
  {
    name: 'delete_memory',
    description: 'Olvida (borra) un recuerdo guardado.',
    parameters: obj({ memory_id: str('Id del recuerdo') }, ['memory_id']),
  },
]

export interface ToolOutcome {
  response: Record<string, unknown>
  /** descripción traducida de lo que cambió, para mostrar en el chat */
  action?: string
}

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

function asString(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined
}

function asNumber(v: unknown): number | undefined {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined
}

function pick<T extends string>(v: unknown, allowed: readonly string[]): T | undefined {
  return typeof v === 'string' && allowed.includes(v) ? (v as T) : undefined
}

function findWish(ref: unknown): Wish | undefined {
  const key = asString(ref)
  if (!key) return undefined
  const { wishes } = useWishStore.getState()
  return wishes.find((w) => w.id === key) ?? wishes.find((w) => normalize(w.name) === normalize(key))
}

function findGoal(ref: unknown): Goal | undefined {
  const key = asString(ref)
  if (!key) return undefined
  const { goals } = useWishStore.getState()
  return goals.find((g) => g.id === key) ?? goals.find((g) => normalize(g.title) === normalize(key))
}

/** Busca la categoría por id o nombre; si no existe la crea. */
function resolveCategory(ref: unknown): string {
  const key = asString(ref)
  const store = useWishStore.getState()
  if (!key) return FALLBACK_CATEGORY_ID
  const found = store.categories.find((c) => c.id === key || normalize(c.name) === normalize(key))
  if (found) return found.id
  store.addCategory(key, 'package')
  return useWishStore.getState().categories.at(-1)!.id
}

function findOwned(ref: unknown): OwnedItem | undefined {
  const key = asString(ref)
  if (!key) return undefined
  const { owned } = useWishStore.getState()
  return owned.find((o) => o.id === key) ?? owned.find((o) => normalize(o.name) === normalize(key))
}

function ownedPatch(args: Record<string, unknown>) {
  const patch: Partial<OwnedItem> = {}
  const name = asString(args.name)
  if (name) patch.name = name
  const price = asNumber(args.price)
  if (price !== undefined) patch.price = Math.max(0, price)
  if (args.category !== undefined) patch.categoryId = resolveCategory(args.category)
  const year = asNumber(args.purchase_year)
  if (year !== undefined) patch.purchaseYear = Math.round(year)
  const month = asNumber(args.purchase_month)
  if (month !== undefined) patch.purchaseMonth = Math.min(12, Math.max(1, Math.round(month)))
  const acquisition = pick<Acquisition>(args.acquisition, ACQUISITIONS)
  if (acquisition) patch.acquisition = acquisition
  const current = asNumber(args.current_value)
  if (current !== undefined) patch.currentValue = Math.max(0, current)
  const image = asString(args.image_url)
  if (image) patch.imageUrl = image
  const notes = asString(args.notes)
  if (notes) patch.notes = notes
  return patch
}

function wishPatch(args: Record<string, unknown>) {
  const patch: Partial<Wish> = {}
  const name = asString(args.name)
  if (name) patch.name = name
  const price = asNumber(args.price)
  if (price !== undefined) patch.price = Math.max(0, price)
  if (args.category !== undefined) patch.categoryId = resolveCategory(args.category)
  const priority = pick<Priority>(args.priority, PRIORITIES)
  if (priority) patch.priority = priority
  const status = pick<WishStatus>(args.status, WISH_STATUSES)
  if (status) patch.status = status
  const saved = asNumber(args.saved)
  if (saved !== undefined) patch.saved = Math.max(0, saved)
  const link = asString(args.link)
  if (link) patch.link = link
  const image = asString(args.image_url)
  if (image) patch.imageUrl = image
  const notes = asString(args.notes)
  if (notes) patch.notes = notes
  return patch
}

const compactWish = (w: Wish) => ({ id: w.id, name: w.name, price: w.price, saved: w.saved, status: w.status })

/** Si Michi agrega algo sin imagen, busca una en segundo plano y la pone cuando llega. */
function fillImageLater(kind: 'wish' | 'owned' | 'goal', id: string, name: string, hint?: string) {
  void firstImage(name, hint)
    .then((found) => {
      if (!found) return
      const s = useWishStore.getState()
      const image = { imageUrl: found.url, imageCredit: found.credit }
      if (kind === 'wish' && s.wishes.some((w) => w.id === id && !w.imageUrl)) s.updateWish(id, image)
      if (kind === 'owned' && s.owned.some((o) => o.id === id && !o.imageUrl)) s.updateOwned(id, image)
      if (kind === 'goal' && s.goals.some((g) => g.id === id && !g.imageUrl)) s.updateGoal(id, image)
    })
    .catch(() => {})
}

const iconOf = (categoryId: string) => useWishStore.getState().categories.find((c) => c.id === categoryId)?.icon

export function executeTool(name: string, args: Record<string, unknown>, lang: Language): ToolOutcome {
  const store = useWishStore.getState()
  const act = (key: string, vars: Record<string, string | number>) => translate(lang, `assistant.actions.${key}`, vars)
  const notFound = (what: string) => ({ response: { error: `${what} not found. Check the id in DATA.` } })

  switch (name) {
    case 'add_wish': {
      const patch = wishPatch(args)
      if (!patch.name) return { response: { error: 'name is required' } }
      const id = store.addWish({
        name: patch.name,
        categoryId: patch.categoryId ?? FALLBACK_CATEGORY_ID,
        price: patch.price ?? 0,
        saved: patch.saved ?? 0,
        priority: patch.priority ?? 'media',
        status: patch.status ?? ((patch.saved ?? 0) > 0 ? 'ahorrando' : 'deseado'),
        link: patch.link,
        imageUrl: patch.imageUrl,
        notes: patch.notes,
      })
      if (!patch.imageUrl) fillImageLater('wish', id, patch.name, iconOf(patch.categoryId ?? FALLBACK_CATEGORY_ID))
      const slot = pick<string>(args.setup_slot, SLOT_KEYS)
      if (slot) store.assignSlot(slot, id)
      return { response: { ok: true, wish: { id, ...patch }, setup_slot: slot ?? null }, action: act('add_wish', { name: patch.name }) }
    }
    case 'update_wish': {
      const wish = findWish(args.wish_id)
      if (!wish) return notFound('wish')
      store.updateWish(wish.id, wishPatch(args))
      const updated = useWishStore.getState().wishes.find((w) => w.id === wish.id)!
      return { response: { ok: true, wish: compactWish(updated) }, action: act('update_wish', { name: updated.name }) }
    }
    case 'delete_wish': {
      const wish = findWish(args.wish_id)
      if (!wish) return notFound('wish')
      store.deleteWish(wish.id)
      return { response: { ok: true }, action: act('delete_wish', { name: wish.name }) }
    }
    case 'add_savings': {
      const wish = findWish(args.wish_id)
      const amount = asNumber(args.amount)
      if (!wish) return notFound('wish')
      if (amount === undefined) return { response: { error: 'amount must be a number' } }
      store.addSavings(wish.id, amount)
      const updated = useWishStore.getState().wishes.find((w) => w.id === wish.id)!
      return {
        response: { ok: true, wish: compactWish(updated), missing: Math.max(0, updated.price - updated.saved) },
        action: act('add_savings', { name: wish.name, amount: formatPEN(amount) }),
      }
    }
    case 'add_owned_item': {
      const patch = ownedPatch(args)
      if (!patch.name) return { response: { error: 'name is required' } }
      const now = new Date()
      const id = store.addOwned({
        name: patch.name,
        categoryId: patch.categoryId ?? FALLBACK_CATEGORY_ID,
        price: patch.price ?? 0,
        currentValue: patch.currentValue,
        purchaseYear: patch.purchaseYear ?? now.getFullYear(),
        purchaseMonth: patch.purchaseMonth ?? now.getMonth() + 1,
        acquisition: patch.acquisition ?? 'propio',
        imageUrl: patch.imageUrl,
        notes: patch.notes,
      })
      if (!patch.imageUrl) fillImageLater('owned', id, patch.name, iconOf(patch.categoryId ?? FALLBACK_CATEGORY_ID))
      return { response: { ok: true, owned: { id, ...patch } }, action: act('add_owned', { name: patch.name }) }
    }
    case 'update_owned_item': {
      const item = findOwned(args.owned_id)
      if (!item) return notFound('owned item')
      store.updateOwned(item.id, ownedPatch(args))
      return { response: { ok: true }, action: act('update_owned', { name: asString(args.name) ?? item.name }) }
    }
    case 'delete_owned_item': {
      const item = findOwned(args.owned_id)
      if (!item) return notFound('owned item')
      store.deleteOwned(item.id)
      return { response: { ok: true }, action: act('delete_owned', { name: item.name }) }
    }
    case 'add_goal': {
      const title = asString(args.title)
      if (!title) return { response: { error: 'title is required' } }
      const milestones = Array.isArray(args.milestones)
        ? args.milestones.map(asString).filter((m): m is string => !!m).map((m) => ({ id: newId().slice(0, 8), title: m, done: false }))
        : []
      const type = pick<GoalType>(args.type, GOAL_TYPES) ?? 'personal'
      const goalId = store.addGoal({
        title,
        description: asString(args.description),
        type,
        status: pick<GoalStatus>(args.status, GOAL_STATUSES) ?? 'pendiente',
        targetDate: asString(args.target_date),
        progress: 0,
        milestones,
      })
      fillImageLater('goal', goalId, title, type)
      return { response: { ok: true, goal: { id: goalId, title, milestones } }, action: act('add_goal', { name: title }) }
    }
    case 'update_goal': {
      const goal = findGoal(args.goal_id)
      if (!goal) return notFound('goal')
      const patch: Partial<Goal> = {}
      const title = asString(args.title)
      if (title) patch.title = title
      const description = asString(args.description)
      if (description) patch.description = description
      const type = pick<GoalType>(args.type, GOAL_TYPES)
      if (type) patch.type = type
      const status = pick<GoalStatus>(args.status, GOAL_STATUSES)
      if (status) patch.status = status
      const target = asString(args.target_date)
      if (target) patch.targetDate = target
      const progress = asNumber(args.progress)
      if (progress !== undefined) patch.progress = Math.max(0, Math.min(100, progress))
      store.updateGoal(goal.id, patch)
      return { response: { ok: true }, action: act('update_goal', { name: patch.title ?? goal.title }) }
    }
    case 'delete_goal': {
      const goal = findGoal(args.goal_id)
      if (!goal) return notFound('goal')
      store.deleteGoal(goal.id)
      return { response: { ok: true }, action: act('delete_goal', { name: goal.title }) }
    }
    case 'add_milestone': {
      const goal = findGoal(args.goal_id)
      const title = asString(args.title)
      if (!goal) return notFound('goal')
      if (!title) return { response: { error: 'title is required' } }
      const milestone = { id: newId().slice(0, 8), title, done: false }
      store.updateGoal(goal.id, { milestones: [...goal.milestones, milestone] })
      return { response: { ok: true, milestone }, action: act('add_milestone', { name: goal.title }) }
    }
    case 'set_milestone': {
      const goal = findGoal(args.goal_id)
      if (!goal) return notFound('goal')
      const ref = asString(args.milestone_id) ?? ''
      const milestone = goal.milestones.find((m) => m.id === ref) ?? goal.milestones.find((m) => normalize(m.title) === normalize(ref))
      if (!milestone) return notFound('milestone')
      if (milestone.done !== Boolean(args.done)) store.toggleMilestone(goal.id, milestone.id)
      const updated = useWishStore.getState().goals.find((g) => g.id === goal.id)!
      return { response: { ok: true, goal_status: updated.status }, action: act('set_milestone', { name: goal.title }) }
    }
    case 'assign_setup_slot': {
      const slot = pick<string>(args.slot, SLOT_KEYS)
      if (!slot) return { response: { error: `slot must be one of ${SLOT_KEYS.join(', ')}` } }
      const wish = args.wish_id ? findWish(args.wish_id) : undefined
      if (args.wish_id && !wish) return notFound('wish')
      store.assignSlot(slot, wish?.id)
      return { response: { ok: true }, action: act('assign_setup_slot', { name: translate(lang, `setup.slots.${slot}`) }) }
    }
    case 'add_category': {
      const catName = asString(args.name)
      if (!catName) return { response: { error: 'name is required' } }
      const icon = pick<string>(args.icon, Object.keys(CATEGORY_ICONS)) ?? 'package'
      store.addCategory(catName, icon)
      const category = useWishStore.getState().categories.at(-1)!
      return { response: { ok: true, category }, action: act('add_category', { name: catName }) }
    }
    case 'save_memory': {
      const text = asString(args.text)
      if (!text) return { response: { error: 'text is required' } }
      const memory = useAssistantStore.getState().addMemory(text)
      return { response: { ok: true, memory }, action: act('save_memory', { name: text }) }
    }
    case 'delete_memory': {
      const memory = useAssistantStore.getState().deleteMemory(asString(args.memory_id) ?? '')
      if (!memory) return notFound('memory')
      return { response: { ok: true }, action: act('delete_memory', { name: memory.text }) }
    }
    default:
      return { response: { error: `unknown function ${name}` } }
  }
}
