import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData, DEFAULT_CATEGORIES, FALLBACK_CATEGORY_ID } from '../data/seed'
import { newId } from '../lib/format'
import type { Language } from '../i18n'
import type { AppData, Category, Goal, Milestone, Theme, Wish } from '../types'

export type WishInput = Omit<Wish, 'id' | 'createdAt' | 'purchasedAt'>
export type GoalInput = Omit<Goal, 'id' | 'createdAt' | 'achievedAt'>

interface State extends AppData {
  theme: Theme
  language: Language
  /** true mientras se vean los datos de ejemplo */
  isSample: boolean

  addWish: (input: WishInput) => string
  updateWish: (id: string, patch: Partial<WishInput>) => void
  deleteWish: (id: string) => void
  addSavings: (id: string, amount: number) => void

  addGoal: (input: GoalInput) => void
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
}

const nowIso = () => new Date().toISOString()

function withStatusDates(prev: Wish | undefined, next: Wish): Wish {
  if (next.status === 'comprado' && prev?.status !== 'comprado') {
    return { ...next, purchasedAt: nowIso() }
  }
  if (next.status !== 'comprado') return { ...next, purchasedAt: undefined }
  return next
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

      addWish: (input) => {
        const id = newId()
        const wish = withStatusDates(undefined, { ...input, id, createdAt: nowIso() })
        set((s) => ({ wishes: [wish, ...s.wishes] }))
        return id
      },

      updateWish: (id, patch) =>
        set((s) => ({
          wishes: s.wishes.map((w) => (w.id === id ? withStatusDates(w, { ...w, ...patch }) : w)),
        })),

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

      addGoal: (input) => {
        const goal = withGoalDates(undefined, { ...input, id: newId(), createdAt: nowIso() })
        set((s) => ({ goals: [goal, ...s.goals] }))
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
          return {
            categories: [
              ...s.categories.filter((c) => c.id !== id),
              ...(hasFallback ? [] : [{ ...fallback }]),
            ],
            wishes: s.wishes.map((w) =>
              w.categoryId === id ? { ...w, categoryId: FALLBACK_CATEGORY_ID } : w,
            ),
          }
        }),

      assignSlot: (slotKey, wishId) => set((s) => ({ setup: { ...s.setup, [slotKey]: wishId } })),

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),

      importData: (data) => set({ ...data, isSample: false }),

      startEmpty: () =>
        set({
          categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
          wishes: [],
          goals: [],
          setup: {},
          isSample: false,
        }),

      loadSample: () => set({ ...createSeedData(), isSample: true }),
    }),
    {
      name: 'wishboard-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        categories: s.categories,
        wishes: s.wishes,
        goals: s.goals,
        setup: s.setup,
        theme: s.theme,
        language: s.language,
        isSample: s.isSample,
      }),
    },
  ),
)

/** Cualquier cambio del usuario hace que los datos dejen de ser "de ejemplo". */
useWishStore.subscribe((state, prev) => {
  if (!prev.isSample || !state.isSample) return
  const changed =
    state.wishes !== prev.wishes ||
    state.goals !== prev.goals ||
    state.categories !== prev.categories ||
    state.setup !== prev.setup
  if (changed) useWishStore.setState({ isSample: false })
})
