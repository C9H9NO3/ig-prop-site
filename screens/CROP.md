# `/new` screenshot crop (last working version)

## v2 (current): new "Your dashboard" flow, sources from Screen Edit Lab

`/new` now runs Home → Profile → Your dashboard (Home / Performance / Content / Audience) → Content row 1 → Reel 1 Insights. All images live in `v2/` and come from the latest edit of each shot in Screen Edit Lab (backup `/api/backup`). Every shot is 1290 × 2796; paint the top 177 px with the row-150 color.

- `profile.png`: full frame. "Your dashboard" card is y 987–1154.
- `messages.png`: full frame (the paper-plane tab). The bottom nav sits at the same pixels in the home, messages and profile shots, so the three swap without the bar moving.
- Dashboard header is y 0–473 (title 236–262, tabs 398–420, underline 466–470, grey line 471–472); identical on every tab, so each tab's header comes from its own first shot (`dash_h_*`), and the body is the rest (`dash_b_*`).
- Performance (2 shots) and Audience (4 shots) are stitched with Screen Edit Lab's `stitchShots`, then split at 473.
- Content rows: separators at 1076 / 1293 / 1510 (pitch 217); row 1 is 860–1076.
- Reel header is y 0–350 (above the thumbnails). Overview body is the rest; tabs row 1080–1195 of the shot.
- Reel Overview "Top sources of views": every reel shows the same five rows (Reels tab, Explore, Feed, Profile, Stories). The last Overview shot of each reel is rebuilt with five row slots (everything above moved up 134 px per added row), the lab edit writes the labels and percentages, and `tools/build_reel_overview.js` redraws the bars at exact length after stitching.
- Chart lines (reel "Views over time" and "How long people watched your reel", dashboard Audience follower growth): the lab edit sets the axis labels; `tools/graph_line.js` then wipes the model's line and draws a smooth one from a formula, so the curve ends exactly on the number shown (reel views on a 0–600K / 0–2M axis, followers on 186K–189K).
- Reel Audience (Reels 1-5): four pictures per reel. `reelN_aud_top.png` (1290 × 1520) is shot y 350–1870: its first 750 rows are copied from `reelN_ov.png` so nothing moves when the tab changes, the rest (tabs row with Audience underlined, "Who viewed your reel", "Audience details") is the reel's unscrolled Audience shot. `reelN_aud_age|cty|gen.png` start 40 px above the pills (pills at y 40–154 of each) and end 150 px under the last bar: Age from the scrolled Age shot (from y 1373 for Reel 1, 1371 for Reels 2–3), Country from y 1641 of the Country shot, Gender from y 1870 of the Gender shot. Every piece is shifted to the Overview page's background tone (11,16,20).
- Every reel's "Who viewed your reel", Country, Gender (except Reel 3) and some or all Age percentages are lab edits. The image model draws those bars a few percent too long, so `tools/build_reel_audience.js` (values at its top) redraws each one from an untouched bar of the same colour in the source shot: fill ends at x = 48 + 10.14 × percent.
- Reels 4 (10/27, 3.2M) and 5 (10/10, 2.1M): Overview from their own shots. Their Audience shots are Reel 3's untouched originals with the reel's own thumbnails and counts pasted above the tabs. Reel 5 is a collaboration post, so Instagram shows it no "Views over time" and no "Ad" section.
- Content list: `tools/build_content_lists.js` makes the four pictures from the lab edit of the 180-day shot; the counts must match each reel's header.

## v1 (old Insights flow)

Use this whenever replacing `n_home.png`, `n_profile.png`, or `n_dash.png`.

## Source files

Full iPhone screenshots, **not** Cursor chat attachments.

- Size: **1290 × 2796** (iPhone 15/16 Pro Max @3x, 430 × 932 points)
- Chat uploads get resized to ~472 × 1024 and keep the clock/battery. Always pull from a folder of the original PNGs instead.

## What the last working set did

Do **not** slice height or shift the IG chrome.

The live PWA uses `black-translucent` status bar, so iOS draws the real time/battery on top of the image. If the screenshot still has the clock and battery baked in, you get a double status bar.

