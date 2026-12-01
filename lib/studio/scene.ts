import {
  DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, Color, WebGLRenderTarget, RingGeometry, Object3D, PCFShadowMap, PerspectiveCamera, Raycaster,
  Scene, Vector2, Vector3, WebGLRenderer, type Intersection,
} from "three";
import { colorKey, initialColors, interiors, roomById, type InteriorId, type Part, type RoomId } from "./catalog";
import { buildHouse, EXPLODE } from "./house";
import { ModelResources } from "./model";
import { Channel, flight, turn, type Ease } from "./motion";
import { overlaps, stemBounds, tagConflict, type Rect } from "./tag-placement";
import { createWalker, walkKeys } from "./walk";
import type { Design, WalkPose } from "./design-link";
import { WALL, roomAngle, floorLevel, roomAt, roomCentre, sameView, type Floor, type HouseView } from "./plan";

export type { HouseView } from "./plan";
type Tags = Partial<Record<InteriorId, HTMLElement>>;
type Pick = InteriorId | "inside";
export interface StudioScene {
  setView(view: HouseView): void;
  setColor(part: Part, hex: string, roomId?: RoomId): void;
  rotateBy(degrees: number): void;
  attachTags(tags: Tags): void;
  attachMap(floor: Floor, marker: SVGGElement | null, mini?: boolean): void;
  walkToRoom(id: InteriorId): void;
  stairs(): void;
  stepForward(): void;
  restore(design: Design): void;
  getState(): Design;
  dispose(): void;
}
interface SceneOptions {
  onBlocked?: () => void;
  onRoute?: (id?: InteriorId) => void;
  onWalk?: (id: InteriorId) => void;
  onRoomChange?: (id: InteriorId) => void;
  onMove?: () => void;
  onRest?: () => void;
  controls?: () => Iterable<Element>;
  onContextLost?: () => void;
  onLeave?: () => void;
  onReady?: () => void;
  onUnavailable?: () => void;
  onPick?: (target: Pick) => void;
}

function viewpoint(view: HouseView) {
  if (view.kind === "outside") return { angle: 0.5, polar: 1.23, radius: 27, target: new Vector3(0, 3.8, 0) };
  if (view.kind === "house") {
    const both = view.floor === "all";
    const y = view.floor === "all" ? (floorLevel(2) + EXPLODE) / 2 + 1.45 : floorLevel(view.floor) + 1.1;
    return { angle: 0.38, polar: both ? 1.04 : 0.83, radius: both ? 28 : 22, target: new Vector3(0, y, 0) };
  }
  const room = interiors.find((r) => r.id === view.roomId)!;
  const [x0, x1, z0, z1] = room.bounds;
  const { x, z } = roomCentre(room);
  return { angle: roomAngle(room), polar: 0.91, radius: 3.9 + Math.hypot(x1 - x0, z1 - z0) * 1.07,
    target: new Vector3(x, floorLevel(room.floor) + 1.08, z) };
}

