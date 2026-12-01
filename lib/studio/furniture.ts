import { Group } from "three";
import type { Edge, InteriorId, Part } from "./catalog";
import type { ModelResources } from "./model";

function furnishingTools(resources: ModelResources, room: InteriorId, group: Group, walls: ReadonlyMap<Edge, Group>) {
  const solid = resources.solid.bind(resources);
  const mat = {
    white: solid(0xfbfaf5),
    black: solid(0x242528),
    oak: solid(0xb48a5e),
    rug: solid(0xd9d2c5),
    mustard: solid(0xc79a3a),
    linen: solid(0xf4f1ea),
    mirror: solid(0xdfe8ee, { metalness: 0.65, roughness: 0.12 }),
    sky: solid(0xcfe3f0),
    steel: solid(0xa6abb0, { metalness: 0.5, roughness: 0.32 }),
    brass: solid(0xc9a45a, { metalness: 0.48 }),
    quartz: solid(0xf3f1ec, { roughness: room === "kitchen" ? 0.5 : 0.25 }),
    porcelain: solid(0xffffff, { roughness: 0.2 }),
    leaf: solid(0x5b8752, { flatShading: true }),
    bulb: solid(0xfff3d6, { emissive: 0xffe3a8, emissiveIntensity: 0.6 }),
  };
  const wall = (edge: Edge) => resources.shapes(walls.get(edge)!);
  function assembly() {
    const item = new Group();
    group.add(item);
    return resources.shapes(item);
  }
  return { ...resources.shapes(group), assembly, wall, solid, mat, paint: (part: Part) => resources.paint(room, part) };
}

