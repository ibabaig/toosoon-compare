'use client'

/* eslint-disable react/no-danger */
// Compare two real caption batches (one flavor's captions in one study), image
// by image, using the student votes those captions received.
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import {
  BATCH_FILTERS,
  BATCH_SORTS,
  MARGIN_PTS,
  MIN_VOTES,
  likedRate,
  matchesBatchFilter,
  pairImages,
  pairText,
  pct,
  sortPairs,
  summarizeBatch,
  type BatchCaption,
  type BatchFilter,
  type BatchMeta,
  type BatchSort,
  type BatchSummary,
  type ImagePair,
  type SideStats,
  type Verdict,
} from './compare-batches'
import { Delta, FilterBar, Pickers, urlWith } from './compare-ui'

const VERDICT_CHIP: Record<Verdict, { label: string; cls: string }> = {
  'b-better': { label: 'B liked more', cls: 'chip warnchip' },
  'a-better': { label: 'A liked more', cls: 'chip warnchip' },
  same: { label: 'about the same', cls: 'chip' },
  'few-votes': { label: 'too few votes', cls: 'chip' },
  'only-a': { label: 'only in A', cls: 'chip bad-chip' },
  'only-b': { label: 'only in B', cls: 'chip bad-chip' },
}

const SHOW = 3 // captions shown per side before "show all"

const num = (n: number) => n.toLocaleString()

export const batchLabel = (b: BatchMeta, withShared = false) =>
  `${b.studySlug} · ${b.flavorSlug} (${b.flavorId}) · ${b.images} images · ${num(b.captions)} captions · ${num(b.votes)} votes` +
  (withShared ? ` · ${b.shared} shared images` : '')

