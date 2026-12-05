import { Plus, X } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { newId } from '../../lib/format'
import { type GoalInput, useWishStore } from '../../store/useWishStore'
import type { Goal, GoalStatus, GoalType, Milestone } from '../../types'

export function GoalForm({ goal, onDone }: { goal?: Goal; onDone: () => void }) {
  const addGoal = useWishStore((s) => s.addGoal)
  const updateGoal = useWishStore((s) => s.updateGoal)

  const [title, setTitle] = useState(goal?.title ?? '')
  const [description, setDescription] = useState(goal?.description ?? '')
  const [type, setType] = useState<GoalType>(goal?.type ?? 'estudio')
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? 'pendiente')
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '')
  const [progress, setProgress] = useState(goal?.progress ?? 0)
  const [milestones, setMilestones] = useState<Milestone[]>(goal?.milestones ?? [])
  const [newMilestone, setNewMilestone] = useState('')
  const [error, setError] = useState('')

  function addMilestone() {
    const text = newMilestone.trim()
    if (!text) return
    setMilestones((m) => [...m, { id: newId(), title: text, done: false }])
    setNewMilestone('')
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return setError('Ponle un título a la meta.')
    const input: GoalInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      type,
      status,
      targetDate: targetDate || undefined,
      progress,
      milestones,
    }
    if (goal) updateGoal(goal.id, input)
    else addGoal(input)
    onDone()
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <label className="label" htmlFor="g-title">Meta</label>
        <input id="g-title" className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Terminar Ingeniería de Software" />
      </div>
      <div>
        <label className="label" htmlFor="g-desc">Descripción</label>
        <textarea id="g-desc" className="input min-h-16" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="g-type">Tipo</label>
          <select id="g-type" className="input" value={type} onChange={(e) => setType(e.target.value as GoalType)}>
            <option value="estudio">Estudio</option>
            <option value="personal">Personal</option>
            <option value="laboral">Laboral</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="g-status">Estado</label>
          <select id="g-status" className="input" value={status} onChange={(e) => setStatus(e.target.value as GoalStatus)}>
            <option value="pendiente">Pendiente</option>
            <option value="en_progreso">En progreso</option>
            <option value="logrado">Logrado</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="g-date">Fecha objetivo</label>
          <input id="g-date" className="input" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </div>
      </div>

      <div>
        <span className="label">Hitos (el progreso se calcula con ellos)</span>
        <ul className="mb-2 grid gap-1">
          {milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-1.5 text-sm dark:bg-zinc-800/60">
              <input
                type="checkbox"
                checked={m.done}
                onChange={() => setMilestones((list) => list.map((x) => (x.id === m.id ? { ...x, done: !x.done } : x)))}
                className="accent-emerald-500"
              />
              <span className={`flex-1 ${m.done ? 'text-zinc-400 line-through' : ''}`}>{m.title}</span>
              <button type="button" className="text-zinc-400 hover:text-red-500" onClick={() => setMilestones((list) => list.filter((x) => x.id !== m.id))} aria-label="Quitar hito">
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <input
            className="input"
            value={newMilestone}
            onChange={(e) => setNewMilestone(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addMilestone()
              }
            }}
            placeholder="Nuevo hito y Enter"
          />
          <button type="button" className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={addMilestone} aria-label="Agregar hito">
            <Plus size={16} />
          </button>
        </div>
      </div>

      {milestones.length === 0 && (
        <div>
          <label className="label" htmlFor="g-progress">Progreso manual: {progress}%</label>
          <input id="g-progress" type="range" min="0" max="100" step="5" value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-emerald-500" />
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onDone}>Cancelar</button>
        <button type="submit" className="btn-primary">{goal ? 'Guardar cambios' : 'Crear meta'}</button>
      </div>
    </form>
  )
}
