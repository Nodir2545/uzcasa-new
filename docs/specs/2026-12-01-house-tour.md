# 3D studio: whole-house tour (dollhouse, fly-in, walk inside, share link)

Owner request (2026-12-01): "we don't have a view of the full house, the full inside of the house. We can
only see parts of it. Something more interactive: walk around inside, or see the insides from the outside."

Audience: older, non-technical Greater Boston homeowners choosing paint colors. Every control must be
obvious, large enough to tap, labelled in plain words, and work on a phone held in one hand.

## Starting point before the whole-house tour

- `lib/studio/catalog.ts` — 11 interior rooms with `bounds [x0, x1, z0, z1]` in metres in ONE shared
  plan (x -5..5, z -4..4; +z is the front door side), `doors [edge, centre, width]`, `windows [edge]`,
  `floor 1 | 2`. Edges: `n` = z0 (back), `s` = z1 (front), `w` = x0, `e` = x1. Plus the exterior
  `facade` (floor 0). Colours are keyed `room.part` (`colorKey`).
- `lib/studio/interior.ts` — builds ONE room on its own: slab, floor, only the two "back" walls
  (chosen from `roomAngle`), furniture, then recentres it at the origin.
- `lib/studio/exterior.ts` — a separate, smaller toy house (6 m × 4.5 m) that does NOT match the plan.
- `lib/studio/scene.ts` — one model per room id, shown one at a time; orbit camera
  (`angle, polar, radius, height`, looking at `(0, height, 0)`); turntable spin on the exterior; drag
  sideways to orbit (vertical drags are released so the page scrolls); arrow keys; IntersectionObserver
  pause; render-on-demand (`requestDraw`), shadows updated only when `shadowMap.needsUpdate` is set.
- `lib/studio/furniture.ts` — furniture already placed in plan coordinates. The stair (stair hall, x
  0.95..1.95, rises toward −z from z −0.42) is built for a storey height of **3.0 m** (13 risers of
  3.0/13). The upstairs hall floor (`hall2`) is L-shaped around the stair void x 0.9..2, z −3.1..−0.3.
- `components/studio/studio.tsx` (state + scene wiring), `studio-view.tsx` (markup, also the
  pre-load poster), `floor-plan.tsx` (SVG plan, click a room), `studio-loader.tsx` (lazy load).
- Reference code from the owner's earlier projects (read for technique, do not import):
  - `/Users/zukhriddin/Documents/HackathonProjects/AboveGround/frontend/src/components/game/TunnelView.ts`
    (fly-in camera ease, first-person touch look, double-tap walk, portrait FOV, pixel-ratio cap)
  - `/Users/zukhriddin/Documents/HackathonProjects/AboveGround/frontend/src/components/game/TunnelCutaway.ts`
  - `/Users/zukhriddin/Documents/HackathonProjects/HackPrinceton/typecast-strike/web/viewfinder-walk.js`
    (`measureRoom` 10 cm walk grid, `doorways`, `walkable`, `step` wall sliding, `drawMap` minimap)

## The idea

One house, built from the plan, that opens up like a doll's house:

