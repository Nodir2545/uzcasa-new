import { Box3, DoubleSide, Group, PlaneGeometry, type Material } from "three";
import type { Interior } from "./catalog";
import { furnishRoom } from "./furniture";
import type { ModelResources } from "./model";
import { edges, edgeSpan, isPerimeter, roomRects, WALL, windowCentres } from "./plan";
import type { Footprint } from "./navigation";
import { finishWall, wallPiece, type WallPiece } from "./wall";

export function buildRoom(resources: ModelResources, room: Interior) {
  const root = new Group();
  root.userData.room = room.id;
  const { box } = resources.shapes(root);
  const wall = resources.paint(room.id, "walls");
  const trim = room.parts.includes("trim") ? resources.paint(room.id, "trim") : resources.solid(0xfbfaf5);
  const floor = resources.paint(room.id, room.parts.includes("tilefloor") ? "tilefloor" : "floor");
  const slab = resources.solid(0xc8c2b9);
  const glazing = resources.solid(0xcfe3f0, { emissive: 0xdfe9ee, emissiveIntensity: 0.22 });
  const ceilingPaint = resources.solid(0xfbfaf5, { roughness: 1, side: DoubleSide, emissive: 0xfafaff, emissiveIntensity: 0.33 });
  const ceiling = new Group();
  ceiling.visible = false;
  const ceilingPlane = resources.geometry("ceiling", () => new PlaneGeometry());
  for (const [left, right, back, front] of roomRects(room)) {
    const x = (left + right) / 2,
      z = (back + front) / 2;
    box(right - left, 0.16, front - back, slab, x, -0.13, z);
    box(right - left, 0.06, front - back, floor, x, -0.025, z);
  }
  const ceilingRects = room.id === "stair" ? [[0, 0.9, -4, 0], [0.9, 2, -4, -3.1], [0.9, 2, -0.3, 0]] : roomRects(room);
  for (const [left, right, back, front] of ceilingRects) {
    const x = (left + right) / 2, z = (back + front) / 2;
    const plane = resources.shapes(ceiling).mesh(ceilingPlane, ceilingPaint, x, WALL, z);
    plane.scale.set(right - left, front - back, 1);
    plane.rotation.x = Math.PI / 2;
    plane.castShadow = true;
  }

  const walls: WallPiece[] = [];
  for (const edge of edges) {
    const piece = wallPiece(room.id, room.floor, edge, room.bounds, WALL, isPerimeter(room, edge));
    const { alongX, start, end, across } = edgeSpan(room.bounds, edge);
    const inward = edge === "n" || edge === "w" ? 1 : -1;
    const edgePosition = across + inward * 0.05;
    const body = resources.shapes(piece.group).box;
    const upper = resources.shapes(piece.upper).box;
    function board(
      width: number,
      height: number,
      depth: number,
      material: Material,
      along: number,
      y: number,
      inset = 0,
      box = upper,
    ) {
      const across = edgePosition + inward * inset;
      if (alongX) box(width, height, depth, material, along, y, across);
      else box(depth, height, width, material, across, y, along);
    }
    function segment(from: number, to: number) {
      if (to - from < 0.015) return;
      board(to - from, WALL, 0.1, wall, (from + to) / 2, WALL / 2, 0, body);
      board(to - from, 0.12, 0.034, trim, (from + to) / 2, 0.06, 0.059, body);
    }
    let cursor = start;
    const doors = room.doors.filter(([side]) => side === edge).sort((a, b) => a[1] - b[1]);
    for (const [, center, width] of doors) {
      const left = center - width / 2,
        right = center + width / 2;
      segment(cursor, left);
      board(width, 0.58, 0.1, wall, center, 2.41);
      board(width + 0.16, 0.08, 0.045, trim, center, 2.16, 0.06);
      for (const jamb of [left - 0.04, right + 0.04]) board(0.08, 2.12, 0.045, trim, jamb, 1.06, 0.06);
      cursor = right;
    }
    segment(cursor, end);
    for (const center of windowCentres(room, edge)) {
      board(1.1, 1.3, 0.025, glazing, center, 1.55, 0.07);
      board(1.3, 0.08, 0.09, trim, center, 2.24, 0.08);
      board(1.36, 0.07, 0.16, trim, center, 0.88, 0.09);
      for (const offset of [-0.59, 0.59]) board(0.08, 1.36, 0.07, trim, center + offset, 1.55, 0.08);
      board(0.04, 1.3, 0.06, trim, center, 1.55, 0.084);
      board(1.1, 0.04, 0.06, trim, center, 1.55, 0.084);
    }
    walls.push(piece);
  }
  const furniture = new Group();
  furnishRoom(resources, room.id, furniture, new Map(walls.map((piece) => [piece.edge, piece.upper])));
  // Capture furniture before instancing. Include tops on supports, but leave
  // rugs, hanging lights and objects mounted on wall groups out of the grid.
  const footprints: Footprint[] = [];
  if (room.id !== "stair") {
    const boxes = furniture.children.map(object => new Box3().setFromObject(object))
      .filter(b => b.max.y >= 0.25 && b.min.y <= 1.9).sort((a,b) => a.min.y-b.min.y);
    const supported: Box3[] = [];
    for (const box of boxes) {
      if (box.min.y > 0.11 && !supported.some(base => base.max.y >= box.min.y-0.07 &&
          base.min.x <= box.max.x && base.max.x >= box.min.x && base.min.z <= box.max.z && base.max.z >= box.min.z)) continue;
      supported.push(box);
      footprints.push({ floor: room.floor, left: box.min.x, right: box.max.x, back: box.min.z, front: box.max.z });
    }
  }
  const tall = new Group();
  const bounds = new Box3();
  for (const object of [...furniture.children]) {
    if (bounds.setFromObject(object).max.y > 1.25) tall.add(object);
  }
  resources.batch(tall);
  root.add(furniture);
  resources.batch(root);
  root.add(ceiling, tall);
  for (const piece of walls) {
    finishWall(resources, piece);
    root.add(piece.group);
  }
  return { root, walls, ceiling, footprints, tall, glazing };
}
