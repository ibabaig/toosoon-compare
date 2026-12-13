# Demo video script: toosoon-compare (v2 → v3)

**Length:** about 4:00 · **You play:** Iba, a flavor tuner on the Crackd humor team
**Story:** Iba wants to know whether a flavor change made captions funnier for students. You show the version the PM reviewed (v2), then the latest version (v3), and how each PM note changed it.

---

## Part 1 · Set up before recording (about 10 minutes, do once)

### A. Browser and screen
1. Use Chrome. Close every other tab and app window, and turn on Do Not Disturb.
2. Hide the bookmarks bar (⌘⇧B) and set browser zoom to **100%** (⌘0).
3. Make the browser window about **1440 × 900**. Full screen on a 14–15" laptop is close enough.
4. Keep the app's default dark theme.

### B. Sign in once per version, then open the tabs
Every tab of the same version shares one sign-in, so **only sign in twice**: once on v2 and once on v3.
Click "Sign in" in **one tab at a time**. Starting sign-in in two tabs of the same version at once makes the first one fail with "Failed to exchange code".

1. Open **https://toosoon-compare-v2.vercel.app**, click sign in, and choose your Columbia Google account. Wait until you're back on the v2 home page.
2. Open **https://toosoon-compare-v3.vercel.app** in a new tab and sign in the same way. Wait until you're back on the v3 home page.
3. Now open the other four tabs. They'll already be signed in, so you don't need to click sign in on them.

| Tab | URL | Check that you see |
|---|---|---|
| 1 · v2 home | https://toosoon-compare-v2.vercel.app | Flavor list and "Pick a tool" |
| 2 · v2 compare | https://toosoon-compare-v2.vercel.app/humor-flavor/85/ops-reverse2/compare?source=batches&a=4:85&b=5:85 | Batch pickers showing 2026-02-06 and 2026-02-09-extra-credit |
| 3 · v3 home | https://toosoon-compare-v3.vercel.app | Flavor list; "Show times in" in the header |
| 4 · v3 compare | https://toosoon-compare-v3.vercel.app/humor-flavor/85/ops-reverse2/compare?source=batches&a=4:85&b=5:85 | Cards reading **5 of 27** shared images, liked **42% vs 42%** |
| 5 · v3 runs | https://toosoon-compare-v3.vercel.app/runs | A table of runs with times |
| 6 · v3 Sidechat | https://toosoon-compare-v3.vercel.app/humor-flavor/171/reverse | Scroll to the Sidechat box: a "live Sidechat feed isn't connected" notice |

If a tab shows the sign-in page anyway, refresh it (⌘R). It picks up the sign-in from the other tab.

### C. Reset the state
1. **Tabs 1 and 3 (v2 and v3 home):** clear the flavor search box and set the kind filter to **"All kinds"**.
2. **Tab 3 (v3 home):** set **"Show times in"** to **America/New_York**.
3. **Tab 4 (v3 compare):** the filter is **"All images"** and the sort is **"biggest difference first"**.
4. **Tab 6:** scroll so the Sidechat notice is on screen.
5. Rehearse steps 3, 7 and 12 once, silently. Those clicks are the easiest to fumble.

### D. Recording
- Record the browser window only, with mic on. QuickTime → File → New Screen Recording works, or use Loom.
- Do the action first, pause about a second, then say the line.
- If you fumble, pause and redo the whole step. You can cut the mistake later.

---

## Part 2 · Step by step (action first, then what to say)

### Scene 1 · Who I am and the problem (0:00–0:30)

**Step 1**
**Action:** Start on **tab 3 (v3 home)**. Slowly scroll the flavor list.
**Say:** "Hi, I'm Iba. I tune humor flavors for Crackd, the AI pipelines that write captions for campus memes. My job sounds simple: change a flavor, then find out whether students actually like the new captions more."

**Step 2**
**Action:** Stop scrolling. Hover over two or three flavor cards.
**Say:** "The problem is that every run produces dozens of captions. To compare two of them I used to open two tabs, scroll them side by side, and guess. I couldn't tell what changed, or whether students even cared."

### Scene 2 · The version my PM reviewed: v2 (0:30–1:20)

**Step 3**
**Action:** Switch to **tab 1 (v2 home)**. Set the kind filter to **"📝 text-first"** and click the flavor **1540-lydia-7-19-26-reaction-captions…**. Move the cursor over the **greyed-out Image-First tools** on the right.
**Say:** "So I built a Compare page. This is the version my PM reviewed. Even getting there had friction. When I pick a flavor, half the tool list goes grey. That looks like 'you can't use these', even though you can. And everything is pretty small."

