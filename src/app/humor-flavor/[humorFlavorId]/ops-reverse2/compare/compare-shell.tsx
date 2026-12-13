/* eslint-disable react/no-danger */
// Frame shared by both compare sources: the board's styles and the
// "Pipeline runs | Study caption batches" source tabs.
import Link from 'next/link'
import type { ReactNode } from 'react'

import { OPS2_CSS } from '../../ops2/trace-lib'

import { COMPARE_CSS } from './compare-css'

export type Source = 'runs' | 'batches'

const TAB_CSS = `
.ops2root .cmp-tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:14px}
.ops2root .cmp-tabs a{padding:6px 14px;font-size:14px;border:1px solid transparent;border-bottom:none;border-radius:6px 6px 0 0;color:var(--dim);text-decoration:none;margin-bottom:-1px}
.ops2root .cmp-tabs a[aria-current=page]{border-color:var(--line);background:var(--panel);color:var(--ink);font-weight:600}
.ops2root .cmp-tabs a .n{font-family:ui-monospace,Menlo,monospace;font-size:12px;opacity:.7}
.ops2root .cmp-tabs .hint{margin-left:auto;align-self:center;font-size:12.5px;color:var(--dim)}
`

export default function CompareShell({
  flavorId,
  source,
  runCount,
  batchCount,
  children,
}: {
  flavorId: number
  source: Source
  runCount: number
  batchCount: number
  children: ReactNode
}) {
  const base = `/humor-flavor/${flavorId}/ops-reverse2/compare`
  const tabs: { id: Source; label: string; n: number; href: string; hint: string }[] = [
    {
      id: 'batches',
      label: 'Study caption batches',
      n: batchCount,
      href: `${base}?source=batches`,
      hint: 'real captions with real student votes',
    },
    {
      id: 'runs',
      label: 'Pipeline runs',
      n: runCount,
      href: `${base}?source=runs`,
      hint: 'archived reverse-pipeline runs with model scores',
    },
  ]
  const active = tabs.find((t) => t.id === source)!
  return (
    <div className="ops2root -mx-6 mt-4 px-6 py-2">
      <style
        dangerouslySetInnerHTML={{
          __html: OPS2_CSS + COMPARE_CSS + TAB_CSS + '.ops2root{--bg:rgb(var(--canvas))}',
        }}
      />
      <nav className="cmp-tabs" aria-label="What to compare">
        {tabs.map((t) => (
          <Link key={t.id} href={t.href} aria-current={t.id === source ? 'page' : undefined}>
            {t.label} <span className="n">({t.n})</span>
          </Link>
        ))}
        <span className="hint">{active.hint}</span>
      </nav>
      {children}
    </div>
  )
}
