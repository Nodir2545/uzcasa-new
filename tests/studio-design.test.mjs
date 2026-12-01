import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import {
  initialColors,
  interiors,
  rooms,
  colorKey,
  swatchesFor,
  schemeColors,
  interiorSchemes,
} from "../lib/studio/catalog.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/lib/studio/") && /^\.\/\w+$/.test(specifier))
      return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { encodeDesign, decodeDesign } = await import("../lib/studio/design-link.ts");
const { createNavigation, entryPoint } = await import("../lib/studio/navigation.ts");
const { createWalker } = await import("../lib/studio/walk.ts");
const { roomAt } = await import("../lib/studio/plan.ts");

test("version one default exterior has a stable link and no paint records", () => {
  const state = { view: { kind: "outside" }, angle: 0.5, colors: initialColors() };
  assert.equal(encodeDesign(state), "#view=AQATiA");
  assert.deepEqual(decodeDesign("#view=AQATiA"), state);
});

test("every view, every repaint and scheme-only finishes round-trip", () => {
  const colors = initialColors();
  for (const r of rooms)
    for (const p of r.parts) {
      const key = colorKey(r.id, p);
      colors[key] = swatchesFor(p).find((s) => s.hex !== colors[key]).hex;
    }
  const views = [{ kind: "outside" }, ...["all", 1, 2].map((floor) => ({ kind: "house", floor }))];
  for (const room of interiors) for (const kind of ["room", "walk"]) views.push({ kind, roomId: room.id });
  for (const view of views) {
    const state = { colors, angle: -2.75, view };
    if (view.kind === "walk") {
      const { x, z, floor } = entryPoint(interiors.find((r) => r.id === view.roomId));
      state.walk = { x: +x.toFixed(3), z: +z.toFixed(3), floor, yaw: 1.2, pitch: -0.6 };
    }
    const hash = encodeDesign(state);
    assert.ok(("https://uzcasa.com/studio" + hash).length < 230);
    assert.deepEqual(decodeDesign(hash), state);
  }
  for (const scheme of interiorSchemes) {
    const state = {
      colors: { ...initialColors(), ...schemeColors(scheme, false) },
      view: { kind: "house", floor: "all" },
      angle: 0,
    };
    assert.deepEqual(decodeDesign(encodeDesign(state)), state);
  }
});

test("sharing an orbit after multiple turns produces a canonical link", () => {
  for (const angle of [-Math.PI, Math.PI, Math.PI * 19, -Math.PI * 40.1]) {
    const hash = encodeDesign({ view: { kind: "outside" }, angle, colors: initialColors() });
    assert.equal(encodeDesign(decodeDesign(hash)), hash);
  }
});

test("malformed links are rejected as a whole", () => {
  const raw = (bytes) => "#view=" + Buffer.from(bytes).toString("base64url");
  const hall = [1, 15, 0, 0, 1, 0, 0, 0, 100, 0, 0, 0, 0];
  assert.ok(decodeDesign(raw(hall)));
  const corrupted = (at, value) => hall.map((v, i) => (i === at ? value : v));
  for (const hash of [
    "",
    "#other=AAAAAA",
    "#view=AAAA=A",
    "#view=AQATiB",
    "#view=!",
    "#view=" + "a".repeat(201),
    ...[
      [2, 0, 0, 0],
      [1, 30, 0, 0],
      [1, 0, 127, 0],
      [1, 0, 0, 0, 2],
      [1, 0, 0, 0, 255, 0],
      [1, 0, 0, 0, 0, 255],
      [1, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 2, 0, 2],
      [1, 0, 0, 0, 2, 2, 1, 2],
      hall.slice(0, -1),
      corrupted(4, 2),
      corrupted(4, 0),
      corrupted(5, 100),
      corrupted(7, 127),
      corrupted(9, 127),
      corrupted(11, 25),
      corrupted(1, 16),
    ].map(raw),
  ])
    assert.equal(decodeDesign(hash), undefined, hash);
});

