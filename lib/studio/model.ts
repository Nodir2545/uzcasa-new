import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Material,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  type MeshStandardMaterialParameters,
} from "three";
import { colorKey, type Colors, type Part, type RoomId } from "./catalog";

type Finish = "boards" | "shingles" | "louvers" | "wood" | "tile";
type Painter = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

const patterns: Record<Finish, Painter> = {
  boards(ctx, w, h) {
    bands(ctx, w, h, 24, 0.84);
  },
  louvers(ctx, w, h) {
    bands(ctx, w, h, 12, 0.16);
  },
  shingles(ctx, w, h) {
    ctx.fillStyle = "#bdbdbd";
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 8; col++) {
        const tone = 231 + ((row * 7 + col * 3) % 20);
        ctx.fillStyle = `rgb(${tone} ${tone} ${tone})`;
        ctx.fillRect((col * w) / 8 + ((row % 2) * w) / 16, (row * h) / 8, w / 8 - 1, h / 8 - 2);
      }
    }
  },
  wood(ctx, w, h) {
    ctx.fillStyle = "#bcbcbc";
    ctx.fillRect(0, 0, w, h);
    for (let col = 0; col < 10; col++) {
      const offset = (col * 37) % 90;
      for (let row = -1; row < 3; row++) {
        const tone = 221 + (Math.abs(col * 11 + row * 7) % 27);
        ctx.fillStyle = `rgb(${tone} ${tone} ${tone})`;
        ctx.fillRect((col * w) / 10, (row * h) / 2 + offset, w / 10 - 1, h / 2 - 1);
      }
    }
  },
  tile(ctx, w, h) {
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#bebebe";
    for (let i = 0; i < 8; i++) {
      ctx.fillRect((i * w) / 8, 0, 2, h);
      ctx.fillRect(0, (i * h) / 8, w, 2);
    }
  },
};

function bands(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, lip: number) {
  const step = h / count;
  for (let i = 0; i < count; i++) {
    const y = i * step;
    const gradient = ctx.createLinearGradient(0, y, 0, y + step);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(lip, "#eeeeee");
    gradient.addColorStop(1, "#adadad");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, w, Math.ceil(step));
  }
}

// One resource owner per renderer. All boxes use a unit cube with individual transforms.
export class ModelResources {
  private geometries = new Map<string, BufferGeometry>();
  private materials = new Map<string, MeshStandardMaterial>();
  private textures = new Map<string, CanvasTexture>();
  private instances: InstancedMesh[] = [];
  private cleanup: (() => void)[] = [];

  private readonly colors: Colors;

  constructor(colors: Colors) {
    this.colors = colors;
  }

  onDispose(fn: () => void) {
    this.cleanup.push(fn);
  }

  geometry(key: string, create: () => BufferGeometry) {
    let geometry = this.geometries.get(key);
    if (!geometry) {
      geometry = create();
      this.geometries.set(key, geometry);
    }
    return geometry;
  }

  texture(key: string, w: number, h: number, draw: Painter) {
    let texture = this.textures.get(key);
    if (texture) return texture;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas drawing is unavailable");
    draw(ctx, w, h);
    texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    this.textures.set(key, texture);
    return texture;
  }

  material(key: string, options: MeshStandardMaterialParameters) {
    let material = this.materials.get(key);
    if (!material) {
      material = new MeshStandardMaterial(options);
      this.materials.set(key, material);
    }
    return material;
  }

  solid(color: number, options: MeshStandardMaterialParameters = {}) {
    return this.material("solid:" + color + JSON.stringify(options), { color, roughness: 0.8, ...options });
  }

