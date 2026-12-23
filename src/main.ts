import './style.css'
import { blocksForCapacity, blocksForOverdraw, replay } from './blend.ts'
import { catalogById, searchCatalog } from './catalog.ts'
import type { CatalogFilter } from './catalog.ts'
import {
  disclosureLabel,
  esc,
  formatOz,
  formatPct,
  formatProof,
  formatWhen,
  mashbillLabel,
  mashbillSentence,
  nowLocal,
  ozToMl,
  proofSentence,
  styleLabel,
  styleSentence,
  trimNum,
} from './format.ts'
import { loadLedger, parseLedger, saveLedger } from './storage.ts'
import { GRAIN_KEYS, STYLES } from './types.ts'
import type { AddEvent, BottleEvent, BottleSnapshot, CatalogEntry, Mashbill, MashbillDisclosure, RemoveEvent, Style } from './types.ts'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('Missing #app')

let ledger = loadLedger()
let view = replay(ledger.events)
let pane: 'add' | 'pour' = 'add'
let editingId: string | null = null
let pendingDeleteId: string | null = null
let selectedId: string | null = null
let activeId: string | null = null
let catalogQuery = ''
let catalogFilter: CatalogFilter = 'all'
let formError = ''

function persist(): void {
  saveLedger(ledger)
  view = replay(ledger.events)
}

function editingEvent(): BottleEvent | undefined {
  return ledger.events.find((event) => event.id === editingId)
}

function render(): void {
  view = replay(ledger.events)
  app!.innerHTML = page()
  paintResults()
}

