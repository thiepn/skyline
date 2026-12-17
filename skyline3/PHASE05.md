# SKYLINE 3.0 Phase 05 — Sunlit terraces / player-facing polish

Parent: 21b075c596512592154fb7a13faa47bb732809d5. Separate native WebGL2 candidate. Phase 04 and frozen SKYLINE 2.0 RC 1 retained. Free original assets only; no Blender, mandatory manual intervention, paid resources, merge or deployment.

## Implementation
- Recovered the Phase 04 archive, all 78 checksum-register entries verified, and pinned Phase 04 HTML, Phase 04 baked bundle and RC 1 SHA-256. Source scene GLB, imported 137416 triangles, all 28 groups, original positions/normals/UVs, per-vertex baked visibility and 166 spatial ranges unchanged. No new geometry bake or broad scenery overhaul.
- Replaced 22 nearby tagged legacy gameplay box facings (ledges, gates, posts, planters and wall-run surfaces) with 260 axis-aligned material quads. Limestone frames/caps and restrained teal panels replace plain colored boxes. Exact original six planes, complete disjoint face coverage, original collider extents and gameplay cue geometry preserved. The replacement is gated on successful imported art initialization; no added collider or RNG call. Subdivision adds 768 submitted native vertices. HUD and menu styling are smaller and more restrained; no control, record or persistence key changes.
- Optimized 27 original imported textures by material role. Paving and terracotta albedo remain 512 square; other albedo maps 256 square; normal/ORM maps 128 square. Linear-light area averaging (gamma 2.2 approximation), reduced albedo variation, normalized and softened normal maps. All 27 texture identities, material group bindings and alpha retained. Imported texture base-level payload 14155776 -> 5111808 bytes (-63.89%). Higher-frequency fine texture detail intentionally reduced. Original GLB and high-resolution maps remain in the previous source package.
- Native texture contrast/normal strength, warmer ambient lighting and lower sky cloud opacity adjusted with a cached uniform active only when art initializes. No changes to imported geometry renderer or culling. Original native geometry restored when imported art is disabled; new menu/HUD styling remains. No full indirect light baking or replacement of native gameplay geometry beyond the 22 facings.

## Verified evidence
- Independent audit: all imported mesh/material group JSON byte-identical; exact texture dimensions and lengths, normalized normal vectors within quantization tolerance, opaque alpha, same AO/geometry report and material references. Independent JS audit sampled actual pre-GL geometry and executed actual generated replacement function: all 22 original collider spans, 260 quads, exact bounding planes, no overlapping face interiors, complete original face areas. All collision and route capture bytes identical to baseline. Final generator rerun produced exact HTML and bundle hashes.
- Final 44/44 inherited gameplay checks including full continuous original course, alternate/mastery/technique runs. Browser tested both Phase 04 and Phase 05 in six matched viewpoints (start, harbor, facade, checkpoint, slide gate and wall-run), 12 captures at 960x600, actual Chromium SwiftShader WebGL2 HDR and 4x MSAA. No observed page or GL errors or network requests. Final 640x420 live controls at 60% graphics/shadows off: pointer lock, keyboard sprint, pause timer, restart, checkpoint reset pass. Forced disabled-art test restores all 899742 RC1 native vertices with zero new facings; no observed GL/page errors. This is not exhaustive GPU failure recovery or a pixel-perfect RC1 UI equivalence test. Browser tests use controlled page content; full served-origin persistence unqualified.
- Initial working candidate passed first four views and regression. A subsequent uniform-caching edit omitted the sky uniform declaration, caught in the actual paired browser run. Corrected declaration and cached both locations, regenerated and reran final 44 regressions, all 12 captures, both live control/fallback scenarios and deterministic/geometry checks; all passed. All five committed implementation/test blob hashes match tested local source.
- Phase 04 -> Phase 05: native submitted static vertices 749460 -> 750228, imported triangles unchanged 137416; combined static triangles 387236 -> 387492. Native GPU buffers 24474231 -> 24494619 bytes; imported geometry 8888016 unchanged; combined geometry 33362247 -> 33382635 bytes. Total texture base levels including legacy 18350080 -> 9306112 bytes; excludes mipmaps, fallback texels, framebuffer allocations and transient CPU copies. Combined base-level static asset payload 51712327 -> 42688747 bytes. Imported submitted triangles/draw calls unchanged at all six views: 78297/43 start, 85437/31 harbor, 85025/30 facade, 78196/50 checkpoint, 19343/20 slide gate, 50502/25 wall-run. Standalone HTML 38200613 -> 26144117 bytes (-31.56%). No hardware FPS/startup benchmark claim.
- Final HTML SHA-256 3dbab28a314e6d452c0d355a01e6fe9dd467f0d7fb850b819ee16d4ff09fd4be; final bundle SHA-256 997372df146843c95f3c865bcb776bf4046b51830148b107d82531d74a32a48c. RC1 unchanged 95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f. Original 79 archive members retained byte-for-byte in cumulative deliverable.

## Visual assessment and limits
Actual close-up screenshots show cleaner obstacle frames, less noisy surface shading, more compact HUD and softer cloud contrast. Architectural forms and layout remain essentially the same; premium professional quality has not been achieved. Texture filtering is deliberately a lossy detail/contrast trade-off, not lossless compression or proof of higher visual quality on every surface. No new vegetation or building library. Hardware frame time, full cumulative RC1 suite, served-origin persistence and exhaustive failure recovery remain unqualified. The most useful next decision is whether to freeze the current native preview and perform bounded release qualification instead of commissioning more incremental art passes.

## Reproduce
Use complete cumulative source/evidence archive (pinned Phase 04 inputs included). Node >=22, Python NumPy; Chromium and Playwright for browser tests.

    python polish.py
    node capture.cjs skyline3-marina-r5.html
    python verify-r5.py
    node verify-facing-r5.cjs
    cp skyline3-marina-r5.html reg/skyline-v11.html
    (cd reg && node regression-v11.cjs)
    xvfb-run -a python polished-browser.py
    xvfb-run -a python polished-controls.py

Large binary assets and generated builds are archived, not committed. Prior builds remain unchanged. No unqualified deployment.
