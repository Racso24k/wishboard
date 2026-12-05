import { type FormEvent, useState } from 'react'
import { formatPEN } from '../../lib/format'
import { useWishStore } from '../../store/useWishStore'
import type { Wish } from '../../types'

export function SavingsForm({ wish, onDone }: { wish: Wish; onDone: () => void }) {
  const addSavings = useWishStore((s) => s.addSavings)
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<'add' | 'sub'>('add')
  const missing = Math.max(0, wish.price - wish.saved)

  function submit(e: FormEvent) {
    e.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    addSavings(wish.id, mode === 'add' ? value : -value)
    onDone()
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="rounded-lg bg-zinc-100 p-3 text-sm dark:bg-zinc-800/60">
        <p>Ahorrado: <strong>{formatPEN(wish.saved)}</strong> de {formatPEN(wish.price)}</p>
        <p className="text-zinc-500 dark:text-zinc-400">Falta: {formatPEN(missing)}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(['add', 'sub'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg border px-3 py-2 text-sm transition ${
              mode === m ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 dark:border-zinc-700'
            }`}
          >
            {m === 'add' ? 'Agregar ahorro' : 'Retirar'}
          </button>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="s-amount">Monto (S/)</label>
        <input id="s-amount" className="input" type="number" min="0.01" step="0.01" inputMode="decimal" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} />
        {mode === 'add' && missing > 0 && (
          <button type="button" className="mt-2 text-xs text-emerald-600 hover:underline dark:text-emerald-400" onClick={() => setAmount(String(missing))}>
            Completar lo que falta ({formatPEN(missing)})
          </button>
        )}
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary">Guardar</button>
      </div>
    </form>
  )
}
