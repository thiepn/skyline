# Phase 05 — Waterfront asset reconstruction (native preview)

Parent: b5eed002f774da6884f42f14491c13b6f14823e9. Scope: replace nearby scenic waterfront houses, selected scenic trees and five static sailboats using original reusable geometry. Prior render modes, Classic, simulation and Three bridge remain intact. No paid resources, CI or deployment.

## Implemented
- Original checksum-catalogued harbor kit (assets/harbor-kit-05.js): four facade palettes, molded cornices, roof ridges, varied arched and rectangular upper windows with mullions and shutters, selective balcony slabs and railings; cheaper lower-floor treatment.
- Branching umbrella pines and sectional sailboat hulls/decks with curved sail panels replace selected old decorative geometry. No changes to moving ferries. Existing material atlas and Phase 04 lighting are retained, rather than claiming new photographic materials.
- Deterministic three-anchor source generation, existing scenic position and size choices and RNG preserved. Nearby replacement scope abs(x)<48 and z>=-30; remaining houses use their prior appearance.
- Opt in via ?district=marina-harbor or exports/skyline-marina-harbor.html. A renderer=three request on this route explicitly uses native WebGL with the existing warning. Default Classic and previous preview routes unchanged.

## Direct evidence
- 20/20 architecture/asset tests; 8 x 44 gameplay regressions = 352/352; 6/6 asset manifest hashes. Exact equality of route, branches, terraces, mastery, expansion, landmarks, flow definitions, solids, ferries, seals and RNG; renderer/physics source following worldVS byte-identical to Phase 04.
- First detailed version exceeded the geometry ceiling (911274 after first reduction). Revised upper-floor detail and lower-floor simplification achieved 886668 static vertices, down 3957 (0.444%) from 890625; 13332 headroom under 900000.
- Full-quality controlled Chromium SwiftShader WebGL2, 960 x 600, HDR framebuffer, 4x MSAA, 4096 shadow map, 105 chunks, 92 collision cells. Matched harbor, shore, course views for both versions; drawn vertices respectively 434922 -> 440667, 411243 -> 401541, 798372 -> 803796. Same drawn chunk counts (58,46,78). Both versions rendered at quality .6 with shadows disabled. Zero observed GL errors, page errors, external requests.
- First browser attempt timed out capturing a screenshot under parallel software rendering. Isolated rerun freezes automatic frames in the harness only and invokes the real render function at matched camera positions; all six captures passed. This is not a continuous hardware FPS or input/served-origin test.
- Visual review confirms clearer facade variety, shutter/window definition and umbrella pine silhouettes. Visual improvement localized to the waterfront; not a full premium environment reconstruction or a guarantee of higher frame rate.
- Classic SHA-256 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771; previous marina-pbr cbb5500b840e6ae84cd2fd30c86c771eddf046dae2feb868042628986945b905; Phase 04 1be9e39fcab9559838119a4f477ab7e7d13d6dd1aeaecc10bf390ff850f350f0; Phase 05 6ccd48539a3328a241d4513a3cb92b828ebc73658621b80adc3c7a22d7b91dad.

## Reproduce
```sh
npm run export:offline
npm test
npm run test:regression
npm run test:assets
# Python Playwright, Chromium and display required:
xvfb-run -a python tests/harbor-browser.py
```

## Limitations
The native renderer was used because the actual Three dependency/runtime gate is unresolved. New texture maps, baked lighting, professional external assets, full environmental storytelling, hardware frame timings and served-origin input/persistence remain open. No merge or deployment. Do not equate geometry savings with FPS improvement.
