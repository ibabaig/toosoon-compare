# Run Comparison Summary & Filters — toosoon

**Repository:** toosoon (The Matrix — Crackd prompt-chain workspace), course snapshot `486e624`
**Page improved:** `/humor-flavor/[humorFlavorId]/ops-reverse2/compare` — "Compare two Text-first Caption Batches"
**Status:** Iteration 2 — compares real caption batches with real student votes; iteration 1 (pipeline runs) kept as a second tab
**Deployed URL:** https://toosoon-compare.vercel.app — compare page: `/humor-flavor/33/ops-reverse2/compare`
**Repository:** https://github.com/ibabaig/toosoon-compare

![Compare page with the new summary and filters](./compare-summary.webp)

---

## 1. Project proposal

### User persona
**Iba, Matrix team member / humor-flavor tester.** She edits a humor flavor's prompt steps, re-runs the text-first (reverse) pipeline on the same batch of moments, and needs to decide quickly whether her change helped, hurt, or did nothing. She runs several of these comparisons a day and does not want to read every caption to find the few that moved.

### Pain point
toosoon already lets a user pick two archived runs and see each moment's ranked captions side by
side. But the page gave **no overview**: to learn how the runs differed, the user had to scroll the
entire board and diff captions by eye. There was no way to:

- see how many moments matched, changed, or appeared in only one run;
- compare completion outcomes (produced captions vs. no fit vs. failed) and caption counts;
- jump to just the moments that changed;
- tell that the per-caption number was a **model-derived** score rather than a human rating.

On a 30+ moment batch this is slow and changes are easy to miss.

### Proposed improvement
Keep the existing side-by-side captions and add, on the same page:
1. a concise **batch-level summary** of coverage and output differences,
2. **filters** for the moment-by-moment results,
3. a way to **open a selected result** for closer review,
4. clear **labels for model-derived scores**.

### Goal / what the demo shows
A team member selects two runs → sees a clear summary of coverage and output differences →
filters to the moments that changed → opens one result in the trace workbench for closer review.

---

## 2. Change log (vs. the original repository)

| Commit | Change |
|---|---|
| `3a0b766` | Baseline: unmodified toosoon `486e624` from the course ZIP |
| `a6d66bc` | Compare page: batch summary, moment filters, trace links (below) |
| `a352bff` | Feature README + screenshot; ignore `.env*.local` |
| (iteration 2) | Real-data source: study caption batches + student votes; swap, search, sort; layout fix |

### Files

| File | Type | What changed |
|---|---|---|
| `src/app/humor-flavor/[humorFlavorId]/ops-reverse2/compare/compare-summary.ts` | **new** (130 lines) | Pure helpers: pair moments across runs, classify each run's outcome, classify each moment's change, per-run summaries, filter definitions. No new database queries. |
| `src/app/humor-flavor/[humorFlavorId]/ops-reverse2/compare/compare-client.tsx` | modified | Adds the **Coverage** and **Outcomes & captions** cards, the filter bar with counts, a change tag + "captions A → B" hint + **open A/B trace** links per moment, shows moments that exist only in run B inline (previously a one-line footnote), and relabels the score as **"model score"** with a tooltip. |
| `src/app/humor-flavor/[humorFlavorId]/ops-reverse2/compare/page.tsx` | modified | Reads `?filter=` from the URL, passes `flavorId` and `filter` to the client, updates the page description. |
| `scripts/demo/seed-compare-demo.sql` | **new** | Inserts two clearly labeled **DEMO** runs (8 moments each) so the page can be demonstrated — the course teaching data ships with `ops_runs` / `ops_run_images` empty. Includes a one-line cleanup query. |
| `.gitignore` | modified | Ignores `.env*.local` so Supabase/Google values are never committed. |

Nothing else in the app was changed: no schema changes, no new API routes, no new dependencies.

---

## 3. The solution (exact behavior)

