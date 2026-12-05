import { Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Modal } from '../../components/Modal'
import { CategoryIcon, EmptyState, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { PRIORITY_WEIGHT } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import type { Priority, Wish, WishStatus } from '../../types'
import { SavingsForm } from './SavingsForm'
import { WishCard } from './WishCard'
import { WishForm } from './WishForm'

type SortKey = 'prioridad' | 'precio_asc' | 'precio_desc' | 'reciente' | 'progreso'

export function WishesPage() {
  const { t } = useT()
  const wishes = useWishStore((s) => s.wishes)
  const categories = useWishStore((s) => s.categories)
  const [params, setParams] = useSearchParams()
  const category = params.get('cat') ?? 'all'

  const [status, setStatus] = useState<WishStatus | 'activos' | 'all'>('activos')
  const [priority, setPriority] = useState<Priority | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('prioridad')
  const [editing, setEditing] = useState<Wish | 'new' | null>(null)
  const [saving, setSaving] = useState<Wish | null>(null)

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])

  const visible = useMemo(() => {
    const list = wishes.filter((w) => {
      if (category !== 'all' && w.categoryId !== category) return false
      if (status === 'activos' && w.status === 'comprado') return false
      if (status !== 'activos' && status !== 'all' && w.status !== status) return false
      if (priority !== 'all' && w.priority !== priority) return false
      return true
    })
    const progress = (w: Wish) => (w.price > 0 ? w.saved / w.price : 0)
    return list.sort((a, b) => {
      switch (sort) {
        case 'precio_asc':
          return a.price - b.price
        case 'precio_desc':
          return b.price - a.price
        case 'reciente':
          return b.createdAt.localeCompare(a.createdAt)
        case 'progreso':
          return progress(b) - progress(a)
        default:
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || progress(b) - progress(a)
      }
    })
  }, [wishes, category, status, priority, sort])

  const setCategory = (id: string) => {
    if (id === 'all') params.delete('cat')
    else params.set('cat', id)
    setParams(params, { replace: true })
  }

  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
      active
        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
        : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400'
    }`

  return (
    <>
      <PageHeader
        title={t('wishes.title')}
        subtitle={t('wishes.subtitle')}
        action={
          <button className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> {t('wishes.new')}
          </button>
        }
      />

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button className={chip(category === 'all')} onClick={() => setCategory('all')}>{t('common.all')}</button>
        {categories.map((c) => (
          <button key={c.id} className={chip(category === c.id)} onClick={() => setCategory(c.id)}>
            <CategoryIcon icon={c.icon} size={14} />
            {c.name}
          </button>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label={t('wishes.filterStatus')}>
          <option value="activos">{t('wishes.statusActive')}</option>
          <option value="all">{t('wishes.statusAll')}</option>
          <option value="deseado">{t('wishes.statusOnly.deseado')}</option>
          <option value="ahorrando">{t('wishes.statusOnly.ahorrando')}</option>
          <option value="comprado">{t('wishes.statusOnly.comprado')}</option>
        </select>
        <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} aria-label={t('wishes.filterPriority')}>
          <option value="all">{t('wishes.priorityAll')}</option>
          <option value="alta">{t('priorityBadge.alta')}</option>
          <option value="media">{t('priorityBadge.media')}</option>
          <option value="baja">{t('priorityBadge.baja')}</option>
        </select>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label={t('wishes.sort')}>
          {(['prioridad', 'progreso', 'precio_asc', 'precio_desc', 'reciente'] as SortKey[]).map((k) => (
            <option key={k} value={k}>{t(`wishes.sortBy.${k}`)}</option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Star}
          title={t('wishes.emptyTitle')}
          text={t('wishes.emptyText')}
          action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('wishes.new')}</button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((w) => (
            <WishCard
              key={w.id}
              wish={w}
              category={categoryMap.get(w.categoryId)}
              onEdit={() => setEditing(w)}
              onSavings={() => setSaving(w)}
            />
          ))}
        </div>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? t('wishes.new') : t('wishes.edit')} onClose={() => setEditing(null)}>
        {editing !== null && (
          <WishForm
            wish={editing === 'new' ? undefined : editing}
            defaultCategoryId={category !== 'all' ? category : undefined}
            onDone={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal open={saving !== null} title={saving ? t('wishes.savingsTitle', { name: saving.name }) : ''} onClose={() => setSaving(null)} size="sm">
        {saving && <SavingsForm wish={saving} onDone={() => setSaving(null)} />}
      </Modal>
    </>
  )
}
