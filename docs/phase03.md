# Phase 03 — Asset optimization and production preparation (PARTIAL)

Parent: 5c367236fa856e008fd279f67895c01c7ae02638. Scope deliberately restricted to asset optimization because the Phase 02B real Three renderer gate remains open. No new districts, mechanics, paid services, CI or deployment.

## Implemented
- Dependency-free deterministic optimizer for the original project GLB layout, rejecting unsupported source layouts. Original asset and digest remain available.
- Per-material vertex indexing; positions and UVs remain byte-exact in original triangle order. Normals are rounded to 1e-5 then renormalized; colors use normalized unsigned 16-bit RGBA with alpha 1. No glTF extension or external decoder required.
- Generated public/models/marina-lighthouse-indexed.glb and metadata including original digest, source vertex count and unique vertex count. Source triangle count remains 15,164.
- Three adapter's experimental asset path uses the indexed GLB and compares expanded index count, preserving the existing replacement and fallback contract. Live Three qualification script targets the indexed files. Default Classic and offline preview are unchanged.
- Node tests now default to serial execution to limit memory contention.

## Results
- Original: 2,012,104 bytes, 45,492 stored vertices. Optimized: 1,552,396 bytes (-22.847%), 36,243 stored vertices (-20.331%). SHA-256 d5be9a11480d7e24c1ae6bda99aa0b0e52098975df9aa2fb4f87811cc7f3ed71. Original SHA-256 0c4d6ccee7008e8b549da5ad58db9cf59dfcfcc75e5d2705b7f756e64c6636a4.
- Exact-only indexing was rejected: 2,068,456 bytes (+2.8%). Final bounded encoding accepted after direct numerical and rendering comparison.
- Maximum normal vector L2 error 8.043149355550848e-6; maximum linear color component error 7.6291702236983006e-6. All original material definitions and embedded normal-map bytes unchanged.
- Independent trimesh decode: six geometry groups, 36,243 vertices, 15,164 faces; bounds [30,-23,-3] to [44,11.63000011,11].
- Chromium SwiftShader direct WebGL2 comparison (custom simple directional shader, not Three/PBR): 480x480 RGBA, 45,492 submitted vertices/indices per draw, zero GL errors, one of 921,600 channel values differed by one 8-bit step. Headless WebGL unavailable; headed virtual-display run passed. No GPU frame-rate claim.
- Node tests 16/16; six legacy gameplay regressions 44/44 each, 264/264 total; original asset checks 5/5. Classic hash unchanged. Phase 02B offline HTML byte-identical (SHA-256 cbb5500b840e6ae84cd2fd30c86c771eddf046dae2feb868042628986945b905).

## Blockers
Registry DNS remains blocked. No live Three, Vite build, lockfile, hardware benchmark, premium lighting or district-wide visual acceptance. No claim of full scene memory or FPS improvement from this one asset. Continue only on a network-enabled setup for the actual renderer gate. This is a safe preparation subphase, not full Phase 03 completion.

## Reproduce
Run node tools/prepare.mjs, npm test, npm run test:regression, npm run test:assets. With Python Playwright, Chromium and a display, run python tests/optimized-browser.py (on Linux without display use xvfb-run -a). For live Three qualification follow docs/phase02b.md and tests/three-browser.py after npm installation and build.
