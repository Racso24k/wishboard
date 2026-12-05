import { RotateCcw, Target, Trophy } from 'lucide-react'
import { CategoryIcon, EmptyState, PageHeader, StatCard } from '../../components/ui'
import { useT } from '../../i18n'
import { formatDate, formatPEN } from '../../lib/format'
import { useWishStore } from '../../store/useWishStore'

type Item =
  | { kind: 'wish'; id: string; title: string; date?: string; amount: number; icon: string }
  | { kind: 'goal'; id: string; title: string; date?: string }

export function AchievedPage() {
  const { t, locale } = useT()
  const wishes = useWishStore((s) => s.wishes)
  const goals = useWishStore((s) => s.goals)
  const categories = useWishStore((s) => s.categories)
  const updateWish = useWishStore((s) => s.updateWish)
  const updateGoal = useWishStore((s) => s.updateGoal)

  const iconOf = (categoryId: string) => categories.find((c) => c.id === categoryId)?.icon ?? 'package'

  const items: Item[] = [
    ...wishes
      .filter((w) => w.status === 'comprado')
      .map((w) => ({ kind: 'wish' as const, id: w.id, title: w.name, date: w.purchasedAt, amount: w.price, icon: iconOf(w.categoryId) })),
    ...goals
      .filter((g) => g.status === 'logrado')
      .map((g) => ({ kind: 'goal' as const, id: g.id, title: g.title, date: g.achievedAt })),
  ].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

  const spent = items.reduce((sum, i) => sum + (i.kind === 'wish' ? i.amount : 0), 0)

  return (
    <>
      <PageHeader title={t('achieved.title')} subtitle={t('achieved.subtitle')} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t('achieved.boughtCount')} value={String(items.filter((i) => i.kind === 'wish').length)} icon={Trophy} />
        <StatCard label={t('achieved.invested')} value={formatPEN(spent)} icon={Trophy} accent="text-amber-500" />
        <StatCard label={t('achieved.goalsDone')} value={String(items.filter((i) => i.kind === 'goal').length)} icon={Target} accent="text-sky-500" />
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Trophy} title={t('achieved.emptyTitle')} text={t('achieved.emptyText')} />
      ) : (
        <ol className="relative grid gap-3 border-l border-zinc-200 pl-6 dark:border-zinc-800">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="card relative flex items-center gap-3 p-4">
              <span className="absolute top-1/2 -left-[31px] h-3 w-3 -translate-y-1/2 rounded-full border-2 border-zinc-50 bg-emerald-500 dark:border-zinc-950" />
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                {item.kind === 'wish' ? <CategoryIcon icon={item.icon} /> : <Target size={18} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.title}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {item.kind === 'wish' ? t('achieved.boughtItem', { amount: formatPEN(item.amount) }) : t('achieved.goalItem')}
                  {item.date && ` · ${formatDate(item.date, locale)}`}
                </p>
              </div>
              <button
                className="btn-ghost p-1.5"
                title={t('common.undo')}
                onClick={() =>
                  item.kind === 'wish' ? updateWish(item.id, { status: 'ahorrando' }) : updateGoal(item.id, { status: 'en_progreso' })
                }
              >
                <RotateCcw size={15} />
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
