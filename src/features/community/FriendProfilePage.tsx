import { ArrowLeft, LoaderCircle, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { CategoryIcon, GoalStatusBadge, PriorityBadge, ProgressBar } from '../../components/ui'
import { useT } from '../../i18n'
import { formatPEN } from '../../lib/format'
import { ownedForText, ownedTotals, purchaseLabel } from '../../lib/owned'
import type { PublicProfile } from '../../lib/supabase'
import { goalProgress } from '../../lib/wish'
import type { Category } from '../../types'
import { type FriendBoard, getFriendBoard, getProfiles, listPosts, type PostView } from './api'
import { CommunityGate } from './CommunityPage'
import { PostCard } from './Posts'

type Section = 'wishes' | 'owned' | 'goals' | 'posts'

function Locked({ name }: { name: string }) {
  const { t } = useT()
  return (
    <p className="card flex items-center gap-2 p-5 text-sm text-zinc-500">
      <Lock size={16} /> {t('community.nothingShared', { name })}
    </p>
  )
}

function FriendContent({ id }: { id: string }) {
  const { t, list, lang } = useT()
  const [person, setPerson] = useState<PublicProfile | null>(null)
  const [board, setBoard] = useState<FriendBoard | null>(null)
  const [posts, setPosts] = useState<PostView[]>([])
  const [error, setError] = useState(false)
  const [section, setSection] = useState<Section>('wishes')

  useEffect(() => {
    Promise.all([getProfiles([id]), getFriendBoard(id), listPosts(id)])
      .then(([profiles, b, p]) => {
        setPerson(profiles.get(id) ?? null)
        setBoard(b)
        setPosts(p)
      })
      .catch(() => setError(true))
  }, [id])

  if (error) return <p className="card p-5 text-sm text-zinc-500">{t('community.notFriends')}</p>
  if (!board || !person) return <LoaderCircle className="mx-auto animate-spin text-zinc-400" />

  const name = `@${person.nickname}`
  const cats = new Map<string, Category>(board.categories.map((c) => [c.id, c]))
  const wishes = (board.wishes ?? []).filter((w) => w.status !== 'comprado')
  const owned = board.owned ?? []
  const sections: { key: Section; label: string; count?: number }[] = [
    { key: 'wishes', label: t('community.friendWishes'), count: board.shares.wishes ? wishes.length : undefined },
    { key: 'owned', label: t('community.friendOwned'), count: board.shares.owned ? owned.length : undefined },
    { key: 'goals', label: t('community.friendGoals'), count: board.shares.goals ? board.goals?.length : undefined },
    { key: 'posts', label: t('community.friendPosts'), count: posts.length },
  ]

  return (
    <>
      <div className="card mb-6 flex items-center gap-4 p-5">
        <Avatar url={person.avatar_url} name={person.nickname} size={72} />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold">{name}</h1>
          {person.bio && <p className="text-sm text-zinc-500 dark:text-zinc-400">{person.bio}</p>}
          {board.shares.owned && (
            <p className="mt-1 text-xs text-zinc-500">{t('owned.investedHint', { n: owned.length })} · {formatPEN(ownedTotals(owned).invested)}</p>
          )}
        </div>
      </div>

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {sections.map((s) => (
          <button
            key={s.key}
            onClick={() => setSection(s.key)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${
              section === s.key ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400'
            }`}
          >
            {s.label}{s.count !== undefined ? ` (${s.count})` : ''}
          </button>
        ))}
      </div>

      {section === 'wishes' &&
        (!board.shares.wishes ? <Locked name={name} /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {wishes.map((w) => (
              <div key={w.id} className="card flex flex-col gap-2 p-4">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <CategoryIcon icon={cats.get(w.categoryId)?.icon ?? 'package'} size={13} /> {cats.get(w.categoryId)?.name}
                </div>
                {w.imageUrl && <img src={w.imageUrl} alt="" className="h-28 w-full rounded-lg object-contain" />}
                <p className="font-semibold">{w.name}</p>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-600 dark:text-emerald-400">{formatPEN(w.price)}</span>
                  <PriorityBadge priority={w.priority} />
                </div>
                {board.shares.savings && w.saved !== undefined && w.price > 0 && (
                  <ProgressBar value={Math.min(100, Math.round((w.saved / w.price) * 100))} />
                )}
              </div>
            ))}
          </div>
        ))}

      {section === 'owned' &&
        (!board.shares.owned ? <Locked name={name} /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {owned.map((o) => (
              <div key={o.id} className="card flex items-center gap-3 p-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800/60">
                  {o.imageUrl ? <img src={o.imageUrl} alt="" className="h-full w-full object-contain p-1" /> : <CategoryIcon icon={cats.get(o.categoryId)?.icon ?? 'package'} className="text-zinc-400" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{o.name}</p>
                  <p className="text-xs text-zinc-500">{purchaseLabel(o, list('months'))} · {ownedForText(o, lang)}</p>
                  <p className="text-sm">{formatPEN(o.price)}</p>
                </div>
              </div>
            ))}
          </div>
        ))}

      {section === 'goals' &&
        (!board.shares.goals ? <Locked name={name} /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {(board.goals ?? []).map((g) => (
              <div key={g.id} className="card space-y-2 p-4">
                <GoalStatusBadge status={g.status} />
                <p className="font-semibold">{g.title}</p>
                <ProgressBar value={goalProgress(g)} tone="sky" />
              </div>
            ))}
          </div>
        ))}

      {section === 'posts' && (
        <div className="mx-auto grid max-w-2xl gap-4">
          {posts.length === 0 ? <p className="text-sm text-zinc-500">{t('community.emptyFeed')}</p> : posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </>
  )
}

export function FriendProfilePage() {
  const { t } = useT()
  const { id } = useParams()
  return (
    <>
      <Link to="/comunidad" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200">
        <ArrowLeft size={16} /> {t('community.back')}
      </Link>
      <CommunityGate>{id && <FriendContent key={id} id={id} />}</CommunityGate>
    </>
  )
}