### How moments are compared
- **Matching:** a moment in run A and a moment in run B are "the same moment" when their moment
  text is identical after trimming whitespace (the same rule the original page used).
- **Outcome of a moment in one run:**
  - **Produced captions** — status `done` with ≥ 1 ranked caption
  - **No fit** — status `done`, but the image-selection step selected no images
  - **Failed / unfinished** — anything else (error, still running, nothing archived)
- **Change between runs:**
  - **changed** — in both runs, and the outcome differs *or* the ranked caption list differs
    (compared in order, ignoring case and extra whitespace)
  - **unchanged** — in both runs, same outcome and identical ranked captions
  - **only in A / only in B** — the moment text appears in just one run

### What was added to the page
1. **Coverage card** — headline "*N* of *M* matched moments changed", plus counts for matched,
   only-in-A, and only-in-B.
2. **Outcomes & captions card** — for run A, run B, and B−A: moments, produced captions,
   no fit, failed/unfinished, and total ranked captions. Hover any row for its definition.
3. **Filter bar** (sticks to the top while scrolling), each button showing its count:
   **All moments · Changed · Unchanged · Only in one run · No fit / failed**.
   The chosen filter is saved in the URL (`?filter=changed`), so refreshing or sharing the link keeps it.
4. **Per-moment header** — a change tag (`changed` / `unchanged` / `only in A` / `only in B`),
   the moment text, a `captions 1 → 2` hint, and **open A trace →** / **open B trace →** links
   that open that exact moment in the Reverse Flavor Inspector (`ops-reverse2?run=…&moment=…`).
5. **Score labeling** — each caption's number now reads **"model score 0.81"** with a tooltip
   explaining it is the model's emotional-alignment score, not a human rating; a note under the
   summary says the same.

### Verified result on the demo data
Run A = "DEMO — baseline", run B = "DEMO — after prompt tweak" (flavor 33):

| | A | B | B−A |
|---|---|---|---|
| Moments | 8 | 8 | ±0 |
| Produced captions | 6 | 7 | +1 |
| No fit | 1 | 1 | ±0 |
| Failed / unfinished | 1 | 0 | −1 |
| Ranked captions | 7 | 9 | +2 |

Coverage: **4 of 7 matched moments changed**, 1 only in A, 1 only in B.
Filters: All (9) · Changed (4) · Unchanged (3) · Only in one run (2) · No fit / failed (3).

Checks run: TypeScript type-check and `next build` pass; summary logic tested on sample data;
page loaded and filters exercised while signed in locally (screenshot above).

---

## 3b. Iteration 2 — real data (study caption batches)

The teaching database has no archived pipeline runs (only the two DEMO runs), but it does hold
20,384 real captions from 38 flavors in 86 studies, with **350,190 real student votes**. Iteration 2
makes the compare page work on that data.

- **New "Study caption batches" tab** (the default when the flavor has study captions). A *batch* is
  one flavor's captions in one study. Batch A = one of this flavor's batches; batch B = any batch that
  captioned the same images (the picker shows how many images are shared).
- **Matched by image.** Each image shows the top 3 captions per side, best-liked first, with real
  student votes (👍 / 👎, % liked and a meter) — clearly separate from model scores.
- **Summary:** a *student verdict* card (images where students liked B more / A more / about the
  same / too few votes / only in one batch) and a *batches* card (liked rate with the B−A change in
  points, images, captions, votes, images with ≥20 votes).
- **Rule:** an image counts for A or B only when both sides have ≥20 votes and the liked-rates differ by
  ≥5 points. The page notes this is a strong hint, not a controlled A/B test.
- **Filters** (B liked more · A liked more · About the same · Too few votes · Only in one batch),
  **sort** (biggest difference first by default), **search**, and **open image →** per row.
- **Both tabs:** ⇄ swap A and B, a search box, long text wraps instead of overflowing the right edge,
  and the alt-POV count is hidden when a run didn't save it.
