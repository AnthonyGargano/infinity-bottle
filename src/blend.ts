import type {
  AddEvent,
  BottleEvent,
  BottleSnapshot,
  Mashbill,
  MashbillDisclosure,
  Replay,
  SourceShare,
  Style,
  StyleShare,
} from './types.ts'

const EPS = 1e-6

interface Component {
  eventId: string
  name: string
  producer: string
  style: Style
  volumeOz: number
  originalOz: number
  proof: number | null
  mashbill: Mashbill | null
  disclosure: MashbillDisclosure
}

export function emptySnapshot(): BottleSnapshot {
  return {
    volumeOz: 0,
    proof: null,
    knownProofOz: 0,
    unknownProofOz: 0,
    mashbill: null,
    mashbillKnownOz: 0,
    publishedOz: 0,
    reportedOz: 0,
    customOz: 0,
    unknownMashbillOz: 0,
    styles: [],
    sources: [],
    overdrew: false,
  }
}

function volumeOf(components: Component[]): number {
  return components.reduce((sum, component) => sum + component.volumeOz, 0)
}

function snapshot(components: Component[], overdrew: boolean): BottleSnapshot {
  const volumeOz = volumeOf(components)
  if (volumeOz <= EPS) return { ...emptySnapshot(), overdrew }

  let knownProofOz = 0
  let proofWeighted = 0
  let mashbillKnownOz = 0
  let publishedOz = 0
  let reportedOz = 0
  let customOz = 0
  const grains = { corn: 0, rye: 0, wheat: 0, barley: 0 }
  const styleOz = new Map<Style, number>()

  for (const component of components) {
    styleOz.set(component.style, (styleOz.get(component.style) ?? 0) + component.volumeOz)
    if (component.proof != null) {
      knownProofOz += component.volumeOz
      proofWeighted += component.volumeOz * component.proof
    }
    if (component.mashbill) {
      mashbillKnownOz += component.volumeOz
      if (component.disclosure === 'published') publishedOz += component.volumeOz
      else if (component.disclosure === 'reported') reportedOz += component.volumeOz
      else customOz += component.volumeOz
      grains.corn += component.volumeOz * component.mashbill.corn
      grains.rye += component.volumeOz * component.mashbill.rye
      grains.wheat += component.volumeOz * component.mashbill.wheat
      grains.barley += component.volumeOz * component.mashbill.barley
    }
  }

  const styles: StyleShare[] = [...styleOz.entries()]
    .map(([style, ounces]) => ({
      style,
      volumeOz: ounces,
      percent: (ounces / volumeOz) * 100,
    }))
    .sort((a, b) => b.volumeOz - a.volumeOz)

  const sources: SourceShare[] = components
    .map((component) => ({
      eventId: component.eventId,
      name: component.name,
      producer: component.producer,
      style: component.style,
      remainingOz: component.volumeOz,
      originalOz: component.originalOz,
      percent: (component.volumeOz / volumeOz) * 100,
      proof: component.proof,
      mashbill: component.mashbill,
      disclosure: component.disclosure,
    }))
    .sort((a, b) => b.remainingOz - a.remainingOz)

  return {
    volumeOz,
    proof: knownProofOz > EPS ? proofWeighted / knownProofOz : null,
    knownProofOz,
    unknownProofOz: volumeOz - knownProofOz,
    mashbill:
      mashbillKnownOz > EPS
        ? {
            corn: grains.corn / mashbillKnownOz,
            rye: grains.rye / mashbillKnownOz,
            wheat: grains.wheat / mashbillKnownOz,
            barley: grains.barley / mashbillKnownOz,
          }
        : null,
    mashbillKnownOz,
    publishedOz,
    reportedOz,
    customOz,
    unknownMashbillOz: volumeOz - mashbillKnownOz,
    styles,
    sources,
    overdrew,
  }
}

function fromAdd(event: AddEvent): Component {
  return {
    eventId: event.id,
    name: event.name,
    producer: event.producer,
    style: event.style,
    volumeOz: event.volumeOz,
    originalOz: event.volumeOz,
    proof: event.proof,
    mashbill: event.mashbill,
    disclosure: event.mashbill ? event.disclosure : 'undisclosed',
  }
}

/** Replay the ledger in date order. A drink scales every remaining pour equally. */
export function replay(events: BottleEvent[]): Replay {
  const ordered = events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => a.event.at.localeCompare(b.event.at) || a.index - b.index)
    .map((row) => row.event)

  let components: Component[] = []
  const after = new Map<string, BottleSnapshot>()

  for (const event of ordered) {
    let overdrew = false
    if (event.type === 'add') {
      components.push(fromAdd(event))
    } else {
      const total = volumeOf(components)
      if (total <= EPS || event.volumeOz >= total - EPS) {
        overdrew = event.volumeOz > total + EPS
        components = []
      } else {
        const factor = (total - event.volumeOz) / total
        components = components.map((component) => ({
          ...component,
          volumeOz: component.volumeOz * factor,
        }))
      }
    }
    components = components.filter((component) => component.volumeOz > EPS)
    after.set(event.id, snapshot(components, overdrew))
  }

  const current = ordered.length ? after.get(ordered[ordered.length - 1]!.id)! : emptySnapshot()
  return { ordered, after, current }
}

export function exceedsCapacity(events: BottleEvent[], capacityOz: number): boolean {
  const { after } = replay(events)
  for (const step of after.values()) {
    if (step.volumeOz > capacityOz + 0.05) return true
  }
  return false
}

export function hasOverdraw(events: BottleEvent[]): boolean {
  const { after } = replay(events)
  for (const step of after.values()) {
    if (step.overdrew) return true
  }
  return false
}

/** A change is blocked only when it makes some moment fuller than the capacity and fuller than it already was. */
export function blocksForCapacity(previous: BottleEvent[], next: BottleEvent[], capacityOz: number): boolean {
  const before = replay(previous).after
  const after = replay(next).after
  for (const [id, step] of after) {
    if (step.volumeOz <= capacityOz + 0.05) continue
    const prior = before.get(id)
    if (!prior || step.volumeOz > prior.volumeOz + 0.05) return true
  }
  return false
}

/** A change is blocked only when it newly takes out more than the bottle held. */
export function blocksForOverdraw(previous: BottleEvent[], next: BottleEvent[]): boolean {
  const before = replay(previous).after
  const after = replay(next).after
  for (const [id, step] of after) {
    if (!step.overdrew) continue
    if (!before.get(id)?.overdrew) return true
  }
  return false
}