| View | What the visitor sees |
|---|---|
| **Outside** (default, today's turntable) | The closed house, now built from the same plan: siding, windows exactly where the rooms have windows, front door at the entry, porch, roof, chimney, garden, yard sign. Slow turntable spin as today. |
| **Inside** (whole house) | The roof lifts off, the walls facing you drop low, and the upper floor rises a few metres so both floors are visible at once (an exploded dollhouse). Every room carries its own colors. Floating name tags over each room. Orbit 360°. |
| **Floor 1 / Floor 2** | Same, one floor: Floor 1 = upper floor lifted away; Floor 2 = upper floor in place, closed first floor underneath as its plinth. |
| **A room** (tap a room or its tag) | Camera flies to that room. The room's far walls stand at full height, everything else on that floor drops to a low cut, the other floor goes away. This replaces today's single-room view; color editing works exactly as now. Orbit 360°: as you turn, walls swap (the ones turning toward you drop, the ones turning away rise). |
| **Walk** | Drag to look and tap a surface or room on either plan to walk there. The floor switch on the mini plan supports trips via the stairs. |

Colors are live everywhere: change the kitchen walls and you see it in the dollhouse, the room and the walk.

## Geometry rules (stage 1)

New `lib/studio/plan.ts` (pure data/helpers, no three.js):
- `FOUNDATION = 0.45` (floor 1 level above the lawn), `STOREY = 3.0` (floor 1 level to floor 2 level,
  matches the stair), `WALL = 2.7`, `PLAN = { x0: -5, x1: 5, z0: -4, z1: 4 }`.
- `isPerimeter(room, edge)`, `edgeNormal(edge)` (n → (0,−1) in x/z, s → (0,1), w → (−1,0), e → (1,0)),
  `windowCentres(room, edge)` (the rule `interior.ts` uses today: 2 windows if the edge is longer than
  5 m, else 1, evenly spaced) — used by BOTH the interior linings and the exterior so they line up,
  `roomCentre(room)`, `roomAt(x, z, floor)` (point-in-bounds; hall2 uses its L-shape rectangles).

### Interior: `buildRoom(resources, room)` in `interior.ts`
Built in plan coordinates (no recentring), relative to its floor's level (y = 0 is that floor's surface):
- slab + floor finish exactly as today (hall2's three rectangles).
- **Four wall linings**, one per edge (not just two), each a `WallPiece` (see below): 0.1 m thick,
  inset inside the room like today, door openings cut from `room.doors`, baseboard trim, interior
  window assemblies (`windowCentres`) on perimeter edges. Two rooms sharing an edge each build their own
  lining, back to back, so each side shows its own room's wall color and trim.
- Furniture via `furnishRoom` as today.
- Batch the slab/floor/furniture with `resources.batch` like today. Batch each wall piece's two parts on
  their own (see WallPiece) — note `batch()` bakes `matrixWorld`, so batch a group while it and its
  parents are still at identity, before parenting/moving it.
- Ceiling: a `WALL`-high ceiling plane per room rectangle, `visible = false` (used in stage 2), with
  a fixed off-white finish and shadow casting in walk. The house batches the planes once per floor.
- `plan.ts` supplies the shared `roomAngle(room)` for the initial orbit and walk heading.

### Exterior: rewrite `exterior.ts` → `buildShell(resources, redraw)`
The same house, from the plan, about 10.3 m × 8.3 m:
- Stone foundation 0..FOUNDATION around the plan (slightly proud of the siding).
- **Siding per floor per side = 8 WallPieces** (floor 1: 3.0 m tall covering the floor-2 structure;
  floor 2: 2.7 m), 0.15 m thick just outside the plan bounds, `paint("facade","siding")` with the
  existing `boards` texture; corner boards and a band board between floors in trim color.
- Exterior window assemblies (dark glass, trim surround, sill, muntins — reuse today's `windowAt`
  look) at exactly the interior window positions of perimeter edges. Shutters on the front (s) side.
- Front door at the entry's `s` door (x 0.5, 1.05 wide): door panel (`facade.door` paint, the raised
  panels and brass knob from today), trim surround, porch (stone steps, columns, small porch roof in
  trim color). Put the porch in the floor-1 south siding piece so it drops with that wall.
- **Roof group**: side-gabled roof with the ridge along x (like today), eaves at the top of floor 2
  (FOUNDATION + STOREY + WALL), ~0.5 m overhang, pitch around 30°, fascia in trim color, gable
  triangles in siding at the east and west ends, chimney on the west side passing through the roof.
  `paint("facade","roof")` with the shingle texture.
- Garden: lawn (radius ≈ 17), front path from the porch toward the street, foundation shrubs (keep the
  porch steps clear), three trees well clear of the house, and the existing yard sign (keep the logo
  loading code) near the path. Scale today's composition up to the bigger house.
- The exterior colors (siding, trim, door, shutters, roof) still recolor live.

### WallPiece
```ts
interface WallPiece {
  group: Group;          // origin at the floor surface, so scale.y lowers the wall into the floor line
  upper: Group;          // child: glazing, window/door trims, door headers — hidden when lowered
  room: InteriorId | "shell";
  floor: 1 | 2;
  edge: Edge;
  perimeter: boolean;    // on the outside of the house (all siding pieces are)
  centre: { x: number; z: number };  // plan position, for camera-facing tests and stagger order
  height: number;        // full height (2.7 lining, 3.0 / 2.7 siding)
}
```
Lowering = animate `group.scale.y` from 1 to `cut / height`. `upper.visible = scale.y > 0.62`.

## Views and how each piece is set (stage 1)

