import type React from 'react'
import { flavorPageMetadata } from '@/utils/page-metadata'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import AppHeader from '@/components/app-header'
import { createClient } from '@/utils/supabase/server'

import BatchClient from './batch-client'
import {
  BATCH_FILTERS,
  batchKey,
  parseBatchKey,
  type BatchCaption,
  type BatchFilter,
  type BatchMeta,
} from './compare-batches'
import CompareClient from './compare-client'
import CompareShell, { type Source } from './compare-shell'
import { FILTERS, type Filter } from './compare-summary'

export const dynamic = 'force-dynamic'

type RunRow = {
  id: string
  label: string | null
  status: string
  study_image_set_slug: string | null
  started_datetime_utc: string
}

// ops-reverse2/compare — before/after board with two sources:
//  - batches: two real caption batches (a flavor's captions in a study),
//    matched by image and judged on real student votes;
//  - runs: two archived reverse-pipeline runs of the flavor, matched by moment
//    text, with model scores. Traces stay on the Reverse Flavor Inspector.

type BatchRow = {
  study_id: number
  study_slug: string | null
  study_date: string | null
  flavor_id: number
  flavor_slug: string | null
  images: number | string
  captions: number | string
  votes: number | string
  shared_images: number | string
}
type CaptionRow = {
  caption_id: string
  image_id: string
  image_url: string | null
  image_description: string | null
  content: string | null
  up: number | string
  down: number | string
}
const toBatch = (r: BatchRow): BatchMeta => ({
  key: batchKey(Number(r.study_id), Number(r.flavor_id)),
  studyId: Number(r.study_id),
  studySlug: r.study_slug ?? `study ${r.study_id}`,
  studyDate: r.study_date,
  flavorId: Number(r.flavor_id),
  flavorSlug: r.flavor_slug ?? `flavor ${r.flavor_id}`,
  images: Number(r.images),
  captions: Number(r.captions),
  votes: Number(r.votes),
  shared: Number(r.shared_images),
})
const toCaption = (r: CaptionRow): BatchCaption => ({
  captionId: r.caption_id,
  imageId: r.image_id,
  imageUrl: r.image_url,
  imageDescription: r.image_description,
  content: r.content ?? '',
  up: Number(r.up),
  down: Number(r.down),
})
export const generateMetadata = flavorPageMetadata('ops-reverse2/compare')