function page(): string {
  const editing = editingEvent()
  const add = editing?.type === 'add' ? editing : null
  const pour = editing?.type === 'remove' ? editing : null
  return `
    <div class="page">
      <header class="topbar">
        <div class="brand">
          <p class="kicker">Ledger</p>
          <h1>${esc(ledger.settings.name)}</h1>
          <p>Proof and mashbill of whatever is still in the bottle.</p>
        </div>
        <div class="settings">
          <label class="field">
            <span>Bottle name</span>
            <input id="bottle-name" value="${esc(ledger.settings.name)}" autocomplete="off" spellcheck="false">
          </label>
          <label class="field">
            <span>Capacity (fl oz)</span>
            <input id="capacity" inputmode="decimal" value="${trimNum(ledger.settings.capacityOz)}">
          </label>
          <div class="presets" role="group" aria-label="Capacity presets">
            <button type="button" data-action="preset" data-oz="12.7">375 ml</button>
            <button type="button" data-action="preset" data-oz="25.4">750 ml</button>
            <button type="button" data-action="preset" data-oz="33.8">1 L</button>
          </div>
          <div class="file-actions">
            <button type="button" class="ghost" data-action="export">Export</button>
            <button type="button" class="ghost" data-action="import">Import</button>
            <input id="import-file" type="file" accept="application/json,.json" hidden>
          </div>
        </div>
      </header>
      <div class="layout">
        <div id="bottle-mount"></div>
        <section class="panel">
          <div class="tabs" role="tablist">
            <button type="button" class="tab" role="tab" data-action="pane" data-pane="add" aria-selected="${pane === 'add'}">Add whiskey</button>
            <button type="button" class="tab" role="tab" data-action="pane" data-pane="pour" aria-selected="${pane === 'pour'}">Pour a drink</button>
          </div>
          ${editing ? `<p class="editing">Editing a ledger entry. Saving recalculates the bottle. <button type="button" data-action="cancel-edit">Cancel</button></p>` : ''}
          <p id="form-error" class="error" ${formError ? '' : 'hidden'}>${esc(formError)}</p>
          <form id="add-form" ${pane === 'add' ? '' : 'hidden'}>
            <label class="field span-2">
              <span>Find a bottle</span>
              <input id="bottle-search" type="search" placeholder="Wild Turkey, OBSV, Weller…" value="${esc(catalogQuery)}" autocomplete="off" spellcheck="false">
            </label>
            <div class="filters" role="group" aria-label="Filter the list">
              ${filterButton('all', 'All')}
              ${filterButton('known', 'Has mashbill')}
              ${filterButton('bourbon', 'Bourbon')}
              ${filterButton('rye', 'Rye')}
              ${filterButton('tennessee', 'Tennessee')}
            </div>
            <div id="catalog-results" class="results"></div>
            <div class="form-grid">
              <label class="field">
                <span>Name</span>
                <input id="add-name" value="${esc(add?.name ?? '')}" autocomplete="off" spellcheck="false" required>
              </label>
              <label class="field">
                <span>Producer</span>
                <input id="add-producer" value="${esc(add?.producer ?? '')}" autocomplete="off" spellcheck="false">
              </label>
              <label class="field">
                <span>Style</span>
                <select id="add-style">${styleOptions(add?.style ?? 'bourbon')}</select>
              </label>
              <label class="field">
                <span>Volume (fl oz)</span>
                <input id="add-volume" inputmode="decimal" placeholder="2" value="${add ? trimNum(add.volumeOz) : ''}">
              </label>
              <label class="field">
                <span>Proof</span>
                <input id="add-proof" inputmode="decimal" placeholder="100" value="${add?.proof == null ? '' : trimNum(add.proof)}">
              </label>
              <label class="field">
                <span>When</span>
                <input id="add-at" type="datetime-local" value="${esc(add?.at ?? nowLocal())}">
              </label>
              <fieldset class="span-2 grains">
                <legend>Mashbill</legend>
                <div class="grain-inputs">
                  ${grainField('corn', 'Corn', add?.mashbill?.corn)}
                  ${grainField('rye', 'Rye', add?.mashbill?.rye)}
                  ${grainField('wheat', 'Wheat', add?.mashbill?.wheat)}
                  ${grainField('barley', 'Barley', add?.mashbill?.barley)}
                </div>
                <p id="grain-sum" class="hint">Leave this blank if you don't know it.</p>
                <p id="bill-note" class="hint">${esc(add ? disclosureLabel(add.disclosure) : 'Pick a bottle, or type one in.')}</p>
              </fieldset>
              <label class="field span-2">
                <span>Note</span>
                <input id="add-note" value="${esc(add?.note ?? '')}" autocomplete="off">
              </label>
            </div>
            <p class="hint">A usual drink is 1 to 2 fl oz. Backdated pours are checked against what the bottle held on that date. Proof is proof, not ABV: 45% alcohol is 90 proof.</p>
            <div class="actions">
              <button type="submit" class="primary">${editing ? 'Save pour' : 'Add to the bottle'}</button>
            </div>
          </form>
          <form id="pour-form" ${pane === 'pour' ? '' : 'hidden'}>
            <div class="form-grid">
              <label class="field">
                <span>Volume (fl oz)</span>
                <input id="pour-volume" inputmode="decimal" placeholder="1.5" value="${pour ? trimNum(pour.volumeOz) : ''}">
              </label>
              <label class="field">
                <span>When</span>
                <input id="pour-at" type="datetime-local" value="${esc(pour?.at ?? nowLocal())}">
              </label>
              <label class="field span-2">
                <span>Note</span>
                <input id="pour-note" value="${esc(pour?.note ?? '')}" autocomplete="off">
              </label>
            </div>
            <p class="hint">A drink takes a uniform mix, so the proof and the mashbill stay put. Only the volume drops.</p>
            <div class="actions">
              <button type="submit" class="primary">${editing ? 'Save drink' : 'Log the drink'}</button>
            </div>
          </form>
        </section>
      </div>
      <section id="ledger-mount"></section>
      <p class="footnote">Published mashbills are filled in from what the distillery has stated. Reported ones are estimates, marked on the pour, and counted separately. A blank mashbill is left out of the average. The ledger stays in this browser. Export a copy when you want a backup.</p>
    </div>
  `
}

function filterButton(filter: CatalogFilter, label: string): string {
  return `<button type="button" class="chip" data-action="filter" data-filter="${filter}" aria-pressed="${catalogFilter === filter}">${label}</button>`
}

function styleOptions(selected: Style): string {
  return STYLES.map((style) => `<option value="${style}" ${style === selected ? 'selected' : ''}>${styleLabel(style)}</option>`).join('')
}

function grainField(grain: string, label: string, value: number | undefined): string {
  const shown = value == null ? '' : trimNum(value)
  return `<label class="field"><span>${label}</span><input id="grain-${grain}" inputmode="decimal" value="${shown}"></label>`
}

function paintBottle(): void {
  const mount = document.querySelector('#bottle-mount')
  if (!mount) return
  mount.innerHTML = bottleCard(view.current)
}

