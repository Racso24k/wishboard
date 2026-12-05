import { useCallback, useEffect, useState } from 'react'
import { useT } from '../../i18n'
import { useAssistantStore } from '../../store/useAssistantStore'
import { ChatPanel } from './ChatPanel'
import { Mascot, type MascotState } from './Mascot'

/** Botón flotante con la mascota; abre el chat con clic o con Ctrl/Cmd + K. */
export function AssistantWidget() {
  const { t } = useT()
  const mascotName = useAssistantStore((s) => s.mascotName)
  const mascotColor = useAssistantStore((s) => s.mascotColor)
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<MascotState>('idle')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    setState('idle')
  }, [])

  if (open) return <ChatPanel onClose={close} onMascotState={setState} />

  return (
    <button
      onClick={() => setOpen(true)}
      aria-label={t('assistant.open', { name: mascotName })}
      className="group fixed right-4 bottom-20 z-40 rounded-full bg-white p-1.5 shadow-lg ring-1 ring-zinc-200 transition hover:scale-105 md:right-6 md:bottom-6 dark:bg-zinc-900 dark:ring-zinc-800"
    >
      <Mascot state={state} color={mascotColor} size={58} />
      <span className="pointer-events-none absolute right-full bottom-1/2 mr-3 translate-y-1/2 rounded-lg bg-zinc-900 px-2.5 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow transition group-hover:opacity-100 dark:bg-white dark:text-zinc-900">
        {t('assistant.open', { name: mascotName })}
      </span>
    </button>
  )
}
