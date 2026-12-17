# Phase 06 — Material fidelity (native WebGL candidate)

Parent: 39b1e6644541a26fdd4e19b80f46746473803e39. Scope: original material atlases and shader response, no geometry, physics, collision or input changes. Existing routes, Classic and Three bridge preserved. No paid resources, CI or deployment.

## Implemented
- Deterministic dependency-free original periodic texture generator (assets/surface-kit-06.mjs) with eight material classes: limestone, stucco, terracotta, paving, painted timber, glass, foliage and iron. Multiscale noise, masonry/tile/plank profiles, wrapped 16-pixel gutters, derived normal slopes and material roughness. Two 1024x512 RGBA8 atlases preserve the existing raw 4194304-byte budget.
- Guarded native world-fragment-shader changes: refined legacy color/orientation material heuristics, material-specific world projection scales, distance attenuation, subtle wall patina and damp base treatment, orthogonal tangent basis, angle-dependent glass response, water Fresnel and sharper sunlight highlight. WebGL2 texture max mip level 4 limits bleed between atlas cells; full mip chains are still generated. No claimed reduction in allocated GPU memory.
- Separate opt-in ?district=marina-surfaces route and exports/skyline-marina-surfaces.html. Default Classic and all prior previews unchanged; the existing native-only warning applies if renderer=three is requested on this route. Three adapter and GLB generation remain unchanged.
- Generator source is checksum-catalogued; no external imagery, paid assets or runtime requests.

## Direct evidence
- 23/23 architecture tests (including deterministic texture generation, periodic gutter equality, guarded source changes and exact equality of gameplay records, RNG and mesh counts). Nine legacy regression variants each 44/44, 396/396 total. Asset manifest 7/7.
- Both previews rendered in controlled Chromium SwiftShader WebGL2 at 960x600, full quality, HDR scene, 4x MSAA, 4096 shadow map. Four matched cameras per variant; reduced quality .6 with shadows disabled also passed. Zero observed GL errors, page errors and external requests. Animation frames frozen in harness for reproducible camera comparison; not a continuous hardware FPS or served-origin test.
- Drawn vertices exactly unchanged at all four views: facade 363183, harbor 440667, shore 401541, course 803796. Static vertices 886668, 105 chunks, 92 collision cells. No additional vertices, texture base-level payload, texture samplers or added geometry draw calls.
- Offline HTML 5701429 -> 5702019 bytes (+590 bytes, about 0.01035%). Two 2097152-byte texture payloads in both builds. New shader has extra arithmetic; actual hardware frame timings remain unmeasured.
- Visual review of actual captures: more explicit paving joints, material pattern changes, cleaner surface variation and window response. Change is incremental; existing stylized geometry, atlas resolution, inferred material classification and lack of physically verified lighting prevent premium photorealistic acceptance.
- Classic SHA-256 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771; Phase 05 6ccd48539a3328a241d4513a3cb92b828ebc73658621b80adc3c7a22d7b91dad; Phase 06 6aa7df22bacdcd4c885da53aa9d34b8ce984b56dcfbd6c030777c7f9575827b8.
- New raw albedo SHA-256 2f5b4307f28eee76659f6fcdbc77a8977718b6a8fc92c10995699fc6623775c7; normal/roughness SHA-256 17f0e6f9bf72c0c5e94c69b12d1720e5180d13bad7b9e8fbc8307add4e861e30. Ten implementation blobs verified against the locally tested source.

## Reproduce
```sh
npm run export:offline
npm test
npm run test:regression
npm run test:assets
# Python Playwright, Chromium and display required:
xvfb-run -a python tests/surface-browser.py
```

## Remaining limitations
Registry DNS is unavailable. Actual Three runtime, Vite build, lockfile, physically based material parity, baked lighting, authored per-surface IDs, higher-resolution source maps, hardware FPS and served-origin input/persistence remain open. No merge or production deployment. Further small shader changes are unlikely to transform the overall visual quality; a qualified renderer and asset workflow should precede another broad art pass.