function bottleCard(snapshot: BottleSnapshot): string {
  const capacity = ledger.settings.capacityOz
  const fill = capacity > 0 ? Math.min(1, snapshot.volumeOz / capacity) : 0
  const over = snapshot.volumeOz > capacity + 0.05
  const ml = Math.round(ozToMl(snapshot.volumeOz))
  return `
    <section class="bottle-card" aria-label="Current bottle">
      ${bottleSvg(fill, snapshot.volumeOz <= 0 ? 'The bottle is empty' : `The bottle is ${formatPct(fill * 100)} full`)}
      <div class="stats">
        ${snapshot.volumeOz <= 0 ? '<p class="empty-title">The bottle is empty.</p><p class="hint">Add the first pour. If the bottle already has a history, enter those pours in the order they happened, drinks included.</p>' : ''}
        <p class="volume">${snapshot.volumeOz <= 0 ? '0 fl oz' : formatOz(snapshot.volumeOz)}</p>
        <p class="meta">${formatPct(fill * 100)} of ${formatOz(capacity)} · ${ml} ml${over ? ' · over capacity' : ''}</p>
        <p class="proof">${snapshot.proof == null ? '—' : formatProof(snapshot.proof)} <span>proof</span></p>
        <p class="meta">${proofSentence(snapshot)}</p>
        ${snapshot.mashbill ? grainReadout(snapshot) : '<p class="meta">No mashbill yet.</p>'}
        <p class="meta">${mashbillSentence(snapshot)}</p>
        ${snapshot.styles.length ? `<p class="meta">By whiskey: ${esc(styleSentence(snapshot))}</p>` : ''}
        ${sourceList(snapshot)}
      </div>
    </section>
  `
}

function grainReadout(snapshot: BottleSnapshot): string {
  const bill = snapshot.mashbill
  if (!bill) return ''
  const segments = barSegments(snapshot)
  const legend = GRAIN_KEYS.map((grain) => {
    const value = bill[grain]
    if (!value) return ''
    return `<li><i class="swatch seg-${grain}"></i>${formatPct(value)} ${grain === 'barley' ? 'malted barley' : grain}</li>`
  }).join('')
  const unknown =
    snapshot.unknownMashbillOz > 0.05
      ? `<li><i class="swatch seg-unknown"></i>${formatPct((snapshot.unknownMashbillOz / snapshot.volumeOz) * 100)} unknown</li>`
      : ''
  return `
    <p class="section-label">Of the known mashbill</p>
    <div class="bar" aria-hidden="true">${segments.map((segment) => `<i class="seg-${segment.grain}" style="width:${segment.width}%"></i>`).join('')}</div>
    <ul class="legend">${legend}${unknown}</ul>
  `
}

function barSegments(snapshot: BottleSnapshot): { grain: string; width: number }[] {
  if (snapshot.volumeOz <= 0 || !snapshot.mashbill) return []
  const share = snapshot.mashbillKnownOz / snapshot.volumeOz
  const parts: { grain: string; width: number }[] = []
  for (const grain of GRAIN_KEYS) {
    const width = share * snapshot.mashbill[grain]
    if (width > 0.15) parts.push({ grain, width })
  }
  if (snapshot.unknownMashbillOz > 0.05) {
    parts.push({ grain: 'unknown', width: (snapshot.unknownMashbillOz / snapshot.volumeOz) * 100 })
  }
  return parts
}

function sourceList(snapshot: BottleSnapshot): string {
  if (snapshot.sources.length === 0) return ''
  const rows = snapshot.sources
    .map((source) => {
      const bill = source.mashbill ? mashbillLabel(source.mashbill) : 'Mashbill unknown'
      return `
        <li class="source">
          <div>
            <strong>${esc(source.name)}</strong>
            <p>${esc(styleLabel(source.style))} · ${esc(bill)}</p>
            <p class="meta">${esc(disclosureLabel(source.disclosure))}</p>
          </div>
          <div class="source-amt">
            <span>${formatOz(source.remainingOz)}</span>
            <span class="meta">${formatPct(source.percent)} · of ${formatOz(source.originalOz)}</span>
          </div>
        </li>
      `
    })
    .join('')
  return `<h2>Still in the bottle</h2><ul class="sources">${rows}</ul>`
}