**Step 4**
**Action:** Switch to **tab 2 (v2 compare)**. Point at the **"Study caption batches"** tab, then the two batch pickers. Stay about 5 seconds; don't scroll.
**Say:** "The big idea in this version was using real data. Instead of guessing, I compare two batches of captions that students actually voted on, matched picture by picture."

### Scene 3 · Comparing two batches in the latest version (1:20–2:25)

**Step 5**
**Action:** Switch to **tab 4 (v3 compare)**, the same two batches in the latest version.
**Say:** "Here's the same comparison in the latest version, after my PM's feedback."

**Step 6**
**Action:** Point at the **Student verdict** card, then the **Batches** card.
**Say:** "Batch A is from the February 6 study and batch B from February 9. They share 27 images, so I'm comparing captions on the *same picture*. Students liked B more on 5 images, A more on 4, and 18 are basically a tie. Overall, it's 42% liked on both sides."

**Step 7**
**Action:** Scroll down to the **first image row** (sorted by biggest difference). Point at the verdict chip, then the two caption columns with 👍/👎.
**Say:** "This is the answer I actually needed. Overall the change did nothing, but on this image one side clearly won, and I can read both sets of captions with the real votes right here. What used to take twenty minutes of tab-flipping now takes about ten seconds."

**Step 8**
**Action:** Scroll back up. Click **⇄ swap**. Type `midterm` into **search captions**, then clear it.
**Say:** "I can also swap the sides and search the captions."

### Scene 4 · My PM's five notes, fixed (2:25–3:30)

**Step 9**
**Action:** Switch to **tab 3 (v3 home)**. Set the kind filter to **"📝 text-first"** and click the same flavor, **1540-lydia…**.
**Say:** "My PM used the app as a real user during our weekly review and gave me five notes. **One:** the greyed-out tools. Now nothing is dimmed. The tools built for this kind of flavor get a check mark, and everything stays clickable."

**Step 10**
**Action:** Hover over two or three tool buttons.
**Say:** "**Two:** links were floating as plain text. Now every tool is a real button with space around it, easier to read and easier to click."

**Step 11**
**Action:** Switch to **tab 1 (v2 home)** for 2 seconds, then back to **tab 3 (v3 home)**.
**Say:** "**Three:** 'the site feels zoomed out.' Here's before… and here's after. The text is a full size bigger across the whole app."

**Step 12**
**Action:** Switch to **tab 5 (v3 runs)** and point at a time in the table. Click **"Show times in"**, pick **America/Los_Angeles**, and watch the times move back 3 hours. Then set it back to **America/New_York**.
**Say:** "**Four:** 'I picked a country and nothing happened.' It's a time-zone picker, and on the live site it really did nothing, because times were set on the server. Now it's labelled, and every run time updates the moment I pick a zone."

**Step 13**
**Action:** Switch to **tab 6 (v3 Sidechat)** and point at the yellow notice.
**Say:** "**Five:** error messages about a missing Student Brain setting. That's a private course service. Instead of a scary error, the page now explains that the live feed isn't connected here, and what to use instead."

**Step 14**
**Action:** Click the **bell icon** in the header, then close it.
**Say:** "And my PM loved the notifications for running several things at once, so I kept those exactly as they were."

### Scene 5 · Wrap-up (3:30–4:00)

**Step 15**
**Action:** Switch back to **tab 4 (v3 compare)** with the summary cards in view.
**Say:** "So, before: two tabs and guessing. After: the same picture side by side, real student votes, and a verdict for every image, in an app that's easier to read and no longer makes working tools look broken."

**Step 16**
**Action:** Stay on the page. Stop recording after the line.
**Say:** "Every one of these changes came from watching someone else use it. Next, I want to compare a run straight from the runner in one click, and add proper confidence measures so 'B is better' really means something. Thanks for watching."

---

## If something goes wrong
| Problem | Fix |
|---|---|
| A tab shows the sign-in page | Refresh it (⌘R). If it's still signed out, sign in on that tab only, then refresh the version's other tab. |
| "Failed to exchange code" | Sign-in was started in two tabs of the same version. Close the extra tab, then sign in again in one tab. |
| The v3 compare numbers aren't 5 / 4 / 18 | Check that the URL ends in `?source=batches&a=4:85&b=5:85`. |
| A page loads slowly | The database sleeps when idle. Load every tab once a few minutes before recording. |
| The v2 compare page looks plain or unstyled | Expected (a v2 bug, fixed in v3). Only show it for the 5 seconds in step 4. |
