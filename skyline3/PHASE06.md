# SKYLINE 3.0 Phase 06 — Sunlit Terraces RC 1

Parent: 082ac7107381ce526914109a2b67e3073ebc324b. Native WebGL2 standalone release candidate. Frozen SKYLINE 2.0 RC 1 and every previous build retained; no Blender, paid resources, merge or deployment.

## Implementation
- Complete Phase 05 archive recovered: 109 checksum-register entries passed. Phase 05 HTML and bundle, and frozen RC 1 digest pinned. Release adds 83 FNV-1a binary fingerprints (27 textures plus 56 vertex/index buffers), checks before art activation. This detects accidental corruption, not malicious tampering. All 13,999,824 original imported bytes retained; SHA-256 used for build/archives. Spatial ranges, material references and dimensions checked before legacy mesh removal. Per-upload GL checks and cleanup on failure; shader compile/link handle cleanup; idempotent art resource release. Native Uint8Array.fromBase64 when supported, original atob decoder otherwise. RC branding only; no changes to simulation, material data, UVs, AO, geometry, settings or record keys.
- Final standalone HTML 26,147,796 bytes, SHA-256 fbc8cb50f35136a76689f4014c9b5e369ed3d6589f80659684731eb970870ece. Bundle SHA-256 d8304d4ce0dfd915ed1885d0dcb5a18aed81cd68eeafae484327d64ae3e4f01d. Exact reproducibility verified by independent regeneration. Frozen collision capture byte-identical. 137416 imported triangles, 166 spatial ranges, 22 flush obstacle facings, 114 collision bodies. Static geometry bytes 33382635 and texture base-level bytes 9306112 (excluding mipmaps, framebuffers and fallback texels), unchanged versus Phase 05. No hardware FPS/startup speed claim. In controlled Chromium, new art decode+fingerprint stage 144.6 ms and prepare/upload total 390.1 ms in one run; these are not total startup timings and were collected under concurrent tests. Native base64 decoder chosen opportunistically; no comparative startup benchmark established.

## Qualification
- Six complete inherited gameplay suites: frozen 2.0 RC1, 3.0 phases 02–05, and 3.0 RC1, 264/264 checks. These use the existing mock-GL simulation harness; full historical 2.0 variant suite not rerun here.
- Six actual Chromium SwiftShader 960x600 camera captures (start, harbor, facade, checkpoint, slide gate and wall-run), 4x MSAA/HDR; all pixel-identical to matched Phase 05 captures from checksum-verified archive. No observed page or GL errors, no network requests. Actual low-quality live controls: pointer lock, keyboard sprint, pause timer, restart, checkpoint reset, forced disabled art (all 899742 RC1 native vertices restored) passed. Two initial concurrent live-test failures (checkbox action timeout and fixed 650ms movement sample under load) preserved in logs; final isolated test waited for observable movement and passed. No gameplay change to fix test scheduling.
- Eight actual browser fault/compatibility scenarios passed: same-length texture corruption, same-length mesh corruption, simulated texture allocation failure after two allocations, simulated buffer allocation failure after two allocations, real invalid shader compile, simulated index upload failure, forced old base64 decoder, persisted/nonpersisted pagehide. Five art-startup failure cases restored original native scenery; injected index failure retained art via unindexed native rendering. Instrumented art handles released on failure; persisted pagehide preserves them, nonpersisted releases them. No observed GL/page errors after recovery. Not exhaustive GPU/context failure testing.
- Three controlled storage-adapter scenarios passed. Existing record/settings seed read by new build, actual finish() and settings handler wrote same keys, updated values read by frozen RC1; denied storage displayed warning and game rendered. Finish test explicitly sets completed-run state via test instrumentation, not a separate live full playthrough. Actual file and HTTP navigation both returned ERR_BLOCKED_BY_ADMINISTRATOR; actual persistent browser-origin storage and real served startup unqualified. Keep builds at a stable served origin for reliable record continuity; different file URLs may have separate storage.
- All six added code/test blob hashes matched actual local sources. Original 110 Phase 05 archive members preserved byte-for-byte, with new checksum register for cumulative archive. Native candidate requires only desktop browser; complete source/evidence archive contains pinned inputs. No paid resources, CI or production deployment.

## Reproduce
Use complete cumulative archive; Node >=22, Python standard library (release generator/audit), Chromium and Python Playwright for browser tests. In extracted directory:

    python release-r6.py
    node capture.cjs skyline3-rc1.html
    python verify-r6.py
    cp skyline3-rc1.html reg/skyline-v11.html
    (cd reg && node regression-v11.cjs)
    xvfb-run -a python release-browser.py
    xvfb-run -a python release-controls.py
    xvfb-run -a python release-recovery.py
    xvfb-run -a python release-records.py

Large binary assets and generated builds archived, not committed. Visual quality is frozen at Phase 05, not a new premium art remaster. Hardware performance, served-origin persistence, broader device/browser acceptance, exhaustive GPU failure recovery and formal production promotion remain outstanding.
