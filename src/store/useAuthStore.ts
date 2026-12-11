import type { Session, User } from '@supabase/supabase-js'
import { create } from 'zustand'
import { startCloudSync, stopCloudSync } from '../lib/cloudSync'
import { authRedirectUrl, type Profile, supabase } from '../lib/supabase'
import { useAssistantStore } from './useAssistantStore'
import { emptyData, useWishStore } from './useWishStore'

export type SyncStatus = 'idle' | 'saving' | 'synced' | 'offline' | 'error'

type ProfilePatch = Partial<Pick<Profile, 'nickname' | 'avatar_url' | 'bio' | 'share_wishes' | 'share_owned' | 'share_goals' | 'share_savings'>>

interface AuthState {
  ready: boolean
  session: Session | null
  user: User | null
  profile: Profile | null
  fullName: string
  syncStatus: SyncStatus

  init: () => void
  signInWithProvider: (provider: 'google' | 'github') => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<void>
  loadProfile: () => Promise<void>
  updateProfile: (patch: ProfilePatch, fullName?: string) => Promise<void>
  setSyncStatus: (s: SyncStatus) => void
}

let initialized = false

export const useAuthStore = create<AuthState>()((set, get) => ({
  ready: !supabase,
  session: null,
  user: null,
  profile: null,
  fullName: '',
  syncStatus: 'idle',

  init: () => {
    if (!supabase || initialized) return
    initialized = true
    let currentUserId: string | null = null

    const handleSession = async (session: Session | null) => {
      const userId = session?.user.id ?? null
      set({ session, user: session?.user ?? null })
      if (userId === currentUserId) return
      currentUserId = userId
      if (userId) {
        await get().loadProfile()
        await startCloudSync(userId)
      } else {
        stopCloudSync()
        set({ profile: null, fullName: '', syncStatus: 'idle' })
      }
      set({ ready: true })
    }

    supabase.auth.getSession().then(({ data }) => {
      // limpia el ?code= que deja el login con Google/GitHub
      if (new URLSearchParams(window.location.search).has('code')) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`)
      }
      handleSession(data.session).finally(() => set({ ready: true }))
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      // fuera del callback para no bloquear el cliente de auth
      setTimeout(() => handleSession(session), 0)
    })
  },

  signInWithProvider: async (provider) => {
    if (!supabase) return
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: authRedirectUrl() } })
    if (error) throw error
  },

  signInWithEmail: async (email, password) => {
    if (!supabase) return
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  },

  signUpWithEmail: async (email, password) => {
    if (!supabase) return
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authRedirectUrl() } })
    if (error) throw error
    // Supabase devuelve un usuario sin identidades cuando el correo ya existe
    if (data.user && data.user.identities?.length === 0) throw new Error('user_already_exists')
  },

  signOut: async () => {
    if (!supabase) return
    await stopCloudSync(true)
    await supabase.auth.signOut()
    // los datos ya están en la nube: se limpia este navegador
    useWishStore.setState({ ...emptyData(), isSample: false, syncedUserId: null })
    useAssistantStore.getState().clearMessages()
    useAssistantStore.getState().clearMemories()
  },

  deleteAccount: async () => {
    const userId = get().user?.id
    if (!supabase || !userId) return
    await stopCloudSync(false)
    try {
      // fotos propias primero: Storage no permite borrarlas desde SQL
      const bucket = supabase.storage.from('media')
      const { data: files } = await bucket.list(userId, { limit: 1000 })
      if (files?.length) await bucket.remove(files.map((f) => `${userId}/${f.name}`))
      // borra el usuario; perfil, tablero, amistades y publicaciones caen en cascada
      const { error } = await supabase.rpc('delete_my_account')
      if (error) throw error
    } catch (err) {
      void startCloudSync(userId)
      throw err
    }
    await supabase.auth.signOut({ scope: 'local' })
    useWishStore.setState({ ...emptyData(), isSample: false, syncedUserId: null })
    useAssistantStore.getState().clearMessages()
    useAssistantStore.getState().clearMemories()
  },

  loadProfile: async () => {
    const userId = get().user?.id
    if (!supabase || !userId) return
    const [{ data: profile }, { data: priv }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('profile_private').select('full_name').eq('id', userId).maybeSingle(),
    ])
    set({ profile: (profile as Profile) ?? null, fullName: priv?.full_name ?? '' })
  },

  updateProfile: async (patch, fullName) => {
    const userId = get().user?.id
    if (!supabase || !userId) return
    if (Object.keys(patch).length) {
      const { data, error } = await supabase.from('profiles').update(patch).eq('id', userId).select().single()
      if (error) throw error
      set({ profile: data as Profile })
    }
    if (fullName !== undefined) {
      const { error } = await supabase.from('profile_private').update({ full_name: fullName }).eq('id', userId)
      if (error) throw error
      set({ fullName })
    }
  },

  setSyncStatus: (syncStatus) => set({ syncStatus }),
}))
