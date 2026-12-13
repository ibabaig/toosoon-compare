'use client'

// Shared pieces of the compare board, used by both sources (pipeline runs and
// study caption batches): styles, the A/B pickers with a swap button, the
// filter bar, the search box, and delta formatting.
import type { ReactNode } from 'react'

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
