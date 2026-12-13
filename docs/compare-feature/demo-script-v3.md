# Demo video script: toosoon-compare (v1 → v2 → v3)

**Length:** about 4:30 (about 600 words of narration). **Persona:** Iba, on the Crackd humor team.
**Tabs to open before recording** (signed in to each):
1. https://toosoon-compare-v1.vercel.app
2. https://toosoon-compare-v2.vercel.app
3. https://toosoon-compare-v3.vercel.app

Use flavor **85** for the compare page, opened on the exact pair the script uses:
`/humor-flavor/85/ops-reverse2/compare?source=batches&a=4:85&b=5:85` (Feb 6 vs Feb 9; without `a`/`b` the page opens on the newest batch instead). To show a run in the live app, use flavor **130** or **171**, which run on Gemini. Have the home page open with a text-first flavor selected.

---

## 0:00–0:35 · Who I am and what's wrong  *(v3 home page, slowly scrolling)*

> "Hi, I'm Iba. I tune humor flavors for Crackd, the AI pipelines that write captions for campus memes. My job is simple to say and hard to do: change a flavor, and find out whether students actually like the new captions more.
>
> The problem is that every run produces dozens of captions. To compare two of them I used to open two tabs, scroll them side by side, and guess. I couldn't tell what changed, and I couldn't tell whether students cared."

## 0:35–1:20 · The first try: v1  *(switch to v1 tab)*

> "So the first thing I built was a Compare page. Here's that first version."

*On the v1 home page, select a text-first flavor. Point at the dimmed Image-First group and the tiny text.*

> "Even getting here had friction. When I picked a flavor, half the tool list went grey. That looks like 'you can't use these', even though you can. And everything is small. This is the version our PM reviewed."

*Open Compare two runs on flavor 85.*

> "v1 lined two runs up by moment and told me 'N of M moments changed'. That was useful, but only for runs from one specific runner. On most flavors this page was empty. And the only score was the model grading itself, not real students."

## 1:20–2:30 · Real data: v2  *(v2 tab for a few seconds, then the v3 tab, both on the flavor 85 compare link)*

> "Our PM's first push was: make it work on real data. So in v2 the default is **Study caption batches**. These are captions students actually voted on."

*On the v2 tab, just show the batch pickers and the "Study caption batches" tab for about 5 seconds. (v2's compare page shipped with a styling bug, so don't linger on it.) Then switch to the v3 tab on the same link.*

> "Here's the same view in the latest version. The data and features are from v2, and v3 is just easier to read."

*Point at the summary card.*

> "Batch A, from the February 6 study, against batch B, from the February 9 extra-credit study. They share 27 images, so I'm comparing captions for the *same picture*. Students liked B more on 5 images, A more on 4, and 18 are basically a tie. Overall, 42.0% versus 41.9% liked."

*Sort by "biggest gap". Click the top row.*

> "This is the answer I actually needed. Overall, the change did nothing, but on this image B clearly won. I can read both sets of captions, with thumbs up and down, right here. A thing that took me twenty minutes of tab-flipping now takes about ten seconds."

*Click ⇄ swap, then type a word in search.*

> "I can swap sides and search captions too."

## 2:30–3:50 · PM feedback in action: v3  *(switch to v3 tab, home page)*

> "Then the PM tested it as a user during our weekly review and gave me five notes. Same task, the latest version."

*Select the same text-first flavor.*

> "**One:** the grey tools. Now nothing is dimmed. The group built for this flavor just gets a check mark, and everything else stays clickable."

*Hover a tool row.*

> "**Two:** links floating as plain text. Every tool is now a real button with space around it. Much easier to read and to hit."

*Toggle back to the v1 tab for one second, then back to v3.*

> "**Three:** 'the site feels zoomed out.' Here's v1, and here's v3. The base text went up a size across the whole app, and the tiny labels are readable."

*Point at the header's "Show times in" picker.*

*Open the Run archive (left menu), then pick another zone in "Show times in" (e.g. Los Angeles) and watch the run times shift. Switch back to New York afterwards.*

> "**Four:** 'I picked a country and nothing happened.' It's actually a time-zone picker, and on the live site it really did nothing: times were set on the server in UTC. Now it's labelled, and every run time in the app changes the moment you pick a zone."

*Open a flavor's Batch Runner (reverse page) and scroll to the Sidechat source.*

> "**Five:** error messages about a missing Student Brain variable. That's a private course API. Instead of a raw error, the page now says the live feed isn't connected here and offers the alternatives."

*Click the bell icon.*

> "And the PM loved notifications for running several things at once, so those stayed exactly as they were."

## 3:50–4:30 · Wrap-up  *(v3 compare page, summary card in view)*

> "So, before: two tabs, guessing, and an empty page on most flavors. After: the same picture side by side, real student votes, and a verdict for each image. That's on an app that's now easier to read and doesn't make working tools look broken.
>
> Each of those changes came from watching someone else use it. Next, I want to compare a run straight from the runner with one click, and add proper confidence intervals, so 'B is better' means something statistically. Thanks for watching."

---

### Recording checklist
- [ ] Sign in on all three tabs before recording (v1 and v2 need their own sign-in).
- [ ] Browser zoom 100%, window about 1440×900.
- [ ] Use flavor 85 so the numbers match: 27 shared images, 5 / 4 / 18, 42.0% vs 41.9%. Open the v2 and v3 tabs on the pinned compare link.
- [ ] Set "Show times in" to America/New_York before recording.
- [ ] Hide the bookmarks bar and close unrelated tabs.
