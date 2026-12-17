# Phase 02B — Reproducible GLB/PBR pipeline candidate (PARTIAL)

Parent: 82b34b463736ec4219d2233301f4f63d9746c10c. Classic source remains unchanged; its 5,691,776-byte reconstruction matches SHA-256 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771.

## Implemented
- Original nearby scenic-house facade detailing (window surrounds, shutters, mullions and belt courses), no new gameplay collision or RNG consumption.
- Dependency-free deterministic glTF 2.0 binary export of the existing authored lighthouse mesh, with positions, normals, linear vertex colors, planar UVs, six metallic/roughness material groups and embedded 64x64 generated normal texture. Material assignments are inferred from existing vertex colors and height, not individually authored material slots.
- Generated model: public/models/marina-lighthouse.glb (2,012,104 bytes, 45,492 vertices), SHA-256 0c4d6ccee7008e8b549da5ad58db9cf59dfcfcc75e5d2705b7f756e64c6636a4; source stream SHA-256 49ce23d9bb31276680b505e6ffd1ca6c8672d77e6a7f432d0d5e865ed37bc9cb. Generated rather than committed to avoid binary duplication.
- Experimental Three adapter uses GLTFLoader, verifies digest and vertex count, substitutes only the captured lighthouse stream in its private scene, retains original complete WebGL geometry for fallback, and disposes GLB resources.
- Opt in with ?district=marina-pbr; add &renderer=three for the still-unqualified real Three path. Classic remains the default. Offline export includes skyline-marina-pbr-preview.html (legacy rendering, not GLB/PBR).
- Existing directional/hemisphere lighting is retained; no baked lighting or HDR environment has been qualified.

## Direct evidence
- Node test runner with test concurrency 1: 14/14 passed, including exact source triangle multiset, deterministic binary reproduction, normals/UV/color bounds, replacement count and forced fallback, equality of all route/collider records and RNG, original budget. These bridge tests use mocks, not Three.
- Six gameplay variants: 44/44 each, 264/264 total. Asset manifest 5/5.
- Independent Python trimesh decode: six geometry groups, 45,492 vertices, world bounds [30,-23,-3] to [44,11.63000011,11].
- Matched controlled Chromium SwiftShader WebGL2 screenshots in both legacy previews, at 960 x 600 and quality .6. Both scene/HDR and moving geometry available, 92 collision cells and 105 chunks, zero observed page errors, GL errors or external requests. First camera pair was identical (new facades outside view); targeted second camera pair visibly shows added detail. Total vertices 871437 -> 890625 (+19188, 2.20%); 9375 below the 900000 ceiling. Targeted drawn vertices 395115 -> 411243 (+4.08%).
- Five synchronous render/finish timing samples per view were collected but are too noisy and software-based to establish actual frame rate or hardware performance. No FPS acceptance claim.
- The thirteen implementation blob SHAs matched the locally tested files. The targeted browser test replaces the earlier untargeted camera positions.

## Blocker and next qualification gate
Direct npm registry and CDN DNS/download access failed; no npm cache or installed Three/Vite dependency was available. No npm lockfile, actual Three browser execution, full TypeScript build, baked lightmap, district-wide professional art pass, or hardware performance acceptance. No paid resources, CI or deployment. The live Three test below is authored and syntax-checked, not executed. Keep the candidate in draft.

On a network-enabled development machine with Node >=22.12, run:
```sh
npm install
npm run build
npm run preview -- --host 127.0.0.1
# in another terminal with Python Playwright and a Chromium browser installed:
python tests/three-browser.py http://127.0.0.1:4173/
```
Commit the verified lockfile only after successful installation/build. Review actual screenshots, asset error and context-loss fallback, real frame timings and served-origin storage/input. A successful Three renderer test is required before replacing further scenery. The source-only asset pipeline and localized facade gains do not satisfy the premium district acceptance gate.