function bottleSvg(fill: number, label: string): string {
  const liquidY = 310 - fill * 288
  const liquid =
    fill <= 0
      ? ''
      : `<g clip-path="url(#glass)"><rect x="20" y="${liquidY.toFixed(1)}" width="120" height="320" fill="url(#pour)"></rect></g>`
  return `
    <svg class="bottle" viewBox="0 0 160 330" role="img" aria-label="${esc(label)}">
      <defs>
        <linearGradient id="pour" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2c57a"/>
          <stop offset="55%" stop-color="#d4893a"/>
          <stop offset="100%" stop-color="#8a4b1f"/>
        </linearGradient>
        <clipPath id="glass">
          <path d="M62 18h36v52c0 18 32 30 32 58v158c0 18-14 30-32 30H62c-18 0-32-12-32-30V128c0-28 32-40 32-58V18z"/>
        </clipPath>
      </defs>
      <rect class="cork" x="58" y="4" width="44" height="16" rx="3"/>
      ${liquid}
      <path class="glass-edge" d="M62 18h36v52c0 18 32 30 32 58v158c0 18-14 30-32 30H62c-18 0-32-12-32-30V128c0-28 32-40 32-58V18z"/>
    </svg>
  `
}

function paintLedger(): void {
  const mount = document.querySelector('#ledger-mount')
  if (!mount) return
  const rows = view.ordered
    .map((event, index) => ledgerRow(event, index + 1))
    .reverse()
    .join('')
  mount.innerHTML = `
    <section class="ledger">
      <h2>Ledger</h2>
      ${
        view.ordered.length === 0
          ? '<p class="hint">Nothing logged yet.</p>'
          : `<div class="table-wrap"><table>
              <thead><tr><th>When</th><th>What</th><th>Amount</th><th>Bottle after</th><th></th></tr></thead>
              <tbody>${rows}</tbody>
            </table></div>`
      }
    </section>
  `
}

function ledgerRow(event: BottleEvent, order: number): string {
  const after = view.after.get(event.id)
  const afterText = after
    ? `${formatOz(after.volumeOz)}${after.proof == null ? '' : ` · ${formatProof(after.proof)} proof`}${after.overdrew ? ' · more than was in the bottle' : ''}`
    : ''
  const what =
    event.type === 'add'
      ? `<strong>${esc(event.name)}</strong><p>${esc(styleLabel(event.style))}${event.proof == null ? '' : ` · ${formatProof(event.proof)} proof`}${event.mashbill ? ` · ${esc(mashbillLabel(event.mashbill))}` : ''}</p><p class="meta">${esc(disclosureLabel(event.disclosure))}${event.note ? ` · ${esc(event.note)}` : ''}</p>`
      : `<strong>Poured out</strong>${event.note ? `<p>${esc(event.note)}</p>` : ''}`
  const deleting = pendingDeleteId === event.id
  const actions = deleting
    ? `<span class="confirm">Remove this entry? <button type="button" data-action="confirm-delete" data-id="${esc(event.id)}">Yes</button> <button type="button" data-action="cancel-delete">No</button></span>`
    : `<button type="button" data-action="edit" data-id="${esc(event.id)}">Edit</button> <button type="button" data-action="delete" data-id="${esc(event.id)}">Delete</button>`
  return `<tr>
    <td>${esc(formatWhen(event.at))}<p class="meta">#${order}</p></td>
    <td>${what}</td>
    <td>${formatOz(event.volumeOz)}</td>
    <td>${esc(afterText)}</td>
    <td class="row-actions">${actions}</td>
  </tr>`
}

function currentMatches(): CatalogEntry[] {
  return searchCatalog(catalogQuery, catalogFilter)
}

function paintResults(): void {
  const mount = document.querySelector('#catalog-results')
  if (!mount) return
  const matches = currentMatches()
  if (!matches.some((item) => item.id === activeId)) activeId = matches[0]?.id ?? null
  if (matches.length === 0) {
    mount.innerHTML = '<p class="hint tight">Nothing in the list matches. Type the bottle in below.</p>'
    return
  }
  let lastProducer = ''
  const html: string[] = []
  for (const item of matches) {
    if (item.producer !== lastProducer) {
      html.push(`<p class="producer">${esc(item.producer)}</p>`)
      lastProducer = item.producer
    }
    html.push(resultButton(item))
  }
  mount.innerHTML = html.join('')
}

