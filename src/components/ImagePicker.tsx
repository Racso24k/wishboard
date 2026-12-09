import { ImageOff, Link2, Loader2, RefreshCw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useT } from '../i18n'
import { findImages, type ImageCandidate } from '../lib/imageSearch'

interface Props {
  /** nombre del deseo, cosa o meta: de aquí sale la búsqueda */
  name: string
  /** clave de icono de la categoría o tipo de meta, para búsquedas de respaldo */
  hint?: string
  value: string
  credit?: string
  onChange: (url: string, credit?: string) => void
}

/**
 * Imagen con búsqueda automática: al escribir el nombre busca fotos con licencia libre y elige
 * la primera. Se puede elegir otra, buscar con otras palabras, pegar una URL o quitarla.
 * Si el usuario elige o pega una imagen a mano, ya no se reemplaza sola.
 */
export function ImagePicker({ name, hint, value, credit, onChange }: Props) {
  const { t } = useT()
  const [candidates, setCandidates] = useState<ImageCandidate[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [showUrl, setShowUrl] = useState(false)
  const [custom, setCustom] = useState('')
  const [broken, setBroken] = useState('')
  // automático solo si empieza sin imagen (deseo nuevo o sin foto)
  const [auto, setAuto] = useState(!value)
  const requestRef = useRef(0)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const run = useCallback((query?: string, pickFirst = false) => {
    const id = ++requestRef.current
    setLoading(true)
    findImages(name, hint, query)
      .then((found) => {
        if (id !== requestRef.current) return
        setCandidates(found)
        setSearched(true)
        if (pickFirst && found[0]) onChangeRef.current(found[0].url, found[0].credit)
      })
      .catch(() => id === requestRef.current && setCandidates([]))
      .finally(() => id === requestRef.current && setLoading(false))
  }, [name, hint])

  // búsqueda automática con pausa mientras se escribe el nombre
  useEffect(() => {
    if (!auto || name.trim().length < 3) return
    const timer = setTimeout(() => run(undefined, true), 900)
    return () => clearTimeout(timer)
  }, [auto, name, run])

  const pick = (c: ImageCandidate) => {
    setAuto(false)
    onChange(c.url, c.credit)
  }

  const clear = () => {
    setAuto(false)
    onChange('', undefined)
  }

  const searchCustom = () => {
    if (!custom.trim()) return
    setAuto(false)
    run(custom.trim())
  }

  const showPreview = value && broken !== value

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          {loading && !showPreview ? (
            <Loader2 className="animate-spin text-zinc-400" size={20} />
          ) : showPreview ? (
            <img src={value} alt="" className="h-full w-full object-contain" onError={() => setBroken(value)} />
          ) : (
            <ImageOff className="text-zinc-300 dark:text-zinc-700" size={22} />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            {loading
              ? t('imagePicker.searching')
              : value
                ? auto
                  ? t('imagePicker.auto')
                  : t('imagePicker.chosen')
                : name.trim().length < 3
                  ? t('imagePicker.typeName')
                  : searched && !candidates.length
                    ? t('imagePicker.none')
                    : t('imagePicker.empty')}
          </p>
          {credit && value && <p className="truncate" title={credit}>{credit}</p>}
          <div className="flex flex-wrap gap-1">
            <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => run()} disabled={loading || name.trim().length < 2}>
              <RefreshCw size={13} /> {candidates.length ? t('imagePicker.more') : t('imagePicker.search')}
            </button>
            <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setShowUrl((v) => !v)}>
              <Link2 size={13} /> {t('imagePicker.pasteUrl')}
            </button>
            {value && (
              <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={clear}>
                <X size={13} /> {t('imagePicker.remove')}
              </button>
            )}
          </div>
        </div>
      </div>

      {candidates.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {candidates.map((c) => (
            <button
              key={c.url}
              type="button"
              onClick={() => pick(c)}
              title={c.credit}
              className={`aspect-square overflow-hidden rounded-lg border-2 bg-zinc-50 transition dark:bg-zinc-950 ${
                value === c.url ? 'border-emerald-500' : 'border-transparent hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <img src={c.thumb} alt="" loading="lazy" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.parentElement!.style.display = 'none')} />
            </button>
          ))}
        </div>
      )}

      {(candidates.length > 0 || searched) && (
        <div className="flex gap-1.5">
          <input
            className="input py-1.5 text-xs"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                searchCustom()
              }
            }}
            placeholder={t('imagePicker.customPlaceholder')}
          />
          <button type="button" className="btn-ghost shrink-0 px-2 py-1 text-xs" onClick={searchCustom} disabled={loading}>
            <Search size={13} />
          </button>
        </div>
      )}

      {showUrl && (
        <input
          className="input"
          type="url"
          value={value}
          onChange={(e) => {
            setAuto(false)
            onChange(e.target.value, undefined)
          }}
          placeholder={t('wishForm.imagePlaceholder')}
        />
      )}
    </div>
  )
}
