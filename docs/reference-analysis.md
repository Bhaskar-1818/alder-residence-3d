# Reference analysis — what the videos do, and how The Alder answers it

Sources: 48 frames extracted from the reference videos in `reference/frames/` (contact sheet: `reference/frames_contact.jpg`), the measured plan in `../floorplan-3d/reference/floor-plan.jpg`, and `../floorplan-3d/build/design.json`.

## 1. What is in the reference set

| Clip group | Frames | What it shows |
|---|---|---|
| `v1_00` – `v1_29` | 30 | Vertical "FLOOR PLANS ARE DEAD" promo for **Burj Al Waha / The Sky Diwan** by Omnya Lab. This is the main visual reference: a dusk hero shot, a dollhouse cutaway, a 180° room viewer and a dusk-to-night time slider. |
| `v2_01` – `v2_36` | 6 | Talking-head creator clip about AI floor-plan to 3D jobs. The useful part is the annotated Blender viewport inset ("Wall paint / Lights / Furniture") and the framing that every room gets a realistic view. |
| `v5_01` – `v5_50`, `v6_*` | 12 | "Real Estate Floormap into 3D House Tour" cost/time breakdown. A browser walkthrough with floor tabs, a "Play house tour" button and interior photos. Context only, not a visual target. |

## 2. Breakdown of the Burj Al Waha reference

### 2.1 Hero frame (`v1_00`, `v1_01`, `v1_27`, `v1_28`)
- One centred, symmetrical composition of the building on a dark, lush site at golden hour.
- Sky is a smooth warm-to-cool vertical gradient (peach at the horizon, dusty blue above), with soft pink clouds; there is no hard horizon line because trees and city haze hide it.
- Foreground is darker than the building; the facade reads bright and warm, with many small glowing window pools.
- UI floats over the image: small letter-spaced project name top-left, a dark glass pill navigation at top-centre, a solid white "Book a viewing" pill top-right, tiny credit bottom-right.

### 2.2 Cutaway / dollhouse (`v1_03`, `v1_04`, `v1_10` – `v1_18`, `v1_21`, `v1_22`)
- The roof is removed. Walls are cut at a readable height, rooms are seen from a raised three-quarter angle.
- Lighting is the star: each room is a separate pool of warm light; lampshades, cove strips and table lamps bloom softly; unlit rooms fall back into cool dusk shadow.
- Numbered circular hotspots sit over each room (01, 02, 03 ...). Clicking one opens the room.
- A rounded glass time slider sits bottom-centre with sun and moon icons, a warm gradient track and a time pill ("9:10 PM", "5:15 PM").
- A floor selector sits top-right ("Choose a floor").
- The whole scene is graded: low-contrast shadows, lifted warm mid-tones, gentle vignette.

### 2.3 Room view (`v1_05` – `v1_09`, `v1_19`, `v1_20`, `v1_23`, `v1_24`)
- A dark glass card frames a wide interior still.
- Top-left inside the frame: a circular dial with a degree readout — "58° OF 180° LIVE VIEW". Dragging rotates the view and the dial fills.
- Bottom-left: project line, then room name in a warm serif with the descriptor in italic ("Living room · Golf & Burj view").
- Bottom-right: white "Book a viewing" pill.
- Interiors read rich: dark timber joinery, cream bouclé, sculptural pendant clusters, sheer curtains, warm floor lamps, big windows to a hazy skyline.

### 2.4 Gallery / transition language
- Very few, very large type. One serif display face with italic accents, one geometric sans for labels in wide tracking.
- Everything else is a pill or a hairline. Motion is a slow camera glide, never a hard cut.

## 3. How The Alder translates it

The subject is different — a single-storey three-bedroom garden house from a measured plan, not a high-rise — so the reference grammar is ported, not copied.

| Reference device | The Alder implementation |
|---|---|
| Dusk hero, warm horizon, dark foreground | Procedural sunset sky shader (`lighting.js`) with layered cloud noise, sun disc, horizon haze, stars after dusk. Matching PMREM environment generates IBL per mood. Fog blends the lawn edge into the horizon. |
| Centred hero + floating UI | Exterior view with the same top-left brand, dark glass pill nav (Exterior / Interior / Plan / Rooms), white booking pill, and a serif hero headline over a darkened left third. |
| Roof-off cutaway | `Interior` tab switches to dollhouse views (South / West / North / Top), ceiling hidden, window fill lights and practical light pools on. |
| Numbered hotspots | Each room has a numbered button projected from its plan position; hovering opens the glass info card with room number, name, blurb and "Click to step inside". |
| Time-of-day slider | Bottom-centre glass pill with sun/moon icons, range 6:30 AM – 11:30 PM, gradient track, live time pill. Drives sky, sun angle, environment, lamp level and exposure. |
| 180° room card | Opening a room flies the camera inside and shows the glass room card with circular dial, live degree readout, room number/name/description and Book a viewing. Drag looks left/right up to ±83°. |
| Floor selector | Exterior chips (Golden hour / Courtyard / Rear garden) and cutaway chips (South / West / North / Top). |
| Gallery | `Rooms` opens a full-screen grid of stills captured from the live model; clicking one steps into that room. |
| Booking | Working "Book a viewing" modal with name, email, date, time and note; validates and confirms locally without sending data anywhere. |

## 4. Visual rules adopted

1. **Warm dusk is the default, not a bonus.** Default time is 7:00 PM. Sky, practical lights and exposure are tuned for that hour first.
2. **Contrast is created with light, not outlines.** Warm lamps against cool ambient; long low sun shadows outside; dark timber against cream plaster inside.
3. **Materials must be readable.** Stucco, oak, walnut, marble, bouclé and linen all use CC0 Poly Haven PBR sets; exterior walls use a coarser tiling so the stucco grain reads at house scale, with cedar batten screens breaking up the render.
4. **Planting carries the exterior.** Trees and hedges are built from painted leaf-cluster cards, not faceted blobs, so the garden frames the house softly.
5. **The interface stays quiet.** Tiny letter-spaced labels, serif display type, one warm accent, plenty of glass and shadow.

## 5. What the references do not provide

- The Burj Al Waha video is a high-rise in Dubai; none of its geometry applies. All rooms, walls, windows and doors come from `floor-plan.jpg` via `design.json`.
- No photogrammetry or interior photographs of 12 Rosewood Lane exist. Furniture, finishes, planting and the garden are a coherent design proposal built to the plan, not a survey of a real property. The app labels itself a concept residence for that reason.
- The reference's photoreal stills were made in an offline renderer. In the browser, the same job is done with PBR, image-based lighting, shadow maps, bloom and an ACES grade; an offline path-tracer harness (`pt.html`) is included for stills but is far too slow to be the live view.
