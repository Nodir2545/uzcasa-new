// Room bounds and openings are in meters. Positive Z points to the front door.
export const partNames = {
  siding: "Siding",
  walls: "Walls",
  trim: "Trim & doors",
  door: "Front door",
  floor: "Floor",
  sofa: "Sofa",
  chair: "Armchair",
  cabinets: "Cabinets",
  island: "Island",
  bed: "Bed",
  dresser: "Dresser",
  stairs: "Stair treads",
  railing: "Railing",
  tile: "Wall tile",
  vanity: "Vanity",
  tilefloor: "Floor tile",
  closet: "Closet built-ins",
  desk: "Desk",
  shelves: "Shelves",
  shutters: "Shutters",
  roof: "Roof",
} as const;
export type Part = keyof typeof partNames;
export type Edge = "n" | "s" | "e" | "w";
type InteriorSpec = {
  id: string;
  name: string;
  floor: 1 | 2;
  bounds: readonly [number, number, number, number];
  parts: readonly Part[];
  doors: readonly (readonly [Edge, number, number])[];
  windows: readonly Edge[];
};
export const interiors = [
  {
    id: "hall",
    name: "Entry hall",
    floor: 1,
    bounds: [-1, 2, 0, 4],
    parts: ["walls", "trim", "door", "floor"],
    doors: [
      ["s", 0.5, 1.05],
      ["w", 2, 1.3],
      ["e", 2.5, 0.9],
      ["n", 1, 1.2],
      ["n", -0.5, 0.85],
    ],
    windows: [],
  },
  {
    id: "living",
    name: "Living room",
    floor: 1,
    bounds: [-5, -1, 0, 4],
    parts: ["walls", "sofa", "chair", "trim", "floor"],
    doors: [["e", 2, 1.3]],
    windows: ["s", "w"],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    floor: 1,
    bounds: [-5, 0, -4, 0],
    parts: ["walls", "cabinets", "island", "floor"],
    doors: [
      ["s", -0.5, 0.85],
      ["e", -1, 0.9],
    ],
    windows: ["n", "w"],
  },
  {
    id: "primary",
    name: "Primary bedroom",
    floor: 1,
    bounds: [2, 5, 0, 4],
    parts: ["walls", "bed", "dresser", "trim", "floor"],
    doors: [["w", 2.5, 0.9]],
    windows: ["s", "e"],
  },
  {
    id: "stair",
    name: "Stair hall",
    floor: 1,
    bounds: [0, 2, -4, 0],
    parts: ["walls", "stairs", "railing", "floor"],
    doors: [
      ["s", 1, 1.2],
      ["w", -1, 0.9],
      ["e", -3.55, 0.8],
    ],
    windows: ["n"],
  },
  {
    id: "bath",
    name: "Shared bathroom",
    floor: 1,
    bounds: [2, 5, -4, 0],
    parts: ["walls", "tile", "vanity", "tilefloor"],
    doors: [["w", -3.55, 0.8]],
    windows: ["e"],
  },
  {
    id: "hall2",
    name: "Upstairs hall",
    floor: 2,
    bounds: [-1, 2, -4, 4],
    parts: ["walls", "railing", "trim", "floor"],
    doors: [
      ["w", 2, 0.9],
      ["w", -2, 0.85],
      ["e", 1, 0.9],
      ["e", -3.55, 0.8],
    ],
    windows: ["s", "n"],
  },
  {
    id: "kids",
    name: "Kids' bedroom",
    floor: 2,
    bounds: [-5, -1, 0, 4],
    parts: ["walls", "bed", "dresser", "floor"],
    doors: [["e", 2, 0.9]],
    windows: ["s", "w"],
  },
  {
    id: "closet",
    name: "Walk-in closet",
    floor: 2,
    bounds: [-5, -1, -4, 0],
    parts: ["walls", "closet", "floor"],
    doors: [["e", -2, 0.85]],
    windows: ["w"],
  },
  {
    id: "bath2",
    name: "Kids' bathroom",
    floor: 2,
    bounds: [2, 5, -4, -1],
    parts: ["walls", "tile", "vanity", "tilefloor"],
    doors: [["w", -3.55, 0.8]],
    windows: ["e"],
  },
  {
    id: "play",
    name: "Study & play room",
    floor: 2,
    bounds: [2, 5, -1, 4],
    parts: ["walls", "desk", "shelves", "floor"],
    doors: [["w", 1, 0.9]],
    windows: ["s", "e"],
  },
] as const satisfies readonly InteriorSpec[];
export type InteriorId = (typeof interiors)[number]["id"];
export type Interior = InteriorSpec & { id: InteriorId };
export const exterior = {
  id: "facade",
  name: "Front of the house",
  floor: 0,
  parts: ["siding", "trim", "door", "shutters", "roof"],
} as const;
export type RoomId = InteriorId | "facade";
export type Room = Interior | typeof exterior;
export const rooms: readonly Room[] = [exterior, ...interiors];
export const roomById = Object.fromEntries(rooms.map((room) => [room.id, room])) as Record<RoomId, Room>;
export const floorNames = ["Outside", "First floor", "Second floor"] as const;
export const planNames: Record<InteriorId, string> = {
  kitchen: "Kitchen",
  hall: "Entry",
  stair: "Stairs",
  bath: "Bath",
  living: "Living",
  primary: "Primary",
  hall2: "Hall",
  kids: "Kids",
  closet: "Closet",
  bath2: "Bath",
  play: "Study",
};

