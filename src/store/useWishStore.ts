import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData, DEFAULT_CATEGORIES, FALLBACK_CATEGORY_ID } from '../data/seed'
import type { Language } from '../i18n'
import { newId } from '../lib/format'
import type { AppData, Category, Goal, Milestone, OwnedItem, Theme, Wish } from '../types'

export type WishInput = Omit<Wish, 'id' | 'createdAt' | 'purchasedAt'>
export type GoalInput = Omit<Goal, 'id' | 'createdAt' | 'achievedAt'>
export type OwnedInput = Omit<OwnedItem, 'id' | 'createdAt'>

interface State extends AppData {
  theme: Theme
  language: Language
  /** true mientras se vean los datos de ejemplo */
  isSample: boolean
  /** id del usuario de Supabase con el que se sincronizaron estos datos (null = solo local) */
  syncedUserId: string | null

  addWish: (input: WishInput) => string
  updateWish: (id: string, patch: Partial<WishInput>) => void
  deleteWish: (id: string) => void
  addSavings: (id: string, amount: number) => void

  addOwned: (input: OwnedInput) => string
  updateOwned: (id: string, patch: Partial<OwnedInput>) => void
  deleteOwned: (id: string) => void

  addGoal: (input: GoalInput) => string
  updateGoal: (id: string, patch: Partial<GoalInput>) => void
  deleteGoal: (id: string) => void
  toggleMilestone: (goalId: string, milestoneId: string) => void

  addCategory: (name: string, icon: string) => void
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void
  deleteCategory: (id: string) => void

  assignSlot: (slotKey: string, wishId?: string) => void

  setTheme: (theme: Theme) => void
  setLanguage: (language: Language) => void
  importData: (data: AppData) => void
  startEmpty: () => void
  loadSample: () => void
  setSyncedUser: (userId: string | null) => void
}

const nowIso = () => new Date().toISOString()

export const emptyData = (): AppData => ({
  categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
  wishes: [],
  owned: [],
  goals: [],
  setup: {},
})

function withStatusDates(prev: Wish | undefined, next: Wish): Wish {
  if (next.status === 'comprado' && prev?.status !== 'comprado') {
    return { ...next, purchasedAt: nowIso() }
  }
  if (next.status !== 'comprado') return { ...next, purchasedAt: undefined }
  return next
}

/**
 * Mantiene "Mis cosas" en línea con los deseos: al marcar un deseo como comprado
 * se agrega a lo que ya tienes, y si se desmarca se quita.
 */
function syncOwnedWithWish(owned: OwnedItem[], prev: Wish | undefined, next: Wish): OwnedItem[] {
  const wasBought = prev?.status === 'comprado'
  const isBought = next.status === 'comprado'
  if (isBought && !wasBought && !owned.some((o) => o.fromWishId === next.id)) {
    const now = new Date()
    return [
      {
        id: newId(),
        name: next.name,
        categoryId: next.categoryId,
        imageUrl: next.imageUrl,
        imageCredit: next.imageCredit,
        price: next.price,
        purchaseYear: now.getFullYear(),
        purchaseMonth: now.getMonth() + 1,
        acquisition: 'propio',
        fromWishId: next.id,
        createdAt: nowIso(),
      },
      ...owned,
    ]
  }
  if (!isBought && wasBought) return owned.filter((o) => o.fromWishId !== next.id)
  return owned
}

function withGoalDates(prev: Goal | undefined, next: Goal): Goal {
  if (next.status === 'logrado' && prev?.status !== 'logrado') {
    return { ...next, achievedAt: nowIso() }
  }
  if (next.status !== 'logrado') return { ...next, achievedAt: undefined }
  return next
}

/** Si todos los hitos están hechos la meta se marca lograda; si se desmarca uno vuelve a en progreso. */
function syncGoalStatus(goal: Goal, milestones: Milestone[]): Goal['status'] {
  if (milestones.length === 0) return goal.status
  const done = milestones.filter((m) => m.done).length
  if (done === milestones.length) return 'logrado'
  if (done > 0) return 'en_progreso'
  return goal.status === 'logrado' ? 'en_progreso' : goal.status
}

