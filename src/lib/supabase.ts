import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/**
 * Cliente de Supabase. Si no hay variables de entorno la app funciona en modo
 * solo local (sin cuentas ni comunidad).
 *
 * flowType 'pkce': el proveedor vuelve con ?code= en la query, que convive bien
 * con el HashRouter (#/ruta) y GitHub Pages.
 */
export const supabase: SupabaseClient<Database> | null =
  url && key
    ? createClient<Database>(url, key, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'wishboard-auth',
        },
      })
    : null

export const cloudEnabled = supabase !== null

/** URL a la que vuelven Google/GitHub tras el login: la raíz de la app, sin hash. */
export function authRedirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`
}

// Tipos de las tablas generados desde el esquema del backend (wishboard-backend/types/database.ts).
// Se actualizan con `npm run types:sync`; si cambia una tabla, el build avisa dónde.
type Tables = Database['public']['Tables']

export type Profile = Omit<Tables['profiles']['Row'], 'created_at' | 'updated_at'>
export type PublicProfile = Pick<Profile, 'id' | 'nickname' | 'avatar_url' | 'bio'>
export type Friendship = Tables['friendships']['Row']
export type Post = Tables['posts']['Row']

/** Reduce y comprime una imagen antes de subirla (ahorra almacenamiento y datos). */
export async function resizeImage(file: File, maxSize: number): Promise<Blob> {
  if (file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('resize failed'))), 'image/webp', 0.85),
  )
}

/** Sube una imagen a la carpeta del usuario en el bucket "media" y devuelve su URL pública. */
export async function uploadImage(userId: string, file: File, prefix: string, maxSize: number): Promise<string> {
  if (!supabase) throw new Error('cloud disabled')
  const blob = await resizeImage(file, maxSize)
  const ext = blob.type === 'image/gif' ? 'gif' : 'webp'
  const path = `${userId}/${prefix}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: blob.type, upsert: false })
  if (error) throw error
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}
