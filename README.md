# SKYLINE 2.0 — Phase 02 candidate

A modular production foundation for the original first-person Mediterranean parkour game. Classic V11 remains the qualified gameplay and visual baseline. New Three.js rendering is opt-in and experimental, not the default.

## Run without downloading dependencies

Node 22.12+ is required for reconstruction; no dependencies or network access are needed for the Classic game or the Node regression tests.

```sh
npm run export:offline
npm test
npm run test:regression
npm run test:assets
```

Open `exports/skyline-classic.html` in a desktop browser. This reconstructs the exact original 5,691,776-byte file and checks its SHA-256 before writing it. The original source is stored in 22 ordered, byte-preserving chunks because the connected upload interface could not transfer the whole HTML at once. `.gitattributes` prevents newline conversion.

## Development preview

```sh
npm install
npm run dev
npm run build
```

The default Vite entry serves the untouched Classic. Add `?renderer=three` to try the experimental Three.js adapter. It receives the original mesh, moving objects and camera matrices, retains the Classic input/physics/HUD and automatically falls back to Classic on initialization or frame failure. This Phase 01 adapter does not yet reproduce the original atlas shader or water; it is not a visual upgrade. It temporarily retains both rendering contexts. Vite build and actual Three.js execution have not been verified because npm registry DNS is blocked in the execution environment. Dependencies are pinned, but no lockfile has been generated; install and qualify before treating the preview as production.

## Source ownership

- `classic/parts/`: immutable V11 source; SHA-256 `094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771`.
- `tools/prepare.mjs`: deterministic reconstruction, readable generated compatibility sections, and narrow rendering bridge injection. No movement or collision changes.
- `src/engine/`: TypeScript renderer contracts and mesh decoding.
- `src/rendering/`: experimental Three.js adapter.
- `src/assets/`, `assets/`: asset metadata, verification and original material maps/mesh definitions.
- `tests/`: dependency-free architecture tests, inherited gameplay solver and baselines, browser smoke script.
- `evidence/`: original logs/provenance, rerun results, and archive digest. The complete unmodified V11 qualification ZIP is included in the downloadable Phase 01 project package under `evidence/original/`, not duplicated in the repository.

## Scope and next phase

63 rooftops, 114 collision bodies, 3 ferries, existing records, five continuous regression routes and original controls remain frozen. No paid services, CI runners or deployment. The next phase should qualify the actual Three renderer and establish a single visually excellent district before replacing the remaining art. See `docs/phase01.md` for evidence and outstanding acceptance checks.

## Marina art preview (Phase 02)

Run `npm run export:offline` and open `exports/skyline-marina-preview.html` to try the localized art candidate without dependencies. With Vite, add `?district=marina` to the URL; optionally combine with `&renderer=three` for the still-unqualified experimental adapter. Classic remains the default. The new mesh source is checksum-catalogued. See [Phase 02 verification and limitations](docs/phase02.md). Do not treat this preview as a complete premium district or production renderer.

## Phase 02B GLB/PBR candidate

Run `npm run export:offline` to generate the original landmark GLB and the additional `exports/skyline-marina-pbr-preview.html` legacy WebGL preview. To try the experimental loader on a working Vite setup use `?district=marina-pbr&renderer=three`. This path has not yet been executed with real Three.js dependencies. See [Phase 02B evidence and qualification gate](docs/phase02b.md). Classic remains the default.

## Phase 03 optimization candidate

The dependency-free preparation step also generates the indexed lighthouse model (22.8% smaller). The experimental Three path uses this model; original geometry and legacy previews remain unchanged. See [Phase 03 evidence](docs/phase03.md) for numerical and WebGL comparison and unresolved production gates.

## Phase 04 environmental candidate

Run `npm run export:offline` to generate `exports/skyline-marina-environment.html`. On the Vite shell use `?district=marina-environment`. This is a separately selectable native WebGL lighting profile; the existing Three.js preview is unchanged and remains unqualified. See [Phase 04 evidence](docs/phase04.md).

## Phase 05 waterfront candidate

Run `npm run export:offline` to generate `exports/skyline-marina-harbor.html`. Use `?district=marina-harbor` in the Vite shell for the native WebGL preview. Selected scenery is replaced with the original harbor kit; gameplay and the prior rendering routes remain unchanged. See [Phase 05 verification and limitations](docs/phase05.md).

## Phase 06 surface-fidelity candidate

Run `npm run export:offline` to generate `exports/skyline-marina-surfaces.html`. Use `?district=marina-surfaces` in the Vite shell for the native WebGL preview. Original periodic texture atlases replace the prior maps without increasing raw payload or geometry; earlier previews and gameplay are preserved. See [Phase 06 results and limitations](docs/phase06.md).

## Phase 07 asset-first candidate

Run `npm run export:offline` to generate `exports/skyline-marina-assets.html` and the indexed waterfront mesh and texture package under `public/asset-first/`. On the Vite shell select `?district=marina-assets`. The native preview uses explicit material IDs; the exported asset package is not yet a runtime loader. See [Phase 07 verification and limitations](docs/phase07.md).

## Phase 08 runtime asset candidate

Run `npm run export:offline` to generate `exports/skyline-marina-runtime.html`. On the Vite shell select `?district=marina-runtime` for the external bundle route, with procedural and embedded-texture fallbacks. The native renderer now consumes exported meshes and uses indexed static drawing on WebGL2. See [Phase 08 evidence and limitations](docs/phase08.md).

## Phase 09 waterfront composition candidate

Run `npm run export:offline` to generate `exports/skyline-marina-premium.html` and the separate SKM1 pack under `public/premium/`. The Vite shell route `?district=marina-premium` uses embedded new assets and preserves the earlier Phase 08 external bundle route. See [Phase 09 evidence and limitations](docs/phase09.md).

## Phase 10 — Native release candidate

Run `npm run build:native` (Node >=22.12, no dependency installation) to prepare the complete native distribution in `native-dist/`. Open `native-dist/index.html` for RC 1 or `native-dist/classic.html` for the unchanged original. The Vite shell retains its previous default and routes; `?district=release` selects the RC. See [Phase 10 evidence and limitations](docs/phase10.md). No deployment is implied.
