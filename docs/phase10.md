# Phase 10 — Integrated native release candidate (2.0 RC 1)

Parent: 1f7e871e2af757460a05100441a20be4e22d9ae7. Scope: consolidate the verified native implementation, reduce initialization cost, fix presentation/primary-action visibility and restore full cumulative qualification. No expansion of the art or physics; no production deployment.

## Implemented
- New guarded release generator accepts the exact Phase 09 HTML digest. It replaces only the static indexing routine and selected UI text/layout. All old outputs and Vite routes remain available; the shell adds ?district=release while default Classic remains unchanged.
- Collision-resolved typed-array hash table with exact comparison of all nine Float32 attribute bit patterns and material ID. Per-chunk first occurrence, ordered indices, flat normals and material bindings preserved; no per-vertex string keys. Invalid or incomplete chunk ranges reject; existing unindexed GPU fallback is retained.
- Consistent SKYLINE 2.0 RC 1 branding, explicit render scale percentages, and Start/Restart above the long controls/settings block. No change to movement, audio, control bindings, collision geometry or record keys.
- npm run build:native generates the complete native distribution using Node's built-ins and existing preparation scripts, without npm installation. native-dist/index.html is the direct offline RC, native-dist/classic.html is the immutable Classic, manifest.json records both file digests, README.txt explains opening/serving. Existing full Vite build script remains available but unqualified.

## Actual verification
- Recovered source from the original project and successive phase archives, plus missing exact prior source/test files. Complete preparation ran successfully; all eight available previous standalone artifacts were reproduced byte-for-byte, and Classic SHA-256 remained 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771. The ten original asset-catalog checks all passed.
- Full cumulative suite: 38/38 tests, 14 x 44 gameplay checks = 616/616 (includes mocked Three bridge variants, not live Three). Final UI adjustment was followed by another 3/3 targeted release tests and 44/44 final release gameplay regressions. All original gameplay, records logic and asset source preserved.
- Full Phase 09 GPU position/color/normal stream, material IDs, chunk ranges, indexed output buffer hashes and first-occurrence indices are identical. Static 899742 submitted vertices, 700452 unique tuples, 29515692 static GPU buffer bytes, 4194304 raw texture bytes and 25 embedded meshes. No additional geometry or draw cost.
- One controlled Chromium comparison: indexing 1666.6 ms -> 218.2 ms (7.64x faster); controlled page load 7214 -> 6719.5 ms. These are software-rendered test-environment observations, with concurrent testing and no statistical confidence interval. Three-pair Node tests independently show exact output and faster indexing: first run old 4013/2183/2153 ms, new 188/182/90 ms; final rerun old 3247/4129/2903 ms, new 440/656/120 ms. No hardware FPS or universal startup improvement claim.
- Four matched full-quality 960x600 browser captures per variant: every pixel outside the changed HUD rectangle (x 20..232, y 0..196) is identical; reduced scale with shadows disabled also passed. Zero observed WebGL/page errors or network requests. Comparison captures preceded the final menu-only layout adjustment, which does not affect the scene.
- Final native RC live frame loop at 640x420: Start visible without scrolling; keyboard sprint movement, real pointer lock, pause timer stable, resume, checkpoint reset and restart passed. Initial control test's reset assertion after resuming a potentially falling player was inconclusive; retest from stable starting checkpoint passed. Mouse move exercised, but no separate quantitative mouse-look assertion. Browser's real localhost navigation was blocked by ERR_BLOCKED_BY_ADMINISTRATOR; tests used controlled page content. Actual served-origin local storage persistence remains unverified; record keys and implementation unchanged.
- Final RC corrupted embedded mesh fallback (24 loaded + 1 procedural), injected index allocation failure (unindexed fallback), simulated persisted and non-persisted pagehide resource lifecycle all passed in actual WebGL2; no GL/page errors. Existing Phase 08 external bundle route unchanged and real Node HTTP loader tests passed in cumulative suite.
- Native build file digests: RC SHA-256 95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f, 7432988 bytes; Classic exact 5691776 bytes. No npm dependencies required for this output.

## Reproduce
Node >=22.12:
    npm run build:native
    npm test
    npm run test:regression
    npm run test:assets
    xvfb-run -a python tests/release-browser.py
    xvfb-run -a python tests/release-fallback-browser.py
Python Playwright, Chromium and display required for browser tests. Native-dist can be opened locally or served from a stable origin; browser file-origin storage may vary. No paid resources, CI, merge or deployment.

## Release boundary and art strategy
npm install was retried and failed with EAI_AGAIN for registry.npmjs.org. No lockfile or Vite/TypeScript production build, live Three.js, hardware FPS, served-origin persistence, or full device matrix qualified. This is a verified native candidate, not full production approval. The existing scene remains stylized; further small procedural or shader passes are not a path to a substantially different visual level. Freeze this candidate and, if premium fidelity is still the target, create a separately scoped asset-first art vertical slice using professionally authored/verified freely licensed DCC assets, real UVs and PBR textures, offline light baking, a qualified renderer and a measured art/performance target. Do not spend additional phases polishing the same legacy art without demonstrable visual gain.
