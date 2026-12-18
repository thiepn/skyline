# SKYLINE 4.1 — Aurelia Heights

Parent: 8e110657dc63fe1bf497ca2852f165effd66ac9c. The user requested many more playable platforms and climbing structures. This is a separate offline release; SKYLINE 4.0 and all 2.x/3.x candidates remain untouched.

## Content
- 494 additional collision-backed solids: 480 new expedition rooftops and ledges plus 14 intermediate elevated-connection platforms. Total solids including the ground foundation: 1024 (previously 530). All 529 previous non-ground solids, 432 campaign rooftops, 72 relays, 17 previous discoveries, 6 skill courts and original links retain exact IDs, geometry, and metadata. The shared foundation grows from 402 x 282 m to 402 x 506 m. All 24 entrances are on a collision-clear walkable street network.
- 18 selectable optional summit expeditions, three in each district. Six high stair towers (24 ledges each), six ridge traverses (24 ledges), and six narrow-gallery courses (32 ledges), with different route patterns and elevation profiles. Stair towers include 1.92 m ledges requiring a mantle; the highest summit is 38.35 m. All roofs are physical collision-backed volumes, not unreachable decorative meshes. Ten elevated connections between neighboring expedition courses add ten discoverable markers; 27 total discoveries. Connections are selected only where geometric separation and traversal are feasible, not forced into all possible pairs. Main campaign remains independent and all new climbs are accessible immediately or after completion.
- Map lists all eighteen climbs and heights, gold guidance and mantle prompts, summit count, ledge progress, completion toasts, automatic latest-ledge checkpoints, and cross-route transitions. Press M to select a climb, then Continue climb. R returns to the latest ledge. New dedicated save key `skyline-v4-heights-1` migrates existing v4.0 campaign saves if accessible on the same origin; old key `skyline-v4-campaign-1` not overwritten. Settings key remains shared. Separate file URLs may not share browser storage; controlled adapter tests do not establish persistent real-origin behavior.

## Qualification
- Verified SHA-256 for all 14 original source/build files against the prior source export; previous standalone HTML SHA-256 ffe4972ac1f8c4878a1d111a417b16de0d646c97cdb57301e20a848210bf59ed. Compared old/new world data directly (all 529 nonground solids, original relay/discovery/skill/link records identical). Main 72 relay campaign still completes in 545.325 simulated seconds (426 jumps, zero falls). Separate full 18-climb tour uses 462 continuous ascending edges, 439 jumps and 23 mantles in approximately 543.5 simulated seconds excluding transfers, zero falls. Combined scripted route time ~18:09. These are skilled input controllers, not measured human playtime. No artificial waits or timer padding. 462 reverse connections independently pass using input-driven solver; all 48 directed edges of ten new skybridges pass. All 312 previous alternate/bridge traversals and six original skill tests pass. No teleportation inside the tested routes; travel commands select each entrance. The reverse tests are separate edge trials, not a continuous descent tour.
- Geometry audit: 1024 volumes, 523776 volume-pair comparisons, 5121 rendered rectangles, 10242 triangles; zero intersecting solid interiors or overlapping coplanar face rectangles; correct winding. 153116 reachable one-metre ground grid positions, all 24 entries connected. Sprint cannot finish campaign; travel and final-roof skip cannot award completion. Invalid save sanitized. Stable original record keys isolated.
- Actual Chromium SwiftShader WebGL2: full original campaign and separate complete 18-summit traversal pass, physical transition across a new bridge awards discovery and selects next expedition. Controlled storage test migrates prior trial/discovery/skill values, saves all summits and current ledge, recreates document and restores checkpoint; old key unchanged. Actual keyboard/pointer sprint/jump on main route, 1.92 m mantle and latest-ledge reset on new climb, pause, viewport/quality changes and real WebGL context-loss safe stop pass. Zero observed page/GL errors or network requests in final test runs. Native file/HTTP navigation remains blocked by environment policy, so real-origin storage and hardware FPS unqualified.
- First iteration used uniform 1.62 m stairs; refined varied profiles with actual mantle challenge. One weave layout obstructed mantle approach during input testing; changed to a column route and reran all tests. Renderer uses existing single-surface model, widened shadow coverage; no geometry imported from glitch-prone older 3.x builds. Art remains deliberately simple and layouts reuse three route families, not handcrafted unique architecture for each building.
- Deterministic final HTML 67732 bytes, SHA-256 f0665f4697131a66c00f03653108e37bf2ffd7535764fcb3560737c9327cd45d. Built twice identically. Free resources only, no deployment.

## Run and reproduce
Open `skyline4-heights.html` in a desktop WebGL2 browser. From source directory with Node >=22 and Python:

```
python build.py
node audit.js
node test.js
node climbs-test.js
node descent-test.js
node bridges-test.js
node edges.js
node skills-test.js
xvfb-run -a python heights-browser.py
xvfb-run -a python campaign-browser.py
xvfb-run -a python heights-live.py
```

Browser tests use installed Chromium and Python Playwright; no dependencies needed to play or build. Evidence archive includes the exact previous source/evidence archive, current source/build, screenshots, execution logs and SHA256SUMS. No automatic hardware performance or human-duration claim.
