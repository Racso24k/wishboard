import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Brain,
  Check,
  Code2,
  EyeOff,
  Heart,
  Languages,
  Lock,
  Mic,
  Monitor,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  Target,
  Undo2,
  Users,
  Volume2,
} from 'lucide-react'
import { Mascot } from '../features/assistant/Mascot'
import { copy, type LandingLang } from './copy'

const APP_URL = './app/'
const PREFS_KEY = 'wishboard-landing'
const FEATURE_ICONS = { wishes: Heart, owned: Package, setup: Monitor, goals: Target, michi: Brain, community: Users }
const PRIVACY_ICONS = [EyeOff, ShieldCheck, Lock]
const BULLET_ICONS = [Mic, Brain, Check, Undo2]

function readPrefs(): { lang?: LandingLang; theme?: 'dark' | 'light' } {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
  } catch {
    return {}
  }
}

function initialLang(): LandingLang {
  const saved = readPrefs().lang
  if (saved) return saved
  try {
    const app = JSON.parse(localStorage.getItem('wishboard-v1') || '{}')
    if (app.state?.language === 'en' || app.state?.language === 'es') return app.state.language
  } catch {
    /* sin datos de la app */
  }
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}

function hasSession() {
  try {
    return Boolean(localStorage.getItem('wishboard-auth') || localStorage.getItem('wishboard-v1'))
  } catch {
    return false
  }
}

function savePrefs(patch: Record<string, string>) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }))
  } catch {
    /* modo privado */
  }
}