test("paths keep body clearance through doors, around obstacles and across the stair edge", () => {
  const nav = createNavigation([{ floor: 1, left: -4, right: -2, back: 1, front: 2 }]);
  const start = { x: -1.6, z: 2, floor: 1 },
    goal = { x: -4, z: 1.5, floor: 1 };
  const detour = nav.path(start, goal);
  assert.ok(detour.length > 1);
  assert.deepEqual(detour.at(-1), nav.snap(goal));
  assert.ok(!nav.clear(start, goal));
  assert.ok(!nav.clear({ x: 0.5, z: 3.5, floor: 1 }, { x: 0.5, z: 4, floor: 1 }));
  for (const room of interiors) {
    const path = nav.path(start, entryPoint(room), room.id);
    const end = path.at(-1);
    assert.equal(roomAt(end.x, end.z, end.floor), room.id);
    let stairs = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      if (a.floor === b.floor) assert.ok(nav.clear(a, b));
      else {
        assert.deepEqual([a, b], [nav.foot, nav.top]);
        stairs++;
      }
    }
    assert.equal(stairs, room.floor - 1);
  }
});

test("walking and sharing mid-stair preserve eye height, with instant reduced-motion travel", () => {
  const walker = createWalker([]);
  walker.enter("stair");
  walker.stairs(false);
  for (let frame = 0; frame < 110; frame++) walker.advance(1 / 60, false, false);
  assert.ok(walker.eye > 2.05 && walker.eye < 5.05);
  const shared = decodeDesign(
    encodeDesign({ view: { kind: "walk", roomId: walker.room }, walk: walker.pose, angle: 0, colors: initialColors() }),
  );
  const other = createWalker([]);
  other.enter(shared.view.roomId, shared.walk);
  assert.ok(Math.abs(other.eye - walker.eye) < 0.002);
  other.roomTarget("closet", true);
  assert.equal(other.room, "closet");
  assert.equal(other.active, false);
  other.roomTarget("kitchen", true);
  assert.equal(other.room, "kitchen");
});

test("historical fully repainted v1 link keeps all fifty finishes", () => {
  const design = decodeDesign("#view=AQMTiAAAAQECAAMABAEFAAYBBwAIAQkACgALAAwBDQEOAA8BEAARARIAEwAUABUBFgEXABgAGQEaARsAHAEdAB4AHwAgASEBIgEjACQAJQAmAScAKAEpASoAKwAsAS0ALgAvATAAMQE");
  assert.deepEqual(design.view, { kind: "house", floor: 2 });
  assert.deepEqual(design.colors, {
    "facade.siding": "#fbfaf5",
    "facade.trim": "#f2efe6",
    "facade.door": "#fbfaf5",
    "facade.shutters": "#fbfaf5",
    "facade.roof": "#2a2b2d",
    "hall.walls": "#fbfaf5",
    "hall.trim": "#f2efe6",
    "hall.door": "#fbfaf5",
    "hall.floor": "#b07f4f",
    "living.walls": "#fbfaf5",
    "living.sofa": "#fbfaf5",
    "living.chair": "#fbfaf5",
    "living.trim": "#f2efe6",
    "living.floor": "#b07f4f",
    "kitchen.walls": "#fbfaf5",
    "kitchen.cabinets": "#f2efe6",
    "kitchen.island": "#fbfaf5",
    "kitchen.floor": "#b07f4f",
    "primary.walls": "#fbfaf5",
    "primary.bed": "#fbfaf5",
    "primary.dresser": "#fbfaf5",
    "primary.trim": "#f2efe6",
    "primary.floor": "#b07f4f",
    "stair.walls": "#fbfaf5",
    "stair.stairs": "#fbfaf5",
    "stair.railing": "#f2efe6",
    "stair.floor": "#b07f4f",
    "bath.walls": "#fbfaf5",
    "bath.tile": "#d9d6cf",
    "bath.vanity": "#fbfaf5",
    "bath.tilefloor": "#f4f3ef",
    "hall2.walls": "#fbfaf5",
    "hall2.railing": "#f2efe6",
    "hall2.trim": "#f2efe6",
    "hall2.floor": "#b07f4f",
    "kids.walls": "#fbfaf5",
    "kids.bed": "#fbfaf5",
    "kids.dresser": "#fbfaf5",
    "kids.floor": "#b07f4f",
    "closet.walls": "#fbfaf5",
    "closet.closet": "#f2efe6",
    "closet.floor": "#b07f4f",
    "bath2.walls": "#fbfaf5",
    "bath2.tile": "#f4f3ef",
    "bath2.vanity": "#f2efe6",
    "bath2.tilefloor": "#f4f3ef",
    "play.walls": "#fbfaf5",
    "play.desk": "#f2efe6",
    "play.shelves": "#fbfaf5",
    "play.floor": "#b07f4f"
  });
});

