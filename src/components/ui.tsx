import type { LucideIcon } from 'lucide-react'
import { createElement, type ReactNode } from 'react'
import { getCategoryIcon } from '../lib/icons'
import { useT } from '../i18n'
import type { GoalStatus, Priority, WishStatus } from '../types'

export function ProgressBar({ value, tone = 'emerald' }: { value: number; tone?: 'emerald' | 'sky' }) {
  const color = tone === 'sky' ? 'bg-sky-500' : 'bg-emerald-500'
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
    </div>
  )
}

const STATUS_STYLE: Record<WishStatus, string> = {
  deseado: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  ahorrando: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  comprado: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
}

const PRIORITY_STYLE: Record<Priority, string> = {
  alta: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  media: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  baja: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
}

const GOAL_STATUS_STYLE: Record<GoalStatus, string> = {
  pendiente: STATUS_STYLE.deseado,
  en_progreso: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  logrado: STATUS_STYLE.comprado,
}

function Pill({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${className}`}>{children}</span>
}

export function StatusBadge({ status }: { status: WishStatus }) {
  const { t } = useT()
  return <Pill className={STATUS_STYLE[status]}>{t(`status.${status}`)}</Pill>
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { t } = useT()
  return <Pill className={PRIORITY_STYLE[priority]}>{t(`priorityBadge.${priority}`)}</Pill>
}

export function GoalStatusBadge({ status }: { status: GoalStatus }) {
  const { t } = useT()
  return <Pill className={GOAL_STATUS_STYLE[status]}>{t(`goalStatus.${status}`)}</Pill>
}

export function CategoryIcon({ icon, size = 18, className = '' }: { icon: string; size?: number; className?: string }) {
  return createElement(getCategoryIcon(icon), { size, className })
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'text-emerald-500',
}: {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  accent?: string
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
        <Icon size={18} className={accent} />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon size={32} className="text-zinc-400" />
      <p className="font-medium">{title}</p>
      {text && <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
