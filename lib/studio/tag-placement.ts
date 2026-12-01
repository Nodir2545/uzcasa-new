export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function overlaps(a: Rect, b: Rect) {
  return a.left < b.right + 2 && a.right + 2 > b.left && a.top < b.bottom + 2 && a.bottom + 2 > b.top;
}

// Include the endpoint dot and the line between the room and the nearest label edge.
export function stemBounds(label: Rect, x: number, y: number): Rect {
  const edgeX = Math.max(label.left, Math.min(label.right, x));
  const edgeY = Math.max(label.top, Math.min(label.bottom, y));
  return {
    left: Math.min(edgeX, x) - 2.5, right: Math.max(edgeX, x) + 2.5,
    top: Math.min(edgeY, y) - 2.5, bottom: Math.max(edgeY, y) + 2.5,
  };
}

export function tagConflict(label: Rect, stem: Rect, other: { label: Rect; stem: Rect }) {
  return overlaps(label, other.label) || overlaps(label, other.stem) || overlaps(stem, other.label);
}
