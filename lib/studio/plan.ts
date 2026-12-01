import { interiors, type Edge, type Interior, type InteriorId } from "./catalog";

export const FOUNDATION = 0.45;
export const STOREY = 3;
export const WALL = 2.7;
export const PLAN = { x0: -5, x1: 5, z0: -4, z1: 4 } as const;
export const edges = ["n", "s", "w", "e"] as const;
export type Floor = 1 | 2;
export type HouseView =
  | { kind: "outside" }
  | { kind: "house"; floor: "all" | Floor }
  | { kind: "room"; roomId: InteriorId }
  | { kind: "walk"; roomId: InteriorId };

export function sameView(a: HouseView, b: HouseView) {
  if (a.kind === "outside") return b.kind === "outside";
  if (a.kind === "house") return b.kind === "house" && a.floor === b.floor;
  return b.kind === a.kind && a.roomId === b.roomId;
}

const normals = { n: { x: 0, z: -1 }, s: { x: 0, z: 1 }, w: { x: -1, z: 0 }, e: { x: 1, z: 0 } };
export const edgeNormal = (edge: Edge) => normals[edge];
export const floorLevel = (floor: Floor) => FOUNDATION + (floor - 1) * STOREY;

// The closest clear 10 cm cells at the first tread and the upstairs landing.
export const stairFoot = { x: 1.3, z: -0.1, floor: 1 } as const;
export const stairTop = { x: 1.5, z: -3.5, floor: 2 } as const;

export function isOnStairLine(x: number, z: number, floor: Floor) {
  const t = (z - stairFoot.z) / (stairTop.z - stairFoot.z);
  // Shared positions are rounded to a millimetre.
  return t > 0 && t < 1 && (floor === 1 ? t <= 0.5002 : t >= 0.4998) &&
    Math.abs(x - stairFoot.x - (stairTop.x - stairFoot.x) * t) <= 0.15;
}

export function edgeSpan([x0, x1, z0, z1]: Interior["bounds"], edge: Edge) {
  const alongX = edge === "n" || edge === "s";
  return {
    alongX, start: alongX ? x0 : z0, end: alongX ? x1 : z1,
    across: { n: z0, s: z1, w: x0, e: x1 }[edge],
  };
}

export function isPerimeter(room: Interior, edge: Edge) {
  return edgeSpan(room.bounds, edge).across === { n: PLAN.z0, s: PLAN.z1, w: PLAN.x0, e: PLAN.x1 }[edge];
}

export function windowCentres(room: Interior, edge: Edge) {
  if (!isPerimeter(room, edge) || !room.windows.includes(edge)) return [];
  const { start, end } = edgeSpan(room.bounds, edge);
  const length = end - start;
  return length > 5 ? [start + length / 4, end - length / 4] : [start + length / 2];
}

export function roomAngle(room: Interior) {
  // Look back toward the paneled door in the entry, and into the shower and stairwell.
  if (room.id === "hall") return -2.55;
  if (room.id === "stair" || room.id === "bath2") return -0.68;
  return 0.68;
}

export function roomCentre({ bounds: [x0, x1, z0, z1] }: Interior) {
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
}

const landing: readonly Interior["bounds"][] = [
  [-1, 0.9, -4, 4], [0.9, 2, -0.3, 4], [0.9, 2, -4, -3.1],
];
export const roomRects = (room: Interior) => room.id === "hall2" ? landing : [room.bounds];
export function roomAt(x: number, z: number, floor: Floor): InteriorId | undefined {
  for (const room of interiors) {
    if (room.floor !== floor) continue;
    const [x0, x1, z0, z1] = room.bounds;
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    if (room.id !== "hall2") return room.id;
    for (const [left, right, back, front] of landing) {
      if (x >= left && x <= right && z >= back && z <= front) return room.id;
    }
  }
}
