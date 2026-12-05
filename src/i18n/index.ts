import { useCallback } from 'react'
import { useWishStore } from '../store/useWishStore'
import { en } from './en'
import { type Dictionary, es } from './es'

export type Language = 'es' | 'en'

export const LANGUAGES: { code: Language; label: string; locale: string; speech: string }[] = [
  { code: 'es', label: 'Español', locale: 'es-PE', speech: 'es-PE' },
  { code: 'en', label: 'English', locale: 'en-US', speech: 'en-US' },
]

const DICTIONARIES: Record<Language, Dictionary> = { es, en }

export function getLocale(lang: Language): string {
  return LANGUAGES.find((l) => l.code === lang)?.locale ?? 'es-PE'
}

function lookup(dict: Dictionary, path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], dict)
}

export function translate(lang: Language, path: string, vars?: Record<string, string | number>): string {
  const value = lookup(DICTIONARIES[lang], path) ?? lookup(es, path)
  if (typeof value !== 'string') return path
  if (!vars) return value
  return value.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`))
}

/** Hook de traducción: t('wishes.title'), t('dashboard.pendingCount', { n: 3 }) */
export function useT() {
  const lang = useWishStore((s) => s.language)
  const t = useCallback((path: string, vars?: Record<string, string | number>) => translate(lang, path, vars), [lang])
  const list = useCallback((path: string) => {
    const value = lookup(DICTIONARIES[lang], path)
    return Array.isArray(value) ? (value as string[]) : []
  }, [lang])
  return { t, list, lang, locale: getLocale(lang) }
}