export default async function OpsReverse2ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ humorFlavorId: string }>
  searchParams: Promise<{ a?: string; b?: string; filter?: string; source?: string }>
}) {
  const { humorFlavorId } = await params
  const { a: aParam, b: bParam, filter: filterParam, source: sourceParam } = await searchParams
  const flavorId = Number.parseInt(humorFlavorId, 10)
  if (!Number.isFinite(flavorId)) notFound()

  const supabase = await createClient({ readOnly: true })
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  const { data: flavor } = await supabase
    .from('humor_flavors')
    .select('id, slug')
    .eq('id', flavorId)
    .maybeSingle()
  if (!flavor) notFound()

  const { data: runRows } = await supabase
    .from('ops_runs')
    .select('id, label, status, study_image_set_slug, started_datetime_utc')
    .eq('humor_flavor_id', flavorId)
    .eq('spec->>surface', 'ops-reverse')
    .order('started_datetime_utc', { ascending: false })
    .limit(25)
  const runs = (runRows ?? []) as RunRow[]

  // Untyped RPCs (not in the generated types yet).
  const rpc = supabase.rpc.bind(supabase) as unknown as (
    fn: string,
    args: Record<string, unknown>
  ) => Promise<{ data: unknown; error: { message: string } | null }>
  const { data: batchData } = await rpc('compare_caption_batches', { p_flavor_id: flavorId })
  const batches = ((batchData ?? []) as BatchRow[]).map(toBatch)

  const source: Source =
    sourceParam === 'runs' || sourceParam === 'batches'
      ? sourceParam
      : parseBatchKey(aParam)
        ? 'batches'
        : aParam || (runs.length && !batches.length)
          ? 'runs'
          : 'batches'

  const runLabelOf = (r: RunRow) =>
    (r.label || r.study_image_set_slug || r.id.slice(0, 8)) +
    ' · ' +
    new Date(r.started_datetime_utc).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }) +
    (r.status !== 'done' ? ` · ${r.status}` : '')

  // Defaults: A = newest run, B = unset until picked.
  const aId = source !== 'runs' ? null : aParam && runs.some((r) => r.id === aParam) ? aParam : runs[0]?.id ?? null
  const bId = bParam && bParam !== aId && runs.some((r) => r.id === bParam) ? bParam : null

  const momentsOf = async (runId: string) => {
    const { data } = await supabase
      .from('ops_run_images')
      .select('id, position, status, error, outputs')
      .eq('ops_run_id', runId)
      .order('position')
    return (data ?? []).map((r) => ({
      runImageId: r.id as string,
      position: r.position as number,
      status: r.status as string,
      error: (r.error as string | null) ?? null,
      moment: String((r.outputs as Record<string, unknown>)?.momentInput ?? ''),
      outputs: (r.outputs as Record<string, unknown>) ?? {},
    }))
  }
  const [aMoments, bMoments] = await Promise.all([
    aId ? momentsOf(aId) : Promise.resolve([]),
    bId ? momentsOf(bId) : Promise.resolve([]),
  ])

  // ---- batches source ----
  let board: React.ReactNode
  if (source === 'batches') {
    const aKey = batches.some((b) => b.key === aParam) ? aParam! : batches[0]?.key ?? null
    const aParsed = parseBatchKey(aKey)
    const { data: partnerData } = aParsed
      ? await rpc('compare_caption_batches', { p_study_id: aParsed.studyId, p_partner_flavor_id: aParsed.flavorId })
      : { data: [] }
    const partners = ((partnerData ?? []) as BatchRow[]).map(toBatch)
    const bKey =
      bParam === undefined ? partners[0]?.key ?? null : partners.some((b) => b.key === bParam) ? bParam : null
    const captionsOf = async (k: string | null) => {
      const pk = parseBatchKey(k)
      if (!pk) return []
      const { data } = await rpc('compare_batch_captions', { p_study_id: pk.studyId, p_flavor_id: pk.flavorId })
      return ((data ?? []) as CaptionRow[]).map(toCaption)
    }
    const [aCaps, bCaps] = await Promise.all([captionsOf(aKey), captionsOf(bKey)])
    const filter = BATCH_FILTERS.some((f) => f.id === filterParam) ? (filterParam as BatchFilter) : 'all'
    board = (
      <BatchClient
        filter={filter}
        aOptions={batches}
        bOptions={partners}
        aKey={aKey}
        bKey={bKey}
        aCaps={aCaps}
        bCaps={bCaps}
      />
    )
  } else {
    const filter = FILTERS.some((f) => f.id === filterParam) ? (filterParam as Filter) : 'all'
    board = (
      <CompareClient
        flavorId={flavorId}
        filter={filter}
        runs={runs.map((r) => ({ id: r.id, label: runLabelOf(r) }))}
        aId={aId}
        bId={bId}
        aMoments={aMoments}
        bMoments={bMoments}
      />
    )
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <div className="w-full px-6 pb-24">
        <div className="flex items-baseline gap-3 pt-6">
          <h1 className="text-2xl font-semibold">
            Compare two Caption Batches
          </h1>
          <span className="text-sm opacity-60">
            {flavor.slug} ({flavorId})
          </span>
          <Link
            className="ml-auto text-sm underline"
            href={`/humor-flavor/${flavorId}/ops-reverse2${source === 'runs' && aId ? `?run=${aId}` : ''}`}
          >
            ← back to the trace workbench (ops-reverse2)
          </Link>
        </div>
        <p className="max-w-3xl pt-1 text-sm opacity-60">
          See at a glance how two caption batches differ — a summary first, then each image or
          moment side by side. Filter to what changed and open any result for closer review.
        </p>
        <CompareShell flavorId={flavorId} source={source} runCount={runs.length} batchCount={batches.length}>
          {board}
        </CompareShell>
      </div>
    </div>
  )
}
