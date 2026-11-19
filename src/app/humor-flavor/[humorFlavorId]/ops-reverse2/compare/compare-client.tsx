'use client'

/* eslint-disable react/no-danger */
// compare client: two run pickers, a batch-level summary, moment filters, and
// the before/after board. Read-only; the per-step traces live on the Reverse
// Flavor Inspector (ops-reverse2) — each moment links there for closer review.
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

import { OPS2_CSS } from '../../ops2/trace-lib'
import { isAltResult, povFunnelOf, type RevResult } from '../reverse-trace-lib'

import {
  FILTERS,
  matchesFilter,
  outcomeOf,
  pairMoments,
  summarizeRun,
  type Change,
  type Filter,
  type MomentRow,
  type Pair,
  type RunSummary,
} from './compare-summary'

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

const COMPARE_CSS = `
.ops2root .cmp-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:16px 0 4px}
.ops2root .cmp-card{border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:10px 12px}
.ops2root .cmp-card h3{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--dim);margin:0 0 6px}
.ops2root .cmp-card table{width:100%;font-size:13.5px;border-collapse:collapse}
.ops2root .cmp-card td{padding:2px 0}
.ops2root .cmp-card td.n{text-align:right;font-family:ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums}
.ops2root .cmp-card td.d{text-align:right;font-family:ui-monospace,Menlo,monospace;font-size:12px;width:56px}
.ops2root .cmp-big{font-size:26px;font-weight:600;line-height:1.1}
.ops2root .cmp-filters{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px;position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0}
.ops2root .cmp-filters button{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:3px 12px;font-size:13px;cursor:pointer}
.ops2root .cmp-filters button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--bg)}
.ops2root .cmp-filters button:disabled{opacity:.45;cursor:default}
.ops2root .cmp-row{scroll-margin-top:64px}
.ops2root .cmp-row:target>.cmp-head{background:var(--mid-bg)}
`