type Furnish = (tools: ReturnType<typeof furnishingTools>) => void;
const furnishings: Record<InteriorId, Furnish> = {
  hall: ({ box, wall, mat, paint }) => {
    const frontDoor = paint("door");
    wall("s").box(1.0, 2.08, 0.06, frontDoor, 0.5, 1.04, 3.93);
    for (const py of [0.6, 1.5]) for (const px of [0.28, 0.72]) wall("s").box(0.3, 0.6, 0.02, frontDoor, px, py, 3.89);
    wall("s").ball(0.04, mat.brass, 0.88, 1.0, 3.87);
    box(1.1, 0.06, 0.36, mat.oak, -0.35, 0.82, 3.6);
    for (const q of [-0.85, 0.15]) box(0.05, 0.8, 0.3, mat.black, q, 0.4, 3.6);
    wall("s").box(0.6, 0.9, 0.03, mat.mirror, -0.62, 1.6, 3.88);
    box(1.6, 0.012, 2.2, mat.rug, 0.5, 0.006, 2.2);
    for (let i = 0; i < 4; i++) wall("e").cylinder(0.03, 0.03, 0.1, mat.black, 1.87, 1.7, 1.0 + i * 0.4, 8);
  },
  living: ({ box, mat, paint }) => {
    const sofa = paint("sofa"),
      chair = paint("chair");
    box(2.6, 0.012, 1.9, mat.rug, -3, 0.006, 1.6);
    box(2.4, 0.42, 0.9, sofa, -3, 0.21, 0.6);
    box(2.4, 0.52, 0.22, sofa, -3, 0.62, 0.24);
    for (const s of [-1, 1]) box(0.2, 0.6, 0.9, sofa, -3 + s * 1.1, 0.3, 0.6);
    for (let i = 0; i < 3; i++) box(0.68, 0.13, 0.64, sofa, -3 + (i - 1) * 0.7, 0.48, 0.68);
    box(0.42, 0.36, 0.12, mat.mustard, -3.85, 0.68, 0.4);
    box(0.42, 0.36, 0.12, mat.mustard, -2.15, 0.68, 0.4);
    box(1.0, 0.05, 0.55, mat.oak, -3, 0.42, 1.7);
    for (const [dx, dz] of [
      [-0.45, -0.22],
      [0.45, -0.22],
      [-0.45, 0.22],
      [0.45, 0.22],
    ])
      box(0.04, 0.4, 0.04, mat.black, -3 + dx, 0.2, 1.7 + dz);
    box(0.85, 0.4, 0.85, chair, -4.35, 0.2, 2.6);
    box(0.2, 0.5, 0.85, chair, -4.7, 0.6, 2.6);
    for (const s of [-1, 1]) box(0.85, 0.5, 0.16, chair, -4.35, 0.35, 2.6 + s * 0.36);
    box(0.45, 1.6, 1.6, mat.white, -4.72, 0.8, 3.6);
    box(0.03, 0.7, 1.1, mat.black, -4.48, 1.7, 3.6);
  },
  kitchen: ({ box, cylinder, ball, wall, mat, paint }) => {
    const cabinets = paint("cabinets"),
      island = paint("island");
    // L-shaped run along north and west walls
    box(3.4, 0.82, 0.62, cabinets, -3.2, 0.47, -3.6);
    box(0.62, 0.82, 2.4, cabinets, -4.6, 0.47, -2.0);
    box(3.45, 0.05, 0.68, mat.quartz, -3.2, 0.905, -3.58);
    box(0.68, 0.05, 2.4, mat.quartz, -4.58, 0.905, -2.0);
    for (let i = 0; i < 5; i++) {
      const x = -4.25 + 0.66 * i;
      box(0.62, 0.72, 0.03, cabinets, x, 0.48, -3.27);
      box(0.16, 0.02, 0.03, mat.black, x, 0.78, -3.24);
    }
    for (let i = 0; i < 4; i++) {
      const z = -3.1 + 0.6 * i + 0.3;
      box(0.03, 0.72, 0.56, cabinets, -4.27, 0.48, z);
      box(0.03, 0.02, 0.16, mat.black, -4.24, 0.78, z);
    }
    for (let i = 0; i < 5; i++) {
      const x = -4.25 + 0.66 * i;
      if (Math.abs(x + 2.5) > 0.94) wall("n").box(0.64, 0.8, 0.36, cabinets, x, 1.95, -3.8);
    }
    wall("w").box(0.02, 0.18, 4.0, mat.quartz, -4.89, 1.0, -2.0);
    wall("n").box(3.4, 0.18, 0.02, mat.quartz, -3.2, 1.0, -3.89);
    box(0.5, 0.02, 0.4, mat.steel, -2.6, 0.935, -3.55);
    cylinder(0.02, 0.02, 0.32, mat.steel, -2.6, 1.08, -3.82, 8);
    box(0.75, 2.1, 0.7, mat.steel, -0.85, 1.05, -3.6);
    box(0.02, 1.0, 0.03, mat.black, -0.55, 1.25, -3.24);
    box(1.9, 0.82, 0.95, island, -2.7, 0.47, -1.4);
    box(2.1, 0.05, 1.15, mat.quartz, -2.7, 0.905, -1.32);
    for (let i = 0; i < 3; i++) {
      const x = -3.35 + i * 0.65;
      cylinder(0.18, 0.18, 0.06, mat.oak, x, 0.68, -0.58, 20);
      for (const [dx, dz] of [
        [-0.09, -0.09],
        [0.09, -0.09],
        [-0.09, 0.09],
        [0.09, 0.09],
      ])
        box(0.025, 0.66, 0.025, mat.black, x + dx, 0.33, -0.58 + dz);
    }
    for (const x of [-3.2, -2.2]) {
      box(0.01, 0.8, 0.01, mat.black, x, 2.3, -1.4);
      cylinder(0.08, 0.2, 0.22, mat.black, x, 1.8, -1.4, 20);
      ball(0.06, mat.bulb, x, 1.74, -1.4);
    }
  },
  primary: ({ box, cylinder, mat, paint }) => {
    const bed = paint("bed"),
      dresser = paint("dresser");
    box(1.9, 1.2, 0.1, bed, 3.5, 0.6, 0.15);
    box(1.7, 0.3, 2.1, bed, 3.5, 0.15, 1.25);
    box(1.62, 0.26, 1.95, mat.linen, 3.5, 0.42, 1.28);
    box(1.64, 0.06, 0.9, mat.mustard, 3.5, 0.57, 1.85);
    for (const s of [-1, 1]) box(0.62, 0.16, 0.36, mat.linen, 3.5 + s * 0.42, 0.62, 0.42);
    for (const s of [-1, 1]) {
      box(0.5, 0.55, 0.42, dresser, 3.5 + s * 1.3, 0.28, 0.3);
      box(0.06, 0.3, 0.06, mat.brass, 3.5 + s * 1.3, 0.7, 0.3);
      cylinder(0.1, 0.14, 0.2, mat.linen, 3.5 + s * 1.3, 0.95, 0.3, 14);
    }
    box(0.5, 1.0, 1.3, dresser, 2.32, 0.5, 1.0);
    for (let i = 0; i < 3; i++) box(0.02, 0.26, 1.2, dresser, 2.58, 0.22 + i * 0.3, 1.0);
    box(2.2, 0.012, 1.6, mat.rug, 3.5, 0.006, 2.6);
  },
  stair: ({ box: floorBox, assembly, mat, paint }) => {
    const { box } = assembly();
    const treads = paint("stairs"),
      railing = paint("railing");
    // 13 risers to the upstairs floor; 12 treads, the 13th step island the landing upstairs
    const n = 12,
      rise = 3.0 / 13,
      run = 0.225,
      z0s = -0.42,
      sx = 1.45;
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * rise,
        z = z0s - i * run;
      box(1.0, y, run, mat.white, sx, y / 2, z);
      box(1.06, 0.04, run + 0.03, treads, sx, y + 0.02, z);
      box(1.0, rise - 0.04, 0.02, mat.white, sx, y - rise / 2, z + run / 2 - 0.01);
    }
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * rise,
        z = z0s - i * run;
      box(0.035, 0.9, 0.035, railing, 0.98, y + 0.47, z);
    }
    const dz = (n - 1) * run,
      dy = (n - 1) * rise,
      len = Math.hypot(dz, dy) + 0.3,
      rail = box(0.07, 0.07, len, railing, 0.98, rise + 0.94 + dy / 2, z0s - dz / 2);
    rail.rotation.x = Math.atan2(dy, dz);
    const stringer = box(0.07, 0.22, len, mat.oak, 0.94, rise + dy / 2 - 0.1, z0s - dz / 2);
    stringer.rotation.x = rail.rotation.x;
    box(0.12, 1.15, 0.12, railing, 0.98, 0.58, z0s + 0.08);
    box(0.16, 0.06, 0.16, railing, 0.98, 1.18, z0s + 0.08);
    floorBox(0.7, 0.012, 1.2, mat.rug, 0.45, 0.006, -1.8);
  },
  bath: ({ box, cylinder, wall, mat, paint }) => {
    const tile = paint("tile"),
      vanity = paint("vanity");
    wall("n").box(1.62, 2.1, 0.03, tile, 4.15, 1.05, -3.9);
    wall("e").box(0.03, 2.1, 0.8, tile, 4.89, 1.05, -3.55);
    box(1.6, 0.55, 0.76, mat.porcelain, 4.15, 0.28, -3.58);
    box(1.4, 0.06, 0.56, mat.sky, 4.15, 0.5, -3.58);
    cylinder(0.015, 0.015, 1.9, mat.steel, 3.3, 1.9, -3.55, 8);
    box(0.55, 0.4, 0.4, mat.porcelain, 2.5, 0.2, -2.2);
    box(0.16, 0.36, 0.44, mat.porcelain, 2.15, 0.56, -2.2);
    box(0.42, 0.04, 0.36, mat.porcelain, 2.52, 0.42, -2.2);
    box(0.55, 0.85, 1.0, vanity, 2.33, 0.43, -0.9);
    box(0.6, 0.04, 1.05, mat.quartz, 2.33, 0.87, -0.9);
    box(0.28, 0.04, 0.4, mat.porcelain, 2.33, 0.9, -0.9);
    wall("w").box(0.03, 0.8, 0.7, mat.mirror, 2.11, 1.55, -0.9);
    for (let i = 0; i < 2; i++) box(0.02, 0.34, 0.44, vanity, 2.61, 0.45, -1.15 + i * 0.5);
  },
  hall2: ({ box, cylinder, ball, mat, paint, solid }) => {
    const railing = paint("railing");
    box(0.07, 0.06, 2.86, railing, 0.88, 0.95, -1.7);
    for (let i = 0; i < 8; i++) box(0.035, 0.92, 0.035, railing, 0.88, 0.46, -3.06 + i * 0.38);
    box(1.12, 0.06, 0.07, railing, 1.44, 0.95, -0.28);
    for (let i = 0; i < 3; i++) box(0.035, 0.92, 0.035, railing, 1.15 + i * 0.33, 0.46, -0.28);
    for (const z of [-3.1, -0.28]) box(0.1, 1.02, 0.1, railing, 0.88, 0.51, z);
    box(1.0, 0.012, 3.2, mat.rug, 0.5, 0.006, 2.0);
    box(1.1, 0.45, 0.38, mat.oak, -0.6, 0.23, 3.5);
    cylinder(0.15, 0.12, 0.3, solid(0xb8694a), 1.6, 0.15, 3.6, 14);
    ball(0.28, mat.leaf, 1.6, 0.6, 3.6, true);
  },
  kids: ({ box, cylinder, mat, paint, solid }) => {
    const bed = paint("bed"),
      dresser = paint("dresser");
    box(1.1, 0.9, 0.08, bed, -4.2, 0.45, 0.12);
    box(1.0, 0.28, 2.0, bed, -4.2, 0.14, 1.15);
    box(0.94, 0.24, 1.85, mat.linen, -4.2, 0.4, 1.18);
    box(0.96, 0.05, 1.0, solid(0x7d8fa3, { roughness: 1 }), -4.2, 0.53, 1.6);
    box(0.5, 0.14, 0.32, mat.linen, -4.2, 0.56, 0.35);
    box(0.9, 0.8, 0.45, dresser, -2.3, 0.4, 0.3);
    for (let i = 0; i < 3; i++) box(0.84, 0.22, 0.02, dresser, -2.3, 0.16 + i * 0.25, 0.54);
    cylinder(0.9, 0.9, 0.012, solid(0xecd58c, { roughness: 1 }), -2.8, 0.006, 2.2, 40);
    box(0.7, 0.4, 0.45, dresser, -4.7, 0.2, 3.4);
    for (const [c, x, y] of [
      [0xb8694a, -2.9, 0.12],
      [0x4f6a86, -2.6, 0.12],
      [0xa9b49a, -2.75, 0.33],
    ])
      box(0.25, 0.22, 0.25, solid(c), x, y, 2.2);
  },
  closet: ({ box, mat, paint, solid }) => {
    const builtIns = paint("closet");
    box(3.6, 2.2, 0.6, builtIns, -3.1, 1.1, -3.68);
    box(0.6, 2.2, 2.6, builtIns, -4.68, 1.1, -1.9);
    const cols = [0x24344d, 0xe9e1d1, 0x8c7f72, 0xb8694a, 0x6f7356, 0xfbfaf5, 0x4f6a86];
    for (let i = 0; i < 14; i++)
      box(0.06, 0.75, 0.42, solid(cols[i % cols.length], { roughness: 1 }), -4.7 + i * 0.24, 1.55, -3.35);
    box(3.5, 0.03, 0.02, mat.brass, -3.1, 1.95, -3.36);
    box(1.2, 0.8, 0.6, builtIns, -2.6, 0.4, -1.6);
    box(1.25, 0.04, 0.65, mat.quartz, -2.6, 0.82, -1.6);
    box(0.03, 1.5, 0.6, mat.mirror, -1.18, 1.15, -0.6);
  },
  play: ({ box, assembly, cylinder, mat, paint, solid }) => {
    const desk = paint("desk"),
      shelves = paint("shelves");
    box(1.6, 0.05, 0.6, desk, 3.6, 0.74, -0.62);
    for (const s of [-1, 1]) box(0.05, 0.72, 0.56, desk, 3.6 + s * 0.76, 0.36, -0.62);
    box(0.4, 0.04, 0.4, desk, 3.6, 0.46, -0.1);
    box(0.4, 0.45, 0.04, desk, 3.6, 0.7, 0.1);
    for (const [dx, dz] of [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ])
      box(0.03, 0.44, 0.03, mat.black, 3.6 + dx, 0.22, -0.1 + dz);
    box(0.5, 0.32, 0.02, mat.black, 3.6, 1.0, -0.86);
    const shelf = assembly();
    shelf.box(0.03, 1.8, 1.6, shelves, 2.07, 0.9, 2.8);
    for (const q of [2.0, 3.6]) shelf.box(0.35, 1.8, 0.04, shelves, 2.22, 0.9, q);
    for (let i = 0; i < 6; i++) shelf.box(0.35, 0.03, 1.56, shelves, 2.22, 0.015 + i * 0.355, 2.8);
    const bc = [0xb8694a, 0x4f6a86, 0xecd58c, 0xa9b49a, 0x24344d];
    for (let i = 0; i < 12; i++)
      shelf.box(
        0.2,
        0.26,
        0.06,
        solid(bc[i % 5], { roughness: 1 }),
        2.26,
        0.52 + Math.floor(i / 4) * 0.36,
        2.2 + (i % 4) * 0.3,
      );
    cylinder(0.9, 0.9, 0.02, solid(0xa9b49a, { roughness: 1 }), 3.4, 0.01, 2.2, 40);
    box(0.7, 0.4, 0.7, shelves, 4.5, 0.2, 3.5);
    for (const [c, x, z] of [
      [0xb8694a, 3.2, 2.0],
      [0x4f6a86, 3.6, 2.4],
      [0xecd58c, 3.4, 2.7],
    ])
      box(0.22, 0.22, 0.22, solid(c), x, 0.12, z);
    box(0.9, 0.04, 0.6, mat.white, 4.4, 0.5, 0.75);
    for (const [dx, dz] of [
      [-0.4, -0.25],
      [0.4, -0.25],
      [-0.4, 0.25],
      [0.4, 0.25],
    ])
      box(0.04, 0.48, 0.04, mat.white, 4.4 + dx, 0.24, 0.75 + dz);
  },
  bath2: ({ box, cylinder, wall, mat, paint, solid }) => {
    const tile = paint("tile"),
      vanity = paint("vanity");
    // walk-in shower in the NE corner: tiled walls, low tray, glass panel, rain head
    wall("n").box(1.1, 2.1, 0.03, tile, 4.4, 1.05, -3.88);
    wall("e").box(0.03, 2.1, 1.1, tile, 4.89, 1.05, -3.4);
    box(1.06, 0.08, 1.06, mat.porcelain, 4.4, 0.04, -3.4);
    const glass = solid(0xcfe3f0, { transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1 });
    box(0.02, 1.9, 1.06, glass, 3.86, 1.03, -3.4);
    box(0.03, 1.92, 0.03, mat.steel, 3.86, 1.04, -2.88);
    cylinder(0.015, 0.015, 0.5, mat.steel, 4.6, 1.95, -3.88, 8);
    cylinder(0.12, 0.12, 0.02, mat.steel, 4.6, 2.05, -3.7, 16);
    // toilet against the east wall, kid step stool
    box(0.4, 0.4, 0.55, mat.porcelain, 4.7, 0.2, -2.1);
    box(0.44, 0.36, 0.16, mat.porcelain, 4.9, 0.56, -2.1);
    box(0.36, 0.04, 0.42, mat.porcelain, 4.68, 0.42, -2.1);
    box(0.3, 0.18, 0.24, solid(0xecd58c, { roughness: 0.8 }), 4.2, 0.09, -2.1);
    // vanity on the north wall by the door, mirror, towel bar
    box(0.9, 0.82, 0.5, vanity, 3.23, 0.41, -3.7);
    box(0.95, 0.04, 0.54, mat.quartz, 3.23, 0.84, -3.7);
    box(0.4, 0.04, 0.3, mat.porcelain, 3.23, 0.87, -3.7);
    wall("n").box(0.7, 0.8, 0.03, mat.mirror, 3.23, 1.55, -3.89);
    for (let i = 0; i < 2; i++) box(0.4, 0.34, 0.02, vanity, 3.03 + i * 0.42, 0.45, -3.44);
    wall("s").box(0.6, 0.02, 0.02, mat.steel, 3.3, 1.2, -1.12);
    wall("s").box(0.5, 0.5, 0.03, solid(0x7d8fa3, { roughness: 1 }), 3.3, 0.95, -1.12);
    box(0.9, 0.012, 0.6, solid(0xb3c1cc, { roughness: 1 }), 3.6, 0.006, -2.6);
  },
};
export function furnishRoom(resources: ModelResources, room: InteriorId, group: Group, walls: ReadonlyMap<Edge, Group>) {
  furnishings[room](furnishingTools(resources, room, group, walls));
}
