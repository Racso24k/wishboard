import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { CategoryIcon, PageHeader } from '../../components/ui'
import { FALLBACK_CATEGORY_ID } from '../../data/seed'
import { exportBackup, readBackup } from '../../lib/backup'
import { CATEGORY_ICONS } from '../../lib/icons'
import { useWishStore } from '../../store/useWishStore'

export function SettingsPage() {
  const store = useWishStore()
  const { categories, wishes, addCategory, updateCategory, deleteCategory } = store
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('package')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const countIn = (id: string) => wishes.filter((w) => w.categoryId === id).length

  async function onImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = await readBackup(file)
      if (!confirm('Esto reemplazará todos tus datos actuales por los del respaldo. ¿Continuar?')) return
      store.importData(data)
      setMessage({ ok: true, text: `Respaldo importado: ${data.wishes.length} deseos y ${data.goals.length} metas.` })
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message })
    }
  }

  return (
    <>
      <PageHeader title="Ajustes" subtitle="Categorías, respaldo de tus datos y reinicio." />

      <section className="card mb-6 p-5">
        <h2 className="mb-1 font-semibold">Categorías</h2>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">Al eliminar una categoría, sus deseos pasan a "Otros".</p>
        <ul className="mb-4 grid gap-2">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center gap-2">
              <select
                className="input w-auto"
                value={c.icon}
                onChange={(e) => updateCategory(c.id, { icon: e.target.value })}
                aria-label={`Icono de ${c.name}`}
              >
                {Object.entries(CATEGORY_ICONS).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <CategoryIcon icon={c.icon} className="shrink-0 text-zinc-400" />
              <input className="input" value={c.name} onChange={(e) => updateCategory(c.id, { name: e.target.value })} aria-label="Nombre de categoría" />
              <span className="w-16 shrink-0 text-right text-xs text-zinc-500">{countIn(c.id)} items</span>
              <button
                className="btn-danger p-2"
                disabled={c.id === FALLBACK_CATEGORY_ID}
                title={c.id === FALLBACK_CATEGORY_ID ? 'Esta categoría no se puede eliminar' : 'Eliminar'}
                onClick={() => confirm(`¿Eliminar la categoría "${c.name}"?`) && deleteCategory(c.id)}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!newName.trim()) return
            addCategory(newName, newIcon)
            setNewName('')
          }}
        >
          <select className="input w-auto" value={newIcon} onChange={(e) => setNewIcon(e.target.value)} aria-label="Icono">
            {Object.entries(CATEGORY_ICONS).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nueva categoría" />
          <button className="btn-primary shrink-0" type="submit"><Plus size={16} /> Agregar</button>
        </form>
      </section>

      <section className="card mb-6 p-5">
        <h2 className="mb-1 font-semibold">Respaldo</h2>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          Tus datos viven solo en este navegador. Exporta un respaldo de vez en cuando y úsalo para pasarlos a otro dispositivo.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => exportBackup({ categories, wishes, goals: store.goals, setup: store.setup })}>
            <Download size={16} /> Exportar JSON
          </button>
          <button className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Importar JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
        </div>
        {message && <p className={`mt-3 text-sm ${message.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{message.text}</p>}
      </section>

      <section className="card border-red-500/30 p-5">
        <h2 className="mb-1 font-semibold">Reiniciar</h2>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">Estas acciones no se pueden deshacer (salvo que tengas un respaldo).</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-danger border border-red-500/40" onClick={() => confirm('¿Borrar todos tus deseos y metas?') && store.startEmpty()}>
            <Trash2 size={16} /> Empezar en blanco
          </button>
          <button className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => confirm('¿Reemplazar todo por los datos de ejemplo?') && store.loadSample()}>
            <RotateCcw size={16} /> Cargar ejemplos
          </button>
        </div>
      </section>
    </>
  )
}
