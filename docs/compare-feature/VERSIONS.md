# toosoon-compare — three versions

Each version is a git tag and its own Vercel deployment. Sign in with a
Columbia Google account that is a superadmin or matrix admin.

| Version | Live URL | Git tag | What it is |
|---|---|---|---|
| **v1** | https://toosoon-compare-v1.vercel.app | `v1` (5968de5) | First compare page: the version the PM reviewed |
| **v2** | https://toosoon-compare-v2.vercel.app | `v2` (26638f1) | Real data: study caption batches with student votes |
| **v3** | https://toosoon-compare-v3.vercel.app (also https://toosoon-compare.vercel.app) | `v3` (20f5e0d) + later `main` | PM feedback applied |

v1 and v2 are frozen deployments. v3 is production and follows `main`.

## What changes in each version

### v1: "Compare two runs" (iteration 1)
- Pick run A and run B of a flavor. Outputs are matched by moment and shown side by side.
- Summary first: "N of M moments changed", with filter buttons (changed / same / only in A / only in B).
- "Open A trace / Open B trace" links into the Inspector for one moment.
- Model scores are labelled as the *model's* score, not a student vote.
- **Limit:** it only worked on runs archived from the reverse runner, so most flavors showed an empty page.

### v2: real data (iteration 2)
- New default tab, **Study caption batches**: two batches of captions that students actually voted on. Images are matched by image, so both sides are the same picture.
- Per-image verdict: *students liked B more / A more / about the same / too few votes*. The rule is at least 20 votes per side and a 5-point gap.
- Summary of liked rate (e.g. flavor 85: 42.0% vs 41.9%), votes, images and captions.
- ⇄ Swap A and B, search captions, sort by biggest gap, B-first, A-first or most votes.
- Fixed horizontal overflow on long captions.

### v3: PM feedback (Weekly Assignment review)
| PM said | What changed |
|---|---|
| "Pick a tool" greys out options, so they look unusable even though they run | No group is dimmed. The group that matches the flavor's kind gets a **✓ this flavor's kind** badge. Every tool stays full colour and clickable. |
| Errors like `Missing required environment variable: STUDENT_BRAIN_API_URL` | If the private Student Brain keys are missing, the Sidechat fetch button is disabled with a plain explanation and alternatives (type moments, use default topics). There is no raw config error. |
| The site is "really zoomed out", hard to read | Base text is 14px → 16px across the app. Tiny fixed-size labels (9–13px) are scaled up. The page is wider (1280 → 1600px max). The compare page text is enlarged. |
| Give text buttons space instead of floating | Tools are padded, bordered buttons with a hover state. "Open trace / Open image" links are real buttons. Older tools are chips. |
| Country dropdown at the top doesn't seem to change anything | It is a **time zone** picker and only affects caption timestamps. It is now labelled "Show times in", with a tooltip saying what it changes. |
| Loved notifications | Kept unchanged. |

Also in v3: the reviewers michael.roger@, ni2302@ and lc3251@columbia.edu are superadmins. Accounts that haven't signed in yet are promoted on first sign-in by an invite trigger (`supabase/migrations/20261212000000_superadmin_invites.sql`).

## Suggested next improvements
1. **Run → compare in one click.** A forward (image-first) run from the ops page doesn't show up in Compare yet. Archive it so it does, and add a "Compare with previous run" button at the end of a run.
2. **Statistical confidence.** Replace the fixed "20 votes / 5 points" rule with a confidence interval, and show "not enough evidence yet" more clearly.
3. **Time zone everywhere.** Apply the picker to every timestamp (runs, archives, study dates), or move it into a settings menu.
4. **Connect the Student Brain** on Vercel (the `STUDENT_BRAIN_*` env vars) so the live Sidechat feed works on the deployed site.
5. **Put model keys on Vercel** (the `GOOGLE_AI_API_KEY` Gemini key) so flavors can be *run* on the deployed site, not only compared.
6. **Fix legacy `{{input}}` prompts.** 15 flavors still use `{{…}}`, which the runner doesn't substitute. They produce empty runs until switched to `${stepNOutput}`.
