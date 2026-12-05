import { Brain, Download, Eye, EyeOff, Laptop, Moon, Plus, RotateCcw, Sun, Trash2, Upload, Wifi } from 'lucide-react'
import { type ChangeEvent, type ReactNode, useRef, useState } from 'react'
import { CategoryIcon, PageHeader } from '../../components/ui'
import { FALLBACK_CATEGORY_ID } from '../../data/seed'
import { LANGUAGES, useT } from '../../i18n'
import { exportBackup, readBackup } from '../../lib/backup'
import { formatDate } from '../../lib/format'
import { CATEGORY_ICONS } from '../../lib/icons'
import { DEFAULT_MODEL, useAssistantStore } from '../../store/useAssistantStore'
import { useWishStore } from '../../store/useWishStore'
import type { Theme } from '../../types'
import { GeminiError, listModels } from '../assistant/gemini'
import { Mascot } from '../assistant/Mascot'
import { MASCOT_COLORS, mascotSwatch } from '../assistant/mascotPalette'

function Section({ title, hint, children, danger = false }: { title: string; hint?: string; children: ReactNode; danger?: boolean }) {
  return (
    <section className={`card mb-6 p-5 ${danger ? 'border-red-500/30' : ''}`}>
      <h2 className="mb-1 font-semibold">{title}</h2>
      {hint && <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">{hint}</p>}
      {!hint && <div className="mb-3" />}
      {children}
    </section>
  )
}

const segment = (active: boolean) =>
  `flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
    active ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 dark:border-zinc-700'
  }`

function AppearanceSection() {
  const { t, lang } = useT()
  const theme = useWishStore((s) => s.theme)
  const setTheme = useWishStore((s) => s.setTheme)
  const setLanguage = useWishStore((s) => s.setLanguage)
  const themes: { value: Theme; icon: typeof Sun }[] = [
    { value: 'dark', icon: Moon },
    { value: 'light', icon: Sun },
    { value: 'system', icon: Laptop },
  ]

  return (
    <Section title={t('settings.appearance')}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <span className="label">{t('settings.theme')}</span>
          <div className="grid grid-cols-3 gap-2">
            {themes.map(({ value, icon: Icon }) => (
              <button key={value} className={segment(theme === value)} onClick={() => setTheme(value)}>
                <Icon size={15} /> <span className="truncate">{t(`settings.themes.${value}`)}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">{t('settings.language')}</span>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((l) => (
              <button key={l.code} className={segment(lang === l.code)} onClick={() => setLanguage(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

function AssistantSection() {
  const { t, locale } = useT()
  const a = useAssistantStore()
  const [showKey, setShowKey] = useState(false)
  const [models, setModels] = useState<string[]>([])
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  async function test() {
    setTesting(true)
    setResult(null)
    try {
      const found = await listModels(a.apiKey)
      setModels(found)
      setResult({ ok: true, text: t('assistantSettings.testOk', { n: found.length }) })
    } catch (err) {
      const kind = err instanceof GeminiError ? err.kind : 'generic'
      setResult({ ok: false, text: t(`assistant.errors.${kind}`, { model: a.model, msg: (err as Error).message }) })
    } finally {
      setTesting(false)
    }
  }

  return (
    <Section title={t('assistantSettings.title')} hint={t('assistantSettings.hint')}>
      <div className="grid gap-5">
        <div className="flex items-center gap-4">
          <Mascot color={a.mascotColor} size={72} state="idle" />
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="m-name">{t('assistantSettings.name')}</label>
              <input id="m-name" className="input" value={a.mascotName} maxLength={20} onChange={(e) => a.setConfig({ mascotName: e.target.value || 'Michi' })} />
            </div>
            <div>
              <span className="label">{t('assistantSettings.color')}</span>
              <div className="flex gap-2">
                {MASCOT_COLORS.map((c) => (
                  <button
                    key={c}
                    title={t(`assistantSettings.colors.${c}`)}
                    aria-label={t(`assistantSettings.colors.${c}`)}
                    onClick={() => a.setConfig({ mascotColor: c })}
                    className={`h-9 w-9 rounded-full border-2 transition ${a.mascotColor === c ? 'scale-110 border-emerald-500' : 'border-zinc-300 dark:border-zinc-700'}`}
                    style={{ background: mascotSwatch(c) }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="m-key">{t('assistantSettings.apiKey')}</label>
          <div className="flex gap-2">
            <input
              id="m-key"
              className="input font-mono"
              type={showKey ? 'text' : 'password'}
              value={a.apiKey}
              autoComplete="off"
              onChange={(e) => a.setConfig({ apiKey: e.target.value.trim() })}
              placeholder={t('assistant.keyPlaceholder')}
            />
            <button className="btn-ghost shrink-0 border border-zinc-300 px-2.5 dark:border-zinc-700" onClick={() => setShowKey((v) => !v)} aria-label={showKey ? t('assistantSettings.hide') : t('assistantSettings.show')}>
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <a className="mt-1.5 inline-block text-xs text-emerald-600 hover:underline dark:text-emerald-400" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            {t('assistant.getKey')}
          </a>
        </div>

        <div>
          <label className="label" htmlFor="m-model">{t('assistantSettings.model')}</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="m-model" className="input font-mono" list="gemini-models" value={a.model} onChange={(e) => a.setConfig({ model: e.target.value.trim() || DEFAULT_MODEL })} />
            <datalist id="gemini-models">
              {[DEFAULT_MODEL, ...models].map((m) => <option key={m} value={m} />)}
            </datalist>
            <button className="btn-ghost shrink-0 border border-zinc-300 dark:border-zinc-700" disabled={!a.apiKey || testing} onClick={test}>
              <Wifi size={16} /> {testing ? t('assistantSettings.testing') : t('assistantSettings.testAndLoad')}
            </button>
          </div>
          {result && <p className={`mt-2 text-sm ${result.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{result.text}</p>}
          {models.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {models.slice(0, 12).map((m) => (
                <button key={m} onClick={() => a.setConfig({ model: m })} className={`rounded-full border px-2.5 py-1 font-mono text-[11px] ${a.model === m ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-zinc-300 text-zinc-500 dark:border-zinc-700'}`}>
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-emerald-500" checked={a.voiceReplies} onChange={(e) => a.setConfig({ voiceReplies: e.target.checked })} />
          {t('assistantSettings.voiceReplies')}
        </label>

        <div>
          <p className="flex items-center gap-2 text-sm font-medium"><Brain size={16} className="text-sky-500" /> {t('assistantSettings.memories')}</p>
          <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">{t('assistantSettings.memoriesHint')}</p>
          {a.memories.length === 0 ? (
            <p className="text-sm text-zinc-500">{t('assistantSettings.noMemories')}</p>
          ) : (
            <ul className="grid gap-1.5">
              {a.memories.map((m) => (
                <li key={m.id} className="flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800/60">
                  <span className="flex-1">{m.text}</span>
                  <span className="shrink-0 text-[11px] text-zinc-500">{formatDate(m.createdAt, locale)}</span>
                  <button className="text-zinc-400 hover:text-red-500" onClick={() => a.deleteMemory(m.id)} aria-label={t('common.delete')}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {a.memories.length > 0 && (
            <button className="btn-danger mt-2 px-2 text-xs" onClick={() => confirm(t('assistantSettings.confirmClearMemories')) && a.clearMemories()}>
              <Trash2 size={13} /> {t('assistantSettings.clearMemories')}
            </button>
          )}
        </div>
      </div>
    </Section>
  )
}

function CategoriesSection() {
  const { t } = useT()
  const { categories, wishes, addCategory, updateCategory, deleteCategory } = useWishStore()
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('package')
  const countIn = (id: string) => wishes.filter((w) => w.categoryId === id).length

  const iconOptions = Object.keys(CATEGORY_ICONS).map((key) => (
    <option key={key} value={key}>{t(`icons.${key}`)}</option>
  ))

  return (
    <Section title={t('settings.categories')} hint={t('settings.categoriesHint')}>
      <ul className="mb-4 grid gap-2">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <select className="input w-auto" value={c.icon} onChange={(e) => updateCategory(c.id, { icon: e.target.value })} aria-label={t('settings.iconOf', { name: c.name })}>
              {iconOptions}
            </select>
            <CategoryIcon icon={c.icon} className="shrink-0 text-zinc-400" />
            <input className="input" value={c.name} onChange={(e) => updateCategory(c.id, { name: e.target.value })} aria-label={t('settings.categoryName')} />
            <span className="w-16 shrink-0 text-right text-xs text-zinc-500">{t('common.items', { n: countIn(c.id) })}</span>
            <button
              className="btn-danger p-2"
              disabled={c.id === FALLBACK_CATEGORY_ID}
              title={c.id === FALLBACK_CATEGORY_ID ? t('settings.cannotDelete') : t('common.delete')}
              onClick={() => confirm(t('settings.confirmDeleteCategory', { name: c.name })) && deleteCategory(c.id)}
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
        <select className="input w-auto" value={newIcon} onChange={(e) => setNewIcon(e.target.value)} aria-label={t('settings.iconOf', { name: newName })}>
          {iconOptions}
        </select>
        <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={t('settings.newCategory')} />
        <button className="btn-primary shrink-0" type="submit"><Plus size={16} /> {t('settings.add')}</button>
      </form>
    </Section>
  )
}

export function SettingsPage() {
  const { t } = useT()
  const store = useWishStore()
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function onImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = await readBackup(file)
      if (!confirm(t('settings.confirmImport'))) return
      store.importData(data)
      setMessage({ ok: true, text: t('settings.imported', { wishes: data.wishes.length, goals: data.goals.length }) })
    } catch (err) {
      setMessage({ ok: false, text: t(`settings.${(err as Error).message}`) })
    }
  }

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <AppearanceSection />
      <AssistantSection />
      <CategoriesSection />

      <Section title={t('settings.backup')} hint={t('settings.backupHint')}>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => exportBackup({ categories: store.categories, wishes: store.wishes, goals: store.goals, setup: store.setup })}>
            <Download size={16} /> {t('settings.export')}
          </button>
          <button className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> {t('settings.import')}
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
        </div>
        {message && <p className={`mt-3 text-sm ${message.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{message.text}</p>}
      </Section>

      <Section title={t('settings.reset')} hint={t('settings.resetHint')} danger>
        <div className="flex flex-wrap gap-2">
          <button className="btn-danger border border-red-500/40" onClick={() => confirm(t('settings.confirmEmpty')) && store.startEmpty()}>
            <Trash2 size={16} /> {t('dashboard.startEmpty')}
          </button>
          <button className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => confirm(t('settings.confirmSample')) && store.loadSample()}>
            <RotateCcw size={16} /> {t('settings.loadSample')}
          </button>
        </div>
      </Section>
    </>
  )
}
