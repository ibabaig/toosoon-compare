// Pure helpers for the compare board's batch summary and moment filters.
// Everything here is derived from data the page already loads — no new queries.

export type MomentRow = {
  runImageId: string
  position: number
  status: string
  error: string | null
  moment: string
  outputs: Record<string, unknown>
}

// How one run handled one moment.
//  - captions: finished with at least one ranked caption
//  - no-fit:   finished, but the image-selection step picked no images
//  - failed:   anything else (error, still running, nothing archived)
export type Outcome = 'captions' | 'no-fit' | 'failed'

// How a moment differs between run A and run B.
//  - changed:   in both runs, and the outcome or ranked caption list differs
//  - unchanged: in both runs, same outcome and identical ranked captions
//  - only-a / only-b: the moment text appears in just one run
export type Change = 'changed' | 'unchanged' | 'only-a' | 'only-b'

export type Pair = {
  key: string
  moment: string
  a: MomentRow | null
  b: MomentRow | null
  change: Change
  // ranked-caption counts, for the "captions A → B" hint on each row
  aCount: number
  bCount: number
}

export type RunSummary = {
  moments: number
  captions: number // moments that produced ranked captions
  noFit: number
  failed: number
  rankedCaptions: number // total ranked captions across all moments
}

export const momentKey = (m: string) => m.trim()

export const resultsOf = (row: MomentRow | null): { caption?: string }[] => {
  const r = (row?.outputs as Record<string, unknown> | undefined)?.results
  return Array.isArray(r) ? (r as { caption?: string }[]) : []
}

export function outcomeOf(row: MomentRow): Outcome {
  if (row.status === 'done' && resultsOf(row).length) return 'captions'
  if (row.status === 'done' && (row.outputs as Record<string, unknown>)?.noFit) return 'no-fit'
  return 'failed'
}

const norm = (s: unknown) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

// Same ranked captions in the same order (ignoring case/whitespace).
const sameCaptions = (a: MomentRow, b: MomentRow) => {
  const ca = resultsOf(a).map((r) => norm(r.caption))
  const cb = resultsOf(b).map((r) => norm(r.caption))
  return ca.length === cb.length && ca.every((c, i) => c === cb[i])
}

export function pairMoments(aMoments: MomentRow[], bMoments: MomentRow[]): Pair[] {
  const bByKey = new Map<string, MomentRow>()
  for (const m of bMoments) if (!bByKey.has(momentKey(m.moment))) bByKey.set(momentKey(m.moment), m)
  const seen = new Set<string>()
  const pairs: Pair[] = []
  for (const a of aMoments) {
    const key = momentKey(a.moment)
    seen.add(key)
    const b = bByKey.get(key) ?? null
    const change: Change = !b
      ? 'only-a'
      : outcomeOf(a) !== outcomeOf(b) || !sameCaptions(a, b)
        ? 'changed'
        : 'unchanged'
    pairs.push({ key: a.runImageId, moment: a.moment, a, b, change, aCount: resultsOf(a).length, bCount: resultsOf(b).length })
  }
  for (const b of bMoments) {
    const key = momentKey(b.moment)
    if (seen.has(key)) continue
    seen.add(key)
    pairs.push({ key: b.runImageId, moment: b.moment, a: null, b, change: 'only-b', aCount: 0, bCount: resultsOf(b).length })
  }
  return pairs
}

export function summarizeRun(moments: MomentRow[]): RunSummary {
  const s: RunSummary = { moments: moments.length, captions: 0, noFit: 0, failed: 0, rankedCaptions: 0 }
  for (const m of moments) {
    const o = outcomeOf(m)
    if (o === 'captions') s.captions += 1
    else if (o === 'no-fit') s.noFit += 1
    else s.failed += 1
    s.rankedCaptions += resultsOf(m).length
  }
  return s
}

export type Filter = 'all' | 'changed' | 'unchanged' | 'unmatched' | 'problems'

export const FILTERS: { id: Filter; label: string; hint: string }[] = [
  { id: 'all', label: 'All moments', hint: 'every moment from either run' },
  { id: 'changed', label: 'Changed', hint: 'in both runs; outcome or ranked captions differ' },
  { id: 'unchanged', label: 'Unchanged', hint: 'in both runs; identical ranked captions' },
  { id: 'unmatched', label: 'Only in one run', hint: 'moment text appears in just one run' },
  { id: 'problems', label: 'No fit / failed', hint: 'either run produced no ranked captions' },
]

export function matchesFilter(p: Pair, f: Filter): boolean {
  switch (f) {
    case 'all':
      return true
    case 'changed':
      return p.change === 'changed'
    case 'unchanged':
      return p.change === 'unchanged'
    case 'unmatched':
      return p.change === 'only-a' || p.change === 'only-b'
    case 'problems':
      return [p.a, p.b].some((r) => r && outcomeOf(r) !== 'captions')
  }
}