// One run's ranked outputs for one moment — a cell of the board.
function ResultsCell({ row, side }: { row: MomentRow | null; side: 'A' | 'B' }) {
  if (!row)
    return (
      <div className="rounded border p-2 text-sm" style={{ borderColor: 'var(--line)', color: 'var(--dim)' }}>
        not in run {side}
      </div>
    )
  const results = (Array.isArray((row.outputs as Record<string, unknown>)?.results)
    ? (row.outputs as Record<string, unknown>).results
    : []) as RevResult[]
  const f = povFunnelOf(row.outputs)
  return (
    <div className="rounded border p-2" style={{ borderColor: 'var(--line)', background: 'var(--panel)' }}>
      <div className="mb-1 font-mono text-xs" style={{ color: f.ranked.alt ? 'var(--accent)' : 'var(--dim)' }}>
        {results.length} ranked · {f.ranked.alt}/{f.ranked.total} alt-POV
      </div>
      {results.length ? (
        results.map((r, i) => (
          <div
            key={i}
            className="flex items-start gap-2 py-1.5"
            style={{ borderTop: i ? '1px solid var(--line)' : 'none' }}
          >
            {r.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.imageUrl} alt={r.imageKey} style={{ width: 48, borderRadius: 6 }} />
            ) : null}
            <div className="min-w-0 text-sm">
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
          {count('changed')}
          <span className="dim" style={{ fontSize: 15, fontWeight: 400 }}>
            {' '}
            of {matched} matched moments changed
          </span>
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
  const setParam = (key: 'a' | 'b' | 'filter', value: string) => {
    const q = new URLSearchParams(window.location.search)
    if (value) q.set(key, value)
    else q.delete(key)
    router.push(`?${q.toString()}`, { scroll: key !== 'filter' })
  }
  const inputStyle = { background: 'var(--panel)', borderColor: 'var(--line)' }
  const aLabel = runs.find((r) => r.id === aId)?.label ?? '—'
  const bLabel = runs.find((r) => r.id === bId)?.label ?? '—'

  const pairs = useMemo(() => pairMoments(aMoments, bMoments), [aMoments, bMoments])
  const aSum = useMemo(() => summarizeRun(aMoments), [aMoments])
  const bSum = useMemo(() => summarizeRun(bMoments), [bMoments])
  const shown = pairs.filter((p) => matchesFilter(p, filter))
  const traceHref = (runId: string, row: MomentRow) =>
    `/humor-flavor/${flavorId}/ops-reverse2?run=${runId}&moment=${row.runImageId}`

  return (
    <div className="ops2root -mx-6 mt-4 px-6 py-2">
      <style
        dangerouslySetInnerHTML={{
          __html: OPS2_CSS + COMPARE_CSS + '.ops2root{--bg:rgb(var(--canvas))}',
        }}
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block pb-1 text-xs" style={{ color: 'var(--dim)' }}>
            run A — left column
          </label>
          <select
            className="w-full rounded border px-2 py-1 text-sm"
            style={inputStyle}
            value={aId ?? ''}
            onChange={(e) => setParam('a', e.target.value)}
          >
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block pb-1 text-xs" style={{ color: 'var(--dim)' }}>
            run B — right column
          </label>
          <select
            className="w-full rounded border px-2 py-1 text-sm"
            style={inputStyle}
            value={bId ?? ''}
            onChange={(e) => setParam('b', e.target.value)}
          >
            <option value="">— pick the run to compare against —</option>
            {runs
              .filter((r) => r.id !== aId)
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
          </select>
        </div>
      </div>

      {bId ? (
        <section className="py-2">
          <SummaryPanel pairs={pairs} a={aSum} b={bSum} />
          <p className="dim small">
            Moments are matched by exact moment text. “Changed” means the outcome or the ranked
            caption list (order included) differs. Scores are model-derived, not human ratings.
          </p>

          <div className="cmp-filters" role="toolbar" aria-label="Filter moments">
            {FILTERS.map((f) => {
              const n = pairs.filter((p) => matchesFilter(p, f.id)).length
              return (
                <button
                  key={f.id}
                  type="button"
                  title={f.hint}
                  aria-pressed={filter === f.id}
                  disabled={!n && filter !== f.id}
                  onClick={() => setParam('filter', f.id === 'all' ? '' : f.id)}
                >
                  {f.label} ({n})
                </button>
              )
            })}
          </div>

          <h2 style={{ marginTop: '.6em' }}>
            Outputs, A → B{' '}
            <span className="dim small">
              left: {aLabel} · right: {bLabel} — showing {shown.length} of {pairs.length} moments
            </span>
          </h2>
          {shown.length ? (
            shown.map((p) => {
              const chip = CHANGE_CHIP[p.change]
              return (
                <div key={p.key} id={`m-${p.key}`} className="cmp-row mb-5">
                  <div className="cmp-head flex flex-wrap items-baseline gap-2 rounded py-1">
                    <span className={chip.cls}>{chip.label}</span>
                    <span className="text-sm font-semibold">{p.moment || '(empty moment text)'}</span>
                    {p.a && p.b ? (
                      <span className="dim small mono">
                        captions {p.aCount} → {p.bCount}
                      </span>
                    ) : null}
                    <span className="small ml-auto flex gap-3">
                      {p.a && aId ? <a href={traceHref(aId, p.a)}>open A trace →</a> : null}
                      {p.b && bId ? <a href={traceHref(bId, p.b)}>open B trace →</a> : null}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <ResultsCell row={p.a} side="A" />
                    <ResultsCell row={p.b} side="B" />
                  </div>
                </div>
              )
            })
          ) : (
            <p className="py-4 text-sm dim">No moments match this filter.</p>
          )}
        </section>
      ) : (
        <p className="py-6 text-sm" style={{ color: 'var(--dim)' }}>
          pick a run B above to see a summary of how the two runs differ, then their outputs side
          by side
        </p>
      )}
    </div>
  )
}
