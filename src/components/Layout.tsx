import {
  LayoutDashboard,
  type LucideIcon,
  Menu,
  Moon,
  Package,
  Settings,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { SyncBadge } from '../features/account/AccountPage'
import { AssistantWidget } from '../features/assistant/AssistantWidget'
import { useT } from '../i18n'
import { cloudEnabled } from '../lib/supabase'
import { useAuthStore } from '../store/useAuthStore'
import { useWishStore } from '../store/useWishStore'
import { Avatar } from './Avatar'

interface NavItem {
  to: string
  key: string
  icon: LucideIcon
}

const MAIN: NavItem[] = [
  { to: '/', key: 'home', icon: LayoutDashboard },
  { to: '/deseos', key: 'wishes', icon: Star },
  { to: '/cosas', key: 'owned', icon: Package },
  { to: '/setup', key: 'setup', icon: Sparkles },
  { to: '/metas', key: 'goals', icon: Target },
  { to: '/logrados', key: 'achieved', icon: Trophy },
  { to: '/comunidad', key: 'community', icon: Users },
]

/** En el celular: 4 accesos directos + "Más" */
const MOBILE_MAIN = ['/', '/deseos', '/cosas', '/comunidad']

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

/** Tras entrar por primera vez, lleva a completar el perfil. */
function useProfileOnboarding() {
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const navigate = useNavigate()
  const location = useLocation()
  const done = useRef(false)
  useEffect(() => {
    if (done.current || !user || !profile) return
    done.current = true
    if (!profile.nickname && location.pathname !== '/cuenta') navigate('/cuenta')
  }, [user, profile, location.pathname, navigate])
}

function AccountChip() {
  const { t } = useT()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  if (!cloudEnabled) return null
  return (
    <NavLink to="/cuenta" className={({ isActive }) => `${navClass({ isActive })} !py-2.5`}>
      {user ? <Avatar url={profile?.avatar_url} name={profile?.nickname ?? user.email} size={26} /> : <UserRound size={18} />}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{user ? (profile?.nickname ? `@${profile.nickname}` : t('nav.account')) : t('account.signIn')}</span>
        {user && <SyncBadge />}
      </span>
    </NavLink>
  )
}

export function Layout() {
  const setTheme = useWishStore((s) => s.setTheme)
  const { t, lang } = useT()
  const isDark = useApplyTheme()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  useProfileOnboarding()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const ThemeIcon = isDark ? Sun : Moon
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark')

  const moreItems: NavItem[] = [
    ...MAIN.filter((n) => !MOBILE_MAIN.includes(n.to)),
    ...(cloudEnabled ? [{ to: '/cuenta', key: 'account', icon: UserRound }] : []),
    { to: '/ajustes', key: 'settings', icon: Settings },
  ]
  const moreActive = moreItems.some((n) => location.pathname.startsWith(n.to))

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar escritorio */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-zinc-200 p-4 md:flex dark:border-zinc-800">
        <Link to="/" className="mb-8 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <Star size={18} fill="currentColor" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Wishboard</span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {MAIN.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={navClass}>
              <Icon size={18} />
              {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-1 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <AccountChip />
          <NavLink to="/ajustes" className={navClass}>
            <Settings size={18} /> {t('nav.settings')}
          </NavLink>
          <button className="btn-ghost justify-start" onClick={toggleTheme}>
            <ThemeIcon size={18} />
            {isDark ? t('nav.lightTheme') : t('nav.darkTheme')}
          </button>
        </div>
      </aside>

      {/* Header móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-zinc-50/90 px-4 py-3 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/90">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <Star size={16} fill="currentColor" />
          </div>
          <span className="font-semibold">Wishboard</span>
        </Link>
        <button className="btn-ghost p-2" onClick={toggleTheme} aria-label={t('nav.toggleTheme')}>
          <ThemeIcon size={18} />
        </button>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 md:px-8 md:pt-10 md:pb-28">
        <Outlet />
      </main>

      {/* Menú "Más" en el celular */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <nav className="chat-in absolute inset-x-3 bottom-20 grid gap-1 rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900" onClick={(e) => e.stopPropagation()}>
            {moreItems.map(({ to, key, icon: Icon }) => (
              <NavLink key={to} to={to} className={navClass} onClick={() => setMoreOpen(false)}>
                <Icon size={18} /> {t(`nav.${key}`)}
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      {/* Navegación inferior móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-zinc-200 bg-zinc-50/95 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        {MAIN.filter((n) => MOBILE_MAIN.includes(n.to)).map(({ to, key, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setMoreOpen(false)}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}`
            }
          >
            <Icon size={20} />
            {t(`nav.${key}`)}
          </NavLink>
        ))}
        <button
          onClick={() => setMoreOpen((o) => !o)}
          className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${moreActive || moreOpen ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}`}
        >
          {moreOpen ? <X size={20} /> : <Menu size={20} />}
          {t('nav.more')}
        </button>
      </nav>

      <AssistantWidget />
    </div>
  )
}
