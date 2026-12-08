import { Check, LoaderCircle, Newspaper, Search, UserMinus, UserPlus, Users, X } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { EmptyState, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { cloudEnabled, type PublicProfile } from '../../lib/supabase'
import { useAuthStore } from '../../store/useAuthStore'
import {
  acceptFriendRequest,
  deleteFriendship,
  type FriendshipView,
  listFriendships,
  listPosts,
  type PostView,
  searchProfiles,
  sendFriendRequest,
} from './api'
import { PostCard, PostComposer } from './Posts'

type Tab = 'feed' | 'friends' | 'search'

/** Muestra un aviso si no hay sesión o perfil completo. */
export function CommunityGate({ children }: { children: ReactNode }) {
  const { t } = useT()
  const { ready, user, profile } = useAuthStore()
  if (!cloudEnabled) return <p className="card p-5 text-sm text-zinc-500">{t('account.notConfigured')}</p>
  if (!ready) return <LoaderCircle className="mx-auto animate-spin text-zinc-400" />
  if (!user || !profile?.nickname) {
    return (
      <EmptyState
        icon={Users}
        title={!user ? t('community.needLogin') : t('community.needProfile')}
        action={<Link to="/cuenta" className="btn-primary">{t('community.goToAccount')}</Link>}
      />
    )
  }
  return <>{children}</>
}

function PersonRow({ person, children }: { person: PublicProfile; children?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Link to={`/comunidad/${person.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar url={person.avatar_url} name={person.nickname} size={42} />
        <div className="min-w-0">
          <p className="truncate font-medium">@{person.nickname}</p>
          {person.bio && <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{person.bio}</p>}
        </div>
      </Link>
      <div className="flex shrink-0 gap-1.5">{children}</div>
    </li>
  )
}

function Feed() {
  const { t } = useT()
  const [posts, setPosts] = useState<PostView[] | null>(null)
  const load = useCallback(() => {
    listPosts().then(setPosts).catch(() => setPosts([]))
  }, [])
  useEffect(load, [load])

  return (
    <div className="mx-auto max-w-2xl">
      <PostComposer onPosted={load} />
      {posts === null ? (
        <LoaderCircle className="mx-auto animate-spin text-zinc-400" />
      ) : posts.length === 0 ? (
        <EmptyState icon={Newspaper} title={t('community.emptyFeed')} />
      ) : (
        <div className="grid gap-4">
          {posts.map((p) => <PostCard key={p.id} post={p} onDeleted={load} />)}
        </div>
      )}
    </div>
  )
}

function Friends({ items, reload }: { items: FriendshipView[]; reload: () => void }) {
  const { t } = useT()
  const incoming = items.filter((f) => f.status === 'pending' && f.incoming)
  const sent = items.filter((f) => f.status === 'pending' && !f.incoming)
  const friends = items.filter((f) => f.status === 'accepted')
  const run = (fn: () => Promise<void>) => fn().then(reload)

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      {incoming.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-1 font-semibold">{t('community.requestsTitle')}</h2>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {incoming.map((f) => (
              <PersonRow key={f.id} person={f.other}>
                <button className="btn-primary px-2.5 py-1.5 text-xs" onClick={() => run(() => acceptFriendRequest(f.id))}><Check size={14} /> {t('community.accept')}</button>
                <button className="btn-ghost px-2.5 py-1.5 text-xs" onClick={() => run(() => deleteFriendship(f.id))}><X size={14} /> {t('community.reject')}</button>
              </PersonRow>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-4">
        <h2 className="mb-1 font-semibold">{t('community.friendsTitle', { n: friends.length })}</h2>
        {friends.length === 0 ? (
          <p className="py-4 text-sm text-zinc-500">{t('community.noFriends')}</p>
        ) : (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {friends.map((f) => (
              <PersonRow key={f.id} person={f.other}>
                <button
                  className="btn-ghost p-2 text-zinc-500"
                  title={t('community.remove')}
                  onClick={() => confirm(t('community.confirmRemove', { name: `@${f.other.nickname}` })) && run(() => deleteFriendship(f.id))}
                >
                  <UserMinus size={16} />
                </button>
              </PersonRow>
            ))}
          </ul>
        )}
      </section>

      {sent.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-1 font-semibold">{t('community.sentTitle')}</h2>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {sent.map((f) => (
              <PersonRow key={f.id} person={f.other}>
                <button className="btn-ghost px-2.5 py-1.5 text-xs" onClick={() => run(() => deleteFriendship(f.id))}>{t('community.cancel')}</button>
              </PersonRow>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function SearchPeople({ items, reload }: { items: FriendshipView[]; reload: () => void }) {
  const { t } = useT()
  const myId = useAuthStore((s) => s.user!.id)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PublicProfile[] | null>(null)

  const searching = query.trim().length >= 2
  useEffect(() => {
    if (!searching) return
    const id = setTimeout(() => searchProfiles(query, myId).then(setResults).catch(() => setResults([])), 300)
    return () => clearTimeout(id)
  }, [query, myId, searching])

  const relation = (id: string) => items.find((f) => f.other.id === id)

  return (
    <div className="mx-auto max-w-2xl">
      <div className="relative mb-4">
        <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
        <input className="input pl-9" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('community.searchPlaceholder')} />
      </div>
      {searching && results !== null && (
        <section className="card p-4">
          {results.length === 0 ? (
            <p className="py-4 text-sm text-zinc-500">{t('community.noResults')}</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {results.map((p) => {
                const rel = relation(p.id)
                return (
                  <PersonRow key={p.id} person={p}>
                    {!rel ? (
                      <button className="btn-primary px-2.5 py-1.5 text-xs" onClick={() => sendFriendRequest(myId, p.id).then(reload)}>
                        <UserPlus size={14} /> {t('community.addFriend')}
                      </button>
                    ) : rel.status === 'accepted' ? (
                      <Link to={`/comunidad/${p.id}`} className="btn-ghost px-2.5 py-1.5 text-xs">{t('community.viewProfile')}</Link>
                    ) : rel.incoming ? (
                      <button className="btn-primary px-2.5 py-1.5 text-xs" onClick={() => acceptFriendRequest(rel.id).then(reload)}>
                        <Check size={14} /> {t('community.accept')}
                      </button>
                    ) : (
                      <span className="px-2 text-xs text-zinc-500">{t('community.requested')}</span>
                    )}
                  </PersonRow>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

export function CommunityPage() {
  const { t } = useT()
  const myId = useAuthStore((s) => s.user?.id)
  const nickname = useAuthStore((s) => s.profile?.nickname)
  const [tab, setTab] = useState<Tab>('feed')
  const [items, setItems] = useState<FriendshipView[]>([])

  const reload = useCallback(() => {
    if (myId && nickname) listFriendships(myId).then(setItems).catch(() => setItems([]))
  }, [myId, nickname])
  useEffect(reload, [reload])

  const pending = items.filter((f) => f.status === 'pending' && f.incoming).length
  const tabs: { key: Tab; icon: typeof Users }[] = [
    { key: 'feed', icon: Newspaper },
    { key: 'friends', icon: Users },
    { key: 'search', icon: Search },
  ]

  return (
    <>
      <PageHeader title={t('community.title')} subtitle={t('community.subtitle')} />
      <CommunityGate>
        <div className="mx-auto mb-6 flex max-w-2xl gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
          {tabs.map(({ key, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                tab === key ? 'bg-white shadow-sm dark:bg-zinc-800' : 'text-zinc-500'
              }`}
            >
              <Icon size={16} /> {t(`community.tabs.${key}`)}
              {key === 'friends' && pending > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 text-[10px] leading-4 text-white">{pending}</span>
              )}
            </button>
          ))}
        </div>
        {tab === 'feed' && <Feed />}
        {tab === 'friends' && <Friends items={items} reload={reload} />}
        {tab === 'search' && <SearchPeople items={items} reload={reload} />}
      </CommunityGate>
    </>
  )
}
