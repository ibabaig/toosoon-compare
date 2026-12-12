import Link from 'next/link'

import type { HumorFlavor } from './humor-flavor-picker'

// The per-flavor tool menu shown next to the flavor picker: select a flavor
// on the left, pick a tool here. Entries are live links once a flavor is
// selected. No group is greyed out — every tool can run on any flavor (PM
// feedback: faded groups read as "unavailable"); the group matching the
// flavor's kind is marked instead. Global (non-flavor) views live in
// GlobalViewsMenu, rendered in the page's side menu.

type ToolEntry = {
  name: string
  path: string
  blurb: string
}

const FORWARD_TOOLS: ToolEntry[] = [
  {
    name: 'Batch Runner',
    path: 'ops',
    blurb: 'Batch-run the pipeline over an image set (same page as the Flavor Maker).',
  },
  {
    name: 'Flavor Maker',
    path: 'ops',
    blurb: 'Build the pipeline and run it over an image set.',
  },
  {
    name: 'Flavor Inspector',
    path: 'ops2',
    blurb: 'Step-by-step trace of an archived forward run.',
  },
  {
    name: 'Runs',
    path: 'ops/runs',
    blurb: 'Every archived forward run, with the full prompt record.',
  },
]

const REVERSE_TOOLS: ToolEntry[] = [
  {
    name: 'Batch Runner',
    path: 'reverse',
    blurb: 'The live context → image runner.',
  },
  {
    name: 'Flavor Maker',
    path: 'ops-reverse',
    blurb: 'Run chains and study batches over moments.',
  },
  {
    name: 'Flavor Inspector',
    path: 'ops-reverse2',
    blurb: 'Per-moment trace of an archived run, with diffs.',
  },
  {
    name: 'Compare two Caption Batches',
    path: 'ops-reverse2/compare',
    blurb: 'Two runs or two study batches side by side: what changed, and how students voted.',
  },
  {
    name: 'Runs',
    path: 'ops-reverse/runs',
    blurb: 'Every archived run for the flavor.',
  },
]

// Flavors whose only input is a moment — no image at either end. These are
// neither image-first nor context→image, so the group is never greyed out:
// the picker's direction flag only distinguishes those two kinds.
const MOMENT_TOOLS: ToolEntry[] = [
  {
    name: 'POV Joke Maker',
    path: 'pov-jokes',
    blurb:
      'One moment in: find the points of view worth joking from, then write jokes for the ones you pick.',
  },
  {
    name: 'Reaction Joke Maker',
    path: 'reaction-jokes',
    blurb:
      'Pick moments, read them as students, pick one persona from the versioned persona files; one simple call per moment writes as many reaction jokes as you ask for in that voice, with or without the student read.',
  },
  {
    name: 'Persona Premise Funnel',
    path: 'persona-funnel',
    blurb:
      'One moment in, run as a funnel: break it into moments, scan personas against each, and keep the comic premises that are not duplicates of each other. Writes captions one premise at a time.',
  },
]

// Tools that take no flavor at all — campus context you pick a moment FROM.
// Absolute hrefs; always live regardless of the flavor selection.
const CONTEXT_TOOLS: { name: string; href: string; blurb: string }[] = [
  {
    name: 'Sidechat Event Clusters',
    href: '/sidechat-events',
    blurb:
      'Fetch the last few days of Sidechat posts and group them by the specific happening behind each one, ranked by upvotes. Save a clustering to come back to it.',
  },
]

// The pre-Maker/Inspector flavor tools, mirroring the "probably deprecated"
// group on the flavor page. Kept reachable, but visually quiet.
const DEPRECATED_TOOLS: { name: string; path: string }[] = [
  { name: 'Add step', path: 'humor-flavor-step/new' },
  { name: 'Captions', path: 'captions' },
  { name: 'Test', path: 'test' },
  { name: 'Matrix', path: 'matrix' },
  { name: 'The Chiltrix', path: 'chiltrix' },
]

const GLOBAL_VIEWS: { name: string; href: string; blurb: string }[] = [
  {
    name: 'Run archive',
    href: '/runs',
    blurb: 'All runs, all flavors, forward and reverse.',
  },
  {
    name: 'Daily jokes',
    href: '/daily-jokes',
    blurb: 'The daily joke feed.',
  },
  {
    name: 'Sidechat event clusters',
    href: '/sidechat-events',
    blurb: 'Recent Sidechat posts grouped by the specific event behind each one.',
  },
  {
    name: 'Sidechat topics',
    href: '/sidechat-topics',
    blurb: 'Recent Sidechat posts compared against the Student Brain\'s own topics.',
  },
  {
    name: 'Find Meme for Columbia Context',
    href: '/find-meme',
    blurb: 'Describe a moment, get the 3 best-fit meme templates with jokes.',
  },
]

// A tool as a padded, clickable row (PM feedback: links floating as bare text
// were hard to read and hit).
const ROW =
  'flex flex-col rounded-lg border border-[rgb(var(--muted)/0.25)] bg-[rgb(var(--panel)/0.5)] px-3 py-2 transition dark:bg-[rgb(var(--panel)/0.08)]'