function moveActive(step: number): void {
  const matches = currentMatches()
  if (matches.length === 0) return
  const index = matches.findIndex((item) => item.id === activeId)
  const next = index < 0 ? 0 : (index + step + matches.length) % matches.length
  activeId = matches[next]?.id ?? null
  for (const button of document.querySelectorAll<HTMLElement>('#catalog-results .result')) {
    button.setAttribute('aria-selected', button.dataset.id === activeId ? 'true' : 'false')
  }
  document.querySelector<HTMLElement>('#catalog-results [aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
}

function resultButton(item: CatalogEntry): string {
  const proof = item.proof == null ? 'Proof varies' : `${formatProof(item.proof)} proof`
  const bill = item.mashbill ? mashbillLabel(item.mashbill) : 'Mashbill left blank'
  return `<button type="button" class="result" data-action="pick" data-id="${esc(item.id)}" aria-selected="${item.id === activeId}">
    <span class="result-name">${esc(item.name)}</span>
    <span class="result-proof">${proof}</span>
    <span class="result-bill">${esc(bill)} <em class="badge badge-${item.disclosure}">${esc(disclosureLabel(item.disclosure))}</em></span>
  </button>`
}

function showError(message: string): void {
  formError = message
  const el = document.querySelector('#form-error')
  if (!el) return
  el.textContent = message
  el.removeAttribute('hidden')
}

function parseNum(raw: string): number | null {
  const text = raw.trim()
  if (!text) return null
  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

function inputValue(id: string): string {
  const el = document.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)
  return el?.value ?? ''
}

function setInput(id: string, value: string): void {
  const el = document.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)
  if (el) el.value = value
}

function readMashbill(): Mashbill | null {
  const values = GRAIN_KEYS.map((grain) => parseNum(inputValue(`grain-${grain}`)))
  if (values.every((value) => value == null)) return null
  return {
    corn: values[0] ?? 0,
    rye: values[1] ?? 0,
    wheat: values[2] ?? 0,
    barley: values[3] ?? 0,
  }
}

function sameBill(a: Mashbill, b: Mashbill): boolean {
  return GRAIN_KEYS.every((grain) => Math.abs(a[grain] - b[grain]) < 0.05)
}

function billNoteText(): string {
  const bill = readMashbill()
  const selected = selectedId ? catalogById(selectedId) : undefined
  if (selected?.mashbill && bill && sameBill(selected.mashbill, bill)) {
    return `${disclosureLabel(selected.disclosure)}. ${selected.note}`
  }
  if (selected && !selected.mashbill && !bill) {
    return `${disclosureLabel(selected.disclosure)}. ${selected.note}`
  }
  if (!bill) return selected ? "Mashbill unknown. Leave this blank if you don't know it." : 'Pick a bottle, or type one in.'
  if (selected) return 'Entered by you. This no longer matches the listed mashbill.'
  return 'Entered by you.'
}

function updateBillNote(): void {
  const note = document.querySelector('#bill-note')
  if (note) note.textContent = billNoteText()
}

function updateGrainSum(): void {
  const el = document.querySelector('#grain-sum')
  if (!el) return
  const bill = readMashbill()
  if (!bill) {
    el.textContent = "Leave this blank if you don't know it."
    el.classList.remove('warn')
    return
  }
  const total = bill.corn + bill.rye + bill.wheat + bill.barley
  if (Math.abs(total - 100) <= 0.6) {
    el.textContent = 'Adds up to 100%.'
    el.classList.remove('warn')
  } else {
    el.textContent = `Adds up to ${trimNum(total)}%. It needs to be 100%.`
    el.classList.add('warn')
  }
}

function disclosureFor(bill: Mashbill | null): MashbillDisclosure {
  if (!bill) return 'undisclosed'
  const existing = editingEvent()
  if (existing?.type === 'add' && existing.mashbill && sameBill(existing.mashbill, bill)) return existing.disclosure
  const selected = selectedId ? catalogById(selectedId) : undefined
  if (selected?.mashbill && sameBill(selected.mashbill, bill)) {
    return selected.disclosure === 'undisclosed' ? 'custom' : selected.disclosure
  }
  return 'custom'
}

function applyCatalog(item: CatalogEntry): void {
  selectedId = item.id
  activeId = item.id
  setInput('add-name', item.name)
  setInput('add-producer', item.producer)
  setInput('add-style', item.style)
  setInput('add-proof', item.proof == null ? '' : trimNum(item.proof))
  for (const grain of GRAIN_KEYS) {
    setInput(`grain-${grain}`, item.mashbill ? trimNum(item.mashbill[grain]) : '')
  }
  const note = document.querySelector('#bill-note')
  if (note) note.textContent = `${disclosureLabel(item.disclosure)}. ${item.note}`
  updateGrainSum()
  paintResults()
}