export function createStudioScene(canvas: HTMLCanvasElement, options: SceneOptions = {}): StudioScene | null {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: coarse ? "low-power" : "default" });
  if (!context || context.isContextLost()) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const world = new Scene(), camera = new PerspectiveCamera(34, 1, 0.1, 180);
  const sun = new DirectionalLight(0xfff1dd, 2);
  sun.position.set(12, 24, 15);
  sun.castShadow = true;
  const shadowSize = coarse ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 18, bottom: -14, near: 1, far: 62 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.014;
  const fill = new DirectionalLight(0xe2edff, 0.78);
  fill.position.set(-6, 8, -7);
  const orbitGround = new Color(0xa89e87), walkGround = new Color(0xe6dfd2);
  const sky = new HemisphereLight(0xfffcf4, orbitGround, 1.65);
  const bounce = new DirectionalLight(0xffffff, 0);
  bounce.position.set(0.22, 0.45, 0.87);
  const orbitFill = fill.position.clone(), walkFill = new Vector3(-10, 2, -4.5);
  world.add(sky, sun, fill, bounce);

  const colors = initialColors();
  const resources = new ModelResources(colors);
  let house: ReturnType<typeof buildHouse>;
  try {
    house = buildHouse(resources, requestDraw);
  } catch {
    resources.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    return null;
  }
  world.add(house.root);

  let view: HouseView = { kind: "outside" };
  const initial = viewpoint(view);
  const angle = new Channel(initial.angle), polar = new Channel(initial.polar), radius = new Channel(initial.radius);
  const tx = new Channel(initial.target.x), ty = new Channel(initial.target.y), tz = new Channel(initial.target.z);
  const compactWidth = new Channel(initial.radius * 1.3), compactMinimum = new Channel(initial.radius);
  const compactDrop = new Channel(0);
  const cameraChannels = [angle, polar, radius, tx, ty, tz, compactWidth, compactMinimum, compactDrop];
  let flying = false;
  let walker: ReturnType<typeof createWalker> | undefined;
  function getWalker() {
    return walker ??= createWalker(house.footprints, {
      compact: () => camera.aspect <= 1.15,
      onRoute: options.onRoute,
      onBlocked: options.onBlocked,
    });
  }
  const blend = new Channel(0);
  const orbitPosition = new Vector3(), orbitTarget = new Vector3();
  const eyePosition = new Vector3(), eyeTarget = new Vector3(), overhead = new Vector3(), target = new Vector3();
  let returnOrbit: { roomId: InteriorId; angle: number } | undefined;
  let wasMoving = false;
  const walkTurn = new Channel(0);
  function walkInput() {
    wasMoving = true;
    options.onMove?.();
  }
  const maps: Partial<Record<Floor, SVGGElement | null>>[] = [{}, {}];
  const ring = new RingGeometry(0.095, 0.125, 32);
  function floorRing() {
    const mesh = new Mesh(ring, new MeshBasicMaterial({ color: 0x202322, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI/2;
    mesh.visible = false;
    world.add(mesh);
    return mesh;
  }
  const hoverRing = floorRing(), tapRing = floorRing();
  let tappedAt = 0;
  resources.onDispose(() => { ring.dispose(); hoverRing.material.dispose(); tapRing.material.dispose(); });
  let clock = 0, lastFrame: number | null = null, raf: number | null = null;
  let width = 0, height = 0, pixelRatio = 0;
  let visible = typeof IntersectionObserver === "undefined", disposed = false, firstFrame = true;
  let mapVisible = false;
  const needsFrame = () => visible || (mapVisible && view.kind === "walk");
  let skipShadow = false;
  let spinFrom = performance.now() + 2000, spinTimer = 0;
  let cancelIdle: (() => void) | undefined;
  const events = new AbortController();
  let drag: { id: number; x: number; y: number; angle: number; pitch: number; start: number; horizontal: boolean } | null = null;
  const ray = new Raycaster(), pointer = new Vector2(), point = new Vector3();
  const hits: Intersection[] = [];
  const meshes: Mesh[] = [];
  const collectMesh = (o: Object3D) => { if (o instanceof Mesh) meshes.push(o); };
  let hover = false, hoverDirty = false, hoverX = 0, hoverY = 0, hovered: Pick | undefined;
  const sides = ["above", "right", "left", "below", "above", "below", "above", "below"] as const;
  const tags = interiors.map((room) => ({
    id: room.id, floor: room.floor, centre: roomCentre(room), el: undefined as HTMLElement | undefined,
    width: 0, height: 0, ax: 0, ay: 0, eligible: false,
    side: -1, left: 0, top: 0, bestSide: -1, bestLeft: 0, bestTop: 0, shown: false,
  }));
  let measureTags = true;
  const controls: { left: number; right: number; top: number; bottom: number }[] = [];

  function requestDraw() {
    if (!disposed && needsFrame() && !document.hidden && raf === null) raf = requestAnimationFrame(draw);
  }
  function hold(ms = 3000) {
    window.clearTimeout(spinTimer);
    spinTimer = 0;
    spinFrom = performance.now() + ms;
  }
  function releaseDrag() {
    const previous = drag;
    drag = null;
    if (previous && canvas.hasPointerCapture(previous.id)) canvas.releasePointerCapture(previous.id);
  }
  function pause() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = lastFrame = null;
    window.clearTimeout(spinTimer);
    spinTimer = 0;
    releaseDrag();
    walker?.keys.clear();
    hover = false;
    hoverRing.visible = false;
    markHover(undefined);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 2 : 1.5);
    if (width === w && height === h && pixelRatio === dpr) return;
    width = w;
    height = h;
    pixelRatio = dpr;
    if (w && h) {
      renderer.setDrawingBufferSize(w, h, dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      measureTags = true;
    }
  }
  function placeCamera() {
    const compact = camera.aspect <= 1.15;
    const r = compact ? Math.max(compactMinimum.value, compactWidth.value / camera.aspect)
      : radius.value * Math.max(1, 1.3 / camera.aspect);
    const targetY = ty.value - (compact ? compactDrop.value : 0);
    const horizontal = r * Math.sin(polar.value);
    orbitPosition.set(tx.value + horizontal * Math.sin(angle.value), targetY + r * Math.cos(polar.value),
      tz.value + horizontal * Math.cos(angle.value));
    orbitTarget.set(tx.value, targetY, tz.value);
    const t = Math.max(0, Math.min(1, blend.value));
    camera.position.copy(orbitPosition);
    target.copy(orbitTarget);
    if (walker && t > 0) {
      const { x, z, yaw, pitch, floor } = walker.pose;
      eyePosition.set(x, walker.eye, z);
      eyeTarget.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
        .multiplyScalar(2).add(eyePosition);
      overhead.set(x, Math.max(walker.eye, floorLevel(floor) + WALL + 0.55), z);
      // Stop horizontal travel above the room, then accelerate into the descent.
      // The blend channel already eases at the two ends of the whole flight.
      if (t < 0.55) camera.position.lerpVectors(orbitPosition, overhead, 1 - (1 - t / 0.55) ** 2);
      else camera.position.lerpVectors(overhead, eyePosition, ((t - 0.55) / 0.45) ** 2);
      target.lerp(eyeTarget, t);
    }
    camera.lookAt(target);
    const fov = 34 + ((camera.aspect < 1 ? 78 : 70) - 34) * t;
    const near = blend.moving ? 0.05 : 0.1;
    if (camera.fov !== fov || camera.near !== near) {
      camera.fov = fov;
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }
  placeCamera();

  function pick(x: number, y: number) {
    if (!width || !height) return;
    pointer.set(x / width * 2 - 1, 1 - y / height * 2);
    ray.setFromCamera(pointer, camera);
    meshes.length = hits.length = 0;
    for (const group of house.root.children) if (group !== house.garden) group.traverseVisible(collectMesh);
    ray.intersectObjects(meshes, false, hits);
    const hit = hits[0];
    if (!hit) return;
    let floor: Floor | undefined, hitRoom: InteriorId | undefined;
    for (let obj: Object3D | null = hit.object; obj; obj = obj.parent) {
      if (obj.userData.floor) floor = obj.userData.floor;
      if (obj.userData.room) hitRoom = obj.userData.room;
    }
    if (view.kind === "outside") return { id: "inside" as const };
    if (!floor || (view.kind === "house" && view.floor !== "all" && floor !== view.floor)) return;
    if (view.kind === "room" && floor !== roomById[view.roomId].floor) return;
    const { x: px, y: py, z: pz } = hit.point;
    const above = py-house.floors[floor].position.y;
    const tread = floor === 1 && px >= 0.94 && px <= 1.98 && pz < -0.29 && pz >= -3.04 && above > 0.05;
    const id = hitRoom ?? roomAt(px, pz, floor);
    if (!id) return;
    const surface = tread || (above >= -0.01 && above <= 0.035 && (hit.face?.normal.y ?? 0) > 0.9);
    if (view.kind === "walk" && walker && !tread) {
      const destination = walker.destination({ x: px, z: pz, floor }, id, surface);
      return { id, surface: true, tread, ...destination, y: floorLevel(floor) + 0.024 };
    }
    return { id, floor, surface, tread, x: px, y: py, z: pz };
  }
  function markHover(id: Pick | undefined) {
    canvas.style.cursor = id ? "pointer" : "";
    if (id === hovered) return;
    hovered = id;
    for (const tag of tags) tag.el?.toggleAttribute("data-hover", tag.id === id);
  }
  function hideTags() {
    for (const tag of tags) {
      tag.el?.removeAttribute("data-shown");
      tag.shown = false;
    }
  }
  function placeTags() {
    if (view.kind !== "house") return;
    if (flying || house.floorOrRoofMoving) { if (tags.some(tag => tag.shown)) hideTags(); return; }
    if (measureTags) {
      for (const tag of tags) {
        tag.width = tag.el?.offsetWidth ?? 0;
        tag.height = tag.el?.offsetHeight ?? 0;
      }
      controls.length = 0;
      const origin = canvas.getBoundingClientRect();
      for (const button of options.controls?.() ?? []) {
        const rect = button.getBoundingClientRect();
        if (rect.width && rect.height) controls.push({
          left: rect.left - origin.left, right: rect.right - origin.left,
          top: rect.top - origin.top, bottom: rect.bottom - origin.top,
        });
      }
      measureTags = false;
    }
    let eligible = 0;
    for (const tag of tags) {
      point.set(tag.centre.x, house.floors[tag.floor].position.y + 0.9, tag.centre.z).project(camera);
      tag.ax = Math.round((point.x + 1) * width / 2);
      tag.ay = Math.round((1 - point.y) * height / 2);
      tag.eligible = !!tag.el && (view.floor === "all" || view.floor === tag.floor) &&
        house.floors[tag.floor].visible && Math.abs(point.z) <= 1 && Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1;
      if (tag.eligible) eligible++;
    }

    // A greedy first pass usually fits. Give later rooms first choice if
    // necessary, retaining the first maximum so resting labels stay stable.
    // Narrow buttons add four pixels of vertical padding between label and stem.
    const stemLength = (i: number) => Math.min(width < 480 ? 36 : 40, 8 + Math.floor(i / sides.length) * 8);
    let best = -1;
    for (let first = 0; first < tags.length && best < eligible; first++) {
      const placed: { label: Rect; stem: Rect }[] = [];
      for (const tag of tags) tag.side = -1;
      for (let j = 0; j < tags.length; j++) {
        const tag = tags[(first + j) % tags.length];
        if (!tag.eligible) continue;
        for (let i = 0; i < sides.length * 5; i++) {
          const variant = i % sides.length;
          const side = sides[variant];
          const stem = stemLength(i);
          const anchorX = variant < 4 ? tag.width / 2 : variant < 6 ? 8 : tag.width - 8;
          const x = Math.round(side === "right" ? tag.ax + stem : side === "left" ? tag.ax - tag.width - stem : tag.ax - anchorX);
          const y = Math.round(side === "above" ? tag.ay - tag.height - stem : side === "below" ? tag.ay + stem : tag.ay - tag.height / 2);
          if (x < 0 || x + tag.width > width || y < 0 || y + tag.height > height) continue;
          const label = { left: x, top: y, right: x + tag.width, bottom: y + tag.height };
          const stemBoundsForTag = stemBounds(label, tag.ax, tag.ay);
          if (controls.some(control => overlaps(label, control) || overlaps(stemBoundsForTag, control))) continue;
          if (placed.some(other => tagConflict(label, stemBoundsForTag, other))) continue;
          placed.push({ label, stem: stemBoundsForTag });
          tag.left = x;
          tag.top = y;
          tag.side = i;
          break;
        }
      }
      if (placed.length > best) {
        best = placed.length;
        for (const tag of tags) {
          tag.bestLeft = tag.left;
          tag.bestTop = tag.top;
          tag.bestSide = tag.side;
        }
      }
    }
    for (const tag of tags) {
      const el = tag.el;
      if (!el) continue;
      const show = tag.bestSide >= 0;
      if (show) {
        el.style.transform = `translate(${tag.bestLeft}px, ${tag.bestTop}px)`;
        el.style.setProperty("--anchor-x", `${tag.ax - tag.bestLeft}px`);
        el.style.setProperty("--stem", `${stemLength(tag.bestSide)}px`);
        const side = sides[tag.bestSide % sides.length];
        if (el.dataset.side !== side) el.dataset.side = side;
      }
      if (show !== tag.shown) el.toggleAttribute("data-shown", show);
      tag.shown = show;
    }
  }

  async function prepareRooms() {
    cancelIdle = undefined;
    try {
      if (disposed) return;
      house.buildInteriors();
      getWalker();
      const groups = [
        house.floors[1], house.floors[2], house.contents[1], house.contents[2],
        ...house.ceilings, ...house.tallFurniture.values(),
      ];
      function withRooms<T>(run: () => T) {
        const previous = groups.map(g => g.visible);
        groups.forEach(g => { g.visible = true; });
        try { return run(); }
        finally { groups.forEach((g, i) => { g.visible = previous[i]; }); }
      }
      await withRooms(() => renderer.compileAsync(world, camera));
      if (disposed || view.kind !== "outside") return;
      const warmup = new WebGLRenderTarget(1, 1);
      try {
        renderer.setRenderTarget(warmup);
        renderer.shadowMap.needsUpdate = true;
        withRooms(() => renderer.render(world, camera));
      } finally {
        renderer.setRenderTarget(null);
        warmup.dispose();
        renderer.shadowMap.needsUpdate = true;
        requestDraw();
      }
    } catch { if (!disposed) requestDraw(); }
  }

  function draw(time: number) {
    raf = null;
    if (disposed || !needsFrame() || document.hidden) return;
    try {
      resize();
      if (!width || !height) return;
      const dt = lastFrame === null ? 0 : Math.min(50, Math.max(0, time - lastFrame));
      clock += dt;
      lastFrame = time;
      let cameraMoving = false;
      for (let i = 0; i < cameraChannels.length; i++) {
        const channel = cameraChannels[i];
        channel.advance(clock, reduced.matches);
        if (channel.moving) cameraMoving = true;
      }
      blend.advance(clock,reduced.matches);
      cameraMoving ||= blend.moving;
      if (!cameraMoving) flying = false;
      if (view.kind === "walk" && walker) {
        if (walkTurn.moving) walker.pose.yaw = walkTurn.advance(clock, reduced.matches);
        cameraMoving ||= walkTurn.moving;
        if (!blend.moving) walker.advance(dt/1000,reduced.matches,!!drag);
        if (wasMoving && !walker.active && !walkTurn.moving && !drag) { wasMoving = false; options.onRest?.(); }
        const roomId = walker.room;
        if (roomId && roomId !== view.roomId) {
          view = { kind: "walk", roomId };
          options.onRoomChange?.(roomId);
        }
        const pose = walker.pose;
        for (const markers of maps) {
          markers[pose.floor]?.setAttribute("transform", `translate(${2+(pose.x+5)*24} ${2+(pose.z+4)*24}) rotate(${-pose.yaw*180/Math.PI})`);
          for (const floor of [1,2] as const) markers[floor]?.setAttribute("visibility", floor === pose.floor ? "visible" : "hidden");
        }
      }
      if (!visible) {
        if (cameraMoving || walker?.active) requestDraw();
        else lastFrame = null;
        return;
      }
      if (tapRing.visible) {
        tapRing.material.opacity = Math.max(0,1-(clock-tappedAt)/400);
        tapRing.visible = tapRing.material.opacity > 0;
      }
      const spin = view.kind === "outside" && !cameraMoving && !drag && !reduced.matches;
      if (spin && time >= spinFrom) angle.value += Math.min(50, dt) * 0.00009;
      placeCamera();
      const walkBlend = Math.max(0, Math.min(1, blend.value));
      const walkLight = view.kind === "walk" ? walkBlend : walkBlend ** 2;
      sky.intensity = 1.65 + 0.95 * walkLight;
      sky.groundColor.lerpColors(orbitGround, walkGround, walkLight);
      sun.intensity = 2 - 1.1 * walkLight;
      // Balance the two unshadowed fills across the wall normals, even under the upstairs slab.
      fill.position.lerpVectors(orbitFill, walkFill, walkLight);
      fill.intensity = 0.78 + 0.15 * walkLight;
      bounce.intensity = 0.38 * walkLight;
      const inside = !!walker && view.kind === "walk" && camera.position.y < floorLevel(walker.pose.floor) + WALL &&
        roomAt(camera.position.x, camera.position.z, walker.pose.floor) === view.roomId;
      const gardenVisible = house.garden.visible;
      const wallCamera = blend.moving && view.kind === "room" ? orbitPosition : camera.position;
      house.advance(wallCamera, clock, reduced.matches, walkBlend, blend.moving, inside);
      if (house.moved || (skipShadow && !house.moving)) {
        skipShadow = house.moving && !skipShadow;
        renderer.shadowMap.needsUpdate = !skipShadow;
      }
      if (gardenVisible !== house.garden.visible) renderer.shadowMap.needsUpdate = true;
      placeTags();
      // Raycaster produces hit records. Keep those off the steady-state
      // turntable path, and coalesce pointer samples to one pick per frame.
      if (cameraMoving || house.moving || walker?.active || (spin && time >= spinFrom)) {
        hoverDirty = true;
        hoverRing.visible = false;
      } else if (hover && !drag && hoverDirty) {
        house.root.updateMatrixWorld();
        const hit = pick(hoverX, hoverY);
        if (view.kind === "walk") {
          hoverRing.visible = !!hit?.surface && !blend.moving;
          if (hit?.surface) hoverRing.position.set(hit.x, hit.y + 0.013, hit.z);
          canvas.style.cursor = hoverRing.visible ? "pointer" : "";
        } else markHover(hit?.id);
        hoverDirty = false;
      }
      renderer.render(world, camera);
      if (firstFrame) {
        firstFrame = false;
        options.onReady?.();
        if (typeof window.requestIdleCallback === "function") {
          const id = window.requestIdleCallback(prepareRooms, { timeout: 1000 });
          cancelIdle = () => window.cancelIdleCallback(id);
        } else {
          const id = window.setTimeout(prepareRooms, 32);
          cancelIdle = () => window.clearTimeout(id);
        }
      }
      if (cameraMoving || house.moving || walker?.active || tapRing.visible || (spin && time >= spinFrom)) requestDraw();
      else {
        lastFrame = null;
        if (spin && !spinTimer) spinTimer = window.setTimeout(() => { spinTimer = 0; requestDraw(); }, spinFrom - time);
      }
    } catch { unavailable(); }
  }

  function aim(channel: Channel, value: number, duration: number, ease: Ease) {
    channel.retarget(value, clock, reduced.matches ? 0 : duration, ease);
  }
  function setView(next: HouseView, saved?: { angle: number; walk?: WalkPose }) {
    if (disposed || (!saved && sameView(view, next))) return;
    const walking = next.kind === "walk", crossing = walking || view.kind === "walk";
    const instant = reduced.matches || !!saved;
    walker?.stop();
    hoverRing.visible = tapRing.visible = false;
    if (crossing || saved) {
      if (walking && view.kind === "room") returnOrbit = { roomId: view.roomId, angle: angle.value };
      const end = walking ? 1 : 0;
      blend.retarget(end, clock, instant ? 0 : 1100 * Math.abs(end - blend.value), turn);
    }
    walkTurn.moving = false;
    for (const markers of maps) for (const floor of [1,2] as const) markers[floor]?.setAttribute("visibility","hidden");
    canvas.style.touchAction = walking ? "none" : "pan-y";
    releaseDrag();
    hold(2000);
    measureTags = true;
    hideTags();
    markHover(undefined);
    const duration = instant || crossing ? 0 : view.kind === "room" && next.kind === "room" ? 750 : 950;
    view = next;
    const to = viewpoint(view);
    const orbitAngle = crossing && next.kind === "room" && returnOrbit?.roomId === next.roomId ? returnOrbit.angle : to.angle;
    const delta = (saved?.angle ?? (walking ? angle.value : orbitAngle)) - angle.value;
    if (walking && !saved) {
      for (const channel of cameraChannels) aim(channel, channel.value, 0, flight);
    } else {
      aim(angle, angle.value + Math.atan2(Math.sin(delta), Math.cos(delta)), duration, flight);
      aim(polar, to.polar, duration, flight);
      aim(radius, to.radius, duration, flight);
      const floor = next.kind === "house" ? next.floor : null;
      aim(compactWidth, floor === "all" ? 26.75 : floor === 1 ? 25 : floor === 2 ? 25.6 : to.radius*1.3, duration, flight);
      aim(compactMinimum, floor === "all" ? 26.75 : floor === 1 ? 22.65 : floor === 2 ? 24.6 : to.radius, duration, flight);
      aim(compactDrop, floor === "all" ? 1.075 : floor === 2 ? 1.95 : 0, duration, flight);
      aim(tx, to.target.x, duration, flight);
      aim(ty, to.target.y, duration, flight);
      aim(tz, to.target.z, duration, flight);
    }
    flying = !instant;
    try {
      const walkFloor = next.kind === "walk" ? (roomById[next.roomId].floor || undefined) : crossing || blend.moving ? walker?.pose.floor : undefined;
      house.setView(next, camera.position, clock, instant, walkFloor);
      if (next.kind === "walk") {
        getWalker().enter(next.roomId,saved?.walk);
        options.onWalk?.(next.roomId);
      }
    } catch {
      unavailable();
      return;
    }
    requestDraw();
  }
  function rotateBy(degrees: number) {
    if (disposed) return;
    hold();
    if (view.kind === "walk" && walker) {
      walker.stop();
      if (!walkTurn.moving) walkTurn.retarget(walker.pose.yaw, clock, 0, turn);
      aim(walkTurn, walkTurn.to - degrees * Math.PI / 180, 320, turn);
      walker.pose.yaw = walkTurn.value;
      walkInput();
      requestDraw();
      return;
    }
    aim(angle, (angle.moving ? angle.to : angle.value) + degrees * Math.PI / 180, 600, turn);
    requestDraw();
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    hold();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: view.kind === "walk" && walker ? walker.pose.yaw : angle.value, pitch: walker?.pose.pitch ?? 0, start: e.timeStamp, horizontal: false };
    if (view.kind === "walk") { walker?.stop(); walkTurn.moving = false; walkInput(); }
    canvas.setPointerCapture(e.pointerId);
  }, { signal: events.signal });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) {
      if (e.pointerType === "mouse") {
        if (view.kind === "outside") hold();
        hover = hoverDirty = true; hoverX = e.offsetX; hoverY = e.offsetY;
        requestDraw();
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.hypot(dx, dy) < (coarse ? 12 : 6)) return;
      if (view.kind !== "walk" && Math.abs(dy) > Math.abs(dx)) {
        releaseDrag();
        requestDraw();
        return;
      }
      drag.horizontal = true;
      if (view.kind !== "walk") drag.angle = angle.value;
      hoverRing.visible = false;
      markHover(undefined);
    }
    if (view.kind === "walk" && walker) {
      walker.pose.yaw = drag.angle + dx*0.005;
      walker.pose.pitch = Math.max(-0.6,Math.min(0.6,drag.pitch+dy*0.004));
    } else aim(angle, drag.angle - dx * 0.009, 0, turn);
    requestDraw();
  }, { signal: events.signal });
  canvas.addEventListener("pointerleave", () => { hover = hoverRing.visible = false; markHover(undefined); requestDraw(); }, { signal: events.signal });
  function endDrag(e: PointerEvent) {
    if (e.pointerId !== drag?.id) return;
    const tap = e.type === "pointerup" && !drag.horizontal && e.timeStamp - drag.start <= 450 &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (coarse ? 12 : 6);
    releaseDrag();
    hold();
    if (tap) {
      const hit = pick(e.offsetX, e.offsetY);
      if (view.kind === "walk" && walker) {
        if (hit?.surface) {
          tapRing.position.set(hit.x,hit.y+0.015,hit.z);
          tapRing.visible = true;
          tappedAt = clock;
          if (hit.tread) walker.stairs(reduced.matches);
          else walker.moveTo(hit,reduced.matches);
          walkInput();
        }
      } else if (hit) options.onPick?.(hit.id);
    }
    requestDraw();
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"] as const)
    canvas.addEventListener(name, endDrag, { signal: events.signal });
  canvas.addEventListener("keydown", (e) => {
    if (view.kind === "walk" && walker) {
      const key = e.key.toLowerCase();
      if (!e.ctrlKey && !e.metaKey && !e.altKey && walkKeys.has(key)) {
        e.preventDefault(); walkTurn.moving = false; walker.keyDown(key); walkInput(); requestDraw();
      }
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    rotateBy(e.key === "ArrowLeft" ? -15 : 15);
  }, { signal: events.signal });

  window.addEventListener("keydown", e => {
    if (view.kind !== "walk" || e.key !== "Escape" || e.isComposing) return;
    const target = e.target;
    if (target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable)) return;
    if (target instanceof HTMLInputElement && (target.selectionStart !== null || ["number", "email"].includes(target.type))) return;
    e.preventDefault();
    options.onLeave?.();
  }, { signal: events.signal });
  canvas.addEventListener("keyup", e => walker?.keys.delete(e.key.toLowerCase()), { signal: events.signal });
  canvas.addEventListener("blur", () => walker?.keys.clear(), { signal: events.signal });
  window.addEventListener("blur", () => walker?.keys.clear(), { signal: events.signal });

  const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) pause();
    requestDraw();
  });
  observer?.observe(canvas);
  const mapObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
    mapVisible = entry.isIntersecting;
    if (view.kind === "walk") requestDraw();
  });
  const sizer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
    measureTags = true;
    requestDraw();
  });
  sizer?.observe(canvas);
  window.addEventListener("resize", requestDraw, { signal: events.signal });
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : requestDraw(), { signal: events.signal });
  reduced.addEventListener("change", requestDraw, { signal: events.signal });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); (options.onContextLost ?? unavailable)(); }, { signal: events.signal });
  function dispose() {
    if (disposed) return;
    disposed = true;
    pause();
    hideTags();
    cancelIdle?.();
    events.abort();
    sizer?.disconnect();
    observer?.disconnect();
    mapObserver?.disconnect();
    resources.dispose();
    sun.shadow.dispose();
    world.clear();
    renderer.dispose();
  }
  function unavailable() {
    dispose();
    options.onUnavailable?.();
  }
  requestDraw();
  return {
    setView, rotateBy, dispose,
    attachMap(floor, marker, mini = false) {
      maps[Number(mini)][floor] = marker;
      const section = marker?.closest("section");
      if (section && !mini) mapObserver?.observe(section);
      requestDraw();
    },
    walkToRoom(id) {
      if (view.kind !== "walk") return;
      walkTurn.moving = false; walker?.roomTarget(id,reduced.matches); walkInput(); requestDraw();
    },
    stepForward() {
      if (view.kind !== "walk") return;
      walkTurn.moving = false;
      walker?.stepForward(reduced.matches);
      walkInput();
      requestDraw();
    },
    stairs() {
      if (view.kind !== "walk") return;
      walkTurn.moving = false; walker?.stairs(reduced.matches); walkInput(); requestDraw();
    },
    restore(design) {
      setView(design.view,design);
      for (const key of Object.keys(colors)) {
        const [id, part] = key.split(".") as [RoomId,Part];
        this.setColor(part,design.colors[key],id);
      }
    },
    attachTags(elements) {
      hideTags();
      for (const tag of tags) {
        if (tag.el) sizer?.unobserve(tag.el);
        tag.el = elements[tag.id];
        if (tag.el) sizer?.observe(tag.el);
      }
      measureTags = true;
      requestDraw();
    },
    setColor(part, hex, id = view.kind === "room" || view.kind === "walk" ? view.roomId : "facade") {
      if (disposed) return;
      const key = colorKey(id, part);
      if (!(key in colors) || colors[key] === hex) return;
      colors[key] = hex;
      resources.recolor(id, part, hex);
      hold();
      requestDraw();
    },
    getState: () => ({
      view: view.kind === "walk" && walker?.room ? { kind: "walk", roomId: walker.room } : { ...view },
      colors: { ...colors }, angle: angle.value,
      walk: view.kind === "walk" && walker ? { ...walker.pose } : undefined,
    }),
  };
}
