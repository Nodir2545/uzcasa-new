import { swatches } from './colors'
import type { PaintCommand, PaintFrame, Point } from './paint'

const rgb = swatches.map(([, hex]) => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)))

function openSession(port: MessagePort) {
  let original: ImageData
  let width = 0
  let height = 0
  let labels: Uint8Array
  let luminance: Float32Array
  let softY: Float32Array
  let softCb: Float32Array
  let softCr: Float32Array
  let history: Uint8Array[] = []

  function blur(channel: Float32Array) {
    const horizontal = new Float32Array(channel.length)
    const result = new Float32Array(channel.length)
    for (let p = 0; p < channel.length; p++) {
      const x = p % width
      horizontal[p] = (channel[x ? p - 1 : p] + channel[p] + channel[x < width - 1 ? p + 1 : p]) / 3
    }
    for (let p = 0; p < channel.length; p++) {
      result[p] = (horizontal[p >= width ? p - width : p] + horizontal[p] +
        horizontal[p + width < channel.length ? p + width : p]) / 3
    }
    return result
  }

  function initialize(image: ImageData) {
    original = image
    width = image.width
    height = image.height
    labels = new Uint8Array(width * height)
    history = []
    luminance = new Float32Array(labels.length)
    const cb = new Float32Array(labels.length)
    const cr = new Float32Array(labels.length)
    for (let p = 0, i = 0; p < labels.length; p++, i += 4) {
      const r = image.data[i], g = image.data[i + 1], b = image.data[i + 2]
      luminance[p] = 0.299 * r + 0.587 * g + 0.114 * b
      cb[p] = -0.1687 * r - 0.3313 * g + 0.5 * b
      cr[p] = 0.5 * r - 0.4187 * g - 0.0813 * b
    }
    softY = blur(luminance)
    softCb = blur(cb)
    softCr = blur(cr)
  }

  function snapshot() {
    if (history.length === 14) history.shift()
    history.push(labels.slice())
  }

  function fill(point: Point, color: number, tolerance: number) {
    const seed = point.y * width + point.x
    const seen = new Uint8Array(labels.length)
    const queue = new Int32Array(labels.length)
    let length = 1
    queue[0] = seed
    seen[seed] = 1
    const threshold = tolerance * tolerance
    const seedDistance = (p: number) =>
      ((softY[p] - softY[seed]) * 0.55) ** 2 + (softCb[p] - softCb[seed]) ** 2 + (softCr[p] - softCr[seed]) ** 2
    // Check both similarity to the tapped patch and the local edge strength.
    // The second pass feathers one boundary pixel without extending the search.
    for (const feather of [false, true]) {
      for (let i = 0; i < length; i++) {
        const p = queue[i]
        labels[p] = color
        const x = p % width
        for (const q of [x > 0 ? p - 1 : -1, x + 1 < width ? p + 1 : -1, p - width, p + width]) {
          if (q < 0 || q >= labels.length || seen[q]) continue
          const distance = seedDistance(q)
          if (feather) {
            if (distance < threshold * 1.44) labels[q] = color
          } else if (distance < threshold) {
            const edge = (luminance[q] - luminance[p]) ** 2 +
              ((softCb[q] - softCb[p]) * 1.5) ** 2 + ((softCr[q] - softCr[p]) * 1.5) ** 2
            if (edge < threshold * 0.16) {
              seen[q] = 1
              queue[length++] = q
            }
          }
        }
      }
    }
  }

  function dab(x: number, y: number, radius: number, color: number) {
    const bottom = Math.min(height - 1, Math.floor(y + radius))
    for (let row = Math.max(0, Math.ceil(y - radius)); row <= bottom; row++) {
      const reach = Math.sqrt(Math.max(0, radius ** 2 - (row - y) ** 2))
      const left = Math.max(0, Math.ceil(x - reach))
      const right = Math.min(width - 1, Math.floor(x + reach))
      labels.fill(color, row * width + left, row * width + right + 1)
    }
  }

  function stroke(points: Point[], radius: number, color: number) {
    let previous = points[0]
    for (const point of points) {
      const dx = point.x - previous.x, dy = point.y - previous.y
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, radius / 3)))
      for (let i = 1; i <= steps; i++) dab(previous.x + dx * i / steps, previous.y + dy * i / steps, radius, color)
      previous = point
    }
  }

  function render() {
    const sum = new Float64Array(swatches.length + 1)
    const count = new Uint32Array(sum.length)
    for (let p = 0; p < labels.length; p++) {
      const id = labels[p]
      sum[id] += luminance[p]
      count[id]++
    }
    const means = sum.map((value, id) => value / count[id] || 1)
    const image = new ImageData(new Uint8ClampedArray(original.data), width, height)
    for (let p = 0; p < labels.length; p++) {
      const id = labels[p]
      if (!id) continue
      const shade = Math.min(1.6, Math.max(0.28, luminance[p] / means[id]))
      const color = rgb[id - 1]
      for (let c = 0; c < 3; c++) image.data[p * 4 + c] = color[c] * shade
    }
    const used = Array.from(count.keys()).filter(id => id !== 0 && count[id] > 0)
    const frame: PaintFrame = { image, used, canUndo: history.length > 0 }
    port.postMessage(frame, [image.data.buffer])
  }

  port.onmessage = ({ data }: MessageEvent<PaintCommand>) => {
    switch (data.kind) {
      case 'init': initialize(data.image); break
      case 'fill': snapshot(); fill(data.point, data.color, data.tolerance); break
      case 'stroke':
        if (data.start) snapshot()
        stroke(data.points, data.radius, data.color)
        break
      case 'undo': labels = history.pop() ?? labels; break
      case 'clear': snapshot(); labels.fill(0); break
      case 'remove':
        snapshot()
        for (let p = 0; p < labels.length; p++) if (labels[p] === data.color) labels[p] = 0
        break
    }
    render()
  }
}

let activePort: MessagePort | null = null
self.onmessage = ({ data }: MessageEvent<MessagePort | null>) => {
  if (activePort) {
    activePort.onmessage = null
    activePort.close()
  }
  activePort = data
  if (data) openSession(data)
}
