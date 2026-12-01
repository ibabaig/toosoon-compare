// Pure helpers for comparing two real caption batches (source=batches).
// A batch is one flavor's captions inside one study; two batches are matched
// image by image and judged on the student votes those captions received.
// Vote totals come pre-summed from public.compare_batch_captions.

export type BatchMeta = {
  key: string // `${studyId}:${flavorId}`
  studyId: number
  studySlug: string
  studyDate: string | null
  flavorId: number
  flavorSlug: string
  images: number
  captions: number
  votes: number
  shared: number // images shared with batch A (partner list only)
}

export type BatchCaption = {
  captionId: string
  imageId: string
  imageUrl: string | null
  imageDescription: string | null
  content: string
  up: number
  down: number
}

// Below this many student votes on an image (per side), a liked-rate is noise.
export const MIN_VOTES = 20
// Liked-rates within this many percentage points count as "about the same".
export const MARGIN_PTS = 5

export type Verdict = 'b-better' | 'a-better' | 'same' | 'few-votes' | 'only-a' | 'only-b'

export type SideStats = {
  captions: BatchCaption[] // sorted best-liked first
  up: number
  down: number
  votes: number
  liked: number | null // share of votes that were likes, 0..1
}

export type ImagePair = {
  key: string // image id
  imageUrl: string | null
  description: string | null
  a: SideStats | null
  b: SideStats | null
  verdict: Verdict
  gap: number | null // B liked − A liked, in percentage points
}

export type BatchSummary = {
  images: number
  captions: number
  votes: number
  liked: number | null
  ratedImages: number // images with ≥ MIN_VOTES votes
}

export const batchKey = (studyId: number, flavorId: number) => `${studyId}:${flavorId}`

export function parseBatchKey(k: string | undefined | null): { studyId: number; flavorId: number } | null {
  const m = /^(\d+):(\d+)$/.exec(k ?? '')
  return m ? { studyId: Number(m[1]), flavorId: Number(m[2]) } : null
}

export const likedRate = (up: number, down: number) => (up + down ? up / (up + down) : null)

export const pct = (r: number | null) => (r === null ? '—' : `${Math.round(r * 100)}%`)

function sideOf(caps: BatchCaption[]): SideStats {
  const sorted = [...caps].sort(
    (x, y) => (likedRate(y.up, y.down) ?? -1) - (likedRate(x.up, x.down) ?? -1) || y.up + y.down - (x.up + x.down)
  )
  const up = caps.reduce((s, c) => s + c.up, 0)
  const down = caps.reduce((s, c) => s + c.down, 0)
  return { captions: sorted, up, down, votes: up + down, liked: likedRate(up, down) }
}

function verdictOf(a: SideStats, b: SideStats): { verdict: Verdict; gap: number | null } {
  if (a.liked === null || b.liked === null) return { verdict: 'few-votes', gap: null }
  const gap = Math.round((b.liked - a.liked) * 1000) / 10
  if (a.votes < MIN_VOTES || b.votes < MIN_VOTES) return { verdict: 'few-votes', gap }
  if (gap >= MARGIN_PTS) return { verdict: 'b-better', gap }
  if (gap <= -MARGIN_PTS) return { verdict: 'a-better', gap }
  return { verdict: 'same', gap }
}

const byImage = (caps: BatchCaption[]) => {
  const m = new Map<string, BatchCaption[]>()
  for (const c of caps) m.set(c.imageId, [...(m.get(c.imageId) ?? []), c])
  return m
}

export function pairImages(aCaps: BatchCaption[], bCaps: BatchCaption[]): ImagePair[] {
  const am = byImage(aCaps)
  const bm = byImage(bCaps)
  const keys = [...new Set([...am.keys(), ...bm.keys()])]
  return keys.map((key) => {
    const ac = am.get(key)
    const bc = bm.get(key)
    const any = (ac ?? bc)![0]
    const a = ac ? sideOf(ac) : null
    const b = bc ? sideOf(bc) : null
    const { verdict, gap } = a && b ? verdictOf(a, b) : { verdict: (a ? 'only-a' : 'only-b') as Verdict, gap: null }
    return { key, imageUrl: any.imageUrl, description: any.imageDescription, a, b, verdict, gap }
  })
}

export function summarizeBatch(caps: BatchCaption[]): BatchSummary {
  const imgs = byImage(caps)
  const up = caps.reduce((s, c) => s + c.up, 0)
  const down = caps.reduce((s, c) => s + c.down, 0)
  let rated = 0
  for (const list of imgs.values()) if (list.reduce((s, c) => s + c.up + c.down, 0) >= MIN_VOTES) rated += 1
  return { images: imgs.size, captions: caps.length, votes: up + down, liked: likedRate(up, down), ratedImages: rated }
}

export type BatchFilter = 'all' | 'b-better' | 'a-better' | 'same' | 'few-votes' | 'unmatched'

export const BATCH_FILTERS: { id: BatchFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'All images', hint: 'every image from either batch' },
  { id: 'b-better', label: 'B liked more', hint: `students liked B's captions at least ${MARGIN_PTS} points more` },
  { id: 'a-better', label: 'A liked more', hint: `students liked A's captions at least ${MARGIN_PTS} points more` },
  { id: 'same', label: 'About the same', hint: `liked-rates within ${MARGIN_PTS} points` },
  { id: 'few-votes', label: 'Too few votes', hint: `fewer than ${MIN_VOTES} student votes on one side` },
  { id: 'unmatched', label: 'Only in one batch', hint: 'image captioned in just one batch' },
]

export function matchesBatchFilter(p: ImagePair, f: BatchFilter): boolean {
  if (f === 'all') return true
  if (f === 'unmatched') return p.verdict === 'only-a' || p.verdict === 'only-b'
  return p.verdict === f
}

export type BatchSort = 'gap' | 'b-first' | 'a-first' | 'votes'

export const BATCH_SORTS: { id: BatchSort; label: string }[] = [
  { id: 'gap', label: 'biggest difference first' },
  { id: 'b-first', label: 'B furthest ahead first' },
  { id: 'a-first', label: 'A furthest ahead first' },
  { id: 'votes', label: 'most votes first' },
]

export function sortPairs(pairs: ImagePair[], s: BatchSort): ImagePair[] {
  const votes = (p: ImagePair) => (p.a?.votes ?? 0) + (p.b?.votes ?? 0)
  const g = (p: ImagePair) => p.gap
  const cmp: Record<BatchSort, (x: ImagePair, y: ImagePair) => number> = {
    gap: (x, y) => Math.abs(g(y) ?? -1) - Math.abs(g(x) ?? -1),
    'b-first': (x, y) => (g(y) ?? -1e9) - (g(x) ?? -1e9),
    'a-first': (x, y) => (g(x) ?? 1e9) - (g(y) ?? 1e9),
    votes: (x, y) => votes(y) - votes(x),
  }
  return [...pairs].sort((x, y) => cmp[s](x, y) || votes(y) - votes(x))
}

export const pairText = (p: ImagePair) =>
  [p.description ?? '', ...[p.a, p.b].flatMap((s) => s?.captions.map((c) => c.content) ?? [])].join(' \n ').toLowerCase()
