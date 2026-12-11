import { type Friendship, type Post, type PublicProfile, supabase, uploadImage } from '../../lib/supabase'
import type { Category, Goal, OwnedItem, Wish } from '../../types'

/** Acceso a datos de la comunidad. Toda la seguridad la imponen las políticas RLS. */

const PROFILE_FIELDS = 'id, nickname, avatar_url, bio'

function client() {
  if (!supabase) throw new Error('cloud disabled')
  return supabase
}

export async function getProfiles(ids: string[]): Promise<Map<string, PublicProfile>> {
  const unique = [...new Set(ids)]
  if (!unique.length) return new Map()
  const { data, error } = await client().from('profiles').select(PROFILE_FIELDS).in('id', unique)
  if (error) throw error
  return new Map((data as PublicProfile[]).map((p) => [p.id, p]))
}

export async function searchProfiles(query: string, myId: string): Promise<PublicProfile[]> {
  const q = query.trim().replace(/[%_,]/g, '')
  if (q.length < 2) return []
  const { data, error } = await client()
    .from('profiles')
    .select(PROFILE_FIELDS)
    .ilike('nickname', `%${q}%`)
    .neq('id', myId)
    .not('nickname', 'is', null)
    .order('nickname')
    .limit(20)
  if (error) throw error
  return data as PublicProfile[]
}

export interface FriendshipView extends Friendship {
  other: PublicProfile
  incoming: boolean
}

export async function listFriendships(myId: string): Promise<FriendshipView[]> {
  const { data, error } = await client().from('friendships').select('*').order('created_at', { ascending: false })
  if (error) throw error
  const rows = data as Friendship[]
  const profiles = await getProfiles(rows.map((r) => (r.requester === myId ? r.addressee : r.requester)))
  return rows
    .map((r) => {
      const otherId = r.requester === myId ? r.addressee : r.requester
      return { ...r, incoming: r.addressee === myId, other: profiles.get(otherId) ?? { id: otherId, nickname: '?', avatar_url: null, bio: null } }
    })
}

export async function sendFriendRequest(myId: string, to: string) {
  const { error } = await client().from('friendships').insert({ requester: myId, addressee: to })
  if (error) throw error
}

export async function acceptFriendRequest(id: number) {
  const { error } = await client().from('friendships').update({ status: 'accepted' }).eq('id', id)
  if (error) throw error
}

export async function deleteFriendship(id: number) {
  const { error } = await client().from('friendships').delete().eq('id', id)
  if (error) throw error
}

export interface PostView extends Post {
  author: PublicProfile
}

export async function listPosts(userId?: string): Promise<PostView[]> {
  let query = client().from('posts').select('*').order('created_at', { ascending: false }).limit(60)
  if (userId) query = query.eq('user_id', userId)
  const { data, error } = await query
  if (error) throw error
  const posts = data as Post[]
  const profiles = await getProfiles(posts.map((p) => p.user_id))
  return posts.map((p) => ({ ...p, author: profiles.get(p.user_id) ?? { id: p.user_id, nickname: '?', avatar_url: null, bio: null } }))
}

export async function createPost(myId: string, body: string, image?: File) {
  const image_url = image ? await uploadImage(myId, image, 'post', 1280) : null
  const { error } = await client().from('posts').insert({ user_id: myId, body, image_url })
  if (error) throw error
}

export async function deletePost(post: Post) {
  const { error } = await client().from('posts').delete().eq('id', post.id)
  if (error) throw error
  // borra también la imagen si está en nuestro bucket
  const marker = '/storage/v1/object/public/media/'
  if (post.image_url?.includes(marker)) {
    await client().storage.from('media').remove([post.image_url.split(marker)[1]])
  }
}

export interface FriendBoard {
  categories: Category[]
  shares: { wishes: boolean; owned: boolean; goals: boolean; savings: boolean }
  wishes?: Wish[]
  owned?: OwnedItem[]
  goals?: Goal[]
}

export async function getFriendBoard(target: string): Promise<FriendBoard> {
  const { data, error } = await client().rpc('get_friend_board', { target })
  if (error) throw error
  // JSON armado por get_friend_board en el backend (solo lo que el amigo comparte)
  return data as unknown as FriendBoard
}
