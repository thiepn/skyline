SKYLINE XI / AURELIA — ARTISAN CITY
V11 MAX — architectural asset remaster, qualification record

PLAY
Open skyline-v11.html in a desktop browser with WebGL enabled. Single file, no server, installation, external assets or internet required. Existing storage keys and settings are unchanged. Browsers may isolate local-file storage by file/path.

BASELINE
Recovered the actual V10 source and archive. All ten SHA256SUMS-V10 entries passed; archived V10 HTML matched the delivered V10 byte-for-byte. V11 SHA256: 094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771.

ART DIRECTION
Original project-specific parametric mesh kit: extruded window jambs, segmented voussoirs, recessed-looking glazing, louvred shutters, molded cornices, balcony railings, canopies, gateway pilaster relief, visual foundations, tapered branch meshes and clustered foliage, lighthouse lantern gallery and finial, basilica and citadel dome ribs, villa arcade and pergola, fortress cornices. The mesh code is embedded in HTML. Detail selectively applied to upper and nearby façades; distant simplified windows and cypresses retained. No new gameplay collision bodies or gameplay RNG calls. Original V10 maps retained exactly; static shadows and postprocessing retained. Slightly stronger contrast and more transparent distance haze. No new shader passes.

QUALIFICATION
regression-v11.log: 44 pass, zero failures, including all five course trajectories and 14,536 collision-index checks. The old 450k geometry limit was explicitly relaxed for the art remaster; new conservative ceiling 900k, actual 836,841 vertices. This is a geometry-only ceiling, not a hardware-performance guarantee.
differential-v11.log: exact V10 routes, branches, terraces, mastery and expansion arrays, landmark and flow definitions, and all 114 solid bodies; exact 63 rooftops and unchanged world RNG. Finite, triangle-aligned mesh coordinates/colors.
assets-v11.log: exact main route definition, broad phase index, audio/save/input, movement/course source blocks; unchanged material atlas bytes and periodic gutters; no external script/link/fetch dependency; original new mesh kit embedded.
quality-v11.log: eight views, WebGL2 RGBA16F and MSAA rendering, forced WebGL1 RGBA8 fallback; no observed errors or requests. Six synchronized frame samples per preset, two warmups, 960 x 600 viewport, Chromium ANGLE SwiftShader software renderer. V10 vs V11 median ms: High 1000.80 vs 1229.50 (+22.9%), Balanced 535.25 vs 555.30 (+3.7%), Fast 266.10 vs 312.90 (+17.6%). No performance gain demonstrated; software benchmark not representative of hardware FPS. Static vertex buffer at nine float32 attributes per vertex: 16,133,688 to 30,126,276 bytes. Shadow map 4096² unchanged.
compare-v11.log: five matching camera positions on both builds, HUD hidden; no observed errors or requests. Actual rendered images, not concept art.
audit-v11.log: 18 pass, zero failures (injected legacy storage, keyboard and pause behavior, short viewport, context loss, settings redraw and storage denial).
live-v11.log: pointer lock, keyboard movement, pause/resume, preserved paused timer, audio engine running with ambient and wind layers; zero observed errors or requests.
local-v11.log: direct file:// navigation blocked by administrator. Genuine local-file persistence was NOT verified.

REPRODUCE (free local tools)
Extract into a writable directory and run commands there. Python 3 + NumPy + Pillow; Node.js; Chromium + Python Playwright; Xvfb on headless Linux. Use CHROMIUM_PATH to override /usr/bin/chromium. Tests use controlled HTML insertion and ANGLE SwiftShader.
sha256sum -c SHA256SUMS-V11.txt
python upgrade-v11.py
python validate-assets-v11.py
node regression-v11.cjs
node differential-v11.cjs
xvfb-run -a python quality-v11.py
xvfb-run -a python compare-v11.py
xvfb-run -a python audit-v11.py
xvfb-run -a python live-v11.py
xvfb-run -a python local-v11.py
python make-previews-v11.py (writes galleries under /mnt/data; adjust if needed)

LIMITATIONS
Improved geometry and composition, but remains stylized procedural architecture rather than imported artist-sculpted or photogrammetric assets. No baked lightmaps, real scene water reflections, true global illumination or complete visual reconstruction. No new texture maps (existing original V10 maps retained); no third-party content. Some faceted foliage, repeated architectural massing, edge/shadow aliasing and visible flat surfaces remain. Ornament is visual-only and may protrude slightly from original collision surfaces. No human playtest, hardware-accelerated benchmarks or cross-browser/physical-device certification. Direct file navigation was blocked by the test environment; genuine local-file persistence remains unverified. Scope deliberately preserves original routes and collision geometry.
