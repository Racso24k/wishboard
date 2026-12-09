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

const recorderSupported = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/**
 * Algunos navegadores (Brave, Arc, Opera y otros Chromium) exponen la API de dictado pero no tienen
 * el servicio que transcribe: fallan al instante con "network". Cuando pasa, se recuerda y desde ahí
 * se graba el audio y lo transcribe Gemini.
 */
const MODE_KEY = 'wishboard-voice-mode'
const readMode = () => {
  try {
    return localStorage.getItem(MODE_KEY)
  } catch {
    return null
  }
}
const rememberRecorder = () => {
  try {
    localStorage.setItem(MODE_KEY, 'recorder')
  } catch {
    /* modo privado */
  }
}
const preferNative = () => !!getRecognitionCtor() && readMode() !== 'recorder'

export const speechRecognitionSupported = () => !!getRecognitionCtor() || recorderSupported()

export type VoiceError = 'denied' | 'noMic' | 'noSpeech' | 'failed' | 'unsupported'

const NATIVE_SILENCE_MS = 2200 // pausa que da por terminada la frase en el dictado del navegador
const REC_SILENCE_MS = 1600 // pausa tras hablar que detiene la grabación
const REC_NO_SPEECH_MS = 8000 // si no se oye nada en este tiempo, se cancela
const REC_MAX_MS = 60000

function pickMime() {
  const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
  return options.find((m) => MediaRecorder.isTypeSupported?.(m)) ?? ''
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

interface VoiceOptions {
  lang: string
  onFinal: (text: string) => void
  onError: (e: VoiceError) => void
  /** Transcribe audio grabado (respaldo). Devuelve el texto. */
  transcribe: (base64: string, mimeType: string) => Promise<string>
}

/**
 * Entrada por voz. Usa el dictado del navegador cuando funciona (texto en vivo mientras hablas);
 * si no existe o falla por falta de servicio, graba y transcribe con Gemini. En ambos casos se
 * detiene solo tras una pausa, o al tocar el botón otra vez.
 */
export function useVoiceInput({ lang, onFinal, onError, transcribe }: VoiceOptions) {
  const [listening, setListening] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const [interim, setInterim] = useState('')
  const cbRef = useRef({ onFinal, onError, transcribe })
  const stopRef = useRef<(() => void) | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    cbRef.current = { onFinal, onError, transcribe }
  }, [onFinal, onError, transcribe])

  useEffect(() => () => cancelRef.current?.(), [])

  const startRecorder = useCallback(async () => {
    if (!recorderSupported()) {
      cbRef.current.onError('unsupported')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    } catch (err) {
      const name = (err as DOMException).name
      cbRef.current.onError(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'noMic')
      return
    }
    const mimeType = pickMime()
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const chunks: Blob[] = []
    const audioCtx = new AudioContext()
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 1024
    audioCtx.createMediaStreamSource(stream).connect(analyser)
    const buffer = new Float32Array(analyser.fftSize)

    let heardSpeech = false
    let cancelled = false
    const startedAt = performance.now()
    let lastVoiceAt = startedAt
    let frame = 0

    const cleanup = () => {
      cancelAnimationFrame(frame)
      stream.getTracks().forEach((tr) => tr.stop())
      audioCtx.close().catch(() => {})
      stopRef.current = null
      cancelRef.current = null
    }
    const finish = () => {
      if (recorder.state !== 'inactive') recorder.stop()
    }

    // detección de silencio por volumen
    const tick = () => {
      analyser.getFloatTimeDomainData(buffer)
      let sum = 0
      for (const v of buffer) sum += v * v
      const rms = Math.sqrt(sum / buffer.length)
      const now = performance.now()
      if (rms > 0.02) {
        heardSpeech = true
        lastVoiceAt = now
      }
      if ((heardSpeech && now - lastVoiceAt > REC_SILENCE_MS) || (!heardSpeech && now - startedAt > REC_NO_SPEECH_MS) || now - startedAt > REC_MAX_MS) {
        finish()
        return
      }
      frame = requestAnimationFrame(tick)
    }

    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    recorder.onstop = async () => {
      cleanup()
      setListening(false)
      if (cancelled) return
      if (!heardSpeech) {
        cbRef.current.onError('noSpeech')
        return
      }
      setTranscribing(true)
      try {
        const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' })
        const text = await cbRef.current.transcribe(await blobToBase64(blob), blob.type.split(';')[0])
        if (text) cbRef.current.onFinal(text)
        else cbRef.current.onError('noSpeech')
      } catch {
        cbRef.current.onError('failed')
      } finally {
        setTranscribing(false)
      }
    }

    stopRef.current = finish
    cancelRef.current = () => {
      cancelled = true
      finish()
      cleanup()
    }
    recorder.start()
    setInterim('')
    setListening(true)
    frame = requestAnimationFrame(tick)
  }, [])

  const startNative = useCallback(() => {
    const Ctor = getRecognitionCtor()!
    const rec = new Ctor()
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = true
    let finalText = ''
    let gotResult = false
    let fallingBack = false
    let silenceTimer = 0

    const armSilence = () => {
      clearTimeout(silenceTimer)
      silenceTimer = window.setTimeout(() => rec.stop(), NATIVE_SILENCE_MS)
    }

    rec.onresult = (e) => {
      gotResult = true
      let done = ''
      let partial = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) done += r[0].transcript
        else partial += r[0].transcript
      }
      finalText = done
      setInterim((done + partial).trim())
      armSilence()
    }
    rec.onerror = (e) => {
      if (e.error === 'aborted') return
      // sin servicio de transcripción en este navegador: pasar a grabar + Gemini
      if (!gotResult && (e.error === 'network' || e.error === 'service-not-allowed' || e.error === 'language-not-supported')) {
        fallingBack = true
        rememberRecorder()
        return
      }
      if (e.error === 'not-allowed') cbRef.current.onError('denied')
      else if (e.error === 'audio-capture') cbRef.current.onError('noMic')
      else if (e.error === 'no-speech') cbRef.current.onError('noSpeech')
      else cbRef.current.onError('failed')
    }
    rec.onend = () => {
      clearTimeout(silenceTimer)
      stopRef.current = null
      cancelRef.current = null
      setInterim('')
      if (fallingBack) {
        void startRecorder()
        return
      }
      setListening(false)
      const text = finalText.trim()
      if (text) cbRef.current.onFinal(text)
    }

    stopRef.current = () => rec.stop()
    cancelRef.current = () => {
      clearTimeout(silenceTimer)
      rec.abort()
    }
    rec.start()
    setInterim('')
    setListening(true)
  }, [lang, startRecorder])

  const start = useCallback(() => {
    cancelRef.current?.()
    if (preferNative()) startNative()
    else void startRecorder()
  }, [startNative, startRecorder])

  const stop = useCallback(() => stopRef.current?.(), [])

  return { listening, transcribing, interim, start, stop }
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