1. Keep the full 1290 × 2796 frame.
2. Paint the top **177 px** (59pt × 3, Dynamic Island `safe-area-inset-top`) with the dark gap color sampled from row ~150 of that same screenshot.
3. Leave everything below that alone (IG header, nav, home indicator).
4. Save as RGB PNG to:
   - `screens/n_home.png`
   - `screens/n_profile.png`
   - `screens/n_dash.png`

After swapping images, bump `?v=` in `new.html` and `CACHE` in `sw.js`.

## Insights Overview + Audience stitch

Dashboard **Views** opens Insights (`goInsights()`). Tabs swap header+body PNGs. Keep the live Overview SVG (`#viewsGraph`); punch a hole in the Overview body so the baked-in line is gone. Do not edit the Audience growth graph.

Sources are scaled to width **1290** (folder shots are not always 1290×2796). Filename order is scroll order: `overview1` top → `overview3` bottom, `audience1` top → `audience4` bottom. Paint the top **177 px** of each shot before cropping. Overview also uses a later full-frame shot of Views by content type (folder `(5)`, `CCAFA001-…png`) so those four rows are not split across `overview1`/`overview2`. Audience Follows tiles come from folder `(8)` `1B631F16-…png`. The Insights header stays pinned by making `#s-insights` a `100dvh` flex column and scrolling `#insScroller` (CSS sticky does not work under `overflow-x:hidden` on `#app`).

### Overview

1. Header is `overview1`, `y = 0 … 430` (through the Overview tab underline) → `insights_overview_header2.png`.
2. Body, sticky chrome skipped on later shots:
   - `overview1` `y = 430 … 2080` (through Viewers + the gap, stop before that shot’s own legend — its Stories bar is clipped)
   - new full-frame shot `CCAFA001-…png` `y = 480 … 2750` (legend + all four content-type rows + Top content + Interactions)
   - `overview3` `y = 1820 … height-8` (keep the empty pad under Profile activity)
   → `insights_overview_full.png` (1290×4887)
3. Paint the line-chart hole at body `y = 766 … 1296` (matches SVG viewBox 1290×530). Overlay CSS: `top:15.6742%; height:10.8451%`.

### Audience

1. Header is `audience1`, `y = 0 … 462` (through the Audience tab underline) → `insights_audience_header2.png`.
2. Body:
   - `audience1` `y = 462 … 1850` (through follower growth; that shot clips the Follows thumbnail row)
   - `1B631F16-…png` (folder `(8)`) `y = 1180 … 1812` (Top content by follows, full tiles, stop before Gender)
   - `audience2` `y = 498 … 2210` (Gender + age, stop before Top locations)
   - `audience3` `y = 500 … 1575` (Top locations / countries)
   - `audience4` `y = 1020 … content end` (Follower active times)
   → `insights_audience_full.png` (1290×6497)

### Content

Header `insights_content_header2.png` (y 0–462 of folder `(9)` list shot). Body `insights_content_full.png`. Tap Content for the 1.8s skeleton, then the Latest list.

### Reel Insights (Meow meow)

Content’s first row opens a separate screen (`#s-reel`), not the main Insights Overview/Content/Audience chrome. Header + top body come from folder `(11)` `1.png`; everything below the Summary cards comes from folder `(15)` (Views over time shot `504982A7-…png` + How-long shot `ADE59549-…png`). Scale non-1290 shots to width 1290. Paint the top **177 px** of each shot. Always cut in empty black, never through text or icons, and never include the same row twice.

1. Header is folder `(11)` `1.png`, `y = 0 … 360` (through Insights title, before thumbnails) → `insights_reel_header.png`.
2. Body:
   - folder `(11)` `1.png` `y = 360 … 1988` (thumbnails + Summary cards) → live `0 … 1628`
   - folder `(15)` `504982A7-…png` `y = 321 … 2714` (Views over time heading, pills, graph 3,579,456 / 3,577,241 / 2,215, What impacts + Skip 27.2% / Share 8.0% / Like 22.1% / Save 0.5%; cut below the Save circle at 2634, above its off-screen rows)
   - folder `(15)` `ADE59549-…png` `y = 318 … 2782` (Comment rate 0.0% row — its circle starts at 336, back-button ends 307 — through How long, Top sources 72/17/8/3, Ad, complete Boost row; stop before the shot’s bottom-edge vignette at ~2783; no home indicator)
   - Append the same shot’s empty bg `y = 2660 … 2782` once more so Boost gets ~274 px of scroll clearance
   - Seams need no feather: label-top pitch Save→Comment locked to 217 px (A cut minus B cut = 2396); all bg tones match within 0.2
   - The How-long shot’s sticky header covers the top 25 px of its Comment-rate circle. Complete it by pasting the Save disk’s top slice (live rows 3797…3831 → 4014…4048); disks share identical x-extents so the graft is seamless
   → `insights_reel_full.png` (1290×6607)
