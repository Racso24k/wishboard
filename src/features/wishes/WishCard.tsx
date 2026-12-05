import { CheckCircle2, ExternalLink, Pencil, PiggyBank, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CategoryIcon, PriorityBadge, ProgressBar, StatusBadge } from '../../components/ui'
import { formatDate, formatPEN } from '../../lib/format'
import { canAfford, coveredAmount, wishProgress } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import type { Category, Wish } from '../../types'

interface Props {
  wish: Wish
  category?: Category
  onEdit: () => void
  onSavings: () => void
}

export function WishCard({ wish, category, onEdit, onSavings }: Props) {
  const deleteWish = useWishStore((s) => s.deleteWish)
  const updateWish = useWishStore((s) => s.updateWish)
  const [imgFailed, setImgFailed] = useState(false)
  const progress = wishProgress(wish)
  const bought = wish.status === 'comprado'

  return (
    <article className="card group flex flex-col overflow-hidden">
      <div className="relative flex h-40 items-center justify-center bg-zinc-100 dark:bg-zinc-800/50">
        {wish.imageUrl && !imgFailed ? (
          <img src={wish.imageUrl} alt={wish.name} className="h-full w-full object-contain p-3" onError={() => setImgFailed(true)} />
        ) : (
          <CategoryIcon icon={category?.icon ?? 'package'} size={44} className="text-zinc-400 dark:text-zinc-600" />
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <StatusBadge status={wish.status} />
          {!bought && <PriorityBadge priority={wish.priority} />}
        </div>
        {canAfford(wish) && (
          <span className="absolute right-3 bottom-3 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
            ¡Ya te alcanza!
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <CategoryIcon icon={category?.icon ?? 'package'} size={13} />
            {category?.name ?? 'Sin categoría'}
          </p>
          <h3 className="mt-1 leading-snug font-semibold">{wish.name}</h3>
          <p className="mt-1 text-lg font-semibold text-emerald-600 dark:text-emerald-400">{formatPEN(wish.price)}</p>
        </div>

        {bought ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Comprado el {formatDate(wish.purchasedAt)}</p>
        ) : (
          <div className="space-y-1.5">
            <ProgressBar value={progress} />
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>{formatPEN(coveredAmount(wish))} ahorrado</span>
              <span>{progress}%</span>
            </div>
          </div>
        )}

        {wish.notes && <p className="line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">{wish.notes}</p>}

        <div className="mt-auto flex items-center gap-1 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          {!bought && (
            <button className="btn-ghost px-2 py-1.5 text-xs" onClick={onSavings} title="Registrar ahorro">
              <PiggyBank size={15} /> Abonar
            </button>
          )}
          {!bought && (
            <button className="btn-ghost px-2 py-1.5 text-xs" onClick={() => updateWish(wish.id, { status: 'comprado' })} title="Marcar como comprado">
              <CheckCircle2 size={15} /> Comprado
            </button>
          )}
          <div className="ml-auto flex">
            {wish.link && (
              <a className="btn-ghost p-1.5" href={wish.link} target="_blank" rel="noreferrer" title="Abrir link">
                <ExternalLink size={15} />
              </a>
            )}
            <button className="btn-ghost p-1.5" onClick={onEdit} title="Editar">
              <Pencil size={15} />
            </button>
            <button
              className="btn-danger p-1.5"
              title="Eliminar"
              onClick={() => confirm(`¿Eliminar "${wish.name}"?`) && deleteWish(wish.id)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
