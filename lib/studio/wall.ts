import { Group } from "three";
import type { Edge, Interior, InteriorId } from "./catalog";
import type { ModelResources } from "./model";
import { edgeSpan, type Floor } from "./plan";

export interface WallPiece {
  group: Group;
  upper: Group;
  room: InteriorId | "shell";
  floor: Floor;
  edge: Edge;
  perimeter: boolean;
  centre: { x: number; z: number };
  height: number;
}

export function wallPiece(room: WallPiece["room"], floor: Floor, edge: Edge, bounds: Interior["bounds"], height: number, perimeter: boolean): WallPiece {
  const { alongX, start, end, across } = edgeSpan(bounds, edge);
  const mid = (start + end) / 2;
  return { group: new Group(), upper: new Group(), room, floor, edge, height, perimeter,
    centre: { x: alongX ? mid : across, z: alongX ? across : mid } };
}

export function finishWall(resources: ModelResources, piece: WallPiece) {
  resources.batch(piece.group);
  resources.batch(piece.upper);
  piece.group.add(piece.upper);
}