function commit(events: BottleEvent[]): string | null {
  if (blocksForOverdraw(ledger.events, events)) return 'That drink is larger than what was in the bottle on that date.'
  if (blocksForCapacity(ledger.events, events, ledger.settings.capacityOz)) {
    return `That pour would fill the bottle past ${formatOz(ledger.settings.capacityOz)}. Pour a drink first, or raise the capacity.`
  }
  return null
}

function submitAdd(): void {
  const existing = editingEvent()
  if (existing && existing.type !== 'add') return
  const name = inputValue('add-name').trim()
  if (!name) {
    showError('Name the whiskey.')
    return
  }
  const volume = parseNum(inputValue('add-volume'))
  if (volume == null || volume <= 0) {
    showError('Enter how many fluid ounces went in.')
    return
  }
  const proof = parseNum(inputValue('add-proof'))
  if (proof != null && (proof < 50 || proof > 200)) {
    showError('Enter proof, not ABV. 45% alcohol is 90 proof.')
    return
  }
  const mashbill = readMashbill()
  if (mashbill) {
    const total = mashbill.corn + mashbill.rye + mashbill.wheat + mashbill.barley
    if (Math.abs(total - 100) > 0.6) {
      showError(`The mashbill adds up to ${trimNum(total)}%. It needs to be 100%, or left blank.`)
      return
    }
  }
  const at = inputValue('add-at')
  if (!at) {
    showError('Enter when this went in.')
    return
  }
  const style = inputValue('add-style') as Style
  const event: AddEvent = {
    id: existing?.id ?? crypto.randomUUID(),
    type: 'add',
    at,
    name,
    producer: inputValue('add-producer').trim(),
    style: STYLES.includes(style) ? style : 'bourbon',
    volumeOz: volume,
    proof,
    mashbill,
    disclosure: disclosureFor(mashbill),
    note: inputValue('add-note').trim(),
  }
  const events = existing ? ledger.events.map((item) => (item.id === existing.id ? event : item)) : [...ledger.events, event]
  const problem = commit(events)
  if (problem) {
    showError(problem)
    return
  }
  ledger = { ...ledger, events }
  formError = ''
  editingId = null
  selectedId = null
  activeId = null
  catalogQuery = ''
  persist()
  render()
  paintBottle()
  paintLedger()
}

function submitPour(): void {
  const existing = editingEvent()
  if (existing && existing.type !== 'remove') return
  const volume = parseNum(inputValue('pour-volume'))
  if (volume == null || volume <= 0) {
    showError('Enter how many fluid ounces you poured.')
    return
  }
  const at = inputValue('pour-at')
  if (!at) {
    showError('Enter when you poured it.')
    return
  }
  const event: RemoveEvent = {
    id: existing?.id ?? crypto.randomUUID(),
    type: 'remove',
    at,
    volumeOz: volume,
    note: inputValue('pour-note').trim(),
  }
  const events = existing ? ledger.events.map((item) => (item.id === existing.id ? event : item)) : [...ledger.events, event]
  const problem = commit(events)
  if (problem) {
    showError(problem)
    return
  }
  ledger = { ...ledger, events }
  formError = ''
  editingId = null
  persist()
  render()
  paintBottle()
  paintLedger()
}

function beginEdit(id: string): void {
  const event = ledger.events.find((item) => item.id === id)
  if (!event) return
  editingId = id
  pendingDeleteId = null
  selectedId = null
  formError = ''
  pane = event.type === 'add' ? 'add' : 'pour'
  render()
  paintBottle()
  paintLedger()
  const focusId = event.type === 'add' ? 'add-volume' : 'pour-volume'
  document.querySelector<HTMLInputElement>(`#${focusId}`)?.focus()
}

function removeEvent(id: string): void {
  const events = ledger.events.filter((event) => event.id !== id)
  ledger = { ...ledger, events }
  if (editingId === id) editingId = null
  pendingDeleteId = null
  formError = ''
  persist()
  render()
  paintBottle()
  paintLedger()
}

function setPane(next: 'add' | 'pour'): void {
  pane = next
  document.querySelector('#add-form')?.toggleAttribute('hidden', next !== 'add')
  document.querySelector('#pour-form')?.toggleAttribute('hidden', next !== 'pour')
  for (const tab of document.querySelectorAll<HTMLButtonElement>('[data-pane]')) {
    tab.setAttribute('aria-selected', tab.dataset.pane === next ? 'true' : 'false')
  }
}

