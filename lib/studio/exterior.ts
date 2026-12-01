import { Group, Shape, ShapeGeometry } from "three";
import { interiors } from "./catalog";
import type { ModelResources } from "./model";
import { edges, edgeSpan, FOUNDATION, PLAN, STOREY, WALL, windowCentres } from "./plan";
import { finishWall, wallPiece, type WallPiece } from "./wall";

export function buildShell(resources: ModelResources, redraw: () => void) {
  const foundation = new Group(), roof = new Group(), garden = new Group();
  const walls: WallPiece[] = [];
  const bounds = [PLAN.x0, PLAN.x1, PLAN.z0, PLAN.z1] as const;
  const width = PLAN.x1 - PLAN.x0, depth = PLAN.z1 - PLAN.z0;
  const thickness = 0.15;
  const siding = resources.paint("facade", "siding"), trim = resources.paint("facade", "trim");
  const shingles = resources.paint("facade", "roof"), shutters = resources.paint("facade", "shutters");
  const door = resources.paint("facade", "door");
  const stone = resources.solid(0x9a958c);
  const glass = resources.solid(0x334452, { roughness: 0.2, metalness: 0.3 });
  resources.shapes(foundation).box(width + 0.4, FOUNDATION, depth + 0.4, stone, 0, FOUNDATION / 2, 0);

  const entry = interiors.find((room) => room.id === "hall")!;
  const [, doorX, doorWidth] = entry.doors.find(([edge]) => edge === "s")!;

  for (const floor of [1, 2] as const) {
    const height = floor === 1 ? STOREY : WALL;
    for (const edge of edges) {
      const piece = wallPiece("shell", floor, edge, bounds, height, true);
      const { alongX, across, start, end } = edgeSpan(bounds, edge);
      // Build each elevation in its own XY plane, with +Z pointing outdoors.
      const body = new Group(), detail = new Group();
      const angle = { s: 0, n: Math.PI, w: -Math.PI / 2, e: Math.PI / 2 }[edge];
      for (const frame of [body, detail]) {
        frame.rotation.y = angle;
        frame.position.set(alongX ? 0 : across, 0, alongX ? across : 0);
      }
      piece.group.add(body);
      piece.upper.add(detail);
      const { box } = resources.shapes(body);
      const upper = resources.shapes(detail);
      const length = end - start + (alongX ? 2 * thickness : 0);
      const entrance = floor === 1 && edge === "s";
      if (entrance) {
        const left = doorX - doorWidth / 2, right = doorX + doorWidth / 2;
        box(left + length / 2, height, thickness, siding, (left - length / 2) / 2, height / 2, thickness / 2);
        box(length / 2 - right, height, thickness, siding, (right + length / 2) / 2, height / 2, thickness / 2);
        upper.box(doorWidth, height - 2.12, thickness, siding, doorX, (height + 2.12) / 2, thickness / 2);
      } else {
        box(length, height, thickness, siding, 0, height / 2, thickness / 2);
      }
      for (const side of [-1, 1]) {
        box(0.18, height, 0.045, trim, side * (length - 0.18) / 2, height / 2, thickness + 0.02);
      }
      box(length + 0.04, floor === 1 ? 0.18 : 0.22, 0.075, trim, 0, height - 0.09, thickness + 0.033);
      const face = thickness + 0.035;
      for (const room of interiors) {
        if (room.floor !== floor) continue;
        for (const centre of windowCentres(room, edge)) {
          const x = edge === "n" || edge === "e" ? -centre : centre;
          upper.box(1.1, 1.3, 0.05, glass, x, 1.55, face);
          upper.box(1.32, 0.12, 0.12, trim, x, 2.25, face + 0.015);
          upper.box(1.36, 0.085, 0.2, trim, x, 0.86, face + 0.045);
          for (const side of [-1, 1]) {
            upper.box(0.1, 1.32, 0.09, trim, x + side * 0.6, 1.55, face + 0.02);
            if (edge === "s") upper.box(0.41, 1.38, 0.055, shutters, x + side * 0.885, 1.55, face);
            upper.box(1.1, 0.032, 0.045, trim, x, 1.55 + side * 0.32, face + 0.034);
          }
          upper.box(0.04, 1.3, 0.055, trim, x, 1.55, face + 0.034);
          upper.box(1.1, 0.055, 0.07, trim, x, 1.55, face + 0.045);
        }
      }
      if (entrance) {
        const x = doorX, w = doorWidth;
        upper.box(w, 2.12, 0.08, door, x, 1.06, face);
        for (const y of [0.45, 1.22, 1.79]) {
          for (const dx of [-0.23, 0.23]) upper.box(0.33, y === 1.79 ? 0.3 : 0.52, 0.035, door, x + dx, y, face + 0.052);
        }
        upper.ball(0.055, resources.solid(0xc9a45a, { metalness: 0.5 }), x + 0.38, 1.02, face + 0.11);
        for (const side of [-1, 1]) {
          upper.box(0.13, 2.19, 0.14, trim, x + side * (w + 0.13) / 2, 1.095, face);
          const cx = x + side * 1.02;
          upper.box(0.25, 0.16, 0.25, trim, cx, 0.08, 1.3);
          upper.cylinder(0.083, 0.105, 2.19, trim, cx, 1.235, 1.3);
          upper.box(0.26, 0.14, 0.26, trim, cx, 2.37, 1.3);
        }
        upper.box(w + 0.36, 0.15, 0.16, trim, x, 2.19, face + 0.014);
        upper.box(2.55, 0.18, 1.61, trim, x, 2.52, 0.88);
        upper.box(2.62, 0.075, 1.68, trim, x, 2.66, 0.88).rotation.x = 0.075;
        for (let step = 0; step < 3; step++) {
          const h = FOUNDATION * (3 - step) / 3;
          upper.box(2.44 + step * 0.1, h, step === 0 ? 1.6 : 0.32, stone, x, -FOUNDATION + h / 2,
            step === 0 ? 0.84 : 1.8 + (step - 1) * 0.32);
        }
      }
      finishWall(resources, piece);
      walls.push(piece);
    }
  }

  const eaves = FOUNDATION + STOREY + WALL, halfDepth = depth / 2 + thickness;
  const pitch = Math.PI / 6, rise = halfDepth * Math.tan(pitch);
  const reach = halfDepth + 0.48, slope = reach / Math.cos(pitch), span = width + 1.18;
  const ridge = eaves + rise, mid = ridge - reach * Math.tan(pitch) / 2;
  const roofing = resources.shapes(roof);
  for (const side of [-1, 1]) {
    roofing.box(span, 0.15, slope, shingles, 0, mid + 0.08, side * reach / 2).rotation.x = side * pitch;
    roofing.box(span, 0.18, 0.12, trim, 0, ridge - reach * Math.tan(pitch), side * reach);
    for (const end of [-1, 1]) {
      roofing.box(0.13, 0.2, slope, trim, end * (span - 0.1) / 2, mid - 0.035, side * reach / 2).rotation.x = side * pitch;
    }
  }
  roofing.box(span, 0.13, 0.25, shingles, 0, ridge + 0.1, 0);
  const gable = resources.geometry("gable", () => {
    const shape = new Shape();
    shape.moveTo(-halfDepth, 0);
    shape.lineTo(halfDepth, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const geometry = new ShapeGeometry(shape);
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / width, uv.getY(i) / WALL);
    return geometry;
  });
  for (const side of [-1, 1]) {
    roofing.mesh(gable, siding, side * (width / 2 + thickness), eaves, 0).rotation.y = side * Math.PI / 2;
  }
  const brick = resources.solid(0x995c46);
  roofing.box(0.83, 2.5, 0.85, brick, -3.55, ridge - 0.26, -0.86);
  roofing.box(0.95, 0.15, 0.97, brick, -3.55, ridge + 0.97, -0.86);
  roofing.box(0.99, 0.09, 1.01, stone, -3.55, ridge + 1.08, -0.86);
  resources.batch(roof);

  const { lawn, box, ball, cylinder } = resources.shapes(garden);
  const leaf = resources.solid(0x5b8752, { flatShading: true });
  const darkLeaf = resources.solid(0x4a7444, { flatShading: true });
  lawn(17, resources.solid(0x82956c));
  box(1.45, 0.035, 10.1, resources.solid(0xcfc8ba), doorX, 0.018, 11.3);
  for (const [x, r] of [
    [-4.35, 0.58],
    [-2.85, 0.46],
    [2.7, 0.43],
    [4.45, 0.54],
    [-1.58, 0.37],
    [3.55, 0.33],
  ]) {
    ball(r, leaf, x, r * 0.8, 4.75, true);
  }
  for (const [x, z, size] of [
    [-10.6, -4.3, 1.55],
    [10.8, -5.5, 1.7],
    [-12.2, 3.4, 1.12],
  ]) {
    cylinder(0.12 * size, 0.18 * size, 1.6 * size, resources.solid(0x6b4f3a), x, 0.8 * size, z, 8);
    [
      [0, 2.1, 0, 1.15],
      [0.55, 1.75, 0.2, 0.8],
      [-0.5, 1.85, -0.2, 0.85],
      [0, 2.75, 0.1, 0.8],
    ].forEach(([dx, dy, dz, r], i) => {
      ball(r * size, i % 2 ? darkLeaf : leaf, x + dx * size, dy * size, z + dz * size, true);
    });
  }

  const sign = new Group();
  garden.add(sign);
  sign.position.set(-3.5, 0, 8.6);
  sign.rotation.y = 0.3;
  sign.scale.setScalar(1.18);
  const signBox = resources.shapes(sign).box;
  const white = resources.solid(0xfbfaf5);
  const logo = new Image();
  const face = resources.texture("yard-sign", 512, 600, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1d4f45";
    ctx.fillRect(0, 450, w, 150);
    ctx.textAlign = "center";
    ctx.font = "bold 64px Arial";
    ctx.fillText("UZCASA", 256, 245);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px Arial";
    ctx.fillText("FREE ESTIMATE", 256, 507);
    ctx.fillStyle = "#f2c230";
    ctx.font = "bold 45px Arial";
    ctx.fillText("(617) 571-1114", 256, 565);
  });
  logo.onload = () => {
    const ctx = (face.image as HTMLCanvasElement).getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 450);
    ctx.drawImage(logo, 46, 14, 420, 420);
    face.needsUpdate = true;
    redraw();
  };
  resources.onDispose(() => {
    logo.onload = null;
  });
  logo.src = "/brand/logo-round-sm.png";
  for (const side of [-1, 1]) signBox(0.06, 1.4, 0.06, resources.solid(0x343536), side * 0.55, 0.7, -0.04);
  signBox(1.3, 1.52, 0.05, white, 0, 1.45, 0);
  signBox(1.29, 1.51, 0.008, resources.material("sign-face", { map: face }), 0, 1.45, 0.029);

  resources.batch(garden);
  return { garden, foundation, roof, walls };
}