```
type HouseView =
  | { kind: "outside" }
  | { kind: "house"; floor: "all" | 1 | 2 }
  | { kind: "room"; roomId: InteriorId };
```
"Faces the camera" = `dot(edgeNormal, normalize(cameraXZ − piece.centre)) > 0.15`, evaluated every
frame the camera moves, so walls swap as you orbit.

| | outside | house all | house 1 | house 2 | room (on floor F) |
|---|---|---|---|---|---|
| roof | on | lifted away | lifted away | lifted away | lifted away |
| floor 2 offset / visible | 0 / yes | +EXPLODE (≈3.2 m, tune so floor 1 reads) / yes | lifted up out of view, then `visible=false` | 0 / yes | F=1: lifted away; F=2: 0 |
| floor 1 | full | as below | as below | all pieces full (closed plinth) | F=2: all full (closed plinth) |
| siding / linings, perimeter, facing camera | full | cut 0.3 m | cut 0.3 | cut 0.3 (floor 2) | cut 0.3 |
| perimeter, facing away | full | full | full | full (floor 2) | selected room's linings: full; other linings and siding: 0.3 |
| interior partitions | full | 1.0 m (waist-height section, like an architect's model) | 1.0 | 1.0 (floor 2) | selected room's walls facing away: full; facing camera: 0.3; every other room: 0.3 |
| interiors | hidden once the roof is back and walls are up (perf) | visible | | | |
| room tags | hidden | all 11 | floor 1 | floor 2 | hidden |

## Motion (the site's motion language: confident, short, no bounce)

Write a tiny `lib/studio/motion.ts`: a cubic-bezier evaluator plus an interruptible channel
`{ from, to, start, duration, delay, ease }` that restarts from its current value when retargeted, and
reports whether anything is still moving. Curves:
- camera flights: `cubic-bezier(0.65, 0, 0.35, 1)` — 950 ms for view changes, 750 ms room → room,
  existing short ease for button turns. Take the short way round (as `setView` does today).
- walls dropping: `cubic-bezier(0.23, 1, 0.32, 1)` 420 ms, staggered nearest-to-camera first, 26 ms
  apart, total stagger capped at 260 ms. Walls rising: same curve, 520 ms.
- roof lift: `cubic-bezier(0.55, 0, 1, 0.45)` 520 ms, straight up 14 m then hidden. Roof return:
  `cubic-bezier(0.23, 1, 0.32, 1)` 650 ms.
- floor 2 explode / close / 12 m lift away: `cubic-bezier(0.65, 0, 0.35, 1)` 800 ms.
- Outside → Inside choreography: roof lifts first (0 ms), walls start dropping at 180 ms, floor 2
  starts rising at 240 ms, camera flies over 0–950 ms. On return to Outside, the camera begins pulling back, the upper floor starts descending 200 ms later, and the roof waits for the lifted floor to seat.
- Room tags fade/scale in (160 ms, ease-out, 18 ms stagger) only once the camera has arrived; they
  disappear at once when leaving.
- `prefers-reduced-motion: reduce`: every channel and the camera jump straight to the end state; tags
  appear without animation. (The scene already listens to the media query.)
- Shadows: set `shadowMap.needsUpdate` on frames where any piece/floor/roof moved (every other moving frame on all pointers, with one final update at rest).
- Render on demand as today: keep requesting frames only while a channel, the camera tween or the
  outside spin is active. Turntable spin stays outside-only.

Camera: generalise the pose to `{ angle, polar, radius, target: {x, y, z} }` (today `target =
(0, height, 0)`). Outside pose: like today but scaled for the larger house (radius ≈ 27, tune). Inside
poses: polar ≈ 0.95, framed so the whole (exploded) house fits at 16:10 and at a square phone canvas
(keep today's `radius * max(1, 1.3 / aspect)` idea). Room pose: target = room centre at that floor's
level + 1.08 m, today's radius formula and `roomAngle` start angle. Orbit is free 360° in every view.

## Input

- Keep everything that works today: horizontal drag orbits, vertical drag releases so the page scrolls
  (`touch-pan-y` on the canvas), arrow keys turn 15°, Turn left / Turn right buttons.
- **Tap** (pointer up within 450 ms and under 6 px of movement on fine pointers or 12 px on coarse pointers) → raycast against visible meshes → if the
  hit is inside a room on a visible floor (`roomAt`), call `options.onPick(roomId)`. Tapping the closed
  house in the outside view calls `options.onPick("inside")`.
- Desktop hover (mouse only, raycast at most once per frame): the room under the pointer marks its tag
  `data-hover` and the canvas cursor becomes a pointer.

## Scene API (`scene.ts`)
```ts
interface StudioScene {
  setView(view: HouseView): void;
  setColor(part: Part, hex: string, roomId?: RoomId): void;   // unchanged
  rotateBy(degrees: number): void;                            // unchanged
  attachTags(tags: Partial<Record<InteriorId, HTMLElement>>): void; // scene positions them each moving frame
  attachMap(floor: Floor, marker: SVGGElement | null, mini?: boolean): void;
  walkToRoom(id: InteriorId): void;
  stairs(): void;
  stepForward(): void;
  restore(design: Design): void;
  getState(): Design;
  dispose(): void;
}
```
React supplies control elements for tag layout and callbacks for picking, walk activity, room changes and context recovery.

Tags: the scene writes `transform: translate(x px, y px)` (projected room centre at floor + 0.9 m)
plus `data-shown` on each tag element; hide tags whose floor is hidden, whose point is behind the camera
or outside the canvas, and (greedy, in a stable priority order) any tag overlapping an already placed
one. Build everything (shell + 11 rooms) once; build the interiors in an idle callback after the first
outside frame so the first paint stays fast and "Inside" is instant. Dispose everything as today.

## UI (React)

`studio.tsx` state becomes: `roomId: RoomId` (the room whose colors the panel edits, as today) and
`overview: null | "all" | 1 | 2`. Scene view: `roomId === "facade"` → outside; else `overview` set →
house; else room. Picking a tag, a room in the floor plan, a room in the select, or tapping a room in
3D → room view of that room (overview = null). `onPick("inside")` → overview "all".

`studio-view.tsx` additions (model mode only; poster/fallback keep today's markup heights):
1. **View switch** on the top edge of the 3D view: a segmented control, `role="group"`
   `aria-label="View"`, four `aria-pressed` buttons — **Outside · Inside · Floor 1 · Floor 2** — paper
   background, 2 px ink border, pressed = ink fill with paper text (the site's `chip` language), at
   least 44 px tall on touch, fits a 330 px wide phone canvas on one line. In a room view none is
   pressed; the card header shows the room name and a "Floor N" button takes you back.
2. **Room tags layer** over the canvas: one `<button>` per interior room (`planNames` text, aria-label
   "<Room name>, first floor/second floor"), absolutely positioned at 0,0 and moved by the scene,
   `visibility: hidden` unless `data-shown`, so hidden tags are out of the tab order and the
   accessibility tree. Style: small thermal-label tag — paper, 2 px ink border, bold 14–15 px ink text,
   with a short ink stem to a dot marking the room. Styles go in `app/globals.css` in a new
   `/* 3D house tags */` block using the existing tokens (`--color-ink`, `--color-paper`, `--ease-out`).
3. In the Inside / Floor views the controls panel shows: the room select (unchanged), a one-line
   instruction "Tap a room to paint it.", the whole-home schemes (apply to all 11 rooms — visible at
   once in the dollhouse), and the quote button "Get a quote for the inside" (prefill lists each
   room's wall color). Part and color pickers show again as soon as a room is chosen.
4. The canvas `aria-label` describes the current view ("3D model: the inside of the whole house, both
   floors. Tap a room to paint it."), and the live region announces view changes.
5. Phones: keep today's sticky 46svh card, round turn buttons, and vertical page scroll on the canvas.

## Walk and room-view implementation

“Walk inside”, the room selector and both floor plans share one composed destination per room. The eye is 1.6 m above the floor. Its starting yaw matches the room orbit and its pitch is −0.2 radians. On compact canvases (aspect ≤ 1.15), the target shifts 0.5 m away from its nearest wall before snapping, and the heading turns up to 10° toward the room centre. The usual position starts at the room centre and moves toward the orbit camera by the smaller of 1.6 m and 30% of the room diagonal. The navigation grid resolves that point to a reachable cell. The kitchen, stair hall and closet use explicit offsets to clear foreground furniture.

The 1100 ms entry flight moves above the eye position for the first 55% of its path, then descends vertically from 0.55 m above the wall top. The camera continuously looks at a point interpolated between the orbit target and a point 2 m in front of the eye. The departing and arriving camera share this path on exit. The near plane moves to 0.05 m for the crossing. The overhead floor stays clear on downstairs flights. Neighbouring tall furniture returns when the eye is inside and the walls start rising. At 85% entry blend the ceilings appear and the garden hides. On the first exit frame the garden returns, the shadows refresh and the ceilings hide. Exit walls use the destination orbit position to determine which sides stay cut away. Walk uses a 70° field of view, widening to 78° in portrait.

The hemisphere brightens from 1.65 to 2.6 and its lower hemisphere blends to warm off-white. The sun drops to 0.9. Two unshadowed directional fills separate perpendicular painted walls under either floor’s ceiling. The second fill stays in the light list at zero intensity in orbit. Ceiling paint is independent of trim and ceilings cast shadows. Walk glazing uses neutral 0xdfe9ee emission at intensity 0.30. Kitchen quartz roughness is 0.50. On exit, the light intensities, fill direction and hemisphere ground color follow the square of the remaining walk blend.

Walk navigation uses eight-connected 10 cm cells, 25 cm body clearance, door gaps and the furnished room bounds. The stair endpoints are (1.3, −0.1) and (1.5, −3.5). Taps fire on release. A tap on an upright surface resolves to the nearest reachable floor cell 1.0 m toward the camera, constrained to the hit room. The ring marks the resulting destination. Routes cruise at 2.1 m/s with more than 5 m remaining and 1.5 m/s for shorter distances, with a 7 m/s² speed ramp. Distance includes the stair incline and flat landings. Multi-room trips display and announce “Walking to <room>…” on departure. The pill clears on arrival or interruption. A 180°/s pivot can hold translation for up to 600 ms. The final 0.6 m blends toward the room heading and any remaining rotation eases from rest over the greater of 0.5 s and the shortest yaw difference divided by 2.6 rad/s. Keyboard movement uses 1.4 m/s. Reduced motion resolves routes and view changes immediately.

The walk HUD includes Done walking and a two-floor mini plan with a live dot and view cone. The map is 132 px wide on phones and 170 px on desktop, with approximately 13 px room labels. Its 36 px floor tabs mark the occupied floor with a dot. The page plan uses the same marker and room routing. Walk turns ease through 30° in 320 ms. On phone and desktop, Step forward travels up to 1.5 m and slides along walls. A blocked step announces “Turn first” and nudges the button label for 110 ms when motion is enabled. The stair halls also offer Go upstairs or Go downstairs. The walk caption appears on entry and after eight idle seconds. The desktop footer reserves two rows and always provides a canvas description. On phones the orbit instructions appear in a bordered paper pill with 14 px bold type. Escape finishes walking from page controls outside text entry.

Room view hides tall furniture in neighbouring rooms at the start of the flight. Destination walls wait 250 ms on room-to-room flights. Phone tags have 14 px labels and at least 32 px hit areas. Tag placement tries each side and multiple alignments up to a 40 px leader. Collision checks keep labels clear of labels and leaders in both placement orders. A room with no fitting label stays tappable. Tags fade in after view flights and floor or roof motion and remain available during orbit wall swaps. Compact camera radii for Floor 1, Floor 2 and Inside use 25, 25.6 and 26.75 m divided by aspect, with minimum radii of 22.65, 24.6 and 26.75 m.

The idle pass builds interiors and navigation, compiles their materials and renders a shadow update offscreen. Animation time advances at most 50 ms per frame. Interrupted channels carry their sampled velocity. Animated wall scale has a 0.05 lower bound. Hover picking waits for motion to settle and excludes garden geometry. Antialiasing is enabled at both pointer sizes. Device pixel ratio is capped at 2 on coarse pointers and 1.5 on fine pointers.

Version 1 design fragments contain a version byte, a view byte and a signed 16-bit orbit angle. Walk adds a floor byte and four signed 16-bit position and angle fields. Positions use millimetres and angles use ten-thousandths of a radian. Changed paints follow as ascending key and swatch byte pairs. The codec owns the v1 room order, key order, palettes and defaults. Unknown paints use their v1 defaults and invalid views resolve to Outside. A fully repainted walk uses a 157-character fragment.

The share control uses the system share sheet when available and otherwise copies the link with 2.5 seconds of visible confirmation. On failure it selects a read-only URL. Quotes use the same fragment. A valid fragment applies on mount and on a same-page hash change. WebGL context loss recreates the canvas and restores the design once. A second loss opens the fallback color editor.

## Round-two verification

Chrome WebGL2 canvas readback used the default Chalk white wall swatch in the entry hall and upstairs hall. Each sample was raycast against the painted wall and its face normal. Ratios use median linear-sRGB relative luminance divided by swatch luminance.

| Walk sample | North | East | South | West | Ceiling sRGB |
|---|---:|---:|---:|---:|---|
| Entry hall | 0.799 | 0.908 | 0.790 | 0.726 | 248, 242, 232 |
| Upstairs hall | 0.799 | 0.901 | 0.790 | 0.724 | 247, 242, 232 |

At both 390 × 844 and 360 × 740, Inside shows eleven tags, Floor 1 shows six and Floor 2 shows five. Phone tag buttons measure 32 px high. At 320 px and 200% root text size, the four view choices fit in two rows. On a phone-sized viewport, the walk controls turned 30° and advanced 1.50 m on an unobstructed heading.

The comparison used the previous production studio and the revised React/Three studio in local Chrome pages, with a stationary mouse over the desktop canvas. The phone viewport emulated a coarse pointer and DPR 2. Times below are p95 gaps in milliseconds between submitted scene frames during the transition. They do not measure physical display presentation.

| Viewport | Inside before → after | Walk inside before → after | Done walking before → after | Outside before → after |
|---|---:|---:|---:|---:|
| 1440 × 900 | 35.8 → 36.5 | 36.6 → 37.4 | 35.9 → 36.2 | 35.1 → 38.8 |
| 390 × 844 | 36.3 → 37.1 | 37.0 → 37.5 | 36.9 → 35.2 | 38.0 → 37.6 |

Desktop time from click to a submitted camera displacement over 1 cm was 61.8 → 30.5 ms for Walk inside, 51.2 → 62.1 ms for Done walking and 48.2 → 27.2 ms for Outside. This run did not reproduce the review recording’s 340 ms delay or establish a general frame-rate gain.

## Final polish verification

Headless Chromium with software WebGL2 rendered all eleven furnished arrivals in a 390 × 844 viewport. The 346 × 342 canvas showed two painted walls, furniture or fixtures, and floor in every room. A 36 × 32 ray grid found no wall hit closer than 0.8 m in any arrival. The mini plan measured 132 px with 13.11 px rendered type. At 1280 and 1440 px viewport widths it measured 170 px with 12.93 px type. Outside, Inside, Stair hall and its walk view all measured 94 px at the desktop footer.

The table uses ray-identified painted-wall pixels and the median linear-sRGB luminance relative to Chalk white. Minimum adjacent-wall separation was 8.8% using the brighter wall as the denominator.

| Walk sample | North | East | South | West |
|---|---:|---:|---:|---:|
| Entry hall | 0.799 | 0.917 | 0.796 | 0.726 |
| Upstairs hall | 0.799 | 0.908 | 0.796 | 0.726 |

At simulated 60 Hz the kitchen entry revealed neighbouring tall furniture at 800 ms and hid the lawn at 833 ms (blend 0.852). The first exit frame restored the lawn. The kitchen south wall stayed at its 0.30 m cut height throughout the second half of the exit. Floor 2 seated at 1000 ms on return to Outside and the first sampled roof displacement followed at 1017 ms. All eleven phone labels fit at the resting Inside angle with zero stem-to-label crossings. A 90° phone orbit produced zero frames with all labels hidden. A 19 × 15 ray grid across five late kitchen descent frames measured a closest surface of 1.16 m on phone and 1.22 m on desktop.

At a 120 Hz navigation timestep, the entry-hall-to-primary-bedroom route settled an 88.24° yaw change in 0.60 s. The first settle frame averaged 6.23°/s. The furnished primary-to-kids route peaked at 2.10 m/s and took 12.21 s including door turns, stairs and arrival.

## Constraints
- No new dependencies; three 0.187 only. TypeScript strict, match the existing code style.
- Do not edit or commit: `.env*`, `next-env.d.ts`, `promo-video/`, `docs/promo-video/`,
  `public/images/crew/painter-cutout.webp`. Do not commit at all; the lead reviews and commits.
- Must pass: `npm run typecheck`, `npm test`, `npx next build`.
- The pre-load poster image (`components/studio/exterior-poster.webp`) will be re-rendered by the lead
  from the new model; leave it.