function setCapacity(oz: number): void {
  ledger = { ...ledger, settings: { ...ledger.settings, capacityOz: oz } }
  persist()
  setInput('capacity', trimNum(oz))
  paintBottle()
}

app.addEventListener('pointerdown', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest<HTMLElement>('[data-action="pick"]')
  if (!button) return
  // Choose on press. A click can miss if the list redraws while the mouse is down.
  event.preventDefault()
  const item = catalogById(button.dataset.id ?? '')
  if (item) applyCatalog(item)
})

app.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest<HTMLElement>('[data-action]')
  if (!button) return
  const action = button.dataset.action
  const id = button.dataset.id ?? ''
  if (action === 'pick') {
    const item = catalogById(id)
    if (item) applyCatalog(item)
  } else if (action === 'filter') {
    catalogFilter = (button.dataset.filter as CatalogFilter) || 'all'
    for (const chip of document.querySelectorAll<HTMLButtonElement>('[data-filter]')) {
      chip.setAttribute('aria-pressed', chip.dataset.filter === catalogFilter ? 'true' : 'false')
    }
    paintResults()
  } else if (action === 'pane') {
    setPane(button.dataset.pane === 'pour' ? 'pour' : 'add')
  } else if (action === 'preset') {
    const oz = Number(button.dataset.oz)
    if (Number.isFinite(oz)) setCapacity(oz)
  } else if (action === 'edit') {
    beginEdit(id)
  } else if (action === 'delete') {
    pendingDeleteId = id
    paintLedger()
  } else if (action === 'cancel-delete') {
    pendingDeleteId = null
    paintLedger()
  } else if (action === 'confirm-delete') {
    removeEvent(id)
  } else if (action === 'cancel-edit') {
    editingId = null
    formError = ''
    render()
    paintBottle()
    paintLedger()
  } else if (action === 'export') {
    const blob = new Blob([JSON.stringify(ledger, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'infinity-bottle.json'
    link.click()
    URL.revokeObjectURL(url)
  } else if (action === 'import') {
    document.querySelector<HTMLInputElement>('#import-file')?.click()
  }
})

app.addEventListener('input', (event) => {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return
  if (target.id === 'bottle-search') {
    catalogQuery = target.value
    activeId = null
    paintResults()
  } else if (target.id.startsWith('grain-')) {
    updateGrainSum()
    updateBillNote()
  }
})

app.addEventListener('change', (event) => {
  const target = event.target
  if (target instanceof HTMLInputElement && target.id === 'bottle-name') {
    const name = target.value.trim() || 'Infinity bottle'
    ledger = { ...ledger, settings: { ...ledger.settings, name } }
    persist()
    const title = document.querySelector('.brand h1')
    if (title) title.textContent = name
  } else if (target instanceof HTMLInputElement && target.id === 'capacity') {
    const value = parseNum(target.value)
    if (value != null && value > 0 && value <= 500) setCapacity(Math.round(value * 10) / 10)
  } else if (target instanceof HTMLInputElement && target.id === 'import-file') {
    const file = target.files?.[0]
    target.value = ''
    if (!file) return
    void file.text().then((text) => {
      let parsed: ReturnType<typeof parseLedger>
      try {
        parsed = parseLedger(JSON.parse(text))
      } catch {
        parsed = null
      }
      if (!parsed) {
        showError('That file is not an infinity bottle ledger.')
        return
      }
      if (ledger.events.length > 0 && !window.confirm('Replace the current ledger with this file?')) return
      ledger = parsed
      editingId = null
      pendingDeleteId = null
      formError = ''
      persist()
      render()
      paintBottle()
      paintLedger()
    })
  }
})

app.addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.target
  if (!(form instanceof HTMLFormElement)) return
  if (form.id === 'add-form') submitAdd()
  if (form.id === 'pour-form') submitPour()
})

app.addEventListener('keydown', (event) => {
  const target = event.target
  if (!(target instanceof HTMLInputElement) || target.id !== 'bottle-search') return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const item = catalogById(activeId ?? '') ?? currentMatches()[0]
    if (item) applyCatalog(item)
  }
})

render()
paintBottle()
paintLedger()
updateGrainSum()
