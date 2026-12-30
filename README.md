# The Alder — Residence No. 3

An interactive, photoreal 3D real-estate tour of a single-storey three-bedroom garden residence, rebuilt in code from the measured floor plan in `../floorplan-3d/reference/floor-plan.jpg`. No Blender, no exported scene files: every wall, window, cabinet, lamp and tree is generated procedurally in Three.js at load time.

The visual language follows the "FLOOR PLANS ARE DEAD" reference videos (Burj Al Waha / Omnya Lab): a warm dusk hero, a roof-off dollhouse with numbered room hotspots, a dusk-to-night time slider, a 180° room viewer with a live angle dial, and a quiet serif-and-glass interface. See `docs/reference-analysis.md` for the frame-by-frame breakdown.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve the production build on http://localhost:4173
```

A WebGL2-capable browser with a dedicated or modern integrated GPU is strongly recommended. First load compiles shaders and builds the PMREM environment maps; it can take 30–90 seconds on low-power laptops. After that the scene renders on demand (only when the camera, time or mode changes).

## What you can do

- **Exterior** — orbit, zoom and pan the house at any hour from 6:30 AM to 11:30 PM. Quick chips jump to Golden hour, the Courtyard or the Rear garden. The hero landing uses a slow drift and hides the orbit controls until you drag.
- **Interior** — switches to the roof-off cutaway. Chips pick South, West, North or Top; numbered hotspots float over each room and show a glass preview card on hover.
- **Plan** — a true top-down view with room labels and hotspots.
- **Rooms / Gallery** — a full-screen grid of stills captured from the live model. Clicking a tile flies straight into that room.
- **Room view** — drag to look around up to ±83°. The circular dial fills with the live angle and degree readout. Closing the card returns to the cutaway.
- **Time slider** — bottom-centre control that continuously blends sky, sun elevation and warmth, image-based lighting, exposure, fog, practical lamps and stars.
- **Book a viewing** — a working modal with name, email, date, time and note validation and a local confirmation. Nothing is sent anywhere; there is no backend.
- Keyboard: `Esc` closes the room card, gallery or booking modal.

## How it is built

| Layer | Files | Notes |
|---|---|---|
| Boot & state machine | `src/main.js` | Modes `exterior / cutaway / plan / room`, camera tweening, OrbitControls or drag-look, hotspot projection, render-on-demand loop, `window.__actions` test hook. |
| Renderer | `src/viewer/stage.js` | WebGLRenderer (ACES tone mapping, PCF soft shadows), EffectComposer: RenderPass → UnrealBloomPass → custom warm/vignette GradeShader → OutputPass. |
| Cameras | `src/viewer/cameras.js` | Named views and per-room cameras in plan coordinates (x east, y north, converted to world X, Z = −y). |
| Procedural sky & light | `src/scene/lighting.js`, `src/scene/atmosphere.js` | Sky-dome shader (gradient, sun disc and scatter, fbm cloud bands, stars), five mood keyframes (day, golden, sunset, dusk, night) baked to PMREM cubemaps for IBL, directional sun with shadows, RectAreaLight window fills, a 14-light practical pool, fog, exposure. |
| Plan | `src/scene/plan.js` | Walls, rooms, openings, kitchen runs and room metadata derived from `design.json` (schema v1). |
| Shell | `src/scene/shell.js` | Walls split around openings, windows, doors, sliding glass, floors, ceilings, trims. |
| Interior | `src/scene/openplan.js`, `bedrooms.js`, `bathrooms.js`, `props.js` | U-shaped kitchen with island, dining for six, living room with slat TV wall, three bedrooms, two baths, laundry, walk-in closets, hall; lamps, furniture, art, mirrors, curtains, books, plants. |
| Exterior | `src/scene/exterior.js`, `foliage.js` | Lawn, plinth, render skins with cedar batten screens, roof and warm soffit, eave LED line, skylights, porch, deck and pergola, stepping-stone path, bollards, uplit garden, card-based trees, shrubs, hedges, flower beds and a horizon tree belt. |
| Materials | `src/scene/materials.js`, `src/scene/foliage.js` | 21 CC0 Poly Haven PBR texture sets (diffuse, normal, roughness, AO), procedural canvas artwork, painted leaf-cluster atlases. |
| Props | `src/scene/gltfprops.js`, `public/assets/models/` | Seven CC0 Poly Haven glTF models (calathea, anthurium, fern, two vases, picture frame, ceiling lamp) placed at specific plan coordinates. |
| UI | `src/app/ui.js`, `src/app/booking.js`, `src/ui-*.css` | Injected DOM overlay, hotspots, room card, gallery, booking modal, timeline. Fonts: Fraunces Variable (serif display) and Manrope Variable (UI sans), bundled locally via Fontsource (SIL OFL). |
| Merge pass | `src/scene/merge.js` | Static opaque meshes are merged per material inside each top-level group to keep draw calls low on laptop GPUs. |

### Coordinates

The plan uses metres with **x east** and **y north**. World space is `X = x`, `Y = up`, `Z = −y`. Every helper (`pbox`, `pcyl`, `plathe`, `rbox`) takes plan coordinates so scene code can be read side by side with the floor plan.

### Offline path tracer (experimental)

`pt.html` + `src/pt-test.js` drive `three-gpu-pathtracer` (WebGLPathTracer) with `three-mesh-bvh` and `xatlas-web`. It produces progressive path-traced frames, but the first sample compiles for several minutes on this machine (≈294 s, with one context loss that recovers) and later tiles are still slow. It is kept as a harness for future still renders; the shipped tour uses the rasteriser + composer above so it stays interactive. `tools/pt_test.py` drives it headlessly.

## Stills

13 high-resolution stills live in `renders/` (1600×1000 JPEG, captured from the live WebGL canvas). All 13 are copied to `public/renders/`; the in-app gallery shows the eight room stills:

| File | View |
|---|---|
| `hero-golden-hour.jpg` | Exterior at 7:03 PM, the landing hero |
| `exterior-day.jpg` | Exterior at midday |
| `exterior-night.jpg` | Exterior at 8:48 PM with lit windows and stars |
| `interior-cutaway.jpg` | Roof-off dollhouse from the south-east with hotspots |
| `floor-plan.jpg` | Top-down plan view |
| `room-living-room.jpg`, `room-dining.jpg`, `room-kitchen.jpg` | Open-plan rooms |
| `room-master-bedroom.jpg`, `room-bedroom-2.jpg`, `room-bedroom-3.jpg` | Bedrooms |
| `room-master-bath.jpg`, `room-bath.jpg` | Bathrooms |

## Tools

| Script | Purpose |
|---|---|
| `tools/shot.py` | Single headless Chrome screenshot with console capture and raw canvas export. |
| `tools/multishot.py` | Load the app once, run a JSON plan of `__actions` calls and save page + canvas captures for each step. Used to verify every mode and to produce gallery stills. Example plans: `tools/plan_survey3.json` and `tools/plan_finalcheck.json` (lighting sweeps), `tools/gallery_plan3.json` (final stills), `tools/plan_ui.json` (gallery, booking, slider and plan UI checks). |
| `tools/tex_sheet.py`, `tools/ph_models.py` | Build the texture contact sheet / fetch Poly Haven models. |
| `tools/pt_test.py` | Drive the path-tracer harness. |
| `audit/run-skillspector.ps1`, `audit/summarize_skillspector.py`, `audit/detail_skillspector.py` | Quarantine scan orchestration and report readers for NVIDIA SkillSpector. |

## Assets and licences

- **Textures and glTF props** — Poly Haven (https://polyhaven.com), all CC0, under `public/assets/textures/` and `public/assets/models/`. Six 2k HDRI files from an earlier lighting experiment remain in `public/assets/hdri/`; the shipped tour's sky and image-based lighting are now fully procedural (`lighting.js`), so the tour does not request them at runtime. Only the experimental path-tracer harness (`pt.html` / `src/pt-test.js`) still loads `evening_road_01_puresky_2k.hdr`.
- **Fonts** — Fraunces and Manrope via `@fontsource-variable/*` npm packages (SIL Open Font License 1.1).
- **Libraries** — three.js (MIT), three-gpu-pathtracer (MIT), three-mesh-bvh (MIT), xatlas-web (MIT), Vite (MIT).
- **Floor plan** — from the operator's `floorplan-3d` workspace; `build/design.json` is the measured source of truth for walls, openings, rooms and fixed joinery.

## Agent skills: quarantine and scan

Every downloaded 3D/floor-plan agent-skill repository sits untouched in `skills-quarantine/`. Nothing in that folder is imported, installed, executed, or copied into `src/`. Each clone was scanned with **NVIDIA SkillSpector v2.14.0** (`skillspector scan <dir> --no-llm --format json`), and the raw JSON reports are in `audit/skillspector/`. Full table, scores and a semantic review of the low-risk findings are in `docs/skills-audit.md`.

Short version: 16 repositories were quarantined and all 16 were scanned. Most CRITICAL/HIGH scores come from vendored libraries, excluded `.git/` files, CI scripts and documentation snippets, not from an actual payload. The lowest scores were `CloudAI-X/threejs-skills` (18, LOW), `joris-db/ha-3d-floorplan` (25, MEDIUM) and `drkhaledalrefay-coder/floorplan-to-3d-home` (49, MEDIUM). None of the 16 repositories was installed or executed; they were read as reference material only. See `docs/skills-audit.md` for every score and finding.

## Honest limits

- This is a **concept residence**. It is dimensionally faithful to the measured plan (room footprints, walls, window and door positions, kitchen runs) but no photographs, surveys or material schedules of the real property were supplied. Furniture, finishes, planting and the surrounding garden are a designed proposal.
- The stills in `public/renders/` are captured from the live WebGL scene, not offline path-traced photographs. They are tone-mapped real-time frames; the path tracer is available but too slow on this hardware to replace them.
- The booking form is front-end only.
- The house geometry slightly simplifies construction details (no services, no joinery internals, skylights are simplified boxes).