function Side({ side, stats, expanded }: { side: 'A' | 'B'; stats: SideStats | null; expanded: boolean }) {
  if (!stats) return <div className="cmp-cell empty">not captioned in batch {side}</div>
  const list = expanded ? stats.captions : stats.captions.slice(0, SHOW)
  return (
    <div className="cmp-cell">
      <div className="cmp-colhead">
        {side} · {stats.captions.length} captions · {pct(stats.liked)} liked · {num(stats.votes)} student votes
      </div>
      {list.map((c) => {
        const r = likedRate(c.up, c.down)
        return (
          <div key={c.captionId} className="cmp-cap">
            <div className="min-w-0 flex-1">
              <div className="t">“{c.content}”</div>
              <div className="dim small" title="Real student votes on this caption (likes / dislikes)">
                {pct(r)} liked · 👍 {num(c.up)} · 👎 {num(c.down)}
              </div>
              <div className="cmp-meter" aria-hidden>
                <i style={{ width: `${Math.round((r ?? 0) * 100)}%` }} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Summary({ pairs, a, b }: { pairs: ImagePair[]; a: BatchSummary; b: BatchSummary }) {
  const n = (v: Verdict) => pairs.filter((p) => p.verdict === v).length
  const shared = pairs.filter((p) => p.a && p.b).length
  const rows: [string, number | null, number | null, string, string][] = [
    ['Images', a.images, b.images, '', 'images captioned in the batch'],
    ['Captions', a.captions, b.captions, '', 'captions in the batch'],
    ['Student votes', a.votes, b.votes, '', 'likes + dislikes from real students'],
    [
      'Images with ≥' + MIN_VOTES + ' votes',
      a.ratedImages,
      b.ratedImages,
      '',
      'images with enough votes to compare',
    ],
  ]
  return (
    <div className="cmp-sum">
      <div className="cmp-card">
        <h3>Student verdict, image by image</h3>
        <div className="cmp-big">
          {n('b-better')} <span className="dim">of {shared} shared images: students liked B more</span>
        </div>
        <table>
          <tbody>
            <tr title={`A's captions liked at least ${MARGIN_PTS} points more`}>
              <td>A liked more</td>
              <td className="n">{n('a-better')}</td>
            </tr>
            <tr title={`liked-rates within ${MARGIN_PTS} points`}>
              <td>About the same</td>
              <td className="n">{n('same')}</td>
            </tr>
            <tr title={`fewer than ${MIN_VOTES} votes on one side`}>
              <td>Too few votes to call</td>
              <td className="n">{n('few-votes')}</td>
            </tr>
            <tr>
              <td>Only in A · only in B</td>
              <td className="n">
                {n('only-a')} · {n('only-b')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="cmp-card">
        <h3>Batches</h3>
        <table>
          <thead>
            <tr className="dim small">
              <td />
              <td className="n">A</td>
              <td className="n">B</td>
              <td className="d">B−A</td>
            </tr>
          </thead>
          <tbody>
            <tr title="share of all student votes that were likes">
              <td>
                <b>Liked rate</b>
              </td>
              <td className="n">
                <b>{pct(a.liked)}</b>
              </td>
              <td className="n">
                <b>{pct(b.liked)}</b>
              </td>
              <td className="d">
                <Delta
                  a={a.liked === null ? null : Math.round(a.liked * 1000) / 10}
                  b={b.liked === null ? null : Math.round(b.liked * 1000) / 10}
                  unit=" pts"
                />
              </td>
            </tr>
            {rows.map(([label, av, bv, unit, hint]) => (
              <tr key={label} title={hint}>
                <td>{label}</td>
                <td className="n">{av === null ? '—' : num(av)}</td>
                <td className="n">{bv === null ? '—' : num(bv)}</td>
                <td className="d">
                  <Delta a={av} b={bv} unit={unit} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function BatchClient({
  filter,
  aOptions,
  bOptions,
  aKey,
  bKey,
  aCaps,
  bCaps,
}: {
  filter: BatchFilter
  aOptions: BatchMeta[]
  bOptions: BatchMeta[]
  aKey: string | null
  bKey: string | null
  aCaps: BatchCaption[]
  bCaps: BatchCaption[]
}) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<BatchSort>('gap')
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const pairs = useMemo(() => pairImages(aCaps, bCaps), [aCaps, bCaps])
  const aSum = useMemo(() => summarizeBatch(aCaps), [aCaps])
  const bSum = useMemo(() => summarizeBatch(bCaps), [bCaps])
  const q = search.trim().toLowerCase()
  const searched = useMemo(() => (q ? pairs.filter((p) => pairText(p).includes(q)) : pairs), [pairs, q])
  const shown = sortPairs(
    searched.filter((p) => matchesBatchFilter(p, filter)),
    sort
  )

  const aMeta = aOptions.find((o) => o.key === aKey)
  const bMeta = bOptions.find((o) => o.key === bKey)
  const go = (params: Record<string, string | null>, scroll = true) => router.push(urlWith(params), { scroll })
  const swap = () => {
    if (!aMeta || !bMeta) return
    // A must be a batch of the page's flavor, so swapping moves to B's flavor page.
    router.push(
      `/humor-flavor/${bMeta.flavorId}/ops-reverse2/compare${urlWith({ source: 'batches', a: bMeta.key, b: aMeta.key })}`
    )
  }

  if (!aOptions.length)
    return (
      <p className="cmp-empty">
        This flavor has no captions in any study yet, so there are no caption batches to compare. Pick a
        flavor that has been in a study, or switch to pipeline runs above.
      </p>
    )

  return (
    <>
      <Pickers
        aLabel="Batch A (left) — this flavor's captions in one study"
        bLabel="Batch B (right) — any batch that captioned the same images"
        aValue={aKey ?? ''}
        bValue={bKey ?? ''}
        aOptions={aOptions.map((o) => ({ value: o.key, label: batchLabel(o) }))}
        bOptions={bOptions.map((o) => ({ value: o.key, label: batchLabel(o, true) }))}
        bPlaceholder={bOptions.length ? '— pick a batch to compare against —' : '— no other batch shares these images —'}
        onA={(v) => go({ a: v, b: null, filter: null })}
        onB={(v) => go({ b: v })}
        onSwap={swap}
      />

      {aKey && bKey ? (
        <section className="py-2">
          <Summary pairs={pairs} a={aSum} b={bSum} />
          <p className="cmp-note">
            <b>Liked rate</b> = share of real student votes that were likes. Images are matched by image;
            an image is called for A or B only when both sides have ≥{MIN_VOTES} votes and the liked-rates
            differ by ≥{MARGIN_PTS} points. Batches from different studies had different voters and
            caption counts, so treat this as a strong hint, not a controlled A/B test.
          </p>

          <FilterBar
            filters={BATCH_FILTERS}
            active={filter}
            countOf={(f) => searched.filter((p) => matchesBatchFilter(p, f)).length}
            onPick={(f) => go({ filter: f === 'all' ? null : f }, false)}
            search={search}
            onSearch={setSearch}
            searchPlaceholder="search captions or image…"
            extra={
              <select aria-label="Sort images" value={sort} onChange={(e) => setSort(e.target.value as BatchSort)}>
                {BATCH_SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    sort: {s.label}
                  </option>
                ))}
              </select>
            }
          />

          <p className="dim small" style={{ margin: '6px 0 10px' }}>
            Showing {shown.length} of {pairs.length} images · left: {aMeta ? batchLabel(aMeta) : '—'} · right:{' '}
            {bMeta ? batchLabel(bMeta) : '—'}
          </p>

          {shown.length ? (
            shown.map((p) => {
              const chip = VERDICT_CHIP[p.verdict]
              const expanded = !!open[p.key]
              const more = Math.max(p.a?.captions.length ?? 0, p.b?.captions.length ?? 0) > SHOW
              return (
                <div key={p.key} id={`img-${p.key}`} className="cmp-row">
                  <div className="cmp-head">
                    <span className={chip.cls}>{chip.label}</span>
                    {p.a && p.b ? (
                      <span className="mono small">
                        liked {pct(p.a.liked)} → {pct(p.b.liked)}{' '}
                        {p.gap !== null ? (
                          <b style={{ color: Math.abs(p.gap) >= MARGIN_PTS ? 'var(--accent)' : undefined }}>
                            ({p.gap > 0 ? '+' : ''}
                            {p.gap} pts)
                          </b>
                        ) : null}
                      </span>
                    ) : null}
                    <a className="cmp-btn ml-auto" href={`/image/${p.key}`}>
                      Open image →
                    </a>
                  </div>
                  <div className="flex gap-3">
                    {p.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt={p.description ?? 'study image'}
                        title={p.description ?? undefined}
                        style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 6, flex: 'none' }}
                      />
                    ) : (
                      <div className="cmp-cell empty" style={{ width: 120, flex: 'none' }}>
                        image not visible to your account
                      </div>
                    )}
                    <div className="cmp-cols flex-1 min-w-0">
                      <Side side="A" stats={p.a} expanded={expanded} />
                      <Side side="B" stats={p.b} expanded={expanded} />
                    </div>
                  </div>
                  {more ? (
                    <button
                      type="button"
                      className="cmp-more"
                      style={{ marginLeft: 132 }}
                      onClick={() => setOpen((o) => ({ ...o, [p.key]: !expanded }))}
                    >
                      {expanded ? 'show top 3 only' : 'show all captions'}
                    </button>
                  ) : null}
                </div>
              )
            })
          ) : (
            <p className="cmp-empty">
              No images match{q ? ` “${search.trim()}” with` : ''} this filter.
            </p>
          )}
        </section>
      ) : (
        <p className="cmp-empty">Pick batch B above to compare how students voted on the two batches.</p>
      )}
    </>
  )
}
