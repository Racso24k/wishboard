import type { LandingLang } from './copy'

// Preferencias de la landing (idioma y tema), separadas de las de la app.
const PREFS_KEY = 'wishboard-landing'

export function readPrefs(): { lang?: LandingLang; theme?: 'dark' | 'light' } {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
  } catch {
    return {}
  }
}

export function initialLang(): LandingLang {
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

export function hasSession() {
  try {
    return Boolean(localStorage.getItem('wishboard-auth') || localStorage.getItem('wishboard-v1'))
  } catch {
    return false
  }
}

export function savePrefs(patch: Record<string, string>) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }))
  } catch {
    /* modo privado */
  }
}

/** Tema de la landing: aplica la clase dark y lo recuerda. */
export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
  savePrefs({ theme: dark ? 'dark' : 'light' })
}
