export type Point = { x: number; y: number }
export type PaintCommand =
  | { kind: 'init'; image: ImageData }
  | { kind: 'fill'; point: Point; color: number; tolerance: number }
  | { kind: 'stroke'; points: Point[]; color: number; radius: number; start: boolean }
  | { kind: 'undo' | 'clear' }
  | { kind: 'remove'; color: number }

export type PaintFrame = { image: ImageData; used: number[]; canUndo: boolean }

export function createPaintWorker() {
  return new Worker(new URL('./fill.worker.ts', import.meta.url))
}