const ROW_LINK =
  ROW +
  ' hover:border-[rgb(var(--accent-strong)/0.6)] hover:bg-[rgb(var(--panel)/0.9)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgb(var(--accent-strong))] dark:hover:bg-[rgb(var(--panel)/0.16)]'

function ToolGroup({
  title,
  tools,
  flavorId,
  matches,
}: {
  title: string
  tools: ToolEntry[]
  flavorId: number | null
  matches: boolean
}) {
  return (
    <div>
      <h3 className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-[rgb(var(--ink))]">
        {title}
        {matches ? (
          <span className="rounded-full bg-[rgb(var(--accent-strong)/0.15)] px-2 py-0.5 text-xs font-semibold text-[rgb(var(--accent-strong))]">
            ✓ this flavor&apos;s kind
          </span>
        ) : null}
      </h3>
      <ul className="grid gap-2">
        {tools.map((tool) => (
          <li key={`${tool.path}-${tool.name}`}>
            {flavorId ? (
              <Link
                href={`/humor-flavor/${flavorId}/${tool.path}`}
                target="_blank"
                rel="noreferrer"
                className={ROW_LINK}
              >
                <span className="text-sm font-semibold text-[rgb(var(--accent-strong))]">{tool.name} →</span>
                <span className="text-xs text-[rgb(var(--muted))]">{tool.blurb}</span>
              </Link>
            ) : (
              <div className={ROW}>
                <span className="text-sm font-semibold text-[rgb(var(--ink))]">{tool.name}</span>
                <span className="text-xs text-[rgb(var(--muted))]">{tool.blurb}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ToolDirectory({
  selected,
}: {
  selected?: HumorFlavor | null
}) {
  const flavorId = selected?.id ?? null
  const isTextFirst = selected?.direction === 'text-first'

  const forwardGroup = (
    <ToolGroup
      title="Image-First (image → caption)"
      tools={FORWARD_TOOLS}
      flavorId={flavorId}
      matches={Boolean(selected) && !isTextFirst}
    />
  )
  const reverseGroup = (
    <ToolGroup
      title="Text-First (context → image)"
      tools={REVERSE_TOOLS}
      flavorId={flavorId}
      matches={Boolean(selected) && isTextFirst}
    />
  )

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Pick a tool</h2>
        {selected ? (
          <p className="mt-0.5 flex min-w-0 items-baseline gap-1 text-sm text-[rgb(var(--muted))]">
            <span className="min-w-0 truncate" title={selected.slug}>
              For <span className="font-semibold">{selected.slug}</span>
            </span>
            <span aria-hidden>·</span>
            <Link
              href={`/humor-flavor/${selected.id}`}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 font-medium text-[rgb(var(--accent-strong))] hover:underline"
            >
              open flavor page →
            </Link>
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-[rgb(var(--muted))]">
            Select a flavor on the left to make these links live. Every tool works on every
            flavor; the ✓ marks the tools built for that flavor&apos;s kind.
          </p>
        )}
      </div>

      <div className="space-y-8 pb-2">
        {forwardGroup}
        {reverseGroup}
        <ToolGroup
          title="Moment-First (moment → points of view → jokes)"
          tools={MOMENT_TOOLS}
          flavorId={flavorId}
          matches={false}
        />

        <div>
          <h3 className="mb-2 text-sm font-semibold text-[rgb(var(--ink))]">
            Campus Context (Sidechat posts → events) — needs no flavor
          </h3>
          <ul className="grid gap-2">
            {CONTEXT_TOOLS.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href} target="_blank" rel="noreferrer" className={ROW_LINK}>
                  <span className="text-sm font-semibold text-[rgb(var(--accent-strong))]">{tool.name} →</span>
                  <span className="text-xs text-[rgb(var(--muted))]">{tool.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-1.5 text-sm font-semibold text-[rgb(var(--muted))]">
            Older tools (probably deprecated)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {DEPRECATED_TOOLS.map((tool) =>
              flavorId ? (
                <Link
                  key={tool.path}
                  href={`/humor-flavor/${flavorId}/${tool.path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-[rgb(var(--muted)/0.25)] px-2.5 py-1 text-xs font-medium text-[rgb(var(--accent-strong))] transition hover:border-[rgb(var(--accent-strong)/0.6)]"
                >
                  {tool.name}
                </Link>
              ) : (
                <span
                  key={tool.path}
                  className="rounded-md border border-[rgb(var(--muted)/0.25)] px-2.5 py-1 text-xs font-medium text-[rgb(var(--ink))]"
                >
                  {tool.name}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function GlobalViewsMenu() {
  return (
    <nav className="space-y-1">
      <h3 className="mb-2 text-sm font-semibold text-[rgb(var(--muted))]">
        Other tools
      </h3>
      {GLOBAL_VIEWS.map((view) => (
        <Link
          key={view.href}
          href={view.href}
          target="_blank"
          rel="noreferrer"
          title={view.blurb}
          className="block rounded-md border border-transparent px-2.5 py-1.5 text-sm text-[rgb(var(--ink))] hover:border-[rgb(var(--muted)/0.25)] transition hover:bg-[rgb(var(--panel)/0.8)] hover:text-[rgb(var(--accent-strong))] dark:hover:bg-[rgb(var(--panel)/0.15)]"
        >
          {view.name}
        </Link>
      ))}
    </nav>
  )
}
