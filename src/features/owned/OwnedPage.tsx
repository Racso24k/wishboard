import { Gift, Heart, Package, Pencil, Plus, Sparkles, Trash2, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../../components/Modal'
import { CategoryIcon, EmptyState, PageHeader, StatCard } from '../../components/ui'
import { useT } from '../../i18n'
import { formatPEN } from '../../lib/format'
import { ownedForText, ownedTotals, purchaseLabel } from '../../lib/owned'
import { useWishStore } from '../../store/useWishStore'
import type { Category, OwnedItem } from '../../types'
import { OwnedForm } from './OwnedForm'

type Sort = 'recent' | 'old' | 'price'
const sortKey = (o: OwnedItem) => o.purchaseYear * 12 + o.purchaseMonth

function OwnedCard({ item, category, onEdit }: { item: OwnedItem; category?: Category; onEdit: () => void }) {
  const { t, list, lang } = useT()
  const deleteOwned = useWishStore((s) => s.deleteOwned)
  const [imgFailed, setImgFailed] = useState(false)
  const diff = item.currentValue !== undefined && item.price > 0 ? Math.round(((item.currentValue - item.price) / item.price) * 100) : null

  return (
    <article className="card flex gap-3 p-3">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800/60">
        {item.imageUrl && !imgFailed ? (
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain p-1" onError={() => setImgFailed(true)} />
        ) : (
          <CategoryIcon icon={category?.icon ?? 'package'} size={30} className="text-zinc-400 dark:text-zinc-500" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="leading-snug font-semibold">{item.name}</h3>
          <div className="-mt-1 -mr-1 flex shrink-0">
            <button className="btn-ghost p-1.5" onClick={onEdit} title={t('common.edit')}><Pencil size={14} /></button>
            <button className="btn-danger p-1.5" title={t('common.delete')} onClick={() => confirm(t('owned.confirmDelete', { name: item.name })) && deleteOwned(item.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {purchaseLabel(item, list('months'))} · {t('owned.ownedFor', { t: ownedForText(item, lang) })}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-sm"><span className="text-zinc-500 dark:text-zinc-400">{t('owned.paid')} </span><strong>{formatPEN(item.price)}</strong></span>
          {item.currentValue !== undefined && (
            <span className="flex items-center gap-1 text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">{t('owned.worth')} </span>
              <strong>{formatPEN(item.currentValue)}</strong>
              {diff !== null && diff !== 0 && (
                <span className={`flex items-center text-xs ${diff > 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {diff > 0 ? '+' : ''}{diff}%
                </span>
              )}
            </span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {item.acquisition === 'propio' ? <Wallet size={11} /> : item.acquisition === 'regalo' ? <Gift size={11} /> : <Heart size={11} />}
            {t(`acquisition.${item.acquisition}`)}
          </span>
          {item.fromWishId && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
              <Sparkles size={11} /> {t('owned.fromWish')}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export function OwnedPage() {
  const { t } = useT()
  const owned = useWishStore((s) => s.owned)
  const categories = useWishStore((s) => s.categories)
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [editing, setEditing] = useState<OwnedItem | 'new' | null>(null)

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const totals = ownedTotals(owned)
  const usedCategories = categories.filter((c) => owned.some((o) => o.categoryId === c.id))

  const visible = useMemo(() => {
    const filtered = owned.filter((o) => category === 'all' || o.categoryId === category)
    return filtered.sort((a, b) => (sort === 'price' ? b.price - a.price : sort === 'old' ? sortKey(a) - sortKey(b) : sortKey(b) - sortKey(a)))
  }, [owned, category, sort])

  // agrupado por año (salvo cuando se ordena por precio)
  const groups = useMemo(() => {
    if (sort === 'price') return [{ year: null as number | null, items: visible }]
    const map = new Map<number, OwnedItem[]>()
    visible.forEach((o) => map.set(o.purchaseYear, [...(map.get(o.purchaseYear) ?? []), o]))
    return [...map.entries()].map(([year, items]) => ({ year: year as number | null, items }))
  }, [visible, sort])

  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
      active ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400'
    }`

  return (
    <>
      <PageHeader
        title={t('owned.title')}
        subtitle={t('owned.subtitle')}
        action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('owned.new')}</button>}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('owned.invested')} value={formatPEN(totals.invested)} hint={t('owned.investedHint', { n: totals.count })} icon={Wallet} />
        <StatCard label={t('owned.currentValue')} value={formatPEN(totals.current)} hint={t('owned.currentValueHint')} icon={TrendingUp} accent="text-sky-500" />
        <StatCard label={t('owned.ownMoney')} value={formatPEN(totals.ownMoney)} icon={Sparkles} accent="text-amber-500" />
        <StatCard label={t('owned.count')} value={String(totals.count)} icon={Package} accent="text-violet-500" />
      </div>

      {totals.count > 0 && (
        <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-sky-500/10 p-4 text-sm font-medium text-emerald-800 dark:text-emerald-200">
          {t('owned.pride', { n: totals.count, amount: formatPEN(totals.invested) })}
        </div>
      )}

      {owned.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <button className={chip(category === 'all')} onClick={() => setCategory('all')}>{t('common.all')}</button>
            {usedCategories.map((c) => (
              <button key={c.id} className={chip(category === c.id)} onClick={() => setCategory(c.id)}>
                <CategoryIcon icon={c.icon} size={14} /> {c.name}
              </button>
            ))}
          </div>
          <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label={t('wishes.sort')}>
            <option value="recent">{t('owned.sortRecent')}</option>
            <option value="old">{t('owned.sortOld')}</option>
            <option value="price">{t('owned.sortPrice')}</option>
          </select>
        </div>
      )}

      {owned.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t('owned.emptyTitle')}
          text={t('owned.emptyText')}
          action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('owned.new')}</button>}
        />
      ) : (
        groups.map((g) => (
          <section key={g.year ?? 'all'} className="mb-8">
            {g.year !== null && (
              <div className="mb-3 flex items-baseline justify-between border-b border-zinc-200 pb-2 dark:border-zinc-800">
                <h2 className="text-lg font-semibold">{g.year}</h2>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {t('owned.yearTotal', { n: g.items.length, amount: formatPEN(g.items.reduce((s, i) => s + i.price, 0)) })}
                </span>
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              {g.items.map((o) => (
                <OwnedCard key={o.id} item={o} category={categoryMap.get(o.categoryId)} onEdit={() => setEditing(o)} />
              ))}
            </div>
          </section>
        ))
      )}

      <Modal open={editing !== null} title={editing === 'new' ? t('owned.new') : t('owned.edit')} onClose={() => setEditing(null)}>
        {editing !== null && <OwnedForm item={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  )
}
