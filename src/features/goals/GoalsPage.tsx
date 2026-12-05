import { Plus, Target } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { EmptyState, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { useWishStore } from '../../store/useWishStore'
import type { Goal, GoalType } from '../../types'
import { GoalCard } from './GoalCard'
import { GoalForm } from './GoalForm'

const STATUS_ORDER = { en_progreso: 0, pendiente: 1, logrado: 2 }

export function GoalsPage() {
  const { t } = useT()
  const goals = useWishStore((s) => s.goals)
  const [type, setType] = useState<GoalType | 'all'>('all')
  const [editing, setEditing] = useState<Goal | 'new' | null>(null)

  const visible = goals
    .filter((g) => (type === 'all' ? true : g.type === type))
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])

  return (
    <>
      <PageHeader
        title={t('goals.title')}
        subtitle={t('goals.subtitle')}
        action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('goals.new')}</button>}
      />

      <div className="mb-6 flex gap-2">
        {(['all', 'estudio', 'personal', 'laboral'] as const).map((ty) => (
          <button
            key={ty}
            onClick={() => setType(ty)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              type === ty ? 'border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400' : 'border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400'
            }`}
          >
            {ty === 'all' ? t('common.all') : t(`goalType.${ty}`)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Target} title={t('goals.emptyTitle')} text={t('goals.emptyText')} action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('goals.new')}</button>} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((g) => (
            <GoalCard key={g.id} goal={g} onEdit={() => setEditing(g)} />
          ))}
        </div>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? t('goals.new') : t('goals.edit')} onClose={() => setEditing(null)} size="lg">
        {editing !== null && <GoalForm goal={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  )
}