export function Landing() {
  const [lang, setLang] = useState<LandingLang>(initialLang)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [returning] = useState(hasSession)
  const t = copy[lang]

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const toggleTheme = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    savePrefs({ theme: next ? 'dark' : 'light' })
    setDark(next)
  }
  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es'
    savePrefs({ lang: next })
    setLang(next)
  }
  const ctaLabel = returning ? t.ctaBack : t.cta

  return (
    <div className="min-h-screen">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-zinc-50/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <a href="./" className="flex items-center gap-2 font-semibold">
            <img src="favicon.svg" alt="" className="h-7 w-7" />
            Wishboard
          </a>
          <nav className="ml-6 hidden gap-5 text-sm text-zinc-600 md:flex dark:text-zinc-400">
            <a href="#funciones" className="hover:text-zinc-900 dark:hover:text-white">{t.nav.features}</a>
            <a href="#como" className="hover:text-zinc-900 dark:hover:text-white">{t.nav.how}</a>
            <a href="#michi" className="hover:text-zinc-900 dark:hover:text-white">{t.nav.michi}</a>
            <a href="#faq" className="hover:text-zinc-900 dark:hover:text-white">{t.nav.faq}</a>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={toggleLang} className="btn-ghost" aria-label="Language">
              <Languages size={16} /> {lang === 'es' ? 'EN' : 'ES'}
            </button>
            <button onClick={toggleTheme} className="btn-ghost" aria-label={t.theme}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <a href={APP_URL} className="btn-primary ml-1 hidden sm:inline-flex">
              {ctaLabel}
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.18),transparent_60%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
            <div>
              <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {t.hero.badge}
              </span>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance md:text-5xl">{t.hero.title}</h1>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">{t.hero.subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={APP_URL} className="btn-primary px-5 py-3 text-base">
                  {ctaLabel} <ArrowRight size={18} />
                </a>
                <a href="#como" className="btn-ghost px-5 py-3 text-base">
                  {t.seeHow}
                </a>
              </div>
            </div>
            <div className="relative">
              <img
                src="landing/dashboard.webp"
                alt=""
                className="w-full rounded-2xl border border-zinc-200 shadow-2xl shadow-emerald-900/10 dark:border-zinc-800"
              />
              <div className="absolute -bottom-6 -left-4 hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl sm:block dark:border-zinc-800 dark:bg-zinc-900">
                <Mascot state="happy" size={72} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Problema ---------- */}
        <section className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <h2 className="text-3xl font-bold">{t.problem.title}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">{t.problem.text}</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['S/ 8,450', t.problem.stat1],
                ['S/ 1,320', t.problem.stat2],
                ['4', t.problem.stat3],
              ].map(([value, label]) => (
                <div key={label} className="card p-5">
                  <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{value}</div>
                  <div className="mt-1 text-sm text-zinc-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Funciones ---------- */}
        <section id="funciones" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
          <h2 className="text-center text-3xl font-bold">{t.features.title}</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.features.items.map((f) => {
              const Icon = FEATURE_ICONS[f.key as keyof typeof FEATURE_ICONS]
              return (
                <div key={f.key} className="card p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{f.text}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* ---------- Cómo funciona ---------- */}
        <section id="como" className="scroll-mt-20 border-y border-zinc-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-center text-3xl font-bold">{t.how.title}</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {t.how.steps.map((s, i) => (
                <li key={s.title} className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">{i + 1}</div>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Michi ---------- */}
        <section id="michi" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-4 py-20 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">{t.michi.title}</h2>
            <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">{t.michi.text}</p>
            <ul className="mt-6 space-y-3">
              {t.michi.bullets.map((b, i) => {
                const Icon = BULLET_ICONS[i]
                return (
                  <li key={b} className="flex items-center gap-3 text-sm">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Icon size={16} />
                    </span>
                    {b}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <Mascot state="talking" size={40} />
              <div>
                <div className="font-semibold">Michi</div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400">online</div>
              </div>
              <Volume2 size={16} className="ml-auto text-zinc-400" />
            </div>
            <div className="space-y-3 p-4 text-sm">
              <Bubble mine>{t.michi.user1}</Bubble>
              <div className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300">
                <Check size={12} /> {t.michi.action1}
              </div>
              <Bubble>{t.michi.reply1}</Bubble>
              <Bubble mine>{t.michi.user2}</Bubble>
              <Bubble>{t.michi.reply2}</Bubble>
            </div>
          </div>
        </section>

        {/* ---------- Capturas ---------- */}
        <section className="border-y border-zinc-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold">{t.screens.title}</h2>
            <div className="mt-10 grid items-end gap-6 md:grid-cols-[1fr_1fr_0.45fr]">
              {[
                ['landing/setup.webp', t.screens.setup],
                ['landing/owned.webp', t.screens.owned],
                ['landing/mobile.webp', t.screens.mobile],
              ].map(([src, label]) => (
                <figure key={src}>
                  <img src={src} alt={label} loading="lazy" className="w-full rounded-xl border border-zinc-200 shadow-lg dark:border-zinc-800" />
                  <figcaption className="mt-2 text-center text-sm text-zinc-500">{label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Privacidad ---------- */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-center text-3xl font-bold">{t.privacy.title}</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {t.privacy.items.map((p, i) => {
              const Icon = PRIVACY_ICONS[i]
              return (
                <div key={p.title} className="card p-6">
                  <Icon size={22} className="text-emerald-600 dark:text-emerald-400" />
                  <h3 className="mt-3 font-semibold">{p.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{p.text}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-center text-3xl font-bold">{t.faq.title}</h2>
            <div className="mt-8 space-y-3">
              {t.faq.items.map((f) => (
                <details key={f.q} className="card group p-5">
                  <summary className="cursor-pointer list-none font-medium marker:hidden">
                    <span className="mr-2 inline-block text-emerald-600 transition group-open:rotate-45">+</span>
                    {f.q}
                  </summary>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Cierre ---------- */}
        <section className="px-4 pb-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center rounded-3xl bg-emerald-600 px-6 py-14 text-center text-white">
            <Mascot state="happy" size={80} />
            <h2 className="mt-4 text-3xl font-bold text-balance">{t.final.title}</h2>
            <p className="mt-2 text-emerald-50">{t.final.text}</p>
            <a href={APP_URL} className="btn mt-6 bg-white px-6 py-3 text-base text-emerald-700 hover:bg-emerald-50">
              {ctaLabel} <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-sm text-zinc-500 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4">
          <span>© 2026 Wishboard · {t.footer.made}</span>
          <span className="ml-auto flex items-center gap-4">
            <Code2 size={16} />
            <a className="hover:text-zinc-900 dark:hover:text-white" href="https://github.com/Racso24k/wishboard">{t.footer.frontend}</a>
            <a className="hover:text-zinc-900 dark:hover:text-white" href="https://github.com/Racso24k/wishboard-backend">{t.footer.backend}</a>
          </span>
        </div>
      </footer>
    </div>
  )
}

function Bubble({ mine = false, children }: { mine?: boolean; children: React.ReactNode }) {
  return (
    <div className={mine ? 'flex justify-end' : 'flex'}>
      <div
        className={
          mine
            ? 'max-w-[80%] rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-2 text-white'
            : 'max-w-[80%] rounded-2xl rounded-bl-sm bg-zinc-100 px-3 py-2 dark:bg-zinc-800'
        }
      >
        {children}
      </div>
    </div>
  )
}
