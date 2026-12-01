import { interiors, type Interior, type InteriorId } from "./catalog";
import { edges, edgeNormal, edgeSpan, floorLevel, roomAt, stairFoot, stairTop, type Floor } from "./plan";

export interface Position {
  x: number;
  z: number;
  floor: Floor;
}
export interface Footprint {
  floor: Floor;
  left: number;
  right: number;
  back: number;
  front: number;
}
export const GRID = 0.1;
export const BODY = 0.25;
const COLS = 101,
  ROWS = 81,
  LEVEL = COLS * ROWS,
  COUNT = LEVEL * 2;
const steps = [-1, 1, -COLS, COLS, -COLS - 1, -COLS + 1, COLS - 1, COLS + 1];

function cell(x: number, z: number, floor: Floor) {
  const col = Math.round((x + 5) / GRID),
    row = Math.round((z + 4) / GRID);
  return col < 0 || col >= COLS || row < 0 || row >= ROWS ? -1 : col + row * COLS + (floor - 1) * LEVEL;
}
function position(i: number): Position {
  return { x: ((i % COLS) - 50) / 10, z: (Math.floor((i % LEVEL) / COLS) - 40) / 10, floor: i < LEVEL ? 1 : 2 };
}
export function entryPoint(room: Interior) {
  const [edge, centre] = room.doors[0];
  const { alongX, across } = edgeSpan(room.bounds, edge);
  const n = edgeNormal(edge);
  return {
    x: (alongX ? centre : across) - n.x * 0.45,
    z: (alongX ? across : centre) - n.z * 0.45,
    floor: room.floor,
    yaw: Math.atan2(n.x, n.z),
  };
}

function walls(room: Interior) {
  const bounds: Footprint[] = [];
  for (const edge of edges) {
    const { alongX, start, end, across } = edgeSpan(room.bounds, edge);
    const inner = across - (alongX ? edgeNormal(edge).z : edgeNormal(edge).x) * 0.1;
    const lo = Math.min(inner, across),
      hi = Math.max(inner, across);
    const segment = (a: number, b: number) =>
      bounds.push({
        floor: room.floor,
        left: alongX ? a : lo,
        right: alongX ? b : hi,
        back: alongX ? lo : a,
        front: alongX ? hi : b,
      });
    let from = start;
    for (const [, centre, width] of room.doors
      .filter((d) => d[0] === edge && !(room.id === "hall" && edge === "s"))
      .sort((a, b) => a[1] - b[1])) {
      segment(from, centre - width / 2);
      from = centre + width / 2;
    }
    segment(from, end);
  }
  return bounds;
}

