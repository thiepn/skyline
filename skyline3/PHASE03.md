# SKYLINE 3.0 Phase 03 — Autonomous Marina coastal refinement

Parent: f254b6a170e142acb4bc1f1dc83baca3a19f3e99. Separate native WebGL2 preview; Phase 02 and RC 1 untouched. No Blender, paid assets, CI or deployment.

## Implementation
- Verified all 31 entries in the Phase 02 checksum register and pinned RC 1, Phase 02 HTML and bundle digests. Source GLB, authored UVs, normals, original textures and all 61,584 imported triangles preserved.
- VTK static-cell-locator offline ambient visibility bake: eight cosine-weighted hemisphere rays per unique position/normal, 3 m radius, distance weighting, 35 mm origin offset. 79,334 unique position/normal pairs, 634,672 ray tests, mean visibility 0.75994, clamp 0.32–1. Shared UV seams receive equal AO. Added vertex attribute modulates ambient illumination; not full GI or UV1 lightmap baking, does not account for legacy geometry or new quays.
- Corrected the original generated maps' absolute roughness convention and scalar metal response (old maps' blue channel is zero), added approximate directional sky response for glass/metal and leaf backlighting. Not environment-map IBL or physical transmission.
- Added two connected outer waterfront terraces with stone coping and supports, beneath existing decorative legacy buildings, outside the playable footprint. 1,008 additional native vertices, no collider tags or new RNG draws. No new vegetation models or broad silhouette reconstruction; existing source art retained. Native sea and other native shaders unchanged.
- Imported material indices partitioned into 109 conservative full-triangle AABBs in 24 m X/Z cells, with small groups retained intact; frustum culling uses existing native visibility test. Adjacent visible index spans merge without submitting culled spans. Shadow pass continues drawing all imported groups to retain offscreen shadow casters. No lossy geometry changes.

## Actual evidence
- Full regenerate produced exact final HTML and bundle hashes. Geometry audit confirms identical source position/normal/UV bytes, triangle tuple multisets, material identity, textures, 109 exact and complete ranges, AO seam consistency and byte-identical collision/route capture. Final inherited gameplay suite 44/44; prior full cumulative RC1 suite not rerun.
- Four final 960x600 Chromium SwiftShader WebGL2 camera captures; HDR, 4x MSAA, 4096 shadow map, zero observed GL/page errors or network requests. Comparison uses the checksum-verified corresponding Phase 02 screenshots from the previous archive, not newly executed baseline renders.
- Imported submitted triangles/draw calls (Phase 02 always 61,584/28): start 44,296/33; harbor 42,859/28; facade 42,679/27; checkpoint 48,382/36. Culling removes 21.44–30.70% of imported triangles in these views. Draw calls may increase or decrease; no measured hardware FPS claim. Final live controls at 640x420 and 60% render scale/shadows disabled pass pointer lock, keyboard sprint, pause timer, restart and checkpoint reset; forced disabled-art path restores all 899,742 RC1 native vertices and renders correctly. This is not exhaustive GPU failure recovery or served-origin persistence qualification.
- Native static vertices 756,876 -> 757,884. Imported triangles remain 61,584. Combined static triangles 313,876 -> 314,212. Native geometry buffers 24,660,812 -> 24,695,628 bytes; imported geometry buffers 3,394,368 -> 3,726,288 bytes; combined 28,055,180 -> 28,421,916 bytes (+1.31%). Texture base levels unchanged (7,733,248 bytes excluding fallback texels/mipmaps). Offline HTML 16,692,518 -> 17,152,926 bytes. Final HTML SHA-256 86087b5b1d21ebcef514fc85d8cd3f95f42d1cf836f51cdfa1c5e9e25d2cc57a; bundle SHA-256 08c230b7004b498fe66359ca30161cda96aecb0dbbbe5568d3217ed7783367cd.
- An early conditional sea-shader edit accessed art30 before initialization and failed the first browser/regression attempt; removed entirely. All final checks passed. Initial spatial split increased draw calls to 59–72; coalescing contiguous visible spans reduced those to 27–36. Five new code/test blobs match the tested local source.

## Visual assessment and limits
The formerly isolated outer harbor buildings now sit on a connected quay; contact shading, metal/glass and foliage response are improved. The starting rooftop view remains very similar. This is a localized refinement, not the substantial professional art-quality leap requested. Repetitive architecture, stylized vegetation, limited indirect lighting and legacy slice transitions still need art production. No hardware FPS, full baked lighting, real served-origin persistence, or full cumulative test qualification. No mandatory user action; the finished standalone HTML can be opened directly.

## Reproduce
Use the accompanying complete source/evidence archive (which contains the pinned Phase 02 inputs). Python NumPy and VTK, Node >=22, Chromium and Python Playwright for tests:

    python refine.py
    node capture.cjs skyline3-marina-r3.html
    python verify-refinement.py
    cp skyline3-marina-r3.html reg/skyline-v11.html
    (cd reg && node regression-v11.cjs)
    xvfb-run -a python refined-browser.py
    xvfb-run -a python refined-controls.py

Large binary assets and generated builds remain in the downloadable archive, not Git. No production deployment.
