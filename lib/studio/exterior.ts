import { Group, Shape, ShapeGeometry } from "three";
import { ModelResources } from "./model";

export function buildExterior(resources: ModelResources, redraw: () => void) {
  const root = new Group();
  const { box, cylinder, ball, lawn, mesh } = resources.shapes(root);
  const siding = resources.paint("facade", "siding");
  const trim = resources.paint("facade", "trim");
  const shutters = resources.paint("facade", "shutters");
  const door = resources.paint("facade", "door");
  const roof = resources.paint("facade", "roof");
  const stone = resources.solid(0x9a958c);
  const glass = resources.solid(0x334452, { roughness: 0.2, metalness: 0.3 });
  const leaf = resources.solid(0x5b8752, { flatShading: true });
  const darkLeaf = resources.solid(0x4a7444, { flatShading: true });
  const eaves = 4.6,
    rise = 1.7,
    halfDepth = 2.25;
  lawn(10, resources.solid(0x82956c));
  box(6.3, 0.4, 4.8, stone, 0, 0.2, 0);
  box(6, 4.2, 4.5, siding, 0, 2.5, 0);

  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) box(0.22, 4.2, 0.22, trim, side * 2.95, 2.5, end * 2.2);
    box(6.12, 0.28, 0.1, trim, 0, eaves - 0.14, side * 2.27);
  }
  const pitch = Math.atan(rise / halfDepth);
  const overhang = 2.7,
    length = overhang / Math.cos(pitch);
  const roofCenter = eaves + rise - (overhang / 2) * Math.tan(pitch);
  for (const side of [-1, 1]) {
    box(6.8, 0.14, length, roof, 0, roofCenter + 0.08, (side * overhang) / 2).rotation.x = side * pitch;
    for (const end of [-1, 1]) {
      box(0.12, 0.24, length, trim, end * 3.38, roofCenter - 0.02, (side * overhang) / 2).rotation.x =
        side * pitch;
    }
  }
  box(6.8, 0.12, 0.28, roof, 0, eaves + rise + 0.1, 0);
  const gable = resources.geometry("gable", () => {
    const shape = new Shape();
    shape.moveTo(-halfDepth, 0);
    shape.lineTo(halfDepth, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const geometry = new ShapeGeometry(shape);
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4.2, uv.getY(i) / 4.2);
    return geometry;
  });
  for (const side of [-1, 1]) mesh(gable, siding, side * 3.001, eaves, 0).rotation.y = (side * Math.PI) / 2;

  function windowAt(x: number, y: number, z: number, angle: number, hasShutters = false) {
    const group = new Group();
    group.position.set(x, y, z);
    group.rotation.y = angle;
    root.add(group);
    const { box } = resources.shapes(group);
    box(0.86, 1.26, 0.05, glass, 0, 0, 0);
    box(1.16, 0.16, 0.1, trim, 0, 0.7, 0.02);
    box(1.22, 0.1, 0.18, trim, 0, -0.68, 0.05);
    for (const side of [-1, 1]) {
      box(0.14, 1.3, 0.1, trim, side * 0.5, 0, 0.02);
      if (hasShutters) box(0.42, 1.32, 0.06, shutters, side * 0.86, 0, 0.02);
    }
    box(0.04, 1.26, 0.06, trim, 0, 0, 0.03);
    box(0.86, 0.04, 0.06, trim, 0, 0.05, 0.03);
  }
  for (const y of [1.75, 3.55]) {
    for (const x of [-2, 0, 2]) {
      if (y > 2 || x !== 0) windowAt(x, y, 2.27, 0, true);
      windowAt(x, y, -2.27, Math.PI);
    }
    for (const side of [-1, 1]) for (const z of [-1, 1]) windowAt(side * 3.02, y, z, (side * Math.PI) / 2);
  }

  box(1, 2.05, 0.08, door, 0, 1.43, 2.29);
  for (const y of [0.95, 1.85]) for (const x of [-0.22, 0.22]) box(0.32, 0.62, 0.03, door, x, y, 2.345);
  ball(0.05, resources.solid(0xc9a45a, { metalness: 0.5 }), 0.36, 1.4, 2.38);
  for (const side of [-1, 1]) {
    box(0.16, 2.25, 0.12, trim, side * 0.58, 1.52, 2.3);
    cylinder(0.075, 0.085, 2.48, trim, side * 0.8, 1.64, 3.17);
  }
  box(1.44, 0.22, 0.14, trim, 0, 2.7, 2.3);
  box(1.9, 0.14, 1.05, trim, 0, 2.95, 2.77);
  box(2, 0.2, 1.3, stone, 0, 0.3, 2.9);
  box(2.3, 0.2, 1.7, stone, 0, 0.1, 3.1);
  box(1.3, 0.03, 5.6, resources.solid(0xcfc8ba), 0, 0.015, 6.75);
  box(0.72, 3.4, 0.72, resources.solid(0x94553f), -2.2, 5.1, -0.7);
  box(0.86, 0.14, 0.86, stone, -2.2, 6.84, -0.7);

  for (const [x, r] of [
    [-2.5, 0.42],
    [-1.55, 0.34],
    [1.55, 0.34],
    [2.5, 0.42],
    [-2.95, 0.3],
    [2.95, 0.3],
  ]) {
    ball(r, leaf, x, r * 0.8, 2.75, true);
  }
  for (const [x, z, size] of [
    [-5.6, -1.8, 1.15],
    [5.7, -2.8, 1.3],
    [6.9, 2.6, 0.85],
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
  root.add(sign);
  sign.position.set(-2.1, 0, 5.7);
  sign.rotation.y = 0.3;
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

  resources.batch(root);
  return root;
}
