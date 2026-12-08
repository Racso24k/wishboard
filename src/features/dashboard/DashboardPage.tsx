import { ArrowRight, Banknote, Flag, Info, Package, PiggyBank, ShoppingBag, Target, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryIcon, PriorityBadge, ProgressBar, StatCard } from '../../components/ui'
import { SETUP_SLOTS } from '../../data/setupSlots'
import { clampPercent, formatPEN } from '../../lib/format'
import { ownedTotals } from '../../lib/owned'
import { useT } from '../../i18n'
import { canAfford, coveredAmount, goalProgress, PRIORITY_WEIGHT, wishProgress } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import type { WishStatus } from '../../types'

export function DashboardPage() {
  const { t } = useT()
  const wishes = useWishStore((s) => s.wishes)
  const goals = useWishStore((s) => s.goals)
  const owned = useWishStore((s) => s.owned)
  const categories = useWishStore((s) => s.categories)
  const setup = useWishStore((s) => s.setup)
  const isSample = useWishStore((s) => s.isSample)
  const startEmpty = useWishStore((s) => s.startEmpty)

  const pending = wishes.filter((w) => w.status !== 'comprado')
  const totalPending = pending.reduce((sum, w) => sum + w.price, 0)
  const savedPending = pending.reduce((sum, w) => sum + coveredAmount(w), 0)
  const bought = wishes.filter((w) => w.status === 'comprado')
  const totalBought = bought.reduce((sum, w) => sum + w.price, 0)

  const counts = (['deseado', 'ahorrando', 'comprado'] as WishStatus[]).map((st) => ({
    status: st,
    count: wishes.filter((w) => w.status === st).length,
  }))

  const top = [...pending]
    .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || wishProgress(b) - wishProgress(a))
    .slice(0, 3)
  const affordable = pending.filter(canAfford)

  const activeGoals = goals.filter((g) => g.status !== 'logrado')

  const setupWishes = SETUP_SLOTS.map((s) => wishes.find((w) => w.id === setup[s.key])).filter((w) => w !== undefined)
  const setupTotal = setupWishes.reduce((sum, w) => sum + w.price, 0)
  const setupPercent = setupTotal > 0 ? clampPercent((setupWishes.reduce((sum, w) => sum + coveredAmount(w), 0) / setupTotal) * 100) : 0

  const iconOf = (id: string) => categories.find((c) => c.id === id)?.icon ?? 'package'

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{t('dashboard.title')}</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{t('dashboard.subtitle')}</p>
      </div>

      {isSample && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-sm sm:flex-row sm:items-center">
          <Info size={18} className="shrink-0 text-sky-500" />
          <p className="flex-1">{t('dashboard.sampleNotice')}</p>
          <button className="btn-ghost border border-sky-500/40" onClick={() => confirm(t('dashboard.confirmStartEmpty')) && startEmpty()}>
            {t('dashboard.startEmpty')}
          </button>
        </div>
      )}

      {affordable.length > 0 && (
        <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
          <p className="font-medium text-emerald-700 dark:text-emerald-300">
            {t('dashboard.affordable', { list: affordable.map((w) => w.name).join(', ') })}
          </p>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.totalWanted')} value={formatPEN(totalPending)} hint={t('dashboard.pendingCount', { n: pending.length })} icon={Wallet} />
        <StatCard label={t('dashboard.saved')} value={formatPEN(savedPending)} hint={t('dashboard.savedPercent', { n: clampPercent(totalPending ? (savedPending / totalPending) * 100 : 0) })} icon={PiggyBank} />
        <StatCard label={t('dashboard.missing')} value={formatPEN(totalPending - savedPending)} icon={Banknote} accent="text-amber-500" />
        <StatCard label={t('dashboard.bought')} value={formatPEN(totalBought)} hint={t('dashboard.boughtCount', { n: bought.length })} icon={ShoppingBag} accent="text-sky-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">{t('dashboard.priorities')}</h2>
            <Link to="/deseos" className="flex items-center gap-1 text-sm text-emerald-600 hover:underline dark:text-emerald-400">{t('dashboard.seeAll')} <ArrowRight size={14} /></Link>
          </div>
          {top.length === 0 ? (
            <p className="text-sm text-zinc-500">{t('dashboard.noPending')}</p>
          ) : (
            <ul className="grid gap-4">
              {top.map((w) => (
                <li key={w.id} className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800/60">
                    {w.imageUrl ? <img src={w.imageUrl} alt="" className="h-full w-full object-contain p-1" /> : <CategoryIcon icon={iconOf(w.categoryId)} className="text-zinc-400" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{w.name}</p>
                      <span className="shrink-0 text-sm text-zinc-500">{formatPEN(w.price)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1"><ProgressBar value={wishProgress(w)} /></div>
                      <PriorityBadge priority={w.priority} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
            {counts.map((c) => (
              <span key={c.status} className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                {t(`status.${c.status}`)}: <strong>{c.count}</strong>
              </span>
            ))}
          </div>
        </section>

        <div className="grid gap-6">
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold"><Package size={16} className="text-violet-500" /> {t('dashboard.ownedCard')}</h2>
              <Link to="/cosas" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"><ArrowRight size={14} /></Link>
            </div>
            <p className="text-2xl font-semibold">{formatPEN(ownedTotals(owned).invested)}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t('dashboard.ownedSummary', { n: owned.length, amount: formatPEN(ownedTotals(owned).invested) })}</p>
          </section>

          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{t('nav.setup')}</h2>
              <Link to="/setup" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"><ArrowRight size={14} /></Link>
            </div>
            <p className="text-2xl font-semibold">{setupPercent}%</p>
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">{t('dashboard.setupPieces', { filled: setupWishes.length, total: SETUP_SLOTS.length })} · {formatPEN(setupTotal)}</p>
            <ProgressBar value={setupPercent} />
          </section>

          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold"><Flag size={16} className="text-sky-500" /> {t('dashboard.activeGoals')}</h2>
              <Link to="/metas" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"><ArrowRight size={14} /></Link>
            </div>
            {activeGoals.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-zinc-500"><Target size={14} /> {t('dashboard.noActiveGoals')}</p>
            ) : (
              <ul className="grid gap-3">
                {activeGoals.slice(0, 4).map((g) => (
                  <li key={g.id}>
                    <div className="mb-1 flex justify-between gap-2 text-sm">
                      <span className="truncate">{g.title}</span>
                      <span className="text-zinc-500">{goalProgress(g)}%</span>
                    </div>
                    <ProgressBar value={goalProgress(g)} tone="sky" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