export interface Swatch {
  name: string;
  hex: string;
}
const paints: readonly Swatch[] = [
  { name: "Bright white", hex: "#fbfaf5" },
  { name: "Chalk white", hex: "#f2efe6" },
  { name: "Warm linen", hex: "#e9e1d1" },
  { name: "Greige", hex: "#c9bfb0" },
  { name: "Pebble gray", hex: "#a7a9a4" },
  { name: "Taupe", hex: "#8c7f72" },
  { name: "Charcoal", hex: "#3f4346" },
  { name: "Soft black", hex: "#232425" },
  { name: "Sage", hex: "#a9b49a" },
  { name: "Olive", hex: "#6f7356" },
  { name: "Forest", hex: "#2f4a3a" },
  { name: "Slate blue", hex: "#7d8fa3" },
  { name: "Harbor blue", hex: "#4f6a86" },
  { name: "Navy", hex: "#24344d" },
  { name: "Butter yellow", hex: "#ecd58c" },
  { name: "Terracotta", hex: "#b8694a" },
  { name: "Barn red", hex: "#8e3b2f" },
  { name: "Blush", hex: "#e2c3b6" },
];
const roofs: readonly Swatch[] = [
  { name: "Charcoal shingle", hex: "#4a4c4f" },
  { name: "Black shingle", hex: "#2a2b2d" },
  { name: "Weathered wood", hex: "#6e6458" },
  { name: "Slate", hex: "#5a6470" },
  { name: "Brown shingle", hex: "#5b4636" },
  { name: "Barn red metal", hex: "#7a3229" },
];
const floors: readonly Swatch[] = [
  { name: "Natural oak", hex: "#c9a679" },
  { name: "Honey oak", hex: "#b07f4f" },
  { name: "White oak", hex: "#dcc8a6" },
  { name: "Walnut", hex: "#6b4a33" },
  { name: "Gray wash", hex: "#a8a196" },
  { name: "Ebony", hex: "#3b2e27" },
];
const tiles: readonly Swatch[] = [
  { name: "White subway", hex: "#f4f3ef" },
  { name: "Light stone", hex: "#d9d6cf" },
  { name: "Warm gray tile", hex: "#a7a9a4" },
  { name: "Sea glass", hex: "#b3c1cc" },
  { name: "Sage tile", hex: "#a9b49a" },
  { name: "Navy tile", hex: "#24344d" },
  { name: "Slate tile", hex: "#5f5f5c" },
  { name: "Terracotta tile", hex: "#b8694a" },
];
export function swatchesFor(part: Part) {
  if (part === "roof") return roofs;
  if (part === "floor") return floors;
  if (part === "tile" || part === "tilefloor") return tiles;
  return paints;
}
const allColors = [...paints, ...roofs, ...floors, ...tiles];
export function colorName(part: Part, hex: string) {
  return (swatchesFor(part).find((s) => s.hex === hex) ?? allColors.find((s) => s.hex === hex))?.name ?? hex;
}
export function partName(room: Room, part: Part) {
  return room.floor === 0 && part === "trim" ? "Trim" : partNames[part];
}

