# Phase 07 — Asset-first material ownership and indexed mesh preparation (partial modernization)

Parent: 1861b005d58b302c883c0b5f8b33d8fcbb417064. Scope: migrate existing waterfront assets to explicit materials, preserve geometry and gameplay, and establish reproducible asset exports. No production deployment.

## Implemented
- Stable material schema with IDs 0–7 matching existing atlas, 8 for untextured decorative surfaces and 255 for legacy inference. Scales declared in one registry.
- Explicit author-assigned IDs across 25 scenic assets: 12 houses, 8 pines, 5 sailboats. 17,940 triangles (53,820 vertices), 6.07% of the whole static scene. Remaining static scene and moving objects use legacy classification. Awning surfaces use the untextured ID.
- Native renderer pairs IDs with triangles during spatial partitioning and uploads a separate unsigned-byte vertex attribute. Authored IDs override legacy color inference and prevent authored boat hulls from being classified as water by height. Legacy and dynamic surfaces retain their earlier material path.
- SKM1 indexed binary asset exporter: exact Float32 position/color tuples, uint32 indices, byte material per triangle, recorded placement pivot, checksum manifest. Each original instance is exported, not deduplicated across instances. Decoder validates layout and indices. Exported meshes and RGBA files are build-time artifacts, not yet consumed by the live renderer.
- External texture manifest identifies two generated RGBA8 textures, dimensions, sizes and checksums; existing atlas remains embedded in offline preview. Material/asset contract foundation, not a fully scalable streaming or PBR engine.
- Separate native route ?district=marina-assets and exports/skyline-marina-assets.html. Original Classic and every prior route retained; Three adapter unchanged.

## Measurements and evidence
- Full suite 26/26, plus an additional passing exact source geometry test (27 distinct tests total). Final targeted asset test file 3/3. All original static Float64 position/color stream bytes match Phase 06, and route, collider, ferries, seals, RNG and mesh count are preserved.
- Ten variants each 44/44 gameplay regressions, 440/440 total; original asset manifest 9/9. Previous Classic and Phase 06 offline SHA-256 unchanged.
- All 25 exported meshes reproduce exact Float32 triangle tuples and per-triangle IDs. Raw tuples plus material IDs: 1,309,620 bytes; indexed files: 1,029,604 bytes (-21.38%). Excludes textures/manifest; exported-file saving, not live GPU-memory saving.
- Static vertices 886,668; material buffer adds 886,668 bytes (0.846 MiB); no additional triangles or texture samplers. Texture payload remains 4 MiB. Offline HTML 5,702,019 -> 5,704,350 bytes (+2,331).
- Matched Chromium SwiftShader WebGL2 at 960 x 600, four cameras, both full quality and reduced quality with shadows disabled; HDR, 4x MSAA, 4096 shadow map. Zero observed WebGL/page errors or external requests. Drawn vertices unchanged at facade 363183, harbor 440667, shore 401541, course 803796. Shader execution verified in native WebGL, not Three.js. Camera captures use paused automatic frames for repeatability.
- Visual review: stucco walls no longer receive false masonry patterns, glass and timber use authored material intent; overall style remains unchanged. No premium photorealistic acceptance or hardware FPS claim.
- Phase 07 SHA-256 a0d1a1d59a57d3814e396121f2d757d41938e7a14d80f7ffc1fd8dd2b38773ec; Phase 06 SHA-256 6aa7df22bacdcd4c885da53aa9d34b8ce984b56dcfbd6c030777c7f9575827b8; Classic SHA-256 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771.

## Reproduce
```sh
npm run export:offline
npm test
npm run test:regression
npm run test:assets
xvfb-run -a python tests/asset-first-browser.py
```
Browser test requires Python Playwright, Chromium and display. Preparation generates asset package at public/asset-first/manifest.json.

## Unresolved gates
npm registry DNS unavailable, no full dependency install, lockfile, live Three.js, Vite build, actual runtime indexed-mesh loading, scene-wide authored IDs, baked lighting, higher fidelity models or hardware performance qualification. No paid resources, CI or deployment. Existing Three.js preview is experimental. Finish runtime asset consumption and renderer qualification before broad new art production.
