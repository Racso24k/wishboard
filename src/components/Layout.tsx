import { LayoutDashboard, Moon, Settings, Sparkles, Star, Sun, Target, Trophy } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useWishStore } from '../store/useWishStore'

const NAV = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard },
  { to: '/deseos', label: 'Deseos', icon: Star },
  { to: '/setup', label: 'Mi Setup', icon: Sparkles },
  { to: '/metas', label: 'Metas', icon: Target },
  { to: '/logrados', label: 'Logrados', icon: Trophy },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
]

function navClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
  }`
}

export function Layout() {
  const theme = useWishStore((s) => s.theme)
  const setTheme = useWishStore((s) => s.setTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')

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
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={navClass}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button className="btn-ghost justify-start" onClick={toggleTheme}>
          <ThemeIcon size={18} />
          {theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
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
        <button className="btn-ghost p-2" onClick={toggleTheme} aria-label="Cambiar tema">
          <ThemeIcon size={18} />
        </button>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 md:px-8 md:py-10">
        <Outlet />
      </main>

      {/* Navegación inferior móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-zinc-200 bg-zinc-50/95 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        {NAV.map(({ to, label, icon: Icon }) => (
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
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