export interface Scheme {
  name: string;
  colors: Partial<Record<Part, string>>;
}
export const exteriorSchemes: readonly Scheme[] = [
  {
    name: "New England white",
    colors: { siding: "#f2efe6", trim: "#fbfaf5", door: "#8e3b2f", shutters: "#232425", roof: "#4a4c4f" },
  },
  {
    name: "Coastal blue",
    colors: { siding: "#7d8fa3", trim: "#fbfaf5", door: "#ecd58c", shutters: "#24344d", roof: "#5a6470" },
  },
  {
    name: "Sage farmhouse",
    colors: { siding: "#a9b49a", trim: "#e9e1d1", door: "#24344d", shutters: "#6f7356", roof: "#6e6458" },
  },
  {
    name: "Modern dark",
    colors: { siding: "#3f4346", trim: "#232425", door: "#b8694a", shutters: "#232425", roof: "#2a2b2d" },
  },
  {
    name: "Classic yellow",
    colors: { siding: "#ecd58c", trim: "#fbfaf5", door: "#24344d", shutters: "#2f4a3a", roof: "#4a4c4f" },
  },
  {
    name: "Warm greige",
    colors: { siding: "#c9bfb0", trim: "#fbfaf5", door: "#2f4a3a", shutters: "#3f4346", roof: "#5b4636" },
  },
];
export const interiorSchemes: readonly Scheme[] = [
  {
    name: "Classic New England",
    colors: {
      walls: "#f2efe6",
      trim: "#fbfaf5",
      door: "#8e3b2f",
      sofa: "#a7a9a4",
      chair: "#4f6a86",
      cabinets: "#fbfaf5",
      island: "#24344d",
      bed: "#3f4346",
      dresser: "#8c7f72",
      stairs: "#6b4a33",
      railing: "#fbfaf5",
      tile: "#f4f3ef",
      vanity: "#24344d",
      tilefloor: "#d9d6cf",
      closet: "#fbfaf5",
      desk: "#fbfaf5",
      shelves: "#7d8fa3",
      floor: "#c9a679",
    },
  },
  {
    name: "Soft sage",
    colors: {
      walls: "#e9e1d1",
      trim: "#fbfaf5",
      door: "#6f7356",
      sofa: "#c9bfb0",
      chair: "#a9b49a",
      cabinets: "#a9b49a",
      island: "#6f7356",
      bed: "#a9b49a",
      dresser: "#fbfaf5",
      stairs: "#c9a679",
      railing: "#fbfaf5",
      tile: "#a9b49a",
      vanity: "#fbfaf5",
      tilefloor: "#d9d6cf",
      closet: "#a9b49a",
      desk: "#fbfaf5",
      shelves: "#a9b49a",
      floor: "#dcc8a6",
    },
  },
  {
    name: "Warm modern",
    colors: {
      walls: "#c9bfb0",
      trim: "#fbfaf5",
      door: "#3f4346",
      sofa: "#8c7f72",
      chair: "#b8694a",
      cabinets: "#3f4346",
      island: "#c9bfb0",
      bed: "#e9e1d1",
      dresser: "#232425",
      stairs: "#3b2e27",
      railing: "#232425",
      tile: "#a7a9a4",
      vanity: "#3f4346",
      tilefloor: "#5f5f5c",
      closet: "#e9e1d1",
      desk: "#c9bfb0",
      shelves: "#3f4346",
      floor: "#6b4a33",
    },
  },
  {
    name: "Coastal blue",
    colors: {
      walls: "#f2efe6",
      trim: "#fbfaf5",
      door: "#24344d",
      sofa: "#e9e1d1",
      chair: "#7d8fa3",
      cabinets: "#7d8fa3",
      island: "#fbfaf5",
      bed: "#4f6a86",
      dresser: "#fbfaf5",
      stairs: "#a8a196",
      railing: "#fbfaf5",
      tile: "#b3c1cc",
      vanity: "#4f6a86",
      tilefloor: "#f4f3ef",
      closet: "#fbfaf5",
      desk: "#7d8fa3",
      shelves: "#fbfaf5",
      floor: "#a8a196",
    },
  },
];
export type Colors = Record<string, string>;
export const colorKey = (id: RoomId, part: Part) => id + "." + part;
export function schemeColors(scheme: Scheme, outside: boolean): Colors {
  const entries: Colors = {};
  for (const room of outside ? [exterior] : interiors) {
    for (const part of room.parts) {
      const hex = scheme.colors[part];
      if (hex) entries[colorKey(room.id, part)] = hex;
    }
  }
  return entries;
}
export function initialColors(): Colors {
  return {
    ...schemeColors(exteriorSchemes[0], true),
    ...schemeColors(interiorSchemes[0], false),
    "kids.walls": "#b3c1cc",
    "bath2.tile": "#b3c1cc",
    "bath2.vanity": "#fbfaf5",
    "bath2.walls": "#f4f3ef",
    "play.walls": "#ecd58c",
    "kids.bed": "#f2efe6",
  };
}
