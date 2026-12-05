import { LayoutDashboard, Moon, Settings, Sparkles, Star, Sun, Target, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AssistantWidget } from '../features/assistant/AssistantWidget'
import { useT } from '../i18n'
import { useWishStore } from '../store/useWishStore'

const NAV = [
  { to: '/', key: 'home', icon: LayoutDashboard },
  { to: '/deseos', key: 'wishes', icon: Star },
  { to: '/setup', key: 'setup', icon: Sparkles },
  { to: '/metas', key: 'goals', icon: Target },
  { to: '/logrados', key: 'achieved', icon: Trophy },
  { to: '/ajustes', key: 'settings', icon: Settings },
]

function navClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
  }`
}

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

/** Aplica el tema elegido (oscuro, claro o el del sistema) y devuelve si se ve oscuro. */
function useApplyTheme() {
  const theme = useWishStore((s) => s.theme)
  const [systemDark, setSystemDark] = useState(() => darkQuery().matches)

  useEffect(() => {
    const mq = darkQuery()
    const onChange = () => setSystemDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const isDark = theme === 'dark' || (theme === 'system' && systemDark)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])
  return isDark
}

export function Layout() {
  const setTheme = useWishStore((s) => s.setTheme)
  const { t, lang } = useT()
  const isDark = useApplyTheme()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const ThemeIcon = isDark ? Sun : Moon
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark')

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar escritorio */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-zinc-200 p-4 md:flex dark:border-zinc-800">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <Star size={18} fill="currentColor" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Wishboard</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={navClass}>
              <Icon size={18} />
              {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>
        <button className="btn-ghost justify-start" onClick={toggleTheme}>
          <ThemeIcon size={18} />
          {isDark ? t('nav.lightTheme') : t('nav.darkTheme')}
        </button>
      </aside>

      {/* Header móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-zinc-50/90 px-4 py-3 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <Star size={16} fill="currentColor" />
          </div>
          <span className="font-semibold">Wishboard</span>
        </div>
        <button className="btn-ghost p-2" onClick={toggleTheme} aria-label={t('nav.toggleTheme')}>
          <ThemeIcon size={18} />
        </button>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 md:px-8 md:pt-10 md:pb-28">
        <Outlet />
      </main>

      {/* Navegación inferior móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-zinc-200 bg-zinc-50/95 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        {NAV.map(({ to, key, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
                isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'
              }`
            }
          >
            <Icon size={20} />
            {t(`nav.${key}`)}
          </NavLink>
        ))}
      </nav>

      <AssistantWidget />
    </div>
  )
}
