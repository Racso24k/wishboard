import { translate } from '../i18n'
import { useAssistantStore } from '../store/useAssistantStore'
import { useAuthStore } from '../store/useAuthStore'
import { emptyData, selectAppData, useWishStore } from '../store/useWishStore'
import type { AppData } from '../types'
import type { Json } from '../types/database'
import { supabase } from './supabase'

/**
 * Sincronización del tablero con Supabase (tabla boards, un documento JSON por usuario).
 *
 * - Al entrar: si la cuenta ya tiene datos se usan esos; si este navegador tenía datos
 *   propios nunca sincronizados, se pregunta cuáles conservar.
 * - Mientras hay sesión: cada cambio local se sube con un debounce de 1.2 s.
 * - Al volver a la pestaña: si la nube tiene algo más nuevo (otro dispositivo), se baja.
 * Estrategia "último en escribir gana": suficiente para un tablero personal.
 */

type CloudPayload = AppData & { memories?: ReturnType<typeof useAssistantStore.getState>['memories'] }

const DEBOUNCE_MS = 1200

let userId: string | null = null
let unsubscribers: (() => void)[] = []
let timer: ReturnType<typeof setTimeout> | null = null
let lastJson = ''
let lastRemoteUpdate = ''
let applying = false

const setStatus = (s: Parameters<ReturnType<typeof useAuthStore.getState>['setSyncStatus']>[0]) =>
  useAuthStore.getState().setSyncStatus(s)

function currentPayload(): CloudPayload {
  return { ...selectAppData(useWishStore.getState()), memories: useAssistantStore.getState().memories }
}

function hasContent(d: AppData) {
  return d.wishes.length + d.owned.length + d.goals.length > 0
}

function applyRemote(data: Partial<CloudPayload>) {
  applying = true
  const base = emptyData()
  useWishStore.setState({
    categories: data.categories?.length ? data.categories : base.categories,
    wishes: data.wishes ?? [],
    owned: data.owned ?? [],
    goals: data.goals ?? [],
    setup: data.setup ?? {},
    isSample: false,
  })
  useAssistantStore.setState({ memories: data.memories ?? [] })
  lastJson = JSON.stringify(currentPayload())
  applying = false
}

async function push(force = false) {
  if (!supabase || !userId) return
  const payload = currentPayload()
  const json = JSON.stringify(payload)
  if (!force && json === lastJson) return
  if (!navigator.onLine) {
    setStatus('offline')
    return
  }
  setStatus('saving')
  const { data, error } = await supabase
    .from('boards')
    .upsert({ user_id: userId, data: payload as unknown as NonNullable<Json> })
    .select('updated_at')
    .single()
  if (error) {
    setStatus('error')
    return
  }
  lastJson = json
  lastRemoteUpdate = data.updated_at
  setStatus('synced')
}

function schedulePush() {
  if (applying) return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    push()
  }, DEBOUNCE_MS)
}

async function pullIfNewer() {
  if (!supabase || !userId || timer) return
  const { data } = await supabase.from('boards').select('data, updated_at').eq('user_id', userId).maybeSingle()
  if (data && data.updated_at !== lastRemoteUpdate && JSON.stringify(data.data) !== lastJson) {
    applyRemote(data.data as unknown as CloudPayload)
    lastRemoteUpdate = data.updated_at
  }
}

export async function startCloudSync(uid: string) {
  if (!supabase) return
  await stopCloudSync()
  userId = uid
  setStatus('saving')

  const { data: row, error } = await supabase.from('boards').select('data, updated_at').eq('user_id', uid).maybeSingle()
  if (error) {
    setStatus('error')
    return
  }

  const local = useWishStore.getState()
  const localData = selectAppData(local)
  const remote = row?.data as unknown as CloudPayload | undefined
  const remoteHasData = !!remote && (hasContent({ ...emptyData(), ...remote }) || !!remote.categories?.length)
  const localIsOwn = !local.isSample && local.syncedUserId === null && hasContent(localData)

  if (remoteHasData) {
    let useRemote = true
    if (local.syncedUserId !== uid && localIsOwn) {
      useRemote = window.confirm(translate(local.language, 'account.sync.choose'))
    }
    if (useRemote) {
      applyRemote(remote)
      lastRemoteUpdate = row!.updated_at
    } else {
      await push(true)
    }
  } else {
    // cuenta nueva: los ejemplos o los datos de otra cuenta no se suben
    if (local.isSample || (local.syncedUserId && local.syncedUserId !== uid)) {
      useWishStore.getState().startEmpty()
    }
    await push(true)
  }

  useWishStore.getState().setSyncedUser(uid)
  setStatus('synced')

  unsubscribers = [
    useWishStore.subscribe((s, prev) => {
      if (s.wishes !== prev.wishes || s.owned !== prev.owned || s.goals !== prev.goals || s.categories !== prev.categories || s.setup !== prev.setup) {
        schedulePush()
      }
    }),
    useAssistantStore.subscribe((s, prev) => {
      if (s.memories !== prev.memories) schedulePush()
    }),
  ]
  const onFocus = () => pullIfNewer()
  const onOnline = () => push()
  window.addEventListener('focus', onFocus)
  window.addEventListener('online', onOnline)
  unsubscribers.push(
    () => window.removeEventListener('focus', onFocus),
    () => window.removeEventListener('online', onOnline),
  )
}

/** Detiene la sincronización; con flush=true sube antes lo pendiente. */
export async function stopCloudSync(flush = false) {
  if (timer) {
    clearTimeout(timer)
    timer = null
    if (flush) await push()
  }
  unsubscribers.forEach((u) => u())
  unsubscribers = []
  userId = null
  lastJson = ''
  lastRemoteUpdate = ''
}
