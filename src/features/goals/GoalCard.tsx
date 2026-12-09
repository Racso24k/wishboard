import { CalendarDays, Pencil, Trash2 } from 'lucide-react'
import { GoalStatusBadge, ProgressBar } from '../../components/ui'
import { useT } from '../../i18n'
import { formatDate } from '../../lib/format'
import { goalProgress } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import type { Goal } from '../../types'

export function GoalCard({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const { t, locale } = useT()
  const toggleMilestone = useWishStore((s) => s.toggleMilestone)
  const deleteGoal = useWishStore((s) => s.deleteGoal)
  const progress = goalProgress(goal)

  return (
    <article className="card flex flex-col gap-4 overflow-hidden p-5">
      {goal.imageUrl && (
        <img
          src={goal.imageUrl}
          alt=""
          title={goal.imageCredit}
          className="-mx-5 -mt-5 h-36 w-[calc(100%+2.5rem)] max-w-none object-cover"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      )}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <GoalStatusBadge status={goal.status} />
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{t(`goalType.${goal.type}`)}</span>
          </div>
          <h3 className="text-lg leading-snug font-semibold">{goal.title}</h3>
          {goal.description && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{goal.description}</p>}
        </div>
        <div className="flex shrink-0">
          <button className="btn-ghost p-1.5" onClick={onEdit} title={t('common.edit')}><Pencil size={15} /></button>
          <button className="btn-danger p-1.5" title={t('common.delete')} onClick={() => confirm(t('goals.confirmDelete', { name: goal.title })) && deleteGoal(goal.id)}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <ProgressBar value={progress} tone="sky" />
        <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1">
            {goal.targetDate && (
              <>
                <CalendarDays size={13} /> {t('goals.target', { date: formatDate(goal.targetDate, locale) })}
              </>
            )}
          </span>
          <span>{progress}%</span>
        </div>
      </div>

      {goal.milestones.length > 0 && (
        <ul className="grid gap-1">
          {goal.milestones.map((m) => (
            <li key={m.id}>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/60">
                <input type="checkbox" checked={m.done} onChange={() => toggleMilestone(goal.id, m.id)} className="h-4 w-4 accent-emerald-500" />
                <span className={m.done ? 'text-zinc-400 line-through' : ''}>{m.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
