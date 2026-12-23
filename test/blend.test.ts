import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { blocksForCapacity, blocksForOverdraw, replay } from '../src/blend.ts'
import { CATALOG, searchCatalog } from '../src/catalog.ts'
import type { AddEvent, BottleEvent, Mashbill } from '../src/types.ts'

function close(actual: number, expected: number, epsilon = 0.001): void {
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} is not within ${epsilon} of ${expected}`)
}

function add(partial: {
  id: string
  at: string
  volumeOz: number
  proof: number | null
  mashbill: Mashbill | null
  style?: AddEvent['style']
  disclosure?: AddEvent['disclosure']
  name?: string
}): AddEvent {
  return {
    id: partial.id,
    type: 'add',
    at: partial.at,
    name: partial.name ?? partial.id,
    producer: 'Test',
    style: partial.style ?? 'bourbon',
    volumeOz: partial.volumeOz,
    proof: partial.proof,
    mashbill: partial.mashbill,
    disclosure: partial.disclosure ?? (partial.mashbill ? 'published' : 'undisclosed'),
    note: '',
  }
}

describe('replay', () => {
  it('blends proof and mashbill, and a drink leaves both unchanged', () => {
    const events: BottleEvent[] = [
      add({
        id: 'a',
        at: '2026-01-01T12:00',
        volumeOz: 4,
        proof: 100,
        mashbill: { corn: 75, rye: 10, wheat: 0, barley: 15 },
      }),
      { id: 'b', type: 'remove', at: '2026-01-02T12:00', volumeOz: 1.5, note: '' },
      add({
        id: 'c',
        at: '2026-01-03T12:00',
        volumeOz: 2,
        proof: 110,
        mashbill: { corn: 0, rye: 95, wheat: 0, barley: 5 },
        style: 'rye',
      }),
      { id: 'd', type: 'remove', at: '2026-01-04T12:00', volumeOz: 1, note: '' },
    ]

    const { after, current } = replay(events)
    const blended = after.get('c')!
    close(blended.volumeOz, 4.5)
    close(blended.proof!, 104.444)
    close(blended.mashbill!.corn, 41.6667)
    close(blended.mashbill!.rye, 47.7778)
    close(blended.mashbill!.wheat, 0)
    close(blended.mashbill!.barley, 10.5556)

    close(current.volumeOz, 3.5)
    close(current.proof!, blended.proof!)
    close(current.mashbill!.corn, blended.mashbill!.corn)
    close(current.mashbill!.rye, blended.mashbill!.rye)
    close(current.sources.find((source) => source.eventId === 'a')!.remainingOz, 1.9444)
    close(current.sources.find((source) => source.eventId === 'c')!.remainingOz, 1.5556)
  })

  it('replays by date, not by the order events were typed', () => {
    const events: BottleEvent[] = [
      add({
        id: 'later',
        at: '2026-01-03T12:00',
        volumeOz: 2,
        proof: 50,
        mashbill: { corn: 100, rye: 0, wheat: 0, barley: 0 },
      }),
      add({
        id: 'first',
        at: '2026-01-01T12:00',
        volumeOz: 4,
        proof: 100,
        mashbill: { corn: 100, rye: 0, wheat: 0, barley: 0 },
      }),
      { id: 'drink', type: 'remove', at: '2026-01-02T12:00', volumeOz: 2, note: '' },
    ]
    const { current } = replay(events)
    close(current.volumeOz, 4)
    close(current.proof!, 75)
  })

  it('leaves unknown mashbills out of the average and tracks reported volume', () => {
    const events: BottleEvent[] = [
      add({
        id: 'known',
        at: '2026-01-01T12:00',
        volumeOz: 2,
        proof: 100,
        mashbill: { corn: 100, rye: 0, wheat: 0, barley: 0 },
        disclosure: 'published',
      }),
      add({
        id: 'guess',
        at: '2026-01-02T12:00',
        volumeOz: 2,
        proof: 100,
        mashbill: { corn: 0, rye: 100, wheat: 0, barley: 0 },
        disclosure: 'reported',
      }),
      add({
        id: 'blank',
        at: '2026-01-03T12:00',
        volumeOz: 2,
        proof: null,
        mashbill: null,
      }),
    ]
    const { current } = replay(events)
    close(current.volumeOz, 6)
    close(current.mashbill!.corn, 50)
    close(current.mashbill!.rye, 50)
    close(current.mashbillKnownOz, 4)
    close(current.unknownMashbillOz, 2)
    close(current.publishedOz, 2)
    close(current.reportedOz, 2)
    close(current.proof!, 100)
    close(current.unknownProofOz, 2)
  })

  it('flags a drink larger than the bottle and empties it', () => {
    const { current, after } = replay([
      add({
        id: 'a',
        at: '2026-01-01T12:00',
        volumeOz: 2,
        proof: 100,
        mashbill: null,
      }),
      { id: 'b', type: 'remove', at: '2026-01-02T12:00', volumeOz: 5, note: '' },
    ])
    assert.equal(after.get('b')!.overdrew, true)
    close(current.volumeOz, 0)
  })
})

describe('capacity', () => {
  it('still accepts a drink after the capacity is lowered under an earlier peak', () => {
    const history: BottleEvent[] = [
      add({ id: 'a', at: '2026-01-01T12:00', volumeOz: 20, proof: 100, mashbill: null }),
      { id: 'drink', type: 'remove', at: '2026-01-02T12:00', volumeOz: 10, note: '' },
    ]
    const next: BottleEvent[] = [
      ...history,
      { id: 'drink-2', type: 'remove', at: '2026-01-03T12:00', volumeOz: 1, note: '' },
    ]
    assert.equal(blocksForCapacity(history, next, 12.7), false)
    assert.equal(blocksForOverdraw(history, next), false)
  })

  it('rejects an add that fills the bottle past the current capacity', () => {
    const history: BottleEvent[] = [
      add({ id: 'a', at: '2026-01-01T12:00', volumeOz: 20, proof: 100, mashbill: null }),
    ]
    const next: BottleEvent[] = [
      ...history,
      add({ id: 'b', at: '2026-01-02T12:00', volumeOz: 10, proof: 100, mashbill: null }),
    ]
    assert.equal(blocksForCapacity(history, next, 25.4), true)
  })

  it('allows a small add when an older peak is above the capacity but the bottle now has room', () => {
    const history: BottleEvent[] = [
      add({ id: 'a', at: '2026-01-01T12:00', volumeOz: 20, proof: 100, mashbill: null }),
      { id: 'drink', type: 'remove', at: '2026-01-02T12:00', volumeOz: 12, note: '' },
    ]
    const next: BottleEvent[] = [
      ...history,
      add({ id: 'b', at: '2026-01-03T12:00', volumeOz: 1, proof: 100, mashbill: null }),
    ]
    assert.equal(blocksForCapacity(history, next, 12.7), false)
  })
})

describe('catalog', () => {
  it('gives every listed mashbill a total of 100 and a real disclosure', () => {
    const ids = CATALOG.map((item) => item.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const item of CATALOG) {
      if (item.disclosure === 'undisclosed') {
        assert.equal(item.mashbill, null, item.id)
      } else {
        assert.ok(item.mashbill, item.id)
        const total = item.mashbill.corn + item.mashbill.rye + item.mashbill.wheat + item.mashbill.barley
        close(total, 100, 0.05)
      }
      if (item.proof != null) {
        assert.ok(item.proof >= 40 && item.proof <= 160, item.id)
      }
    }
  })

  it('keeps Old Grand-Dad Bonded in the list for a partial name like "old grad"', () => {
    const names = searchCatalog('old grad', 'all').map((item) => item.name)
    assert.deepEqual(names, ['Old Grand-Dad', 'Old Grand-Dad 114', 'Old Grand-Dad Bonded'])
  })

  it('still matches aliases without pulling in bottles that only mention them in a note', () => {
    const ids = searchCatalog('wt 101', 'all').map((item) => item.id)
    assert.ok(ids.includes('wt-101'))
    assert.equal(ids.includes('rr-10'), false)
    assert.ok(searchCatalog('obsv', 'all').some((item) => item.id === 'fr-sib'))
  })
})