- **Database:** two read-only functions total the votes in the database
  (`supabase/migrations/20261201000000_compare_caption_batches.sql`); they run with the signed-in
  user's own permissions.

Files: `compare-batches.ts` (pure logic), `batch-client.tsx` (batch view), `compare-ui.tsx`
(shared pickers, filter bar, styles), `compare-shell.tsx` (source tabs), plus edits to
`compare-client.tsx` and `page.tsx`.

Expected numbers on real data — flavor 85 (`ter-re-lyn-sidechat`), study `2026-02-06` vs
`2026-02-09-extra-credit`: 27 shared images; B liked more on 5, A on 4, about the same on 18; liked
rate 42.0% vs 41.9%.

---

## 4. How to use the feature

**Real data (study caption batches):** open `/humor-flavor/<flavor id>/ops-reverse2/compare` for a
flavor that has been in a study (e.g. 85), pick batch A and B, read the student-verdict card, then
filter to *B liked more* / *A liked more*. The steps below describe the pipeline-runs tab.

1. Sign in to the Matrix and open a humor flavor.
2. Go to the **Reverse Flavor Inspector** (`ops-reverse2`) and click its **compare** link, or open
   `/humor-flavor/<flavor id>/ops-reverse2/compare` directly.
3. Pick **run A** (left column, e.g. your baseline) and **run B** (right column, e.g. the run after
   your prompt change).
4. **Read the summary first.**
   - *Coverage* tells you how many moments changed and whether either run skipped moments.
   - *Outcomes & captions* tells you whether B produced captions for more or fewer moments and
     whether it failed less. A positive **B−A** on "Produced captions" and a negative one on
     "Failed / unfinished" usually means the change helped coverage.
5. **Filter to what needs attention.** Click **Changed** to see only moments whose captions or
   outcome moved; **No fit / failed** to find moments where either run produced nothing;
   **Only in one run** to spot moments missing from a run. Click **All moments** to reset.
6. **Inspect a result.** On any moment, click **open A trace →** or **open B trace →** to see that
   moment's full step-by-step trace for that run.
7. **Share or come back later.** Copy the URL — it keeps both runs and the active filter.

> Scores marked **model score** are produced by the model during ranking. Use them as a hint,
> not as a measure of how funny people found the caption.

---

## 5. Running it locally

1. Restore the course teaching database into your own Supabase project (`RESTORE.md` in the data ZIP).
2. Enable Google sign-in in that project; add `http://localhost:3003/auth/callback` to Auth → Redirect URLs.
3. Create `.env.local`:
   ```
   NEXT_PUBLIC_SITE_URL=http://localhost:3003
   NEXT_PUBLIC_SUPABASE_URL=<your project URL>
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your publishable key>
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your Google OAuth client ID>
   ```
4. Run `scripts/demo/seed-compare-demo.sql` in the Supabase SQL editor to add the demo runs.
5. With Node 24: `npm ci` then `npm run dev`, and open `http://localhost:3003`.
6. Sign in once, then set `is_matrix_admin = true` on your row in `public.profiles` and sign in again.
7. Apply `supabase/migrations/20261201000000_compare_caption_batches.sql` for the batches tab.
8. To run flavors yourself, add `OPENAI_API_KEY=sk-…` to `.env.local` (also `X_AI_KEY` /
   `GOOGLE_AI_API_KEY` for grok / gemini steps) and restart the dev server.

To remove the demo data: `delete from public.ops_runs where label like 'DEMO — %';`

---

## 6. Next steps (for PM feedback round 1)
- ~~Deploy to Vercel~~ — done: https://toosoon-compare.vercel.app
- Collect PM feedback on usefulness, clarity of the metric definitions, and filter behavior.
- ~~Moment search, swap A ↔ B, layout on narrow screens~~ — done in iteration 2.
- Candidate follow-ups: caption-level diff inside a changed moment, per-moment A/B verdicts saved by
  testers, fuzzy moment matching, and including forward `ops` runs in the runs tab.
