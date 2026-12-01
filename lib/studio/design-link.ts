import { initialColors, rooms, type Colors } from "./catalog";
import { PLAN, isOnStairLine, roomRects, sameView, type Floor, type HouseView } from "./plan";

export interface WalkPose {
  floor: Floor;
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}
export interface Design {
  view: HouseView;
  angle: number;
  walk?: WalkPose;
  colors: Colors;
}

// These tables are the version-one wire format of links in customer quotes.
const palettes = {
  paint: ["#fbfaf5", "#f2efe6", "#e9e1d1", "#c9bfb0", "#a7a9a4", "#8c7f72", "#3f4346", "#232425", "#a9b49a", "#6f7356", "#2f4a3a", "#7d8fa3", "#4f6a86", "#24344d", "#ecd58c", "#b8694a", "#8e3b2f", "#e2c3b6"],
  roof: ["#4a4c4f", "#2a2b2d", "#6e6458", "#5a6470", "#5b4636", "#7a3229"],
  wood: ["#c9a679", "#b07f4f", "#dcc8a6", "#6b4a33", "#a8a196", "#3b2e27"],
  paintAndWood: ["#fbfaf5", "#f2efe6", "#e9e1d1", "#c9bfb0", "#a7a9a4", "#8c7f72", "#3f4346", "#232425", "#a9b49a", "#6f7356", "#2f4a3a", "#7d8fa3", "#4f6a86", "#24344d", "#ecd58c", "#b8694a", "#8e3b2f", "#e2c3b6", "#6b4a33", "#c9a679", "#3b2e27", "#a8a196"],
  tile: ["#f4f3ef", "#d9d6cf", "#a7a9a4", "#b3c1cc", "#a9b49a", "#24344d", "#5f5f5c", "#b8694a"],
  paintAndTile: ["#fbfaf5", "#f2efe6", "#e9e1d1", "#c9bfb0", "#a7a9a4", "#8c7f72", "#3f4346", "#232425", "#a9b49a", "#6f7356", "#2f4a3a", "#7d8fa3", "#4f6a86", "#24344d", "#ecd58c", "#b8694a", "#8e3b2f", "#e2c3b6", "#f4f3ef"],
} satisfies Record<string, readonly string[]>;
const keys = [
  { key: "facade.siding", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "facade.trim", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "facade.door", palette: palettes.paint, defaultHex: "#8e3b2f" },
  { key: "facade.shutters", palette: palettes.paint, defaultHex: "#232425" },
  { key: "facade.roof", palette: palettes.roof, defaultHex: "#4a4c4f" },
  { key: "hall.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "hall.trim", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "hall.door", palette: palettes.paint, defaultHex: "#8e3b2f" },
  { key: "hall.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "living.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "living.sofa", palette: palettes.paint, defaultHex: "#a7a9a4" },
  { key: "living.chair", palette: palettes.paint, defaultHex: "#4f6a86" },
  { key: "living.trim", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "living.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "kitchen.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "kitchen.cabinets", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "kitchen.island", palette: palettes.paint, defaultHex: "#24344d" },
  { key: "kitchen.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "primary.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "primary.bed", palette: palettes.paint, defaultHex: "#3f4346" },
  { key: "primary.dresser", palette: palettes.paint, defaultHex: "#8c7f72" },
  { key: "primary.trim", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "primary.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "stair.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "stair.stairs", palette: palettes.paintAndWood, defaultHex: "#6b4a33" },
  { key: "stair.railing", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "stair.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "bath.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "bath.tile", palette: palettes.tile, defaultHex: "#f4f3ef" },
  { key: "bath.vanity", palette: palettes.paint, defaultHex: "#24344d" },
  { key: "bath.tilefloor", palette: palettes.tile, defaultHex: "#d9d6cf" },
  { key: "hall2.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "hall2.railing", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "hall2.trim", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "hall2.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "kids.walls", palette: palettes.paintAndTile, defaultHex: "#b3c1cc" },
  { key: "kids.bed", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "kids.dresser", palette: palettes.paint, defaultHex: "#8c7f72" },
  { key: "kids.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "closet.walls", palette: palettes.paint, defaultHex: "#f2efe6" },
  { key: "closet.closet", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "closet.floor", palette: palettes.wood, defaultHex: "#c9a679" },
  { key: "bath2.walls", palette: palettes.paintAndTile, defaultHex: "#f4f3ef" },
  { key: "bath2.tile", palette: palettes.tile, defaultHex: "#b3c1cc" },
  { key: "bath2.vanity", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "bath2.tilefloor", palette: palettes.tile, defaultHex: "#d9d6cf" },
  { key: "play.walls", palette: palettes.paint, defaultHex: "#ecd58c" },
  { key: "play.desk", palette: palettes.paint, defaultHex: "#fbfaf5" },
  { key: "play.shelves", palette: palettes.paint, defaultHex: "#7d8fa3" },
  { key: "play.floor", palette: palettes.wood, defaultHex: "#c9a679" },
] as const;
const defaults = Object.fromEntries(keys.map(({ key, defaultHex }) => [key, defaultHex]));
const views: HouseView[] = [
  { kind: "outside" },
  { kind: "house", floor: "all" },
  { kind: "house", floor: 1 },
  { kind: "house", floor: 2 },
];
for (const kind of ["room", "walk"] as const) {
  for (const roomId of ["hall", "living", "kitchen", "primary", "stair", "bath", "hall2", "kids", "closet", "bath2", "play"] as const) views.push({ kind, roomId });
}
// Keep rounded angles within ±π so encoding a restored link is idempotent.
const wrap = (angle: number) => Math.max(-3.1415, Math.min(3.1415, Math.atan2(Math.sin(angle), Math.cos(angle))));

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function validWalk(roomId: string, pose: WalkPose) {
  const { floor, x, z, yaw, pitch } = pose;
  if (![x, z, yaw, pitch].every(Number.isFinite) || Math.abs(yaw) > Math.PI || Math.abs(pitch) > 0.6 ||
      x < PLAN.x0 || x > PLAN.x1 || z < PLAN.z0 || z > PLAN.z1) return false;
  const room = rooms.find(r => r.id === roomId);
  if (!room || room.floor === 0 || room.floor !== floor) return false;
  return (roomId === "hall2" && isOnStairLine(x, z, floor)) ||
    roomRects(room).some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
}

export function encodeDesign(design: Design) {
  const view = design.view ?? { kind: "outside" };
  const walk = design.walk && { ...design.walk, yaw: wrap(design.walk.yaw),
    x: Math.round(design.walk.x * 1000) / 1000, z: Math.round(design.walk.z * 1000) / 1000 };
  const code = view.kind === "walk" && (!walk || !validWalk(view.roomId, walk)) ? 0 : views.findIndex((candidate) => sameView(candidate, view));
  const bytes = [1, Math.max(0, code)];
  function number(value: number, scale: number) {
    const n = Math.round(value * scale);
    bytes.push((n >> 8) & 255, n & 255);
  }
  number(wrap(design.angle), 10000);
  if (code > 0 && view.kind === "walk" && walk) {
    bytes.push(walk.floor);
    number(walk.x, 1000);
    number(walk.z, 1000);
    number(walk.yaw, 10000);
    number(walk.pitch, 10000);
  }
  keys.forEach(({ key, palette }, i) => {
    const hex = design.colors[key];
    const index = palette.indexOf(hex);
    if (index >= 0 && hex !== defaults[key]) bytes.push(i, index);
  });
  return "#view=" + base64url(Uint8Array.from(bytes));
}

export function decodeDesign(hash: string): Design | undefined {
  if (!/^#view=[A-Za-z0-9_-]{6,200}$/.test(hash)) return;
  const token = hash.slice(6);
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(token.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  } catch {
    return;
  }
  if (base64url(bytes) !== token || bytes[0] !== 1 || bytes.length < 4) return;
  const view = views[bytes[1]];
  if (!view) return;
  let offset = 2;
  const data = new DataView(bytes.buffer);
  function number(scale: number) {
    const value = data.getInt16(offset) / scale;
    offset += 2;
    return value;
  }
  const angle = number(10000);
  if (Math.abs(angle) > Math.PI) return;
  let walk: WalkPose | undefined;
  if (view.kind === "walk") {
    if (bytes.length < 13) return;
    const floor = bytes[offset++];
    const x = number(1000),
      z = number(1000),
      yaw = number(10000),
      pitch = number(10000);
    if (floor !== 1 && floor !== 2) return;
    walk = { floor, x, z, yaw, pitch };
    if (!validWalk(view.roomId, walk)) return;
  }
  if ((bytes.length - offset) % 2 !== 0) return;
  const colors = { ...initialColors(), ...defaults };
  let last = -1;
  while (offset < bytes.length) {
    const index = bytes[offset++],
      swatch = bytes[offset++];
    if (index <= last || index >= keys.length) return;
    const { key, palette } = keys[index];
    if (swatch >= palette.length || palette[swatch] === defaults[key]) return;
    colors[key] = palette[swatch];
    last = index;
  }
  return { view: { ...view }, angle, ...(walk && { walk }), colors };
}
