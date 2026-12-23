export const GRAIN_KEYS = ['corn', 'rye', 'wheat', 'barley'] as const
export type Grain = (typeof GRAIN_KEYS)[number]

export const STYLES = ['bourbon', 'rye', 'tennessee', 'other'] as const
export type Style = (typeof STYLES)[number]

/** Corn, rye, wheat, and malted barley. Shares are percents and sum to 100. */
export interface Mashbill {
  corn: number
  rye: number
  wheat: number
  barley: number
}

/**
 * published: the distillery has stated this recipe.
 * reported: a widely circulated estimate the distillery has not confirmed.
 * custom: typed in for this pour.
 * undisclosed: no grain bill, left out of the average.
 */
export type MashbillDisclosure = 'published' | 'reported' | 'custom' | 'undisclosed'

export interface CatalogEntry {
  id: string
  name: string
  producer: string
  style: Style
  /** Label proof. Null when the bottle is barrel proof and the number changes. */
  proof: number | null
  mashbill: Mashbill | null
  disclosure: Exclude<MashbillDisclosure, 'custom'>
  note: string
  aliases: string[]
}

export interface AddEvent {
  id: string
  type: 'add'
  at: string
  name: string
  producer: string
  style: Style
  volumeOz: number
  proof: number | null
  mashbill: Mashbill | null
  disclosure: MashbillDisclosure
  note: string
}

export interface RemoveEvent {
  id: string
  type: 'remove'
  at: string
  volumeOz: number
  note: string
}

export type BottleEvent = AddEvent | RemoveEvent

export interface BottleSettings {
  name: string
  capacityOz: number
}

export interface LedgerFile {
  version: 1
  settings: BottleSettings
  events: BottleEvent[]
}

export interface SourceShare {
  eventId: string
  name: string
  producer: string
  style: Style
  remainingOz: number
  originalOz: number
  percent: number
  proof: number | null
  mashbill: Mashbill | null
  disclosure: MashbillDisclosure
}

export interface StyleShare {
  style: Style
  volumeOz: number
  percent: number
}

export interface BottleSnapshot {
  volumeOz: number
  proof: number | null
  knownProofOz: number
  unknownProofOz: number
  mashbill: Mashbill | null
  mashbillKnownOz: number
  publishedOz: number
  reportedOz: number
  customOz: number
  unknownMashbillOz: number
  styles: StyleShare[]
  sources: SourceShare[]
  overdrew: boolean
}

export interface Replay {
  ordered: BottleEvent[]
  after: Map<string, BottleSnapshot>
  current: BottleSnapshot
}
