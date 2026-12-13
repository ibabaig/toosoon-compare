# Demo video script: toosoon-compare (v1 → v2 → v3)

**Length:** about 4:30 · **You play:** Iba, a flavor tuner on the Crackd humor team
**Story:** Iba wants to know whether a flavor change made captions funnier for students. You try that task in v1, then v2, then v3, and show how the PM's feedback shaped each step.

---

## Part 1 · Set up before recording (about 10 minutes, do once)

### A. Browser and screen
1. Use Chrome. Close every other tab and app window, and turn on Do Not Disturb.
2. Hide the bookmarks bar (⌘⇧B) and set browser zoom to **100%** (⌘0).
3. Make the browser window about **1440 × 900**. Full screen on a 14–15" laptop is close enough.
4. Use one theme throughout. Dark (the app's default) looks best.

### B. Open and sign in to the three versions
Open these as **three tabs, in this order**, and sign in on each with your Columbia Google account:

| Tab | Open this URL |
|---|---|
| 1 · v1 | https://toosoon-compare-v1.vercel.app |
| 2 · v2 | https://toosoon-compare-v2.vercel.app |
| 3 · v3 | https://toosoon-compare-v3.vercel.app |

After signing in, each tab should return to **its own** address. If one lands on `toosoon-compare.vercel.app`, close it and open that version's URL again.

### C. Add the extra tabs you'll switch to
Open each of these as its own tab (5 more), signed in:

| Tab | Open this URL | Check that you see |
|---|---|---|
| 4 · v1 compare | https://toosoon-compare-v1.vercel.app/humor-flavor/85/ops-reverse2/compare | The v1 "Compare two runs" page |
| 5 · v2 compare | https://toosoon-compare-v2.vercel.app/humor-flavor/85/ops-reverse2/compare?source=batches&a=4:85&b=5:85 | Batch pickers showing 2026-02-06 and 2026-02-09-extra-credit |
| 6 · v3 compare | https://toosoon-compare-v3.vercel.app/humor-flavor/85/ops-reverse2/compare?source=batches&a=4:85&b=5:85 | Cards reading **5 of 27** shared images, liked **42% vs 42%** |
| 7 · v3 runs | https://toosoon-compare-v3.vercel.app/runs | A table of runs with times |
| 8 · v3 Sidechat | https://toosoon-compare-v3.vercel.app/humor-flavor/171/reverse | Scroll to the Sidechat box: a "live Sidechat feed isn't connected" notice |

Drag the tabs into the order 1-v1, 4, 2-v2, 5, 3-v3, 6, 7, 8. Then you can move left to right through the whole demo.

### D. Reset the state
1. On **tab 3 (v3)**, set **"Show times in"** in the header to **America/New_York**.
2. On **tabs 1 and 3** (v1 and v3 home), clear the flavor search box and set the kind filter to **"All kinds"**.
3. On **tab 6 (v3 compare)**, make sure the filter is **"All images"** and the sort is **"biggest difference first"**.
4. Do one silent rehearsal of steps 4, 9 and 11. Those are the clicks most likely to go wrong.

### E. Recording
- Record the browser window only, with mic on. QuickTime → File → New Screen Recording works, or use Loom.
- Speak slowly, and pause for 1 second after each click so viewers can see what changed.
- If you fumble, pause, then repeat the whole line. You can cut the mistake later.

---

## Part 2 · Step by step: what to do and what to say

> **How to read this:** 🎬 = what to do on screen · 🎙 = what to say. Times are cumulative targets.

### Scene 1 · Who I am and the problem (0:00–0:35)

**Step 1** 🎬 Start on **tab 3 (v3 home)**. Scroll the flavor list slowly.
🎙 "Hi, I'm Iba. I tune humor flavors for Crackd, the AI pipelines that write captions for campus memes. My job sounds simple: change a flavor, then find out whether students actually like the new captions more."

**Step 2** 🎬 Stop scrolling and hover over a few flavor cards.
🎙 "The problem is that every run produces dozens of captions. To compare two runs I used to open two tabs, scroll them side by side, and guess. I couldn't tell what changed, or whether students even cared."

### Scene 2 · The first version: v1 (0:35–1:20)

**Step 3** 🎬 Switch to **tab 1 (v1 home)**.
🎙 "So I built a Compare page. Here's the very first version."

**Step 4** 🎬 Set the kind filter to **"📝 text-first"**, then click the flavor **1540-lydia-7-19-26-reaction-captions…**. Point the cursor at the **greyed-out Image-First tools** on the right.
🎙 "Even getting there had friction. When I pick a flavor, half the tool list goes grey. That reads as 'you can't use these', even though you can. And look how small everything is."

**Step 5** 🎬 Switch to **tab 4 (v1 compare)**.
🎙 "v1 lined up two runs by moment and told me how many outputs changed. Useful, but it only worked for runs from one specific runner, so on most flavors, like this one, the page is basically empty. And the only score was the AI grading itself, not real students."

### Scene 3 · Real student data: v2 (1:20–2:30)

**Step 6** 🎬 Switch to **tab 5 (v2 compare)**. Point at the **"Study caption batches"** tab and the two batch pickers. Stay about 5 seconds.
🎙 "My PM's first push was to make it work on real data. So in v2 the default became study caption batches: captions that students actually voted on."

**Step 7** 🎬 Switch to **tab 6 (v3 compare)**, the same pair in the latest version.
🎙 "Here's that same view in the latest version. The features came in v2; v3 just makes it easier to read."

**Step 8** 🎬 Point at the **Student verdict** card, then the **Batches** card.
🎙 "Batch A is from the February 6 study and batch B from February 9. They share 27 images, so I'm comparing captions on the *same picture*. Students liked B more on 5 images, A more on 4, and 18 are basically a tie. Overall it's 42% liked on both sides."

**Step 9** 🎬 Scroll down to the **first image row** (sorted by biggest difference). Point at the verdict chip, then the two caption columns with 👍/👎.
🎙 "This is the answer I actually needed. Overall the change did nothing, but on this image one side clearly won, and I can read both sets of captions with the real votes right here. What took me twenty minutes of tab-flipping now takes about ten seconds."

**Step 10** 🎬 Scroll back up. Click **⇄ swap**, then type a word (e.g. `midterm`) into **search captions**. Clear the search.
🎙 "I can also swap the sides and search the captions."

### Scene 4 · The PM's feedback, fixed in v3 (2:30–3:50)

**Step 11** 🎬 Switch to **tab 3 (v3 home)**. Set the kind filter to **"📝 text-first"** and click the same flavor, **1540-lydia…**.
🎙 "Then my PM used the app as a real user during our weekly review and gave me five notes. Same task, latest version. **One:** the greyed-out tools. Now nothing is dimmed. The tools built for this kind of flavor just get a check mark, and everything stays clickable."

**Step 12** 🎬 Hover your cursor over two or three tool buttons.
🎙 "**Two:** links were floating as plain text. Now every tool is a real button with space around it, easier to read and easier to click."

**Step 13** 🎬 Switch to **tab 1 (v1)** for 2 seconds, then back to **tab 3 (v3)**.
🎙 "**Three:** 'the site feels zoomed out.' Here's v1… and here's v3. The text is a full size bigger across the whole app."

**Step 14** 🎬 Switch to **tab 7 (v3 runs)**. Point at a time in the table. Click **"Show times in"** and pick **America/Los_Angeles**. The times shift by 3 hours. Then set it back to **America/New_York**.
🎙 "**Four:** 'I picked a country and nothing happened.' It's a time-zone picker, and on the live site it really did nothing, because times were set on the server. Now it's labelled, and every run time updates the moment I pick a zone."

**Step 15** 🎬 Switch to **tab 8 (v3 Sidechat)**. Point at the yellow notice.
🎙 "**Five:** error messages about a missing Student Brain setting. That's a private course service. Instead of a scary error, the page now explains that the live feed isn't connected here and what to use instead."

**Step 16** 🎬 Click the **bell icon** in the header, then close it.
🎙 "And my PM loved the notifications for running several things at once, so I left those exactly as they were."

### Scene 5 · Wrap-up (3:50–4:30)

**Step 17** 🎬 Switch back to **tab 6 (v3 compare)** with the summary cards in view.
🎙 "So, before: two tabs, guessing, and an empty page on most flavors. After: the same picture side by side, real student votes, and a verdict for every image, in an app that's easier to read and no longer makes working tools look broken."

**Step 18** 🎬 Stay on the page. Stop the recording after the last line.
🎙 "Every one of these changes came from watching someone else use it. Next, I want to compare a run straight from the runner in one click, and add proper confidence measures so 'B is better' really means something. Thanks for watching."

---

## If something goes wrong
| Problem | Fix |
|---|---|
| A tab shows the sign-in page | Sign in again, then reopen that tab's URL from Part 1. |
| Signing in on v1 or v2 lands on `toosoon-compare.vercel.app` | Open the v1 or v2 URL again; you'll stay signed in there. |
| The v3 compare numbers aren't 5 / 4 / 18 | Check that the URL ends in `?source=batches&a=4:85&b=5:85`. |
| The page loads slowly | The database sleeps when idle. Load every tab once a few minutes before recording. |
| The v2 compare page looks plain or unstyled | That's expected (a v2 bug fixed in v3). Only show it for the 5 seconds in step 6. |
