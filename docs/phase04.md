# Phase 04 — Environmental art direction (native WebGL candidate)

Parent: 74d79ac5adff3f3d4be6208d000f46841b18386f. Scope: a coherent Mediterranean afternoon atmosphere without adding geometry or changing the simulation. The real Three.js gate remains open.

## Implemented
- Opt-in `?district=marina-environment` and offline `exports/skyline-marina-environment.html`. The existing default, all other routes and experimental Three renderer are unchanged. Combining the new route with renderer=three explicitly selects the native preview and logs a warning rather than suggesting unqualified visual parity.
- Deterministic, exact-anchor-guarded shader profile in tools/environment.mjs: synchronized lower sun direction for sky, surfaces and shadows; warmer direct light, cooler ambient and reflected fill, clearer cloud cover, shared sea/sky horizon palette, distance-based haze and reduced foam/wave contrast. Existing textures, geometry, material classification, HDR/MSAA and course colors retained.
- Source outside the bounded renderer region is byte-identical to the Phase 02B native preview. No added geometry, assets, external requests or paid resources. Prior indexed GLB generation remains intact.

## Verification
- Architecture/asset tests: 18/18. Asset manifest: 5/5. Seven legacy simulation variants: 44/44 each, 308/308 total, including the new environment. The Three bridge simulation variants use mocks, not the live Three renderer.
- Classic SHA-256 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771; previous marina-pbr SHA-256 cbb5500b840e6ae84cd2fd30c86c771eddf046dae2feb868042628986945b905. New environment SHA-256 1be9e39fcab9559838119a4f477ab7e7d13d6dd1aeaecc10bf390ff850f350f0.
- Controlled Chromium SwiftShader WebGL2 at 960 x 600 and quality 1: three matched views per variant, HDR scene framebuffer, 4x MSAA, 4096 shadow map, 92 collision cells and 105 geometry chunks. Static vertices unchanged at 890625; harbor, shore and course draw counts unchanged (434922, 411243, 798372 respectively). Both variants also rendered at quality .6 with shadows disabled. Zero observed GL errors, page errors or external requests. First browser test run failed because the harness attempted to select a hidden quality control; corrected with force=True and complete rerun passed.
- Direct visual review confirms reduced cloud clutter, cooler haze/horizon and more directional shadows. The native lighting pass affects the whole rendered world on this opt-in route; it is not a district-wide asset replacement or proof of premium PBR lighting. No runtime FPS improvement claimed.

## Reproduce
```sh
npm run export:offline
npm test
npm run test:regression
npm run test:assets
# Python Playwright, Chromium and display required:
xvfb-run -a python tests/environment-browser.py
```
The Chromium harness uses controlled page content, not a fully deployed served origin.

## Unresolved gates
npm registry DNS unavailable, actual Three.js execution, lockfile, Vite build, baked lightmaps, real PBR material/lighting parity, hardware frame timings and served-origin input/persistence remain unverified. No full premium environment acceptance or production deployment. Continue on a network-enabled setup rather than extending unverified Three-specific art. Draft PR only.
