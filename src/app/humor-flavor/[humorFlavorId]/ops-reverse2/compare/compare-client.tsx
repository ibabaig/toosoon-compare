'use client'

// compare client: two run pickers, a batch-level summary, moment filters, and
// the before/after board. Read-only; the per-step traces live on the Reverse
// Flavor Inspector (ops-reverse2) — each moment links there for closer review.
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { isAltResult, povFunnelOf, type RevResult } from '../reverse-trace-lib'

import {
  FILTERS,
  matchesFilter,
  outcomeOf,
  pairMoments,
  resultsOf,
  summarizeRun,
  type Change,
  type Filter,
  type MomentRow,
  type Pair,
  type RunSummary,
} from './compare-summary'
import { FilterBar, Pickers, urlWith } from './compare-ui'

type Props = {
  flavorId: number
  runs: { id: string; label: string }[]
  aId: string | null
  bId: string | null
  filter: Filter
  aMoments: MomentRow[]
  bMoments: MomentRow[]
}

const CHANGE_CHIP: Record<Change, { label: string; cls: string }> = {
  changed: { label: 'changed', cls: 'chip warnchip' },
  unchanged: { label: 'unchanged', cls: 'chip' },
  'only-a': { label: 'only in A', cls: 'chip bad-chip' },
  'only-b': { label: 'only in B', cls: 'chip bad-chip' },
}


