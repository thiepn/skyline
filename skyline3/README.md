# SKYLINE 3.0 Phase 02 — Autonomous Marina vertical slice

Parent: 07ea3fe5a72273912af70761b79bc043be276c1a. Blender gate waived by user. Native WebGL2 only. RC 1 and existing routes remain unchanged. No production deployment.

Open the standalone skyline3-marina.html from the accompanying source/evidence archive. No npm installation, Blender, web requests or runtime external assets. The archive includes the exact RC 1 HTML, R2 GLB, original R2 generation source and provenance, all six integration/test scripts, generated bundle, final HTML, screenshots and logs. Large binary inputs and generated outputs are intentionally not committed.

## Reproduce
From skyline3/ with Node >=22, Python, NumPy and Pillow, put the pinned rc1.html and Marina_di_Aurelia.glb from the archive in this directory:
    node capture.cjs rc1.html
    python pack.py
    python build.py
    xvfb-run -a python browser.py
    xvfb-run -a python controls.py
Browser tests need Chromium and Python Playwright. The archive also contains the inherited regression harness and baseline files. A stable served origin is required for reliable shared browser local-storage records; file-origin behavior varies.

## Evidence
- RC 1 SHA-256 95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f; R2 GLB SHA-256 9e5af47f1a53024d6a84fdf5b5d5da31d27cec7ae52c9e02737b8dc788644525. Both verified. All prior R2 SHA256SUMS entries passed.
- Direct decoding of pinned GLB accessors, translated positions, normals, authored UVs, per-material exact tuple indexing, 256px base-color and 128px normal/ORM derivatives. 56 of 65 logical objects included. Native sea retained, seven scenic houses and chapel omitted conservatively due to protected traversal volumes. Route facades trimmed, main route paving raised 7mm visually, existing deck/collision/cues retained. Ten legacy scenic footings added. Native sky, water, shadows and HDR postprocess remain. Imported art has approximate indirect ambient lighting and direct-light GGX-like response, not baked lightmaps, IBL or dynamic ferry shadow receivers.
- 143226 old submitted vertices removed, 360 added for footings. Native static stream 756876 vertices plus 61584 imported triangles (941628 combined submitted vertices), compared with 899742 previously. 584684 unique native tuples. Native geometry buffers 24660812 bytes, art buffers 3394368 bytes; 27 new unique texture base levels 3538944 bytes in addition to original 4194304 bytes; mipmaps and 8 fallback texel bytes excluded. 28 added material draw groups, all drawn, no new culling. Final HTML 16692518 bytes SHA-256 52ecdbade36bf2faa963fc8d61898c9fa18c6d7a4867d66f82fc3bb3faac9c8a.
- 44/44 inherited gameplay checks on both initial and final builds (mocked GL path), byte-identical collision capture of all 114 solids, route/branch/terrace/mastery/expansion and ferry placements. Actual Chromium SwiftShader WebGL2: four matched views per build, 960x600 HDR, 4x MSAA, no observed GL/page errors or network requests. Final 640x420 live controls passed pointer lock, keyboard sprint, pause timer, restart, checkpoint reset, low quality and shadows disabled. Forced disabled art path restored complete RC 1 native geometry and rendered correctly. Does not verify every possible GPU allocation failure. Served-origin persistence, hardware FPS, full cumulative Phase 10 rerun not qualified.
- The six source/test Git blob hashes match the tested local source. Source art is original project-generated geometry and maps. No third-party acquisition, paid resources or deployment.
- Visual improvement is localized, not exceptional professional quality yet. Legacy silhouettes, seam at slice boundary, lack of baked lighting and dynamic art shadow reception remain. Prior standalone game is the frozen fallback. No need for user to operate Blender.