export function createNavigation(furniture: Footprint[]) {
  const open = new Uint8Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const p = position(i);
    open[i] = roomAt(p.x, p.z, p.floor) ? 1 : 0;
  }
  const blocks = [
    ...furniture,
    ...interiors.flatMap(walls),
    { floor: 1 as const, left: 0.94, right: 1.98, back: -3.03, front: -0.36 },
    { floor: 2 as const, left: 0.9, right: 2, back: -3.1, front: -0.3 },
  ];
  for (const b of blocks) {
    const x0 = Math.max(0, Math.ceil((b.left - BODY + 5) * 10)),
      x1 = Math.min(100, Math.floor((b.right + BODY + 5) * 10));
    const z0 = Math.max(0, Math.ceil((b.back - BODY + 4) * 10)),
      z1 = Math.min(80, Math.floor((b.front + BODY + 4) * 10));
    for (let row = z0; row <= z1; row++)
      for (let col = x0; col <= x1; col++) {
        const x = (col - 50) / 10,
          z = (row - 40) / 10;
        const dx = Math.max(b.left - x, x - b.right, 0),
          dz = Math.max(b.back - z, z - b.front, 0);
        if (dx * dx + dz * dz <= BODY * BODY) open[(b.floor - 1) * LEVEL + row * COLS + col] = 0;
      }
  }
  function nearest(p: Position, room?: InteriorId) {
    const here = cell(p.x, p.z, p.floor);
    if (open[here] && (!room || roomAt((here % COLS - 50) / 10, (Math.floor(here % LEVEL / COLS) - 40) / 10, p.floor) === room)) return here;
    let best = -1,
      distance = Infinity;
    for (let i = (p.floor - 1) * LEVEL; i < p.floor * LEVEL; i++) {
      if (!open[i]) continue;
      const x = (i % COLS - 50) / 10, z = (Math.floor(i % LEVEL / COLS) - 40) / 10;
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < distance && (!room || roomAt(x, z, p.floor) === room)) {
        best = i;
        distance = d;
      }
    }
    return best;
  }
  const foot = nearest(stairFoot),
    top = nearest(stairTop);
  function neighbors(i: number, visit: (j: number, cost: number) => void) {
    for (const step of steps) {
      const j = i + step;
      if (!open[j]) continue;
      const diagonal = Math.abs(step) > 1 && Math.abs(step) !== COLS;
      if (diagonal) {
        const vertical = Math.sign(step) * COLS;
        if (!open[i + vertical] || !open[j - vertical]) continue;
      }
      visit(j, diagonal ? Math.SQRT2 : 1);
    }
    if (i === foot || i === top) visit(i === foot ? top : foot, 46);
  }
  // Discard isolated pockets (for example behind cabinets). Nearest-cell clicks
  // and entry points then always resolve to the component containing the stairs.
  const reachable = new Uint8Array(COUNT);
  const queue = [foot];
  reachable[foot] = 1;
  for (let n = 0; n < queue.length; n++)
    neighbors(queue[n], (j) => {
      if (!reachable[j]) {
        reachable[j] = 1;
        queue.push(j);
      }
    });
  open.set(reachable);

  function clear(a: Position, b: Position) {
    if (a.floor !== b.floor) return false;
    // Traverse every grid boundary crossed by the line, including both cells
    // flanking an exact corner. Long shortcuts cannot shave blocked corners.
    let i = cell(a.x, a.z, a.floor);
    const end = cell(b.x, b.z, b.floor);
    if (!open[i] || !open[end]) return false;
    const dx = b.x - a.x,
      dz = b.z - a.z,
      sx = Math.sign(dx),
      sz = Math.sign(dz);
    if (i === end) return true;
    const first = position(i);
    let tx = dx ? (first.x + (sx * GRID) / 2 - a.x) / dx : Infinity;
    let tz = dz ? (first.z + (sz * GRID) / 2 - a.z) / dz : Infinity;
    while (i !== end) {
      const crossX = tx <= tz + 1e-9 && i % COLS !== end % COLS;
      const crossZ = tz <= tx + 1e-9 && Math.floor(i / COLS) !== Math.floor(end / COLS);
      if (!crossX && !crossZ) return false;
      if ((crossX && !open[i + sx]) || (crossZ && !open[i + sz * COLS])) return false;
      if (crossX) {
        i += sx;
        tx += GRID / Math.abs(dx);
      }
      if (crossZ) {
        i += sz * COLS;
        tz += GRID / Math.abs(dz);
      }
      if (!open[i]) return false;
    }
    return true;
  }

  const previous = new Int32Array(COUNT),
    cost = new Float64Array(COUNT),
    closed = new Uint8Array(COUNT);
  function path(from: Position, to: Position, room?: InteriorId) {
    const start = nearest(from),
      goal = nearest(to, room);
    if (start < 0 || goal < 0) return [];
    previous.fill(-1);
    cost.fill(Infinity);
    closed.fill(0);
    const heap: { id: number; score: number }[] = [];
    const dest = position(goal);
    function push(id: number, g: number) {
      const p = position(id);
      const node = { id, score: g + Math.hypot(p.x - dest.x, p.z - dest.z) / GRID };
      let i = heap.length;
      heap.push(node);
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (heap[parent].score <= node.score) break;
        heap[i] = heap[parent];
        i = parent;
      }
      heap[i] = node;
    }
    cost[start] = 0;
    push(start, 0);
    while (heap.length) {
      const { id } = heap[0],
        tail = heap.pop()!;
      if (heap.length) {
        let i = 0;
        while (2 * i + 1 < heap.length) {
          let child = 2 * i + 1;
          if (child + 1 < heap.length && heap[child + 1].score < heap[child].score) child++;
          if (tail.score <= heap[child].score) break;
          heap[i] = heap[child];
          i = child;
        }
        heap[i] = tail;
      }
      if (id === goal) break;
      if (closed[id]) continue;
      closed[id] = 1;
      neighbors(id, (j, distance) => {
        const g = cost[id] + distance;
        if (g >= cost[j]) return;
        cost[j] = g;
        previous[j] = id;
        push(j, g);
      });
    }
    const raw = [];
    for (let i = goal; i !== -1; i = previous[i]) raw.push(position(i));
    raw.reverse();
    const result = [from];
    for (let i = 0; i < raw.length;) {
      let j = i;
      while (j + 1 < raw.length && clear(result[result.length - 1], raw[j + 1])) j++;
      result.push(raw[j]);
      i = j + 1;
    }
    return result;
  }
  return {
    path,
    clear,
    snap: (p: Position, room?: InteriorId) => position(nearest(p, room)),
    foot: position(foot),
    top: position(top),
  };
}

export const stairLandings = { bottom: -0.3, top: -3.1 };

export function stairLevel(z: number) {
  // Tread noses start at -0.3075 and the upper slab starts at -3.1.
  return floorLevel(1) + 3 * Math.max(0, Math.min(1, (stairLandings.bottom - z) / (stairLandings.bottom - stairLandings.top)));
}
