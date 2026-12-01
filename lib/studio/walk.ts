import { interiors, type InteriorId } from "./catalog";
import type { WalkPose } from "./design-link";
import { createNavigation, stairLandings, stairLevel, type Footprint, type Position } from "./navigation";
import { STOREY, floorLevel, isOnStairLine, roomAngle, roomAt, roomCentre } from "./plan";

export const EYE = 1.6;
const KEY_SPEED = 1.4;
const routeCruise = (remaining: number) => remaining > 5 ? 2.1 : 1.5;
export const walkKeys = new Set(["w", "s", "a", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
// Back up from the kitchen pendants and closet island. Frame the stair from its approach.
const cameraCorners: Partial<Record<InteriorId, { x: number; z: number }>> = {
  kitchen: { x: -0.65, z: -0.4 },
  closet: { x: -1.65, z: -0.4 },
  stair: { x: 0.2, z: -0.8 },
};
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function createWalker(footprints: Footprint[], options: {
  compact?: () => boolean;
  onBlocked?: () => void;
  onRoute?: (id?: InteriorId) => void;
} = {}) {
  const nav = createNavigation(footprints);
  const pose: WalkPose = { ...nav.foot, yaw: 0, pitch: -0.2 };
  let level = floorLevel(1),
    onStairs = false;
  const keys = new Set<string>();
  let route: Position[] = [];
  let segment = 0, speed = 0, pivotTime = 0, settling = 0;
  let remaining = 0, settleDuration = 0;
  let routeRoom: InteriorId | undefined;
  let arrival: WalkPose | undefined;
  let finalYaw = 0, finalPitch = 0, stepRemaining = 0;

  function viewPose(id: InteriorId): WalkPose {
    const room = interiors.find(r => r.id === id)!;
    const a = roomAngle(room);
    const [left, right, back, front] = room.bounds;
    const k = Math.min(1.6, 0.3 * Math.hypot(right - left, front - back));
    const centre = roomCentre(room);
    const corner = cameraCorners[id] ?? { x: centre.x + k * Math.sin(a), z: centre.z + k * Math.cos(a) };
    let { x, z } = corner;
    const compact = options.compact?.();
    if (compact) {
      if (Math.min(x - left, right - x) < Math.min(z - back, front - z)) x += Math.sign(centre.x - x) * 0.5;
      else z += Math.sign(centre.z - z) * 0.5;
    }
    const point = nav.snap({ x, z, floor: room.floor }, id);
    const towardCentre = wrapAngle(Math.atan2(point.x - centre.x, point.z - centre.z) - a);
    const yaw = compact ? a + Math.max(-Math.PI / 18, Math.min(Math.PI / 18, towardCentre)) : a;
    return { ...point, yaw, pitch: -0.2 };
  }

  function stop() {
    if (routeRoom) options.onRoute?.();
    routeRoom = undefined;
    route = [];
    arrival = undefined;
    stepRemaining = settling = 0;
    keys.clear();
  }
  function enter(id: InteriorId, saved?: WalkPose) {
    stop();
    const p = saved ?? viewPose(id);
    onStairs = !!saved && isOnStairLine(p.x, p.z, p.floor);
    const snap = nav.snap(p, id);
    const location =
      onStairs || (saved && nav.clear(saved, snap) && roomAt(saved.x, saved.z, saved.floor) === id) ? p : snap;
    Object.assign(pose, { x: location.x, z: location.z, floor: location.floor, yaw: p.yaw, pitch: p.pitch });
    level = onStairs ? stairLevel(pose.z) : floorLevel(pose.floor);
  }
  function setStair(t: number) {
    pose.x = nav.foot.x + (nav.top.x - nav.foot.x) * t;
    pose.z = nav.foot.z + (nav.top.z - nav.foot.z) * t;
    pose.floor = t < 0.5 ? 1 : 2;
    level = stairLevel(pose.z);
    onStairs = t > 0 && t < 1;
  }
  function moveTo(target: Position, instant: boolean, room?: InteriorId, facing?: WalkPose) {
    stop();
    const start = { x: pose.x, z: pose.z, floor: pose.floor };
    const endpoint = target.floor === 1 ? nav.foot : nav.top;
    route = nav.path(onStairs ? endpoint : start, target, room);
    if (!route.length) return;
    if (onStairs) route.unshift({ ...start, floor: endpoint.floor === 1 ? 2 : 1 });
    const last = route[route.length - 1];
    const destinationRoom = roomAt(last.x, last.z, last.floor);
    if (!instant && destinationRoom && destinationRoom !== roomAt(start.x, start.z, start.floor)) {
      routeRoom = destinationRoom;
      options.onRoute?.(routeRoom);
    }
    remaining = 0;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i];
      const run = Math.hypot(b.x - a.x, b.z - a.z);
      const rise = a.floor === b.floor ? 0 : Math.abs(stairLevel(b.z) - stairLevel(a.z));
      if (rise && b.z !== a.z) {
        const slopeRun = run / Math.abs(b.z - a.z) * rise / STOREY * (stairLandings.bottom - stairLandings.top);
        remaining += run - slopeRun + Math.hypot(slopeRun, rise);
      } else remaining += run;
    }
    segment = 1;
    speed = pivotTime = 0;
    arrival = facing;
    if (instant) {
      Object.assign(pose, route.at(-1), facing);
      level = floorLevel(pose.floor);
      onStairs = false;
      stop();
    }
  }
  function roomTarget(id: InteriorId, instant: boolean) {
    const target = viewPose(id);
    moveTo(target, instant, id, target);
  }
  function stepForward(instant: boolean) {
    stop();
    stepRemaining = 1.5;
    if (instant) {
      while (stepRemaining > 0) advance(0.05, false, false);
    }
  }
  function stairs(instant: boolean) {
    moveTo(pose.floor === 1 ? nav.top : nav.foot, instant);
  }

  const held = (a: string, b?: string) => Number(keys.has(a) || (!!b && keys.has(b)));
  const nextStep: Position = { ...nav.foot };

  function advance(dt: number, instant: boolean, looking: boolean) {
    if (settling > 0 && arrival) {
      settling = Math.max(0, settling - dt);
      const progress = 1 - settling / settleDuration;
      const t = instant ? 1 : progress * progress * (3 - 2 * progress);
      pose.yaw = finalYaw + wrapAngle(arrival.yaw - finalYaw) * t;
      pose.pitch = finalPitch + (arrival.pitch - finalPitch) * t;
      if (t === 1) stop();
      return;
    }
    if (route.length) {
      const end = route[segment];
      const dx = end.x - pose.x, dz = end.z - pose.z;
      const across = route[segment - 1].floor !== end.floor;
      // Measure the next stride on one slope. Each end of the stair has a flat landing.
      let span = 1;
      if (across && dz) {
        for (const z of [stairLandings.bottom, stairLandings.top]) {
          const fraction = (z - pose.z) / dz;
          if (fraction > 1e-7 && fraction < span) span = fraction;
        }
      }
      const rise = across ? stairLevel(pose.z + dz * span) - level : 0;
      const distance = Math.hypot(dx * span, dz * span, rise);
      const last = span === 1 && segment === route.length - 1;
      if (instant) {
        Object.assign(pose, route.at(-1), arrival);
        level = floorLevel(pose.floor);
        onStairs = false;
        stop();
        return;
      }
      if (distance > 1e-7) {
        const heading = Math.atan2(-dx, -dz);
        const error = wrapAngle(heading - pose.yaw);
        const rotation = dt * Math.PI;
        if (Math.abs(error) > Math.PI / 3 && pivotTime < 0.6) {
          pose.yaw += Math.sign(error) * Math.min(rotation, Math.abs(error));
          pivotTime += dt;
          speed = 0;
          return;
        }
        // Approach the composed heading while keeping translation in the forward hemisphere.
        const proximity = arrival && last ? Math.max(0, 1 - distance / 0.6) : 0;
        const weight = 1 - (1 - proximity) ** 3;
        const offset = arrival ? Math.max(-1.05, Math.min(1.05, wrapAngle(arrival.yaw - heading))) : 0;
        const turn = wrapAngle(heading + weight * offset - pose.yaw);
        if (!looking) pose.yaw += Math.sign(turn) * Math.min(Math.abs(turn), rotation);
        if (arrival && weight) pose.pitch += (arrival.pitch - pose.pitch) * weight;
        const cruise = routeCruise(remaining);
        speed += Math.sign(cruise - speed) * Math.min(Math.abs(cruise - speed), dt * 7);
        const velocity = last ? Math.min(speed, Math.sqrt(14 * distance)) : speed;
        const t = Math.min(1, velocity * dt / distance);
        remaining -= distance * t;
        pose.x += dx * t * span;
        pose.z += dz * t * span;
        if (across) setStair((pose.z - nav.foot.z) / (nav.top.z - nav.foot.z));
        if (t < 1 || span < 1) return;
      }
      Object.assign(pose, end);
      level = floorLevel(end.floor);
      onStairs = false;
      pivotTime = 0;
      if (++segment >= route.length) {
        route = [];
        if (arrival) {
          settling = settleDuration = Math.max(0.5, Math.abs(wrapAngle(arrival.yaw - pose.yaw)) / 2.6);
          finalYaw = pose.yaw;
          finalPitch = pose.pitch;
        } else stop();
      }
      return;
    }
    if (!keys.size && !stepRemaining) return;
    pose.yaw += (held("arrowleft") - held("arrowright")) * dt * 1.7;
    const forward = stepRemaining ? 1 : held("w", "arrowup") - held("s", "arrowdown"),
      right = held("d") - held("a");
    const stepping = stepRemaining > 0;
    const distance = stepping ? Math.min(stepRemaining, KEY_SPEED * dt) : KEY_SPEED * dt / (Math.hypot(forward, right) || 1);
    if (stepping) stepRemaining -= distance;
    const dx = (right * Math.cos(pose.yaw) - forward * Math.sin(pose.yaw)) * distance;
    const dz = (-forward * Math.cos(pose.yaw) - right * Math.sin(pose.yaw)) * distance;
    const end = pose.floor === 1 ? nav.foot : nav.top;
    const beforeX = pose.x, beforeZ = pose.z;
    if (
      onStairs ||
      (Math.abs(pose.x - end.x) < 0.32 &&
        Math.abs(pose.z - end.z) < 0.32 &&
        (pose.floor === 1 ? dz < 0 : dz > 0) &&
        Math.abs(dz) > Math.abs(dx))
    ) {
      if (dz) {
        const t = (pose.z - nav.foot.z) / (nav.top.z - nav.foot.z) - dz / 4.55;
        setStair(instant ? Number(dz < 0) : Math.max(0, Math.min(1, t)));
      }
    } else {
      nextStep.floor = pose.floor;
      nextStep.x = pose.x + dx;
      nextStep.z = pose.z;
      if (nav.clear(pose, nextStep)) pose.x = nextStep.x;
      nextStep.x = pose.x;
      nextStep.z += dz;
      if (nav.clear(pose, nextStep)) pose.z = nextStep.z;
    }
    if (stepping && distance > 1e-6 && Math.hypot(pose.x - beforeX, pose.z - beforeZ) < 1e-6) {
      stepRemaining = 0;
      options.onBlocked?.();
    }
  }
  return {
    pose,
    stop,
    enter,
    viewPose,
    stepForward,
    stairs,
    moveTo,
    roomTarget,
    destination(hit: Position, room: InteriorId, surface: boolean) {
      if (surface) return nav.snap(hit, room);
      const dx = pose.x - hit.x, dz = pose.z - hit.z;
      const length = Math.hypot(dx, dz);
      return nav.snap({
        x: hit.x + (length ? dx / length : Math.sin(pose.yaw)),
        z: hit.z + (length ? dz / length : Math.cos(pose.yaw)),
        floor: hit.floor,
      }, room);
    },
    advance,
    keys,
    keyDown(key: string) {
      if (!keys.size) stop();
      keys.add(key);
    },
    get room() {
      return onStairs ? (pose.floor === 1 ? "stair" : "hall2") : roomAt(pose.x, pose.z, pose.floor);
    },
    get eye() {
      return level + EYE;
    },
    get active() {
      return !!(route.length || settling || stepRemaining || keys.size);
    },
  };
}