  paint(room: RoomId, part: Part) {
    const key = colorKey(room, part);
    const existing = this.materials.get(key);
    if (existing) return existing;
    const finishes: Partial<Record<Part, Finish>> = {
      siding: "boards",
      shutters: "louvers",
      roof: "shingles",
      tile: "tile",
      tilefloor: "tile",
      floor: "wood",
    };
    const finish = finishes[part];
    const map = finish ? this.texture(finish, 256, 256, patterns[finish]) : null;
    if (map) {
      map.wrapS = map.wrapT = RepeatWrapping;
      if (finish === "shingles") map.repeat.set(5, 3);
    }
    const satin = ["door", "trim", "tile", "tilefloor", "cabinets", "island", "vanity"];
    return this.material(key, { color: this.colors[key], map, roughness: satin.includes(part) ? 0.48 : 0.9 });
  }

  recolor(room: RoomId, part: Part, hex: string) {
    this.materials.get(colorKey(room, part))?.color.set(hex);
  }

  shapes(parent: Group) {
    const mesh = (geometry: BufferGeometry, material: Material, x: number, y: number, z: number) => {
      const object = new Mesh(geometry, material);
      object.position.set(x, y, z);
      object.castShadow = object.receiveShadow = true;
      parent.add(object);
      return object;
    };
    const box = (w: number, h: number, d: number, material: Material, x: number, y: number, z: number) => {
      const o = mesh(
        this.geometry("cube", () => new BoxGeometry()),
        material,
        x,
        y,
        z,
      );
      o.scale.set(w, h, d);
      return o;
    };
    const cylinder = (
      top: number,
      bottom: number,
      height: number,
      material: Material,
      x: number,
      y: number,
      z: number,
      sides = 16,
    ) => {
      const ratio = top / bottom;
      const g = this.geometry(`cylinder:${ratio}:${sides}`, () => new CylinderGeometry(ratio, 1, 1, sides));
      const o = mesh(g, material, x, y, z);
      o.scale.set(bottom, height, bottom);
      return o;
    };
    const ball = (radius: number, material: Material, x: number, y: number, z: number, foliage = false) => {
      const g = foliage
        ? this.geometry("foliage", () => new IcosahedronGeometry(1, 1))
        : this.geometry("sphere", () => new SphereGeometry(1, 12, 8));
      const o = mesh(g, material, x, y, z);
      o.scale.setScalar(radius);
      return o;
    };
    const lawn = (radius: number, material: Material) => {
      const ground = mesh(
        this.geometry("lawn", () => new CircleGeometry(1, 72)),
        material,
        0,
        0,
        0,
      );
      ground.scale.setScalar(radius);
      ground.rotation.x = -Math.PI / 2;
      ground.castShadow = false;
    };
    return { box, cylinder, ball, lawn, mesh };
  }

  // Bake static transforms once, including nested window assemblies. The room root is
  // still independently visible, and each batch retains the original paint material.
  batch(root: Group) {
    root.updateMatrixWorld(true);
    const batches = new Map<string, Mesh<BufferGeometry, Material>[]>();
    root.traverse((object) => {
      if (!(object instanceof Mesh) || Array.isArray(object.material) || object.material.transparent) return;
      const key = [object.geometry.uuid, object.material.uuid, object.castShadow, object.receiveShadow].join("/");
      const batch = batches.get(key);
      if (batch) batch.push(object);
      else batches.set(key, [object]);
    });
    for (const objects of batches.values()) {
      if (objects.length < 2) continue;
      const first = objects[0];
      const instance = new InstancedMesh(first.geometry, first.material, objects.length);
      instance.castShadow = first.castShadow;
      instance.receiveShadow = first.receiveShadow;
      objects.forEach((object, i) => {
        instance.setMatrixAt(i, object.matrixWorld);
        object.removeFromParent();
      });
      instance.computeBoundingSphere();
      root.add(instance);
      this.instances.push(instance);
    }
  }

  dispose() {
    this.cleanup.forEach((fn) => fn());
    this.instances.forEach((instance) => instance.dispose());
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.cleanup.length = this.instances.length = 0;
    this.materials.clear();
    this.geometries.clear();
    this.textures.clear();
  }
}
