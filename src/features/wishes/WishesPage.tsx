import { Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Modal } from '../../components/Modal'
import { CategoryIcon, EmptyState, PageHeader } from '../../components/ui'
import { PRIORITY_WEIGHT } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import type { Priority, Wish, WishStatus } from '../../types'
import { SavingsForm } from './SavingsForm'
import { WishCard } from './WishCard'
import { WishForm } from './WishForm'

type SortKey = 'prioridad' | 'precio_asc' | 'precio_desc' | 'reciente' | 'progreso'

export function WishesPage() {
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
        title="Deseos"
        subtitle="Todo lo material que quieres conseguir."
        action={
          <button className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> Nuevo deseo
          </button>
        }
      />

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button className={chip(category === 'all')} onClick={() => setCategory('all')}>Todas</button>
        {categories.map((c) => (
          <button key={c.id} className={chip(category === c.id)} onClick={() => setCategory(c.id)}>
            <CategoryIcon icon={c.icon} size={14} />
            {c.name}
          </button>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filtrar por estado">
          <option value="activos">Pendientes (sin comprados)</option>
          <option value="all">Todos los estados</option>
          <option value="deseado">Solo deseados</option>
          <option value="ahorrando">Solo ahorrando</option>
          <option value="comprado">Solo comprados</option>
        </select>
        <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} aria-label="Filtrar por prioridad">
          <option value="all">Todas las prioridades</option>
          <option value="alta">Prioridad alta</option>
          <option value="media">Prioridad media</option>
          <option value="baja">Prioridad baja</option>
        </select>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Ordenar">
          <option value="prioridad">Ordenar por prioridad</option>
          <option value="progreso">Más cerca de lograrlo</option>
          <option value="precio_asc">Precio: menor a mayor</option>
          <option value="precio_desc">Precio: mayor a menor</option>
          <option value="reciente">Más recientes</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No hay deseos con estos filtros"
          text="Agrega algo que quieras conseguir o cambia los filtros."
          action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Nuevo deseo</button>}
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

      <Modal open={editing !== null} title={editing === 'new' ? 'Nuevo deseo' : 'Editar deseo'} onClose={() => setEditing(null)}>
        {editing !== null && (
          <WishForm
            wish={editing === 'new' ? undefined : editing}
            defaultCategoryId={category !== 'all' ? category : undefined}
            onDone={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal open={saving !== null} title={saving ? `Ahorro: ${saving.name}` : ''} onClose={() => setSaving(null)} size="sm">
        {saving && <SavingsForm wish={saving} onDone={() => setSaving(null)} />}
      </Modal>
    </>
  )
}
