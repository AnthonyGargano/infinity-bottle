import type { AddEvent, BottleEvent, LedgerFile, Mashbill, MashbillDisclosure, RemoveEvent, Style } from './types.ts'
import { GRAIN_KEYS, STYLES } from './types.ts'

export const STORAGE_KEY = 'infinity-bottle-v1'

const DISCLOSURES: MashbillDisclosure[] = ['published', 'reported', 'custom', 'undisclosed']

export function emptyLedger(): LedgerFile {
  return {
    version: 1,
    settings: { name: 'Infinity bottle', capacityOz: 25.4 },
    events: [],
  }
}

function isStyle(value: unknown): value is Style {
  return typeof value === 'string' && STYLES.includes(value as Style)
}

function isDisclosure(value: unknown): value is MashbillDisclosure {
  return typeof value === 'string' && DISCLOSURES.includes(value as MashbillDisclosure)
}

function readMashbill(value: unknown): Mashbill | null {
  if (value == null) return null
  if (typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const bill = { corn: 0, rye: 0, wheat: 0, barley: 0 }
  for (const grain of GRAIN_KEYS) {
    const share = record[grain]
    if (typeof share !== 'number' || !Number.isFinite(share)) return null
    bill[grain] = share
  }
  return bill
}

function readAdd(value: Record<string, unknown>): AddEvent | null {
  if (value.type !== 'add') return null
  if (typeof value.id !== 'string' || typeof value.at !== 'string') return null
  if (typeof value.name !== 'string' || typeof value.volumeOz !== 'number') return null
  if (!isStyle(value.style)) return null
  const proof = value.proof
  if (proof != null && typeof proof !== 'number') return null
  const disclosure = isDisclosure(value.disclosure) ? value.disclosure : 'undisclosed'
  return {
    id: value.id,
    type: 'add',
    at: value.at,
    name: value.name,
    producer: typeof value.producer === 'string' ? value.producer : '',
    style: value.style,
    volumeOz: value.volumeOz,
    proof: proof ?? null,
    mashbill: readMashbill(value.mashbill),
    disclosure,
    note: typeof value.note === 'string' ? value.note : '',
  }
}

function readRemove(value: Record<string, unknown>): RemoveEvent | null {
  if (value.type !== 'remove') return null
  if (typeof value.id !== 'string' || typeof value.at !== 'string') return null
  if (typeof value.volumeOz !== 'number') return null
  return {
    id: value.id,
    type: 'remove',
    at: value.at,
    volumeOz: value.volumeOz,
    note: typeof value.note === 'string' ? value.note : '',
  }
}

export function parseLedger(value: unknown): LedgerFile | null {
  if (typeof value !== 'object' || value == null) return null
  const record = value as Record<string, unknown>
  if (record.version !== 1) return null
  if (typeof record.settings !== 'object' || record.settings == null) return null
  const settings = record.settings as Record<string, unknown>
  if (typeof settings.name !== 'string' || typeof settings.capacityOz !== 'number') return null
  if (!Array.isArray(record.events)) return null
  const events: BottleEvent[] = []
  for (const item of record.events) {
    if (typeof item !== 'object' || item == null) return null
    const event = item as Record<string, unknown>
    const parsed = event.type === 'add' ? readAdd(event) : event.type === 'remove' ? readRemove(event) : null
    if (!parsed) return null
    events.push(parsed)
  }
  return {
    version: 1,
    settings: { name: settings.name, capacityOz: settings.capacityOz },
    events,
  }
}

export function loadLedger(): LedgerFile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyLedger()
    return parseLedger(JSON.parse(raw)) ?? emptyLedger()
  } catch {
    return emptyLedger()
  }
}

export function saveLedger(ledger: LedgerFile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger))
}
