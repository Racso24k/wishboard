import { Banknote, CheckCircle2, Link2, Plus, Puzzle, Unlink, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../../components/Modal'
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui'
import { SETUP_GROUPS, SETUP_SLOTS, type SetupSlotDef } from '../../data/setupSlots'
import { useT } from '../../i18n'
import { clampPercent, formatPEN } from '../../lib/format'
import { coveredAmount, wishProgress } from '../../lib/wish'
import { useWishStore } from '../../store/useWishStore'
import { WishForm } from '../wishes/WishForm'

export function SetupPage() {
  const { t } = useT()
  const wishes = useWishStore((s) => s.wishes)
  const setup = useWishStore((s) => s.setup)
  const assignSlot = useWishStore((s) => s.assignSlot)
  const [picking, setPicking] = useState<SetupSlotDef | null>(null)
  const [creatingFor, setCreatingFor] = useState<SetupSlotDef | null>(null)

  const wishMap = useMemo(() => new Map(wishes.map((w) => [w.id, w])), [wishes])

  const assigned = SETUP_SLOTS.map((slot) => ({ slot, wish: setup[slot.key] ? wishMap.get(setup[slot.key]!) : undefined }))
  const filled = assigned.filter((a) => a.wish)
  const total = filled.reduce((sum, a) => sum + a.wish!.price, 0)
  const covered = filled.reduce((sum, a) => sum + coveredAmount(a.wish!), 0)
  const bought = filled.filter((a) => a.wish!.status === 'comprado').length
  const percent = total > 0 ? clampPercent((covered / total) * 100) : 0

  const usedIds = new Set(Object.values(setup).filter(Boolean))
  const candidates = wishes
    .filter((w) => !usedIds.has(w.id) || setup[picking?.key ?? ''] === w.id)
    .sort((a, b) => Number(b.categoryId === 'setup') - Number(a.categoryId === 'setup'))

  return (
    <>
      <PageHeader title={t('setup.title')} subtitle={t('setup.subtitle')} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('setup.total')} value={formatPEN(total)} icon={Wallet} hint={t('dashboard.setupPieces', { filled: filled.length, total: SETUP_SLOTS.length })} />
        <StatCard label={t('setup.covered')} value={formatPEN(covered)} icon={Banknote} />
        <StatCard label={t('setup.missing')} value={formatPEN(total - covered)} icon={Puzzle} accent="text-amber-500" />
        <StatCard label={t('setup.bought')} value={`${bought} / ${filled.length}`} icon={CheckCircle2} />
      </div>
      <div className="card mb-8 p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium">{t('setup.progress')}</span>
          <span className="text-zinc-500 dark:text-zinc-400">{percent}%</span>
        </div>
        <ProgressBar value={percent} />
      </div>

      {SETUP_GROUPS.map((group) => (
        <section key={group} className="mb-8">
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{t(`setup.groups.${group}`)}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {assigned
              .filter((a) => a.slot.group === group)
              .map(({ slot, wish }) => (
                <div
                  key={slot.key}
                  className={`card flex gap-3 p-3 ${wish ? '' : 'border-dashed bg-transparent dark:bg-transparent'}`}
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800/60">
                    {wish?.imageUrl ? (
                      <img src={wish.imageUrl} alt="" className="h-full w-full object-contain p-1" />
                    ) : (
                      <slot.icon size={26} className="text-zinc-400 dark:text-zinc-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{t(`setup.slots.${slot.key}`)}</p>
                    {wish ? (
                      <>
                        <p className="truncate text-sm font-semibold">{wish.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-sm text-emerald-600 dark:text-emerald-400">{formatPEN(wish.price)}</span>
                          <StatusBadge status={wish.status} />
                        </div>
                        {wish.status !== 'comprado' && <div className="mt-2"><ProgressBar value={wishProgress(wish)} /></div>}
                        <div className="mt-2 flex gap-1">
                          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setPicking(slot)}><Link2 size={13} /> {t('setup.change')}</button>
                          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => assignSlot(slot.key, undefined)}><Unlink size={13} /> {t('setup.remove')}</button>
                        </div>
                      </>
                    ) : (
                      <div className="mt-1 flex flex-wrap gap-1">
                        <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setCreatingFor(slot)}><Plus size={13} /> {t('setup.new')}</button>
                        <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setPicking(slot)}><Link2 size={13} /> {t('setup.pick')}</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      ))}

      <Modal open={picking !== null} title={t('setup.pickTitle', { slot: picking ? t(`setup.slots.${picking.key}`) : '' })} onClose={() => setPicking(null)} size="sm">
        {candidates.length === 0 ? (
          <p className="text-sm text-zinc-500">{t('setup.noCandidates')}</p>
        ) : (
          <ul className="grid gap-1">
            {candidates.map((w) => (
              <li key={w.id}>
                <button
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                    picking && setup[picking.key] === w.id ? 'bg-emerald-500/10' : ''
                  }`}
                  onClick={() => {
                    if (picking) assignSlot(picking.key, w.id)
                    setPicking(null)
                  }}
                >
                  <span className="truncate">{w.name}</span>
                  <span className="ml-3 shrink-0 text-zinc-500">{formatPEN(w.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal open={creatingFor !== null} title={t('setup.newTitle', { slot: creatingFor ? t(`setup.slots.${creatingFor.key}`) : '' })} onClose={() => setCreatingFor(null)}>
        {creatingFor && (
          <WishForm
            defaultCategoryId="setup"
            onCancel={() => setCreatingFor(null)}
            onDone={(id) => {
              assignSlot(creatingFor.key, id)
              setCreatingFor(null)
            }}
          />
        )}
      </Modal>
    </>
  )
}
