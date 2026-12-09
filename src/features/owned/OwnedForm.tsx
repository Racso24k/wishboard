import { type FormEvent, useState } from 'react'
import { ImagePicker } from '../../components/ImagePicker'
import { useT } from '../../i18n'
import { type OwnedInput, useWishStore } from '../../store/useWishStore'
import type { Acquisition, OwnedItem } from '../../types'

interface Props {
  item?: OwnedItem
  onDone: () => void
}

const ACQUISITIONS: Acquisition[] = ['propio', 'regalo', 'compartido']

export function OwnedForm({ item, onDone }: Props) {
  const { t, list } = useT()
  const categories = useWishStore((s) => s.categories)
  const addOwned = useWishStore((s) => s.addOwned)
  const updateOwned = useWishStore((s) => s.updateOwned)
  const [now] = useState(() => new Date())

  const [form, setForm] = useState({
    name: item?.name ?? '',
    categoryId: item?.categoryId ?? categories[0]?.id ?? 'otros',
    price: item ? String(item.price) : '',
    currentValue: item?.currentValue !== undefined ? String(item.currentValue) : '',
    purchaseMonth: item?.purchaseMonth ?? now.getMonth() + 1,
    purchaseYear: String(item?.purchaseYear ?? now.getFullYear()),
    acquisition: item?.acquisition ?? ('propio' as Acquisition),
    imageUrl: item?.imageUrl ?? '',
    imageCredit: item?.imageCredit,
    notes: item?.notes ?? '',
  })
  const [error, setError] = useState('')
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const price = Number(form.price)
    const year = Number(form.purchaseYear)
    const current = form.currentValue.trim() === '' ? undefined : Number(form.currentValue)
    if (!form.name.trim()) return setError(t('ownedForm.errName'))
    if (!Number.isFinite(price) || price < 0) return setError(t('ownedForm.errPrice'))
    if (current !== undefined && (!Number.isFinite(current) || current < 0)) return setError(t('ownedForm.errPrice'))
    if (!Number.isInteger(year) || year < 1950 || year > now.getFullYear()) return setError(t('ownedForm.errYear'))

    const input: OwnedInput = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      price,
      currentValue: current,
      purchaseYear: year,
      purchaseMonth: form.purchaseMonth,
      acquisition: form.acquisition,
      imageUrl: form.imageUrl.trim() || undefined,
      imageCredit: form.imageUrl.trim() ? form.imageCredit : undefined,
      notes: form.notes.trim() || undefined,
      fromWishId: item?.fromWishId,
    }
    if (item) updateOwned(item.id, input)
    else addOwned(input)
    onDone()
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <label className="label" htmlFor="o-name">{t('ownedForm.name')}</label>
        <input id="o-name" className="input" autoFocus value={form.name} onChange={(e) => set('name', e.target.value)} placeholder={t('ownedForm.namePlaceholder')} />
      </div>

      <div>
        <span className="label">{t('wishForm.image')}</span>
        <ImagePicker
          name={form.name}
          hint={categories.find((c) => c.id === form.categoryId)?.icon}
          value={form.imageUrl}
          credit={form.imageCredit}
          onChange={(url, credit) => setForm((f) => ({ ...f, imageUrl: url, imageCredit: credit }))}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="o-cat">{t('wishForm.category')}</label>
          <select id="o-cat" className="input" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="o-price">{t('ownedForm.price')}</label>
          <input id="o-price" className="input" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label className="label" htmlFor="o-month">{t('ownedForm.month')}</label>
          <select id="o-month" className="input" value={form.purchaseMonth} onChange={(e) => set('purchaseMonth', Number(e.target.value))}>
            {list('months').map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="o-year">{t('ownedForm.year')}</label>
          <input id="o-year" className="input" type="number" min="1950" max={now.getFullYear()} value={form.purchaseYear} onChange={(e) => set('purchaseYear', e.target.value)} />
        </div>
      </div>

      <div>
        <span className="label">{t('ownedForm.acquisition')}</span>
        <div className="grid grid-cols-3 gap-2">
          {ACQUISITIONS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => set('acquisition', a)}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                form.acquisition === a ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
            >
              {t(`acquisition.${a}`)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="o-current">{t('ownedForm.currentValue')}</label>
        <input id="o-current" className="input" type="number" min="0" step="0.01" inputMode="decimal" value={form.currentValue} onChange={(e) => set('currentValue', e.target.value)} />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t('ownedForm.currentValueHint')}</p>
      </div>


      <div>
        <label className="label" htmlFor="o-notes">{t('wishForm.notes')}</label>
        <textarea id="o-notes" className="input min-h-16" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onDone}>{t('common.cancel')}</button>
        <button type="submit" className="btn-primary">{item ? t('common.saveChanges') : t('ownedForm.add')}</button>
      </div>
    </form>
  )
}
