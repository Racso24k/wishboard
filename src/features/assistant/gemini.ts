/**
 * Cliente mínimo de la API REST de Gemini (generateContent + function calling).
 * Se llama directo desde el navegador con la API key del usuario.
 */

const BASE = 'https://generativelanguage.googleapis.com/v1beta'

export interface FunctionCall {
  id?: string
  name: string
  args?: Record<string, unknown>
}

export interface Part {
  text?: string
  thought?: boolean
  functionCall?: FunctionCall
  functionResponse?: { id?: string; name: string; response: Record<string, unknown> }
  /** Gemini 3 devuelve firmas de razonamiento que hay que reenviar tal cual */
  thoughtSignature?: string
  [key: string]: unknown
}

export interface Content {
  role: 'user' | 'model'
  parts: Part[]
}

export interface FunctionDeclaration {
  name: string
  description: string
  parameters?: Record<string, unknown>
}

export type GeminiErrorKind = 'invalidKey' | 'rateLimit' | 'model' | 'network' | 'generic'

export class GeminiError extends Error {
  kind: GeminiErrorKind
  constructor(kind: GeminiErrorKind, message: string) {
    super(message)
    this.kind = kind
  }
}

async function request(url: string, init?: RequestInit): Promise<unknown> {
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw new GeminiError('network', 'network')
  }
  const body = (await res.json().catch(() => ({}))) as { error?: { message?: string; status?: string } }
  if (res.ok) return body

  const message = body.error?.message ?? `HTTP ${res.status}`
  if (res.status === 429) throw new GeminiError('rateLimit', message)
  if (res.status === 404) throw new GeminiError('model', message)
  if (res.status === 401 || res.status === 403 || /api key/i.test(message)) throw new GeminiError('invalidKey', message)
  throw new GeminiError('generic', message)
}

export async function generateContent(opts: {
  apiKey: string
  model: string
  systemInstruction: string
  contents: Content[]
  functionDeclarations: FunctionDeclaration[]
  signal?: AbortSignal
}): Promise<Content> {
  const url = `${BASE}/models/${encodeURIComponent(opts.model)}:generateContent?key=${encodeURIComponent(opts.apiKey)}`
  const data = (await request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: opts.signal,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.systemInstruction }] },
      contents: opts.contents,
      tools: [{ functionDeclarations: opts.functionDeclarations }],
    }),
  })) as { candidates?: { content?: Content }[] }

  const content = data.candidates?.[0]?.content
  return { role: 'model', parts: content?.parts ?? [] }
}

/** Modelos de texto disponibles para la key (para elegir en Ajustes). */
export async function listModels(apiKey: string): Promise<string[]> {
  const data = (await request(`${BASE}/models?pageSize=1000&key=${encodeURIComponent(apiKey)}`)) as {
    models?: { name: string; supportedGenerationMethods?: string[] }[]
  }
  const excluded = /(tts|image|embedding|live|audio|robotics|computer|veo|imagen|aqa|omni)/i
  return (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((name) => name.startsWith('gemini') && !excluded.test(name))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
}
