import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { newId } from '../lib/format'

export type MascotColor = 'naranja' | 'gris' | 'negro' | 'crema'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'error'
  text: string
  createdAt: string
  /** cambios que hizo el asistente en esta respuesta (texto ya traducido) */
  actions?: string[]
}

export interface Memory {
  id: string
  text: string
  createdAt: string
}

export const DEFAULT_MODEL = 'gemini-flash-latest'
const MAX_MESSAGES = 120

interface AssistantState {
  apiKey: string
  model: string
  mascotName: string
  mascotColor: MascotColor
  voiceReplies: boolean
  messages: ChatMessage[]
  memories: Memory[]

  setConfig: (patch: Partial<Pick<AssistantState, 'apiKey' | 'model' | 'mascotName' | 'mascotColor' | 'voiceReplies'>>) => void
  addMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => string
  clearMessages: () => void
  addMemory: (text: string) => Memory
  deleteMemory: (id: string) => Memory | undefined
  clearMemories: () => void
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set, get) => ({
      apiKey: '',
      model: DEFAULT_MODEL,
      mascotName: 'Michi',
      mascotColor: 'naranja',
      voiceReplies: false,
      messages: [],
      memories: [],

      setConfig: (patch) => set(patch),

      addMessage: (msg) => {
        const id = newId()
        set((s) => ({
          messages: [...s.messages, { ...msg, id, createdAt: new Date().toISOString() }].slice(-MAX_MESSAGES),
        }))
        return id
      },

      clearMessages: () => set({ messages: [] }),

      addMemory: (text) => {
        const memory = { id: newId().slice(0, 8), text: text.trim(), createdAt: new Date().toISOString() }
        set((s) => ({ memories: [...s.memories, memory] }))
        return memory
      },

      deleteMemory: (id) => {
        const memory = get().memories.find((m) => m.id === id)
        set((s) => ({ memories: s.memories.filter((m) => m.id !== id) }))
        return memory
      },

      clearMemories: () => set({ memories: [] }),
    }),
    {
      name: 'wishboard-assistant',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
