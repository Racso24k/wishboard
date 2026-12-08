import type { AppData } from '../types'

interface BackupFile {
  app: 'wishboard'
  version: 1
  exportedAt: string
  data: AppData
}

export function exportBackup(data: AppData): void {
  const file: BackupFile = { app: 'wishboard', version: 1, exportedAt: new Date().toISOString(), data }
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `wishboard-respaldo-${date}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function readBackup(file: File): Promise<AppData> {
  const text = await file.text()
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('errInvalidJson')
  }
  const backup = parsed as Partial<BackupFile>
  const data = backup?.data
  if (
    backup?.app !== 'wishboard' ||
    !data ||
    !Array.isArray(data.categories) ||
    !Array.isArray(data.wishes) ||
    !Array.isArray(data.goals) ||
    typeof data.setup !== 'object'
  ) {
    throw new Error('errNotBackup')
  }
  return {
    categories: data.categories,
    wishes: data.wishes,
    owned: Array.isArray(data.owned) ? data.owned : [],
    goals: data.goals.map((g) => ({ ...g, milestones: g.milestones ?? [], progress: g.progress ?? 0 })),
    setup: data.setup ?? {},
  }
}