test("invalid view and paint inputs still produce a decodable v1 link", () => {
  for (const view of [{ kind: "walk", roomId: "kids" }, { kind: "house", floor: 3 }, { kind: "bogus" }]) {
    const state = decodeDesign(encodeDesign({ view, angle: 0, colors: { "kids.walls": "#123456" } }));
    assert.deepEqual(state.view, { kind: "outside" });
    assert.deepEqual(state.colors, initialColors());
  }
});

test("all furnished rooms have reachable walk poses and forward-only routes", async () => {
  const { ModelResources } = await import("../lib/studio/model.ts");
  const { buildRoom } = await import("../lib/studio/interior.ts");
  const { Texture } = await import("three");
  const resources = new ModelResources(initialColors());
  // Geometry and instancing are real. Stub the canvas-backed paint textures in Node.
  resources.texture = () => new Texture();
  try {
    const footprints = interiors.flatMap(room => buildRoom(resources, room).footprints);
    const walker = createWalker(footprints);
    const nav = createNavigation(footprints);
    for (const room of interiors) {
      walker.enter(room.id);
      const entry = { ...walker.pose };
      assert.equal(entry.pitch, -0.2);
      assert.equal(walker.room, room.id);
      assert.ok(nav.clear(entry, entry));
      walker.enter(room.floor === 1 ? "play" : "living");
      walker.roomTarget(room.id, false);
      for (let frame = 0; walker.active && frame < 4000; frame++) {
        const { x, z } = walker.pose;
        const eye = walker.eye;
        walker.advance(1 / 60, false, false);
        const dx = walker.pose.x - x, dz = walker.pose.z - z;
        assert.ok(Math.hypot(dx, dz, walker.eye - eye) * 60 <= 2.1 + 1e-6);
        const forward = -dx * Math.sin(walker.pose.yaw) - dz * Math.cos(walker.pose.yaw);
        assert.ok(forward >= -1e-7, `backward travel approaching ${room.id}`);
      }
      assert.equal(walker.active, false);
      assert.equal(walker.room, room.id);
      assert.equal(walker.pose.x, entry.x);
      assert.equal(walker.pose.z, entry.z);
      assert.ok(Math.abs(Math.sin((walker.pose.yaw - entry.yaw) / 2)) < 1e-7);
      assert.equal(walker.pose.pitch, entry.pitch);
    }
  } finally {
    resources.dispose();
  }
});

test("a target directly behind the eye starts with a bounded stationary pivot", () => {
  const walker = createWalker([]);
  walker.enter("hall", { x: 0.5, z: 1, floor: 1, yaw: 0, pitch: -0.2 });
  walker.moveTo({ x: 0.5, z: 2.5, floor: 1 }, false);
  const dt = 1 / 60;
  let pivotFrames = 0;
  for (let i = 0; i < 180 && walker.active; i++) {
    const { x, z, yaw } = walker.pose;
    walker.advance(dt, false, false);
    const rotation = Math.abs(walker.pose.yaw - yaw);
    assert.ok(rotation <= Math.PI * dt + 1e-8);
    if (rotation > 0 && walker.pose.z === 1) pivotFrames++;
    const forward = -(walker.pose.x - x) * Math.sin(walker.pose.yaw) - (walker.pose.z - z) * Math.cos(walker.pose.yaw);
    assert.ok(forward >= -1e-8);
  }
  assert.ok(pivotFrames > 0 && pivotFrames * dt <= 0.6 + dt);
  assert.equal(walker.pose.z, 2.5);
});

test("surface stand-off is a metre, clamped to reachable cells in the hit room", () => {
  const walker = createWalker([]);
  walker.enter("hall", { x: 0, z: 2, floor: 1, yaw: 0, pitch: 0 });
  const wall = { x: 2, z: 2, floor: 1 };
  assert.deepEqual(walker.destination(wall, "hall", false), { x: 1, z: 2, floor: 1 });
  walker.enter("hall", { x: 1.5, z: 2, floor: 1, yaw: 0, pitch: 0 });
  assert.deepEqual(walker.destination(wall, "hall", false), { x: 1, z: 2, floor: 1 });
  const hit = { x: 2.1, z: 2.5, floor: 1 };
  const goal = walker.destination(hit, "primary", false);
  const nav = createNavigation([]);
  assert.equal(roomAt(goal.x, goal.z, goal.floor), "primary");
  assert.deepEqual(nav.path(walker.pose, goal).at(-1), goal);
  assert.deepEqual(walker.destination(hit, "primary", true), nav.snap(hit, "primary"));
});