// One run's ranked outputs for one moment — a cell of the board.
function ResultsCell({ row, side }: { row: MomentRow | null; side: 'A' | 'B' }) {
  if (!row)
    return <div className="cmp-cell empty">not in run {side}</div>
  const results = (Array.isArray((row.outputs as Record<string, unknown>)?.results)
    ? (row.outputs as Record<string, unknown>).results
    : []) as RevResult[]
  const f = povFunnelOf(row.outputs)
  return (
    <div className="cmp-cell">
      <div className="cmp-colhead" style={{ color: f.ranked.alt ? 'var(--accent)' : undefined }}>
        {side} · {results.length} ranked
        {f.picks.total ? ` · ${f.ranked.alt}/${f.ranked.total} alt-POV` : ''}
      </div>
      {results.length ? (
        results.map((r, i) => (
          <div
            key={i}
            className="cmp-cap"
          >
            {r.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.imageUrl} alt={r.imageKey} style={{ width: 48, borderRadius: 6 }} />
            ) : null}
            <div className="min-w-0 t">
              “{r.caption}”
              <div className="text-xs" style={{ color: 'var(--dim)' }}>
                {isAltResult(row.outputs, r) ? (
                  <b style={{ color: 'var(--accent)' }}>ALT</b>
                ) : (
                  'Me'
                )}{' '}
                · {r.entity || '—'} ·{' '}
                <span title="Emotional alignment, scored by the model during ranking — not a human rating">
                  model score {Number(r.emotionalAlignment).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-sm" style={{ color: 'var(--dim)' }}>
          {outcomeOf(row) === 'no-fit'
            ? 'no fit — R2 selected no images'
            : row.status !== 'done'
              ? `status: ${row.status}${row.error ? ` — ${row.error}` : ''}`
              : 'no results archived'}
        </div>
      )}
    </div>
  )
}

function delta(a: number, b: number) {
  const d = b - a
  if (!d) return <span className="dim">±0</span>
  return <span style={{ color: 'var(--accent)' }}>{d > 0 ? `+${d}` : d}</span>
}

function SummaryPanel({ pairs, a, b }: { pairs: Pair[]; a: RunSummary; b: RunSummary }) {
  const count = (c: Change) => pairs.filter((p) => p.change === c).length
  const matched = count('changed') + count('unchanged')
  const rows: [string, number, number, string][] = [
    ['Moments', a.moments, b.moments, 'moments archived in the run'],
    ['Produced captions', a.captions, b.captions, 'finished with ≥1 ranked caption'],
    ['No fit', a.noFit, b.noFit, 'finished, but no images were selected'],
    ['Failed / unfinished', a.failed, b.failed, 'errored, still running, or nothing archived'],
    ['Ranked captions', a.rankedCaptions, b.rankedCaptions, 'total ranked captions across all moments'],
  ]
  return (
    <div className="cmp-sum">
      <div className="cmp-card">
        <h3>Coverage</h3>
        <div className="cmp-big">
          {count('changed')} <span className="dim">of {matched} matched moments changed</span>
        </div>
        <table>
          <tbody>
            <tr title="same moment text in both runs">
              <td>Matched in both runs</td>
              <td className="n">{matched}</td>
            </tr>
            <tr>
              <td>Only in run A</td>
              <td className="n">{count('only-a')}</td>
            </tr>
            <tr>
              <td>Only in run B</td>
              <td className="n">{count('only-b')}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="cmp-card">
        <h3>Outcomes & captions</h3>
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
            {rows.map(([label, av, bv, hint]) => (
              <tr key={label} title={hint}>
                <td>{label}</td>
                <td className="n">{av}</td>
                <td className="n">{bv}</td>
                <td className="d">{delta(av, bv)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function CompareClient({ flavorId, runs, aId, bId, filter, aMoments, bMoments }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const go = (params: Record<string, string | null>, scroll = true) => router.push(urlWith(params), { scroll })
  const aLabel = runs.find((r) => r.id === aId)?.label ?? '—'
  const bLabel = runs.find((r) => r.id === bId)?.label ?? '—'

  const pairs = useMemo(() => pairMoments(aMoments, bMoments), [aMoments, bMoments])
  const aSum = useMemo(() => summarizeRun(aMoments), [aMoments])
  const bSum = useMemo(() => summarizeRun(bMoments), [bMoments])
  const q = search.trim().toLowerCase()
  const searched = useMemo(
    () =>
      q
        ? pairs.filter((p) =>
            [p.moment, ...[p.a, p.b].flatMap((r) => resultsOf(r).map((x) => x.caption ?? ''))]
              .join(' \n ')
              .toLowerCase()
              .includes(q)
          )
        : pairs,
    [pairs, q]
  )
  const shown = searched.filter((p) => matchesFilter(p, filter))
  const traceHref = (runId: string, row: MomentRow) =>
    `/humor-flavor/${flavorId}/ops-reverse2?run=${runId}&moment=${row.runImageId}`

  if (!runs.length)
    return (
      <p className="cmp-empty">
        This flavor has no archived pipeline runs yet. Run a batch on the Reverse Flavor Inspector, or
        switch to study caption batches above.
      </p>
    )

  return (
    <>
      <Pickers
        aLabel="Run A (left)"
        bLabel="Run B (right)"
        aValue={aId ?? ''}
        bValue={bId ?? ''}
        aOptions={runs.map((r) => ({ value: r.id, label: r.label }))}
        bOptions={runs.filter((r) => r.id !== aId).map((r) => ({ value: r.id, label: r.label }))}
        bPlaceholder="— pick the run to compare against —"
        onA={(v) => go({ a: v, b: v === bId ? null : bId })}
        onB={(v) => go({ b: v })}
        onSwap={() => aId && bId && go({ a: bId, b: aId })}
      />

      {bId ? (
        <section className="py-2">
          <SummaryPanel pairs={pairs} a={aSum} b={bSum} />
          <p className="cmp-note">
            Moments are matched by exact moment text. “Changed” means the outcome or the ranked
            caption list (order included) differs. <b>Model scores</b> are produced by the model
            during ranking — they are not human ratings.
          </p>

          <FilterBar
            filters={FILTERS}
            active={filter}
            countOf={(f) => searched.filter((p) => matchesFilter(p, f)).length}
            onPick={(f) => go({ filter: f === 'all' ? null : f }, false)}
            search={search}
            onSearch={setSearch}
            searchPlaceholder="search moments or captions…"
          />

          <p className="dim small" style={{ margin: '6px 0 10px' }}>
            Showing {shown.length} of {pairs.length} moments · left: {aLabel} · right: {bLabel}
          </p>
          {shown.length ? (
            shown.map((p) => {
              const chip = CHANGE_CHIP[p.change]
              return (
                <div key={p.key} id={`m-${p.key}`} className="cmp-row">
                  <div className="cmp-head">
                    <span className={chip.cls}>{chip.label}</span>
                    <span className="text-sm font-semibold" style={{ overflowWrap: 'anywhere' }}>
                      {p.moment || '(empty moment text)'}
                    </span>
                    {p.a && p.b ? (
                      <span className="dim small mono">
                        captions {p.aCount} → {p.bCount}
                      </span>
                    ) : null}
                    <span className="ml-auto flex gap-2">
                      {p.a && aId ? (
                        <a className="cmp-btn" href={traceHref(aId, p.a)}>
                          Open A trace →
                        </a>
                      ) : null}
                      {p.b && bId ? (
                        <a className="cmp-btn" href={traceHref(bId, p.b)}>
                          Open B trace →
                        </a>
                      ) : null}
                    </span>
                  </div>
                  <div className="cmp-cols">
                    <ResultsCell row={p.a} side="A" />
                    <ResultsCell row={p.b} side="B" />
                  </div>
                </div>
              )
            })
          ) : (
            <p className="cmp-empty">
              No moments match{q ? ` “${search.trim()}” with` : ''} this filter.
            </p>
          )}
        </section>
      ) : (
        <p className="cmp-empty">
          Pick run B above to see a summary of how the two runs differ, then their outputs side by side.
        </p>
      )}
    </>
  )
}
