# Phase 01 qualification

## Baseline

V11 HTML: 5,691,776 bytes, SHA-256 `094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771`. Original V11 qualification ZIP SHA-256 `2001566578666074e0f629dfe1232205b08410f35c2e24d8fc4e3370a573a23e`. The recovered HTML matches the archive byte-for-byte; all 12 entries of its V11 checksum manifest passed. The full archive is preserved in the downloadable migration package. Text logs, original regression harness and baseline sources V3–V5 are versioned for reproducibility.

## Verified locally

- 44/44 original V11 gameplay regression tests on reconstructed Classic.
- 44/44 same regression tests on the generated bridge HTML (no live Three renderer).
- 6/6 architecture tests: checksum, source partition reassembly, mesh conversion, camera/moving-object handoff, initialization fallback, frame fallback. Renderer handoff/fallback tests use a mock renderer and VM WebGL stubs; they are not actual Three.js rendering tests.
- Global TypeScript compiler: strict type check of dependency-free engine contracts and mesh utility.
- Actual Classic Chromium software WebGL 2 controlled-page smoke: scene framebuffer, HDR, MSAA, 836,841 static vertices and no observed page errors/external requests. Direct file navigation was blocked by the browser's administrative restriction.
- Re-ran V11 differential and asset verification from original archive; exact 63 rooftops and 114 solids, preserved world RNG and atlas integrity.

## Outstanding / scope limitations

Direct Git and npm registry DNS failed in the local environment. The actual Three.js runtime, full dependency type-check and Vite production build remain unqualified. No dependency lockfile yet. The preview adapter renders Classic vertex-colored geometry, not finished PBR art. Its two contexts are a migration bridge, not the intended production performance architecture. No new professional assets or baked lighting were generated in this phase. Compatibility sections are deterministic source slices sharing Classic's lexical scope, not independently executable engine modules; the actual TypeScript boundary is the renderer contract. No changes were made to physics or record keys. Local-file persistence and hardware FPS remain unverified. No deployment or CI changes.

## Phase 02 gates

1. Install pinned free dependencies, generate lockfile, type-check and build on a network-enabled development machine.
2. Test the Three adapter on the real browser: camera parity, controls, quality settings, visual fallback and storage on an actual served origin. Retire duplicated rendering contexts only after parity.
3. Implement a visually composed single-district vertical slice with licensed GLB assets and lightmaps, keep gameplay collision geometry separate, then compare screenshots and measured hardware performance before expanding.