test("route cruise reaches 2.1 m/s on long trips and returns to 1.5 m/s for the last five metres", () => {
  const walker = createWalker([]);
  walker.enter("living", { x: -4, z: 2, floor: 1, yaw: -Math.PI / 2, pitch: 0 });
  const destination = { x: 4.2, z: 2.5, floor: 1 };
  walker.moveTo(destination, false);
  let peak = 0, nearPeak = 0;
  for (let frame = 0; walker.active && frame < 1000; frame++) {
    const { x, z } = walker.pose;
    walker.advance(0.01, false, false);
    const speed = Math.hypot(walker.pose.x - x, walker.pose.z - z) / 0.01;
    peak = Math.max(peak, speed);
    if (x > 1) nearPeak = Math.max(nearPeak, speed);
  }
  assert.ok(Math.abs(peak - 2.1) < 1e-7);
  assert.ok(Math.abs(nearPeak - 1.5) < 1e-7);
});

test("repeated blocked steps announce once per press and angled steps slide", () => {
  let blocked = 0;
  const walker = createWalker([], { onBlocked: () => blocked++ });
  walker.enter("living", { x: -4.6, z: 2, floor: 1, yaw: Math.PI / 2, pitch: 0 });
  walker.stepForward(true);
  walker.stepForward(true);
  assert.equal(blocked, 2);
  const z = walker.pose.z;
  walker.pose.yaw = Math.PI / 4;
  walker.stepForward(true);
  assert.ok(walker.pose.z < z - 0.9);
  assert.equal(blocked, 2);
});

test("multi-room progress clears on arrival and on interruption", () => {
  const messages = [];
  const walker = createWalker([], { onRoute: id => messages.push(id) });
  walker.enter("hall");
  walker.roomTarget("primary", false);
  for (let i = 0; walker.active && i < 2000; i++) walker.advance(1 / 60, false, false);
  assert.deepEqual(messages, ["primary", undefined]);
  walker.roomTarget("kitchen", false);
  walker.stepForward(false);
  assert.deepEqual(messages, ["primary", undefined, "kitchen", undefined]);
});

test("walk enclosure and neighbouring furniture follow the camera on the crossing", async () => {
  const { buildHouse } = await import("../lib/studio/house.ts");
  const { ModelResources } = await import("../lib/studio/model.ts");
  const { Texture, Vector3 } = await import("three");
  const resources = new ModelResources(initialColors());
  resources.texture = () => new Texture();
  const originalImage = globalThis.Image;
  globalThis.Image = class {};
  try {
    const house = buildHouse(resources, () => {});
    const camera = new Vector3(6, 8, 10);
    const room = { kind: "room", roomId: "kitchen" };
    house.setView(room, camera, 0, true);
    house.setView({ ...room, kind: "walk" }, camera, 1, false, 1);
    house.advance(camera, 100, false, 0.1, true, false);
    assert.ok(house.garden.visible);
    assert.equal(house.tallFurniture.get("stair").visible, false);
    house.advance(camera, 800, false, 0.84, true, true);
    assert.ok(house.tallFurniture.get("stair").visible);
    assert.ok(house.garden.visible);
    house.advance(camera, 840, false, 0.85, true, true);
    assert.equal(house.garden.visible, false);
    for (const ceiling of house.ceilings) {
      assert.ok(ceiling.visible);
      assert.equal(ceiling.children.length, 1);
      assert.ok(ceiling.children[0].isInstancedMesh);
    }
    house.setView(room, camera, 1300, false, 1);
    house.advance(camera, 1316, false, 0.999, true, false);
    assert.ok(house.garden.visible);
    assert.ok(house.ceilings.every(group => !group.visible));
  } finally {
    if (originalImage === undefined) delete globalThis.Image;
    else globalThis.Image = originalImage;
    resources.dispose();
  }
});
