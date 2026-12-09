import { Check, KeyRound, Mic, MicOff, RotateCcw, SendHorizontal, Trash2, Volume2, VolumeX, X } from 'lucide-react'
import { type FormEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import { LANGUAGES, useT } from '../../i18n'
import { useAssistantStore } from '../../store/useAssistantStore'
import { selectAppData, useWishStore } from '../../store/useWishStore'
import type { AppData } from '../../types'
import { runAssistantTurn } from './agent'
import { GeminiError, transcribeAudio } from './gemini'
import { Mascot, type MascotState } from './Mascot'
import { speak, speechRecognitionSupported, stopSpeaking, useVoiceInput, type VoiceError } from './speech'

const snapshot = (): AppData => selectAppData(useWishStore.getState())

/** Texto simple con saltos de línea, listas "- " y **negritas**. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        const bullet = /^\s*[-*•]\s+/.test(line)
        const content = line.replace(/^\s*[-*•]\s+/, '')
        const parts = content.split(/(\*\*[^*]+\*\*)/g).map((p, j) =>
          p.startsWith('**') && p.endsWith('**') ? <strong key={j}>{p.slice(2, -2)}</strong> : <span key={j}>{p}</span>,
        )
        if (!line.trim()) return <div key={i} className="h-2" />
        return bullet ? (
          <div key={i} className="flex gap-2 pl-1"><span>•</span><span>{parts}</span></div>
        ) : (
          <p key={i}>{parts}</p>
        )
      })}
    </>
  )
}

interface Props {
  onClose: () => void
  onMascotState: (s: MascotState) => void
}

export function ChatPanel({ onClose, onMascotState }: Props) {
  const { t, list, lang } = useT()
  const speechLang = LANGUAGES.find((l) => l.code === lang)?.speech ?? 'es-PE'
  const { apiKey, mascotName, mascotColor, voiceReplies, messages, addMessage, clearMessages, setConfig } = useAssistantStore()

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [talking, setTalking] = useState(false)
  const [happy, setHappy] = useState(false)
  const [keyDraft, setKeyDraft] = useState('')
  const [notice, setNotice] = useState('')
  const [undo, setUndo] = useState<{ messageId: string; data: AppData } | null>(null)

  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(
    async (raw: string, viaVoice = false) => {
      const text = raw.trim()
      if (!text || loading) return
      setInput('')
      setNotice('')
      addMessage({ role: 'user', text })
      setLoading(true)
      stopSpeaking()

      const before = snapshot()
      abortRef.current = new AbortController()
      try {
        const result = await runAssistantTurn(text, lang, abortRef.current.signal)
        const reply = result.text || (result.actions.length ? '✓' : t('assistant.errors.empty'))
        const id = addMessage({ role: 'assistant', text: reply, actions: result.actions.length ? result.actions : undefined })
        if (result.actions.length) {
          const after = snapshot()
          const changed = (Object.keys(before) as (keyof AppData)[]).some((k) => before[k] !== after[k])
          setUndo(changed ? { messageId: id, data: before } : null)
          setHappy(true)
          setTimeout(() => setHappy(false), 1600)
        }
        if (viaVoice || useAssistantStore.getState().voiceReplies) {
          speak(reply, speechLang, { onStart: () => setTalking(true), onEnd: () => setTalking(false) })
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        const kind = err instanceof GeminiError ? err.kind : 'generic'
        const model = useAssistantStore.getState().model
        addMessage({ role: 'error', text: t(`assistant.errors.${kind}`, { model, msg: (err as Error).message }) })
      } finally {
        setLoading(false)
        abortRef.current = null
      }
    },
    [addMessage, lang, loading, speechLang, t],
  )

  const onVoiceFinal = useCallback((text: string) => send(text, true), [send])
  const onVoiceError = useCallback((e: VoiceError) => setNotice(t(`assistant.voiceErrors.${e}`)), [t])
  const transcribe = useCallback(
    (base64: string, mimeType: string) => {
      const { apiKey: key, model } = useAssistantStore.getState()
      return transcribeAudio({ apiKey: key, model, base64, mimeType, language: speechLang })
    },
    [speechLang],
  )
  const { listening, transcribing, interim, start, stop } = useVoiceInput({
    lang: speechLang,
    onFinal: onVoiceFinal,
    onError: onVoiceError,
    transcribe,
  })
  const busy = loading || transcribing

  useEffect(() => {
    onMascotState(listening ? 'listening' : busy ? 'thinking' : talking ? 'talking' : happy ? 'happy' : 'idle')
  }, [listening, busy, talking, happy, onMascotState])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, loading, interim])

  useEffect(() => {
    inputRef.current?.focus()
    return () => {
      abortRef.current?.abort()
      stopSpeaking()
    }
  }, [])

  const toggleMic = () => {
    if (listening) return stop()
    stopSpeaking()
    setNotice('')
    if (!speechRecognitionSupported()) return setNotice(t('assistant.noVoiceSupport'))
    start()
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(input)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const doUndo = () => {
    if (!undo) return
    useWishStore.getState().importData(undo.data)
    setUndo(null)
    setNotice(t('assistant.undone'))
  }

  const state: MascotState = listening ? 'listening' : busy ? 'thinking' : talking ? 'talking' : happy ? 'happy' : 'idle'
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
  const busyText = listening ? t('assistant.listening') : transcribing ? t('assistant.transcribing') : loading ? t('assistant.thinking') : null

  return (
    <div
      role="dialog"
      aria-label={t('assistant.title')}
      className="chat-in fixed inset-0 z-50 flex flex-col bg-zinc-50 sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(640px,calc(100vh-3rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:border-zinc-200 sm:shadow-2xl dark:bg-zinc-900 sm:dark:border-zinc-800"
    >
      {/* cabecera */}
      <header className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <Mascot state={state} color={mascotColor} size={46} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{mascotName}</p>
          {busyText ? (
            <p className="truncate text-xs text-emerald-600 dark:text-emerald-400">{busyText}</p>
          ) : (
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              <span className="sm:hidden">{t('assistant.online')}</span>
              <span className="hidden sm:inline">{t('assistant.shortcut', { keys: isMac ? '⌘ + K' : 'Ctrl + K' })}</span>
            </p>
          )}
        </div>
        <button
          className="btn-ghost p-2"
          title={voiceReplies ? t('assistant.voiceOn') : t('assistant.voiceOff')}
          aria-label={voiceReplies ? t('assistant.voiceOn') : t('assistant.voiceOff')}
          onClick={() => {
            if (voiceReplies) stopSpeaking()
            setConfig({ voiceReplies: !voiceReplies })
          }}
        >
          {voiceReplies ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        {messages.length > 0 && (
          <button
            className="btn-ghost p-2"
            title={t('assistant.clearChat')}
            aria-label={t('assistant.clearChat')}
            onClick={() => confirm(t('assistant.confirmClear')) && (clearMessages(), setUndo(null))}
          >
            <Trash2 size={18} />
          </button>
        )}
        <button className="btn-ghost p-2" onClick={onClose} aria-label={t('common.close')}>
          <X size={18} />
        </button>
      </header>

      {/* mensajes */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm">
        {!apiKey ? (
          <div className="card space-y-3 p-4">
            <p className="flex items-center gap-2 font-semibold"><KeyRound size={16} className="text-emerald-500" /> {t('assistant.needKeyTitle')}</p>
            <p className="text-zinc-600 dark:text-zinc-400">{t('assistant.needKeyText')}</p>
            <a className="btn-primary w-full" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
              {t('assistant.getKey')}
            </a>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (keyDraft.trim()) setConfig({ apiKey: keyDraft.trim() })
              }}
            >
              <input className="input" type="password" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} placeholder={t('assistant.keyPlaceholder')} autoComplete="off" />
              <button className="btn-ghost shrink-0 border border-zinc-300 dark:border-zinc-700" type="submit">{t('assistant.saveKey')}</button>
            </form>
          </div>
        ) : messages.length === 0 ? (
          <div className="space-y-3">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm dark:bg-zinc-800">
              {t('assistant.greeting', { name: mascotName })}
            </div>
            <div className="flex flex-wrap gap-2">
              {list('assistant.suggestions').map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-emerald-500/40 px-3 py-1.5 text-left text-xs text-emerald-700 transition hover:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {apiKey &&
          messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-600 px-3.5 py-2.5 whitespace-pre-wrap text-white">{m.text}</div>
              </div>
            ) : m.role === 'error' ? (
              <div key={m.id} className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-red-700 dark:text-red-300">{m.text}</div>
            ) : (
              <div key={m.id} className="max-w-[90%] space-y-2">
                <div className="space-y-1 rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm dark:bg-zinc-800">
                  <RichText text={m.text} />
                </div>
                {m.actions && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.actions.map((a, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                        <Check size={11} /> {a}
                      </span>
                    ))}
                    {undo?.messageId === m.id && (
                      <button onClick={doUndo} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800">
                        <RotateCcw size={11} /> {t('assistant.undoChanges')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ),
          )}

        {loading && (
          <div className="inline-flex gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm dark:bg-zinc-800">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
        {notice && <p className="text-center text-xs text-zinc-500">{notice}</p>}
      </div>

      {/* entrada */}
      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={toggleMic}
          disabled={!apiKey || busy}
          title={listening ? t('assistant.stopListening') : t('assistant.listen')}
          aria-label={listening ? t('assistant.stopListening') : t('assistant.listen')}
          className={`btn shrink-0 rounded-full p-2.5 ${listening ? 'bg-red-500 text-white hover:bg-red-400' : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'}`}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <textarea
          ref={inputRef}
          rows={1}
          value={listening || transcribing ? interim : input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={!apiKey || listening || transcribing}
          placeholder={listening ? t('assistant.listening') : transcribing ? t('assistant.transcribing') : t('assistant.placeholder', { name: mascotName })}
          className="input max-h-32 min-h-[42px] resize-none"
        />
        <button type="submit" disabled={!apiKey || loading || !input.trim()} className="btn-primary shrink-0 rounded-full p-2.5" aria-label={t('assistant.send')}>
          <SendHorizontal size={18} />
        </button>
      </form>
    </div>
  )
}
