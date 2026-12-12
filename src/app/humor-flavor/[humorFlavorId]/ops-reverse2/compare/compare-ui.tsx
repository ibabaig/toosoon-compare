'use client'

// Shared pieces of the compare board, used by both sources (pipeline runs and
// study caption batches): styles, the A/B pickers with a swap button, the
// filter bar, the search box, and delta formatting.
import type { ReactNode } from 'react'

export const COMPARE_CSS = `
.ops2root{font-size:16px}
.ops2root .small{font-size:13.5px}
.ops2root .mono{font-size:13.5px}
.ops2root .chip{font-size:12.5px;padding:2px 9px}
.ops2root h2{font-size:20px}
.ops2root .cmp-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:var(--panel);color:var(--accent-ink);border-radius:6px;padding:4px 10px;font-size:13.5px;font-weight:600;text-decoration:none;white-space:nowrap}
.ops2root .cmp-btn:hover{border-color:var(--accent);background:var(--addr-bg)}
.ops2root .cmp-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ops2root{overflow-x:clip}
.ops2root .cmp-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin:16px 0 6px}
.ops2root .cmp-card{border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:10px 12px;min-width:0}
.ops2root .cmp-card h3{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--dim);margin:0 0 6px}
.ops2root .cmp-card table{width:100%;font-size:15px;border-collapse:collapse}
.ops2root .cmp-card td{padding:2px 0}
.ops2root .cmp-card td.n{text-align:right;font-family:ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;padding-left:10px}
.ops2root .cmp-card td.d{text-align:right;font-family:ui-monospace,Menlo,monospace;font-size:13px;width:70px}
.ops2root .cmp-big{font-size:30px;font-weight:600;line-height:1.15;margin-bottom:4px}
.ops2root .cmp-big .dim{font-size:16px;font-weight:400}
.ops2root .cmp-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:14px 0 6px;position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line)}
.ops2root .cmp-bar button{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:3px 12px;font-size:14px;cursor:pointer}
.ops2root .cmp-bar button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--bg)}
.ops2root .cmp-bar button:disabled{opacity:.4;cursor:default}
.ops2root .cmp-bar input,.ops2root .cmp-bar select{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:6px;padding:3px 8px;font-size:14px}
.ops2root .cmp-bar input{width:220px}
.ops2root .cmp-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.ops2root .cmp-row{scroll-margin-top:64px;margin-bottom:18px}
.ops2root .cmp-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;padding:4px 0}
.ops2root .cmp-cell{border:1px solid var(--line);background:var(--panel);border-radius:6px;padding:8px;min-width:0}
.ops2root .cmp-cell.empty{background:none;color:var(--dim);font-size:14px}
.ops2root .cmp-colhead{font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--dim);margin-bottom:4px}
.ops2root .cmp-cap{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid var(--line)}
.ops2root .cmp-cap:first-of-type{border-top:none}
.ops2root .cmp-cap .t{font-size:15.5px;overflow-wrap:anywhere}
.ops2root .cmp-meter{height:4px;border-radius:2px;background:var(--line);margin-top:4px;max-width:160px}
.ops2root .cmp-meter>i{display:block;height:100%;border-radius:2px;background:var(--accent)}
.ops2root .cmp-more{background:none;border:none;color:var(--accent);font-size:13.5px;cursor:pointer;padding:4px 0}
.ops2root .cmp-pick{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:end}
.ops2root .cmp-pick label{display:block;padding-bottom:4px;font-size:13px;color:var(--dim)}
.ops2root .cmp-pick select{width:100%;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:6px;padding:5px 8px;font-size:15px}
.ops2root .cmp-swap{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:6px;padding:5px 10px;font-size:14px;cursor:pointer;white-space:nowrap}
.ops2root .cmp-swap:disabled{opacity:.4;cursor:default}
.ops2root .cmp-note{font-size:13.5px;color:var(--dim);max-width:900px}
.ops2root .cmp-empty{padding:24px 0;font-size:15.5px;color:var(--dim)}
`

export type Option = { value: string; label: string }

export function Pickers({
  aLabel,
  bLabel,
  aValue,
  bValue,
  aOptions,
  bOptions,
  bPlaceholder,
  onA,
  onB,
  onSwap,
}: {
  aLabel: string
  bLabel: string
  aValue: string
  bValue: string
  aOptions: Option[]
  bOptions: Option[]
  bPlaceholder: string
  onA: (v: string) => void
  onB: (v: string) => void
  onSwap: () => void
}) {
  return (
    <div className="cmp-pick">
      <div>
        <label htmlFor="cmp-a">{aLabel}</label>
        <select id="cmp-a" value={aValue} onChange={(e) => onA(e.target.value)}>
          {aOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="cmp-swap"
        onClick={onSwap}
        disabled={!aValue || !bValue}
        title="Swap A and B, so the left column becomes the right"
      >
        ⇄ swap
      </button>
      <div>
        <label htmlFor="cmp-b">{bLabel}</label>
        <select id="cmp-b" value={bValue} onChange={(e) => onB(e.target.value)}>
          <option value="">{bPlaceholder}</option>
          {bOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export function FilterBar<F extends string>({
  filters,
  active,
  countOf,
  onPick,
  search,
  onSearch,
  searchPlaceholder,
  extra,
}: {
  filters: { id: F; label: string; hint: string }[]
  active: F
  countOf: (f: F) => number
  onPick: (f: F) => void
  search: string
  onSearch: (s: string) => void
  searchPlaceholder: string
  extra?: ReactNode
}) {
  return (
    <div className="cmp-bar" role="toolbar" aria-label="Filter the comparison">
      {filters.map((f) => {
        const n = countOf(f.id)
        return (
          <button
            key={f.id}
            type="button"
            title={f.hint}
            aria-pressed={active === f.id}
            disabled={!n && active !== f.id}
            onClick={() => onPick(f.id)}
          >
            {f.label} ({n})
          </button>
        )
      })}
      <span style={{ flex: 1 }} />
      {extra}
      <input
        type="search"
        value={search}
        placeholder={searchPlaceholder}
        aria-label="Search"
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  )
}

export function Delta({ a, b, unit = '' }: { a: number | null; b: number | null; unit?: string }) {
  if (a === null || b === null) return <span className="dim">—</span>
  const d = Math.round((b - a) * 10) / 10
  if (!d) return <span className="dim">±0</span>
  return (
    <span style={{ color: 'var(--accent)' }}>
      {d > 0 ? `+${d.toLocaleString()}` : d.toLocaleString()}
      {unit}
    </span>
  )
}

// Replace some query params on the current URL and navigate.
export function urlWith(params: Record<string, string | null>) {
  const q = new URLSearchParams(window.location.search)
  for (const [k, v] of Object.entries(params)) {
    if (v) q.set(k, v)
    else q.delete(k)
  }
  return `?${q.toString()}`
}
