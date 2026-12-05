import { type FormEvent, useState } from 'react'
import { type WishInput, useWishStore } from '../../store/useWishStore'
import type { Priority, Wish, WishStatus } from '../../types'

interface Props {
  wish?: Wish
  defaultCategoryId?: string
  onDone: (id: string) => void
  onCancel: () => void
}

export function WishForm({ wish, defaultCategoryId, onDone, onCancel }: Props) {
  const categories = useWishStore((s) => s.categories)
  const addWish = useWishStore((s) => s.addWish)
  const updateWish = useWishStore((s) => s.updateWish)

  const [form, setForm] = useState({
    name: wish?.name ?? '',
    categoryId: wish?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? 'otros',
    imageUrl: wish?.imageUrl ?? '',
    price: wish ? String(wish.price) : '',
    saved: wish ? String(wish.saved) : '0',
    link: wish?.link ?? '',
    priority: wish?.priority ?? ('media' as Priority),
    status: wish?.status ?? ('deseado' as WishStatus),
    notes: wish?.notes ?? '',
  })
  const [error, setError] = useState('')

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const price = Number(form.price)
    const saved = Number(form.saved || 0)
    if (!form.name.trim()) return setError('Ponle un nombre.')
    if (!Number.isFinite(price) || price < 0) return setError('El precio debe ser un número válido.')
    if (!Number.isFinite(saved) || saved < 0) return setError('Lo ahorrado debe ser un número válido.')

    const input: WishInput = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      imageUrl: form.imageUrl.trim() || undefined,
      price,
      saved,
      link: form.link.trim() || undefined,
      priority: form.priority,
      status: form.status,
      notes: form.notes.trim() || undefined,
    }
    if (wish) {
      updateWish(wish.id, input)
      onDone(wish.id)
    } else {
      onDone(addWish(input))
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <label className="label" htmlFor="w-name">Nombre</label>
        <input id="w-name" className="input" autoFocus value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ej. RTX 5070, iPhone, silla ergonómica" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="w-cat">Categoría</label>
          <select id="w-cat" className="input" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="w-prio">Prioridad</label>
          <select id="w-prio" className="input" value={form.priority} onChange={(e) => set('priority', e.target.value as Priority)}>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="w-price">Precio estimado (S/)</label>
          <input id="w-price" className="input" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label className="label" htmlFor="w-saved">Ya ahorrado (S/)</label>
          <input id="w-saved" className="input" type="number" min="0" step="0.01" inputMode="decimal" value={form.saved} onChange={(e) => set('saved', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="w-status">Estado</label>
          <div id="w-status" className="grid grid-cols-3 gap-2">
            {(['deseado', 'ahorrando', 'comprado'] as WishStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => set('status', st)}
                className={`rounded-lg border px-3 py-2 text-sm capitalize transition ${
                  form.status === st
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-zinc-300 dark:border-zinc-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="w-img">Imagen (URL)</label>
        <input id="w-img" className="input" type="url" value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} placeholder="https://... (clic derecho en una imagen > Copiar dirección)" />
        {form.imageUrl && (
          <img src={form.imageUrl} alt="" className="mt-2 h-24 rounded-lg object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
        )}
      </div>

      <div>
        <label className="label" htmlFor="w-link">Dónde comprarlo (link)</label>
        <input id="w-link" className="input" type="url" value={form.link} onChange={(e) => set('link', e.target.value)} placeholder="https://..." />
      </div>

      <div>
        <label className="label" htmlFor="w-notes">Notas</label>
        <textarea id="w-notes" className="input min-h-20" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Modelo exacto, color, por qué lo quieres..." />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn-primary">{wish ? 'Guardar cambios' : 'Agregar deseo'}</button>
      </div>
    </form>
  )
}
