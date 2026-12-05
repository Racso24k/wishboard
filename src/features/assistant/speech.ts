import { useCallback, useEffect, useRef, useState } from 'react'

/* Tipos mínimos de la Web Speech API (no todos los navegadores los incluyen en lib.dom). */
interface RecognitionAlternative {
  transcript: string
}
interface RecognitionResult {
  isFinal: boolean
  0: RecognitionAlternative
}
interface RecognitionEvent {
  resultIndex: number
  results: ArrayLike<RecognitionResult>
}
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type RecognitionCtor = new () => Recognition

function getRecognitionCtor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export const speechRecognitionSupported = () => !!getRecognitionCtor()

/** Dictado por voz: entrega el texto parcial mientras hablas y llama a onFinal al terminar. */
export function useSpeechRecognition(lang: string, onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const recRef = useRef<Recognition | null>(null)
  const finalRef = useRef('')
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  useEffect(() => () => recRef.current?.abort(), [])

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) return false
    recRef.current?.abort()
    const rec = new Ctor()
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = false
    finalRef.current = ''
    setInterim('')

    rec.onresult = (e) => {
      let finalText = ''
      let partial = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else partial += r[0].transcript
      }
      finalRef.current = finalText
      setInterim((finalText + partial).trim())
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => {
      setListening(false)
      const text = finalRef.current.trim()
      setInterim('')
      if (text) onFinalRef.current(text)
    }
    recRef.current = rec
    rec.start()
    setListening(true)
    return true
  }, [lang])

  const stop = useCallback(() => recRef.current?.stop(), [])

  return { listening, interim, start, stop }
}

/** Lee un texto en voz alta. Devuelve false si el navegador no puede. */
export function speak(text: string, lang: string, handlers: { onStart?: () => void; onEnd?: () => void } = {}): boolean {
  if (!('speechSynthesis' in window) || !text) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text.replace(/[*_#`]/g, ''))
  utterance.lang = lang
  const prefix = lang.slice(0, 2)
  const voice =
    window.speechSynthesis.getVoices().find((v) => v.lang === lang) ??
    window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(prefix))
  if (voice) utterance.voice = voice
  utterance.rate = 1.05
  utterance.onstart = () => handlers.onStart?.()
  utterance.onend = () => handlers.onEnd?.()
  utterance.onerror = () => handlers.onEnd?.()
  window.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}
