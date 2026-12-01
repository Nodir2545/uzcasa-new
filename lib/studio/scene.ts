import {
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { colorKey, initialColors, roomById, type Colors, type Part, type RoomId } from "./catalog";
import { buildExterior } from "./exterior";
import { buildInterior, roomAngle } from "./interior";
import { ModelResources } from "./model";

export interface StudioScene {
  setView(roomId: RoomId): void;
  setColor(part: Part, hex: string, roomId?: RoomId): void;
  getState(): { roomId: RoomId; colors: Colors };
  rotateBy(degrees: number): void;
  dispose(): void;
}

interface SceneOptions {
  onReady?: () => void;
  onUnavailable?: () => void;
}

function viewpoint(id: RoomId) {
  const room = roomById[id];
  if (room.floor === 0) return { angle: 0.56, polar: 1.24, radius: 17.8, height: 2.58 };
  const [x0, x1, z0, z1] = room.bounds;
  return { angle: roomAngle(room), polar: 0.91, radius: 3.9 + Math.hypot(x1 - x0, z1 - z0) * 1.07, height: 1.08 };
}

type Pose = ReturnType<typeof viewpoint>;

// The exterior turns slowly on its own, a full turn in about 70 seconds, like a model on a turntable.
// It starts after a short pause and waits again whenever someone takes over.
const SPIN_RADIANS_PER_SECOND = 0.09;
const SPIN_AFTER_IDLE_MS = 2000;
const SPIN_RESUME_AFTER_MS = 3000;
type Tween = { from: Pose; to: Pose; elapsed: number; previous: number | null };

export function createStudioScene(canvas: HTMLCanvasElement, options: SceneOptions = {}): StudioScene | null {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: !coarse,
    powerPreference: coarse ? "low-power" : "default",
  });
  if (!context || context.isContextLost()) return null;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: !coarse });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const world = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 180);
  const sun = new DirectionalLight(0xfff1dd, 2.0);
  sun.position.set(7, 14, 9);
  sun.castShadow = true;
  const shadowSize = coarse ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 44 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.014;
  const fill = new DirectionalLight(0xe2edff, 0.78);
  fill.position.set(-6, 8, -7);
  world.add(new HemisphereLight(0xfffcf4, 0xa89e87, 1.65), sun, fill);

  const colors = initialColors();
  const resources = new ModelResources(colors);
  const models = new Map<RoomId, Group>();
  let roomId: RoomId = "facade";
  let displayed: Group | undefined;
  let pose = viewpoint(roomId);
  let tween: Tween | null = null;
  let raf: number | null = null;
  let width = 0,
    height = 0,
    pixelRatio = 0;
  let visible = typeof IntersectionObserver === "undefined";
  let disposed = false;
  let firstFrame = true;
  const events = new AbortController();
  let drag: { id: number; x: number; y: number; angle: number; horizontal: boolean } | null = null;
  let spinFrom = performance.now() + SPIN_AFTER_IDLE_MS;
  let lastFrame: number | null = null;
  function hold(ms = SPIN_RESUME_AFTER_MS) {
    spinFrom = performance.now() + ms;
  }
  const spinning = () => roomId === "facade" && !reducedMotion.matches && !drag && !tween;

  function requestDraw() {
    if (!disposed && visible && !document.hidden && raf === null) raf = requestAnimationFrame(draw);
  }
  function pause() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    lastFrame = null;
    if (tween) tween.previous = null;
    releaseDrag();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5);
    if (w !== width || h !== height || dpr !== pixelRatio) {
      width = w;
      height = h;
      pixelRatio = dpr;
      if (w && h) {
        renderer.setDrawingBufferSize(w, h, dpr);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    }
  }
  function advance(time: number) {
    if (!tween) return;
    const active = tween;
    if (active.previous !== null) active.elapsed += time - active.previous;
    active.previous = time;
    const t = reducedMotion.matches ? 1 : Math.min(active.elapsed / 600, 1);
    const ease = t * t * (3 - 2 * t);
    const blend = (key: keyof Pose) => MathUtils.lerp(active.from[key], active.to[key], ease);
    pose = { angle: blend("angle"), polar: blend("polar"), radius: blend("radius"), height: blend("height") };
    if (t === 1) tween = null;
  }

  function draw(time: number) {
    raf = null;
    if (disposed || !visible || document.hidden) return;
    try {
      resize();
      if (!width || !height) return;
      let model = models.get(roomId);
      if (!model) {
        const room = roomById[roomId];
        model = room.floor === 0 ? buildExterior(resources, requestDraw) : buildInterior(resources, room);
        models.set(roomId, model);
        world.add(model);
      }
      if (model !== displayed) {
        if (displayed) displayed.visible = false;
        displayed = model;
        model.visible = true;
        renderer.shadowMap.needsUpdate = true;
      }
      advance(time);
      const dt = lastFrame === null ? 0 : Math.min(time - lastFrame, 50) / 1000;
      lastFrame = time;
      const turning = spinning();
      if (turning && time >= spinFrom) pose = { ...pose, angle: pose.angle + SPIN_RADIANS_PER_SECOND * dt };
      const radius = pose.radius * Math.max(1, 1.3 / camera.aspect);
      camera.position.set(
        radius * Math.sin(pose.polar) * Math.sin(pose.angle),
        pose.height + radius * Math.cos(pose.polar),
        radius * Math.sin(pose.polar) * Math.cos(pose.angle),
      );
      camera.lookAt(0, pose.height, 0);
      renderer.render(world, camera);
      if (firstFrame) {
        firstFrame = false;
        options.onReady?.();
      }
      // keep drawing while a view change is easing, or while the exterior is (or is about to start) turning
      if (tween || turning) requestDraw();
      else lastFrame = null;
    } catch {
      unavailable();
    }
  }

  function transition(to: Pose) {
    const samePose = pose.angle === to.angle && pose.radius === to.radius && pose.polar === to.polar && pose.height === to.height;
    if (reducedMotion.matches || samePose) {
      pose = to;
      tween = null;
    } else tween = { from: { ...pose }, to, elapsed: 0, previous: null };
    requestDraw();
  }
  function setView(id: RoomId) {
    if (disposed || roomId === id) return;
    releaseDrag();
    roomId = id;
    hold(SPIN_AFTER_IDLE_MS);
    const to = viewpoint(id);
    // Take the short arc after multiple complete turns on the exterior.
    const delta = pose.angle - to.angle;
    pose.angle = to.angle + Math.atan2(Math.sin(delta), Math.cos(delta));
    transition(to);
  }
  function limitAngle(angle: number) {
    if (roomId === "facade") return angle;
    const center = viewpoint(roomId).angle;
    return MathUtils.clamp(angle, center - 0.52, center + 0.52);
  }
  function rotateBy(degrees: number) {
    if (disposed) return;
    hold();
    const to = tween?.to ?? pose;
    const angle = limitAngle(to.angle + MathUtils.degToRad(degrees));
    if (angle !== to.angle) transition({ ...to, angle });
  }
  function releaseDrag() {
    const previous = drag;
    drag = null;
    if (previous && canvas.hasPointerCapture(previous.id)) canvas.releasePointerCapture(previous.id);
    // the exterior's turntable picks up again once the drag is gone (requestDraw is a no-op while hidden)
    if (previous) requestDraw();
  }
  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      hold();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle: pose.angle, horizontal: false };
      canvas.setPointerCapture(event.pointerId);
    },
    { signal: events.signal },
  );
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x,
        dy = event.clientY - drag.y;
      if (!drag.horizontal) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          releaseDrag();
          return;
        }
        drag.horizontal = true;
      }
      const target = tween?.to ?? pose;
      pose = { ...target, angle: limitAngle(drag.angle - dx * 0.009) };
      tween = null;
      requestDraw();
    },
    { signal: events.signal },
  );
  function endDrag(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return;
    releaseDrag();
    hold();
    requestDraw();
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    canvas.addEventListener(event, endDrag, { signal: events.signal });
  }
  canvas.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      rotateBy(event.key === "ArrowLeft" ? -15 : 15);
    },
    { signal: events.signal },
  );

  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) requestDraw();
          else pause();
        });
  observer?.observe(canvas);
  const sizer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(requestDraw);
  sizer?.observe(canvas);
  window.addEventListener("resize", requestDraw, { signal: events.signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
      else requestDraw();
    },
    { signal: events.signal },
  );
  reducedMotion.addEventListener("change", requestDraw, { signal: events.signal });
  canvas.addEventListener("webglcontextlost", unavailable, { signal: events.signal });

  function dispose() {
    if (disposed) return;
    disposed = true;
    pause();
    events.abort();
    sizer?.disconnect();
    observer?.disconnect();
    resources.dispose();
    sun.shadow.dispose();
    world.clear();
    models.clear();
    renderer.dispose();
  }
  function unavailable() {
    dispose();
    options.onUnavailable?.();
  }
  requestDraw();
  return {
    setView,
    rotateBy,
    dispose,
    setColor(part, hex, id = roomId) {
      if (disposed) return;
      const key = colorKey(id, part);
      if (!(key in colors) || colors[key] === hex) return;
      colors[key] = hex;
      hold();
      resources.recolor(id, part, hex);
      if (id === roomId) requestDraw();
    },
    getState: () => ({ roomId, colors: { ...colors } }),
  };
}