export const useWishStore = create<State>()(
  persist(
    (set) => ({
      ...createSeedData(),
      theme: 'dark',
      language: 'es',
      isSample: true,
      syncedUserId: null,

      addWish: (input) => {
        const id = newId()
        const wish = withStatusDates(undefined, { ...input, id, createdAt: nowIso() })
        set((s) => ({ wishes: [wish, ...s.wishes], owned: syncOwnedWithWish(s.owned, undefined, wish) }))
        return id
      },

      updateWish: (id, patch) =>
        set((s) => {
          const prev = s.wishes.find((w) => w.id === id)
          if (!prev) return s
          const next = withStatusDates(prev, { ...prev, ...patch })
          return {
            wishes: s.wishes.map((w) => (w.id === id ? next : w)),
            owned: syncOwnedWithWish(s.owned, prev, next),
          }
        }),

      deleteWish: (id) =>
        set((s) => ({
          wishes: s.wishes.filter((w) => w.id !== id),
          setup: Object.fromEntries(Object.entries(s.setup).filter(([, wishId]) => wishId !== id)),
        })),

      addSavings: (id, amount) =>
        set((s) => ({
          wishes: s.wishes.map((w) => {
            if (w.id !== id) return w
            const saved = Math.max(0, Math.round((w.saved + amount) * 100) / 100)
            const status = w.status === 'deseado' && saved > 0 ? 'ahorrando' : w.status
            return { ...w, saved, status }
          }),
        })),

      addOwned: (input) => {
        const id = newId()
        set((s) => ({ owned: [{ ...input, id, createdAt: nowIso() }, ...s.owned] }))
        return id
      },

      updateOwned: (id, patch) =>
        set((s) => ({ owned: s.owned.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),

      deleteOwned: (id) => set((s) => ({ owned: s.owned.filter((o) => o.id !== id) })),

      addGoal: (input) => {
        const goal = withGoalDates(undefined, { ...input, id: newId(), createdAt: nowIso() })
        set((s) => ({ goals: [goal, ...s.goals] }))
        return goal.id
      },

      updateGoal: (id, patch) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? withGoalDates(g, { ...g, ...patch }) : g)),
        })),

      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g
            const milestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, done: !m.done } : m,
            )
            return withGoalDates(g, { ...g, milestones, status: syncGoalStatus(g, milestones) })
          }),
        })),

      addCategory: (name, icon) =>
        set((s) => ({ categories: [...s.categories, { id: newId(), name: name.trim(), icon }] })),

      updateCategory: (id, patch) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteCategory: (id) =>
        set((s) => {
          if (id === FALLBACK_CATEGORY_ID) return s
          const hasFallback = s.categories.some((c) => c.id === FALLBACK_CATEGORY_ID)
          const fallback = DEFAULT_CATEGORIES.find((c) => c.id === FALLBACK_CATEGORY_ID)!
          const move = <T extends { categoryId: string }>(item: T): T =>
            item.categoryId === id ? { ...item, categoryId: FALLBACK_CATEGORY_ID } : item
          return {
            categories: [...s.categories.filter((c) => c.id !== id), ...(hasFallback ? [] : [{ ...fallback }])],
            wishes: s.wishes.map(move),
            owned: s.owned.map(move),
          }
        }),

      assignSlot: (slotKey, wishId) => set((s) => ({ setup: { ...s.setup, [slotKey]: wishId } })),

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),

      importData: (data) => set({ ...emptyData(), ...data, isSample: false }),

      startEmpty: () => set({ ...emptyData(), isSample: false }),

      loadSample: () => set({ ...createSeedData(), isSample: true }),

      setSyncedUser: (syncedUserId) => set({ syncedUserId }),
    }),
    {
      name: 'wishboard-v1',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        categories: s.categories,
        wishes: s.wishes,
        owned: s.owned,
        goals: s.goals,
        setup: s.setup,
        theme: s.theme,
        language: s.language,
        isSample: s.isSample,
        syncedUserId: s.syncedUserId,
      }),
      // v1 no tenía "Mis cosas": quien ya usaba la app empieza con la lista vacía
      migrate: (persisted, version) => {
        const state = persisted as Partial<State>
        if (version < 2) return { ...state, owned: state.isSample ? createSeedData().owned : [] }
        return state
      },
    },
  ),
)

/** Datos que se guardan y sincronizan (sin preferencias de la interfaz). */
export const selectAppData = (s: AppData): AppData => ({
  categories: s.categories,
  wishes: s.wishes,
  owned: s.owned,
  goals: s.goals,
  setup: s.setup,
})

/** Cualquier cambio del usuario hace que los datos dejen de ser "de ejemplo". */
useWishStore.subscribe((state, prev) => {
  if (!prev.isSample || !state.isSample) return
  const changed =
    state.wishes !== prev.wishes ||
    state.owned !== prev.owned ||
    state.goals !== prev.goals ||
    state.categories !== prev.categories ||
    state.setup !== prev.setup
  if (changed) useWishStore.setState({ isSample: false })
})