3. Back returns to Insights Content. Do not use the spinner overlay.

### Reel Audience tab (Meow meow)

The reel body’s baked-in tabs row (y 750–890 of `insights_reel_full.png`) switches to `#r-audience` via hotspot; scroll position is kept so the tab row stays put (both bodies share identical thumbnail/stats/tab layout, ±1 px). Top + Age pills/rows through 35–44 are folder `(20)` `379161B4-…png` (scaled to 1290, top 177 px painted). Country bottom and the 45–54→65+ tail are still folder `(16)`. Stats on the folder-20 shot match Overview (160K/291/4.6K/58K/12K).

1. `insights_reelaud_top.png` (1290×1510) = folder `(20)` `379161B4-…png` `y = 360 … 1870` — thumbnails, stats (160K/291/4.6K/58K/12K), tabs (Audience underlined), Who viewed, Audience details heading. Cut 40 px above the pills at 1910. Same geometry as the original `age1` piece (±1 px), so hotspots are unchanged.
2. `insights_reelaud_age.png` (1290×1409) = folder `(20)` `y = 1870 … 2610` (pills + 13–17 7.1% through 35–44 12.8%) + folder `(16)` `age2` `y = 2109 … 2778` (45–54 5.2% / 55–64 1.9% / 65+ 1.4% + natural bottom). Folder 20 clips 45–54 at the home indicator, so those three rows stay on `age2`. Inner seam sits in the empty gap after 35–44. Height matches the original swap image, so pill hotspots are unchanged.
3. `insights_reelaud_cty.png` (1290×1116) = `country` `y = 1869 … 2790` + that shot’s empty bg `y = 2725 … 2790` tiled ×3 for scroll clearance.
4. Age/Country pill hotspots: bubbles at swap-image y 40–155; Age x 48–213, Country x 237–476. Gender is inert. Swap is instant (`raSel`), no shimmer.

### Reel 2 — Riding with the bro (`#s-reel2`)

Opened from the second Content row (`#reelHot2`, one 172 px row pitch below Meow meow’s hotspot). Same screen pattern as `#s-reel`; header is the shared `insights_reel_header.png`. Sources: folder `(17)`, scaled to 1290, top 177 px painted.

1. `insights_reel2_full.png` (1290×2420) = `Overview.png` `y = 360 … 2780` — one non-scrolling Overview page (stats 57K/144/2.6K/33K/13K, Summary 1,679,719 / 326,576 / 21s / 1694, Views-over-time top). Content ≈ 807 CSS px < the 812 px scroller, so it cannot scroll; the graph cut sits below the fold.
2. `insights_reel2aud_top.png` (1290×1511) = `audence_age_1.png` `y = 360 … 1871` (cut 40 px above the pills at 1911).
3. `insights_reel2aud_age.png` (1290×1416) = `audence_age_2.png` `y = 1464 … 2780` (pills at 1504; full 13-17→65+ list) + that shot’s bg `y = 2680 … 2780` once for clearance.
4. `insights_reel2aud_cty.png` (1290×1214) = folder `(18)` `AFBFB646-…png` `y = 1806 … 2780` (pills at 1846; US 44.1 / UK 15.4 / Canada 3.6 / Brazil 2.6 / Australia 1.2) + its bg `y = 2700 … 2780` ×3. That shot’s bg is ~0.8 brighter than the top piece, so the first 38 rows are dither-faded to the top’s tone.
5. Same tab/pill hotspots as reel 1 (`reel2Tab`, `ra2Sel`); Audience-tab cell on the Overview body at y 750–890 of 2420.
