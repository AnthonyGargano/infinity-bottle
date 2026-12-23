import type { BottleSnapshot, Mashbill, MashbillDisclosure, Style } from './types.ts'

const STYLE_LABEL: Record<Style, string> = {
  bourbon: 'Bourbon',
  rye: 'Rye',
  tennessee: 'Tennessee',
  other: 'Other',
}

const DISCLOSURE_LABEL: Record<MashbillDisclosure, string> = {
  published: 'Distillery published',
  reported: 'Reported estimate',
  custom: 'Entered by you',
  undisclosed: 'Mashbill unknown',
}

export function styleLabel(style: Style): string {
  return STYLE_LABEL[style]
}

export function disclosureLabel(disclosure: MashbillDisclosure): string {
  return DISCLOSURE_LABEL[disclosure]
}

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      default:
        return '&#39;'
    }
  })
}

export function trimNum(value: number, digits = 1): string {
  return value.toFixed(digits).replace(/\.0$/, '')
}

export function formatOz(value: number): string {
  return `${trimNum(value)} fl oz`
}

export function formatProof(value: number): string {
  return trimNum(value)
}

export function formatPct(value: number): string {
  return `${trimNum(value)}%`
}

export function ozToMl(oz: number): number {
  return oz * 29.5735295625
}

export function formatWhen(local: string): string {
  const [date, time] = local.split('T')
  if (!date) return local
  const [year, month, day] = date.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthLabel = months[Number(month) - 1] ?? month
  const clock = time ? time.slice(0, 5) : ''
  return `${monthLabel} ${Number(day)}, ${year}${clock ? ` · ${clock}` : ''}`
}

export function nowLocal(): string {
  const date = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function mashbillLabel(bill: Mashbill): string {
  const parts: string[] = []
  if (bill.corn) parts.push(`${trimNum(bill.corn)}% corn`)
  if (bill.rye) parts.push(`${trimNum(bill.rye)}% rye`)
  if (bill.wheat) parts.push(`${trimNum(bill.wheat)}% wheat`)
  if (bill.barley) parts.push(`${trimNum(bill.barley)}% malted barley`)
  return parts.join(' · ')
}

export function proofSentence(snapshot: BottleSnapshot): string {
  if (snapshot.volumeOz <= 0 || snapshot.proof == null) return 'No proof yet.'
  if (snapshot.unknownProofOz <= 0.05) return 'Averaged from the whole bottle.'
  const covered = (snapshot.knownProofOz / snapshot.volumeOz) * 100
  return `Averaged from ${formatPct(covered)} of the bottle. The rest has no proof entered.`
}

export function mashbillSentence(snapshot: BottleSnapshot): string {
  if (snapshot.volumeOz <= 0) return ''
  if (snapshot.mashbillKnownOz <= 0.05) {
    return 'No mashbill on any pour still in the bottle.'
  }
  const pct = (oz: number) => (oz / snapshot.volumeOz) * 100
  const known = pct(snapshot.mashbillKnownOz)
  if (snapshot.unknownMashbillOz <= 0.05 && snapshot.reportedOz <= 0.05 && snapshot.customOz <= 0.05) {
    return 'Distillery-published for the whole bottle.'
  }
  const bits: string[] = []
  if (snapshot.publishedOz > 0.05) bits.push(`${formatPct(pct(snapshot.publishedOz))} distillery published`)
  if (snapshot.reportedOz > 0.05) bits.push(`${formatPct(pct(snapshot.reportedOz))} reported estimates`)
  if (snapshot.customOz > 0.05) bits.push(`${formatPct(pct(snapshot.customOz))} entered by you`)
  const unknown =
    snapshot.unknownMashbillOz > 0.05
      ? ` ${formatPct(pct(snapshot.unknownMashbillOz))} has no mashbill and is left out of the average.`
      : ''
  return `Known for ${formatPct(known)} of the bottle: ${bits.join(', ')}.${unknown}`
}

export function styleSentence(snapshot: BottleSnapshot): string {
  if (snapshot.styles.length === 0) return ''
  return snapshot.styles.map((share) => `${styleLabel(share.style)} ${formatPct(share.percent)}`).join(' · ')
}
