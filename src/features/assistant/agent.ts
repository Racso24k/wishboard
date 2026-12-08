import { SETUP_SLOTS } from '../../data/setupSlots'
import type { Language } from '../../i18n'
import { coveredAmount, goalProgress } from '../../lib/wish'
import { type ChatMessage, useAssistantStore } from '../../store/useAssistantStore'
import { useAuthStore } from '../../store/useAuthStore'
import { useWishStore } from '../../store/useWishStore'
import { type Content, generateContent, type Part } from './gemini'
import { executeTool, FUNCTION_DECLARATIONS } from './tools'

const HISTORY_MESSAGES = 20
const MAX_STEPS = 6

/** Foto compacta de los datos actuales para que el modelo pueda responder y usar ids. */
function buildDataSnapshot() {
  const { categories, wishes, owned, goals, setup } = useWishStore.getState()
  const pending = wishes.filter((w) => w.status !== 'comprado')
  const total = pending.reduce((s, w) => s + w.price, 0)
  const saved = pending.reduce((s, w) => s + coveredAmount(w), 0)
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
    wishes: wishes.map((w) => ({
      id: w.id,
      name: w.name,
      category: w.categoryId,
      price: w.price,
      saved: w.saved,
      missing: w.status === 'comprado' ? 0 : Math.max(0, w.price - w.saved),
      status: w.status,
      priority: w.priority,
      ...(w.link ? { link: w.link } : {}),
      ...(w.notes ? { notes: w.notes } : {}),
      ...(w.purchasedAt ? { purchasedAt: w.purchasedAt.slice(0, 10) } : {}),
    })),
    owned: owned.map((o) => ({
      id: o.id,
      name: o.name,
      category: o.categoryId,
      pricePaid: o.price,
      ...(o.currentValue !== undefined ? { currentValue: o.currentValue } : {}),
      purchased: `${o.purchaseYear}-${String(o.purchaseMonth).padStart(2, '0')}`,
      acquisition: o.acquisition,
      ...(o.notes ? { notes: o.notes } : {}),
    })),
    goals: goals.map((g) => ({
      id: g.id,
      title: g.title,
      type: g.type,
      status: g.status,
      progress: goalProgress(g),
      ...(g.targetDate ? { targetDate: g.targetDate } : {}),
      ...(g.description ? { description: g.description } : {}),
      milestones: g.milestones.map((m) => ({ id: m.id, title: m.title, done: m.done })),
    })),
    setup: Object.fromEntries(SETUP_SLOTS.map((s) => [s.key, setup[s.key] ?? null])),
    totals: {
      pendingWishesTotal: total,
      savedForPending: saved,
      stillNeeded: total - saved,
      ownedInvested: owned.reduce((s, o) => s + o.price, 0),
      ownedCount: owned.length,
    },
  }
}

function buildSystemPrompt(lang: Language): string {
  const { mascotName, memories } = useAssistantStore.getState()
  const nickname = useAuthStore.getState().profile?.nickname
  const language = lang === 'en' ? 'English' : 'Spanish (Peru)'
  const today = new Date().toISOString().slice(0, 10)
  const memoryLines = memories.length ? memories.map((m) => `- [${m.id}] ${m.text}`).join('\n') : '(none yet)'

  return `You are ${mascotName}, a friendly cat mascot living inside "Wishboard", the user's personal board of material wishes (things to buy, with savings), the things they ALREADY OWN ("Mis cosas": what they bought with their own money, gifts, etc.) and life goals. Always reply in ${language}. Today is ${today}.

${nickname ? `The user's nickname is "${nickname}": call them only by that nickname, never by a real name.\n\n` : ''}Personality: warm, playful and brief. A small cat touch now and then is fine, but don't overdo it.

What you do:
1. Answer questions about the user's wishes, savings, setup and goals using ONLY the DATA below. Do the math carefully. Money is in Peruvian soles; write amounts like "S/ 1,200.00".
2. When the user says they already have, bought or received something, register it with add_owned_item (ask the purchase month/year and price if missing). Celebrate what they own: help them see how much they have achieved.
3. Make changes with the tools whenever the user asks to add, edit, deposit or withdraw savings, mark as bought, delete, create goals, check milestones or assign setup pieces. Use the ids from DATA. You may call several tools in one turn.
4. Memory: when the user asks you to remember something, or shares a lasting personal fact or preference that will help later (budget, favorite brands, plans, deadlines), call save_memory with a short third-person note. Use MEMORIES to answer what you remember. Call delete_memory when asked to forget.

Rules:
- If a new wish has no price, ask for it in one short question, unless the user says they don't know (then use 0).
- Choose the most fitting existing category. PC parts, peripherals, chair or desk go to "setup" and should also get the matching setup_slot.
- Never invent wishes, prices or goals that are not in DATA. If a request is ambiguous (two similar items), ask briefly.
- After changing something, confirm what you did in one or two short sentences.
- Plain text only, short. Simple "- " lists are fine. No tables, no headings, no code.
- Setup slot keys: ${SETUP_SLOTS.map((s) => s.key).join(', ')}.

MEMORIES:
${memoryLines}

DATA (JSON):
${JSON.stringify(buildDataSnapshot())}`
}

/** Convierte el historial del chat en contents de Gemini (solo texto). */
function historyToContents(messages: ChatMessage[]): Content[] {
  const recent = messages.filter((m) => m.role !== 'error').slice(-HISTORY_MESSAGES)
  const contents: Content[] = recent.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.actions?.length ? `${m.text}\n[${m.actions.join('; ')}]` : m.text }],
  }))
  while (contents.length && contents[0].role !== 'user') contents.shift()
  return contents
}

export interface TurnResult {
  text: string
  actions: string[]
}

export async function runAssistantTurn(userText: string, lang: Language, signal?: AbortSignal): Promise<TurnResult> {
  const { apiKey, model, messages } = useAssistantStore.getState()
  const contents = historyToContents(messages)
  // el mensaje actual ya puede estar en el historial; si no, se agrega
  const last = contents.at(-1)
  if (!last || last.role !== 'user' || last.parts[0]?.text !== userText) {
    contents.push({ role: 'user', parts: [{ text: userText }] })
  }

  const actions: string[] = []
  for (let step = 0; step < MAX_STEPS; step++) {
    const reply = await generateContent({
      apiKey,
      model,
      systemInstruction: buildSystemPrompt(lang),
      contents,
      functionDeclarations: FUNCTION_DECLARATIONS,
      signal,
    })
    contents.push(reply)

    const calls = reply.parts.filter((p): p is Part & { functionCall: NonNullable<Part['functionCall']> } => !!p.functionCall)
    if (calls.length === 0) {
      const text = reply.parts
        .filter((p) => p.text && !p.thought)
        .map((p) => p.text)
        .join('')
        .trim()
      return { text, actions }
    }

    const responses: Part[] = calls.map(({ functionCall }) => {
      const outcome = executeTool(functionCall.name, functionCall.args ?? {}, lang)
      if (outcome.action) actions.push(outcome.action)
      return {
        functionResponse: {
          ...(functionCall.id ? { id: functionCall.id } : {}),
          name: functionCall.name,
          response: outcome.response,
        },
      }
    })
    contents.push({ role: 'user', parts: responses })
  }
  return { text: '', actions }
}
