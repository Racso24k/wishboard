import { ArrowLeft, Languages, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { LandingLang } from './copy'
import { applyTheme, initialLang, savePrefs } from './prefs'
import { privacyCopy } from './privacyCopy'

/** Política de privacidad pública (la pide Google para el login con su cuenta). */
export function Privacy() {
  const [lang, setLang] = useState<LandingLang>(initialLang)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const t = privacyCopy[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `${t.title} · Wishboard`
  }, [lang, t.title])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-zinc-50/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <a href="../" className="flex items-center gap-2 font-semibold">
            <img src="../favicon.svg" alt="" className="h-7 w-7" />
            Wishboard
          </a>
          <div className="ml-auto flex items-center gap-1">
            <button
              className="btn-ghost"
              aria-label="Language"
              onClick={() => {
                const next = lang === 'es' ? 'en' : 'es'
                savePrefs({ lang: next })
                setLang(next)
              }}
            >
              <Languages size={16} /> {lang === 'es' ? 'EN' : 'ES'}
            </button>
            <button
              className="btn-ghost"
              aria-label="Theme"
              onClick={() => {
                applyTheme(!dark)
                setDark(!dark)
              }}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-12">
        <a href="../" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
          <ArrowLeft size={14} /> {t.back}
        </a>
        <h1 className="mt-4 text-3xl font-bold">{t.title}</h1>
        <p className="mt-1 text-sm text-zinc-500">{t.updated}</p>
        <p className="mt-6 text-zinc-700 dark:text-zinc-300">{t.intro}</p>
        {t.sections.map((s) => (
          <section key={s.title} className="mt-8">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {p}
              </p>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}
