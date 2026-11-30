import { Group, type Material } from "three";
import type { Edge, Interior } from "./catalog";
import { furnishRoom } from "./furniture";
import type { ModelResources } from "./model";

export function roomAngle(room: Interior) {
  // Look back toward the paneled door in the entry, and into the shower and stairwell.
  if (room.id === "hall") return -2.55;
  if (room.id === "stair" || room.id === "bath2") return -0.68;
  return 0.68;
}

export function buildInterior(resources: ModelResources, room: Interior) {
  const root = new Group();
  const { box } = resources.shapes(root);
  const [x0, x1, z0, z1] = room.bounds;
  const wall = resources.paint(room.id, "walls");
  const trim = room.parts.includes("trim") ? resources.paint(room.id, "trim") : resources.solid(0xfbfaf5);
  const floor = resources.paint(room.id, room.parts.includes("tilefloor") ? "tilefloor" : "floor");
  const slab = resources.solid(0xc8c2b9);
  const glazing = resources.solid(0xcfe3f0, { emissive: 0x9fc2dc, emissiveIntensity: 0.22 });
  const rectangles =
    room.id === "hall2"
      ? [
          [-1, 0.9, -4, 4],
          [0.9, 2, -0.3, 4],
          [0.9, 2, -4, -3.1],
        ]
      : [room.bounds];
  for (const [left, right, back, front] of rectangles) {
    const x = (left + right) / 2,
      z = (back + front) / 2;
    box(right - left, 0.16, front - back, slab, x, -0.13, z);
    box(right - left, 0.06, front - back, floor, x, -0.025, z);
  }

  const angle = roomAngle(room);
  const backEdges: Edge[] = [Math.cos(angle) > 0 ? "n" : "s", Math.sin(angle) > 0 ? "w" : "e"];
  for (const edge of backEdges) {
    const alongX = edge === "n" || edge === "s";
    const inward = edge === "n" || edge === "w" ? 1 : -1;
    const edgePosition = { n: z0, s: z1, w: x0, e: x1 }[edge] + inward * 0.05;
    const start = alongX ? x0 : z0,
      end = alongX ? x1 : z1;
    function board(
      width: number,
      height: number,
      depth: number,
      material: Material,
      along: number,
      y: number,
      inset = 0,
    ) {
      const across = edgePosition + inward * inset;
      if (alongX) box(width, height, depth, material, along, y, across);
      else box(depth, height, width, material, across, y, along);
    }
    function segment(from: number, to: number) {
      if (to - from < 0.015) return;
      board(to - from, 2.7, 0.1, wall, (from + to) / 2, 1.35);
      board(to - from, 0.12, 0.034, trim, (from + to) / 2, 0.06, 0.059);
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
    if (room.windows.includes(edge)) {
      const count = end - start > 5 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const center = start + ((end - start) * (i + 0.5)) / count;
        board(1.1, 1.3, 0.025, glazing, center, 1.55, 0.07);
        board(1.3, 0.08, 0.09, trim, center, 2.24, 0.08);
        board(1.36, 0.07, 0.16, trim, center, 0.88, 0.09);
        for (const offset of [-0.59, 0.59]) board(0.08, 1.36, 0.07, trim, center + offset, 1.55, 0.08);
        board(0.04, 1.3, 0.06, trim, center, 1.55, 0.084);
        board(1.1, 0.04, 0.06, trim, center, 1.55, 0.084);
      }
    }
  }
  furnishRoom(resources, room.id, root);
  resources.batch(root);
  root.position.set(-(x0 + x1) / 2, 0, -(z0 + z1) / 2);
  return root;
}
