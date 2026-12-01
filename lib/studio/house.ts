import { Group, type Vector3 } from "three";
import { interiors } from "./catalog";
import { buildShell } from "./exterior";
import { buildRoom } from "./interior";
import type { ModelResources } from "./model";
import { Channel, easeOut, flight, lift } from "./motion";
import { edgeNormal, floorLevel, type Floor, type HouseView } from "./plan";
import type { Footprint } from "./navigation";
import type { WallPiece } from "./wall";

export const EXPLODE = 4.2;
const FLOOR_AWAY = 12;
const ROOF_AWAY = 14;

export function buildHouse(resources: ModelResources, redraw: () => void) {
  const root = new Group();
  const shell = buildShell(resources, redraw);
  const floors = { 1: new Group(), 2: new Group() };
  const contents = { 1: new Group(), 2: new Group() };
  const offset = new Channel(0), roofLift = new Channel(0);
  const walls: { piece: WallPiece; scale: Channel; distance: number }[] = [];
  let view: HouseView = { kind: "outside" };
  let focusFloor: Floor | "all" = "all";
  const ceilings = [new Group(), new Group()];
  const footprints: Footprint[] = [];
  const tallFurniture = new Map<string, Group>();
  let glass: ReturnType<ModelResources["solid"]> | undefined;
  let wallsDown: Floor | undefined;
  let crossingFloor: Floor | undefined;
  let roofWaiting = false, riseAfter = 0;
  let built = false;
  let moving = false;
  let moved = true;
  let dirty = true;

  for (const floor of [1, 2] as const) {
    floors[floor].position.y = floorLevel(floor);
    floors[floor].userData.floor = floor;
    floors[floor].add(contents[floor]);
    contents[floor].visible = false;
    root.add(floors[floor]);
  }
  root.add(shell.garden, shell.foundation, shell.roof);
  for (const piece of shell.walls) {
    floors[piece.floor].add(piece.group);
    walls.push({ piece, scale: new Channel(1), distance: 0 });
  }

  function buildInteriors() {
    if (built) return;
    for (const room of interiors) {
      const model = buildRoom(resources, room);
      contents[room.floor].add(model.root);
      tallFurniture.set(room.id, model.tall);
      glass = model.glazing;
      model.ceiling.removeFromParent();
      ceilings[room.floor - 1].add(...model.ceiling.children.slice());
      footprints.push(...model.footprints);
      for (const piece of model.walls) walls.push({ piece, scale: new Channel(1), distance: 0 });
    }
    for (const floor of [1, 2] as const) {
      const ceiling = ceilings[floor - 1];
      resources.batch(ceiling);
      ceiling.visible = false;
      contents[floor].add(ceiling);
    }
    built = true;
  }

  function wallScale(piece: WallPiece, camera: Vector3) {
    if (piece.floor === wallsDown) return 0.3 / piece.height;
    if (view.kind === "outside" || view.kind === "walk" || (focusFloor === 2 && piece.floor === 1)) return 1;
    const dx = camera.x - piece.centre.x, dz = camera.z - piece.centre.z;
    const normal = edgeNormal(piece.edge);
    const facing = dx * normal.x + dz * normal.z > 0.15 * Math.hypot(dx, dz);
    if (view.kind === "room") {
      return piece.room === view.roomId && !facing ? 1 : 0.3 / piece.height;
    }
    if (piece.perimeter) return facing ? 0.3 / piece.height : 1;
    return 1 / piece.height;
  }

  function setView(next: HouseView, camera: Vector3, time: number, instant: boolean, walkFloor?: Floor) {
    const opening = view.kind === "outside" && next.kind !== "outside";
    const roomFlight = view.kind === "room" && next.kind === "room";
    riseAfter = roomFlight ? time + 250 : time;
    crossingFloor = instant ? undefined : walkFloor;
    wallsDown = crossingFloor;
    view = next;
    if (next.kind !== "outside") {
      buildInteriors();
      contents[1].visible = contents[2].visible = true;
    }
    focusFloor = next.kind === "room" ? interiors.find((room) => room.id === next.roomId)!.floor
      : next.kind === "house" ? next.floor : "all";
    const focusRoom = next.kind === "room" || (crossingFloor && next.kind === "walk") ? next.roomId : undefined;
    for (const [id, group] of tallFurniture) group.visible = !focusRoom || focusRoom === id;
    for (const ceiling of ceilings) ceiling.visible = instant && next.kind === "walk";
    const closed = next.kind === "outside";
    const targetOffset = closed || next.kind === "walk" || focusFloor === 2 ? 0 : focusFloor === 1 ? FLOOR_AWAY : EXPLODE;
    if (instant || offset.to !== targetOffset) offset.retarget(targetOffset, time, instant ? 0 : 800, flight, opening ? 240 : closed ? 200 : 0);
    const targetLift = closed ? 0 : ROOF_AWAY;
    roofWaiting = closed && !instant && offset.moving;
    if (roofWaiting) roofLift.retarget(roofLift.value, time, 0, flight);
    else if (instant || roofLift.to !== targetLift) roofLift.retarget(targetLift, time, instant ? 0 : closed ? 650 : 520, closed ? easeOut : lift, closed ? 380 : 0);
    for (const state of walls) {
      const { centre, floor } = state.piece;
      state.distance = (camera.x - centre.x) ** 2 + (camera.z - centre.z) ** 2 + (camera.y - floors[floor].position.y) ** 2;
    }
    walls.sort((a, b) => a.distance - b.distance);
    let order = 0;
    for (const { piece, scale } of walls) {
      const to = wallScale(piece, camera);
      if (!instant && scale.to === to) continue;
      const drop = to < scale.value;
      const delay = crossingFloor ? 0 : drop ? (opening ? 180 : 0) + Math.min(260, order++ * 26) : roomFlight ? 250 : 0;
      scale.retarget(to, time, instant ? 0 : drop ? 420 : 520, easeOut, delay);
    }
    dirty = true;
  }

  function advance(camera: Vector3, time: number, instant: boolean, walkBlend: number, crossing: boolean, inside: boolean) {
    moved = dirty;
    dirty = false;
    const y = floorLevel(2) + offset.advance(time, instant);
    if (roofWaiting && (!offset.moving || instant)) {
      roofWaiting = false;
      roofLift.retarget(0, time, instant ? 0 : 650, easeOut);
    }
    if (!crossing || (view.kind === "walk" ? inside : walkBlend < 0.55)) wallsDown = undefined;
    const ceilingVisible = view.kind === "walk" && walkBlend >= 0.85;
    if (ceilings[0].visible !== ceilingVisible) moved = true;
    for (const ceiling of ceilings) ceiling.visible = ceilingVisible;
    if (glass) glass.emissiveIntensity = 0.22 + 0.08 * walkBlend;
    if (view.kind === "walk" && !wallsDown) {
      for (const group of tallFurniture.values()) {
        if (!group.visible) moved = true;
        group.visible = true;
      }
    }
    shell.garden.visible = !ceilingVisible;
    const liftY = roofLift.advance(time, instant);
    const showRoof = liftY < ROOF_AWAY, showFloor = offset.value < FLOOR_AWAY && !(crossing && crossingFloor === 1);
    if (floors[2].position.y !== y || shell.roof.position.y !== liftY ||
        shell.roof.visible !== showRoof || floors[2].visible !== showFloor) moved = true;
    floors[2].position.y = y;
    shell.roof.position.y = liftY;
    floors[2].visible = showFloor;
    shell.roof.visible = showRoof;
    moving = offset.moving || roofLift.moving || roofWaiting;
    for (let i = 0; i < walls.length; i++) {
      const { piece, scale } = walls[i];
      const to = wallScale(piece, camera);
      if (to !== scale.to) scale.retarget(to, time, instant ? 0 : view.kind === "walk" || to < scale.value ? 420 : 520, easeOut, to > scale.value ? Math.max(0, riseAfter - time) : 0);
      const value = Math.max(0.05, scale.advance(time, instant));
      if (piece.group.scale.y !== value) moved = true;
      piece.group.scale.y = value;
      piece.upper.visible = value > 0.62;
      if (scale.moving) moving = true;
    }
    if (view.kind === "outside" && !moving && contents[1].visible) {
      contents[1].visible = contents[2].visible = false;
      moved = true;
    }
  }
  return { root, floors, contents, ceilings, tallFurniture, footprints, roof: shell.roof, garden: shell.garden, buildInteriors, setView, advance,
    get floorOrRoofMoving() { return offset.moving || roofLift.moving || roofWaiting; },
    get moving() { return moving; }, get moved() { return moved; } };
}
