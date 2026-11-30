import sharp from 'sharp'

// Binary min/max square filters are separable. A rolling foreground count in
// each row and column avoids scanning k*k pixels for every output pixel.
function morphology(input: Uint8Array, w: number, h: number, kernel: number, grow: boolean) {
  const r = kernel >> 1
  function pass(src: Uint8Array, rows: number, length: number, step: number, lineStep: number) {
    const dst = new Uint8Array(src.length)
    for (let row = 0; row < rows; row++) {
      const start = row * lineStep
      let count = 0
      for (let i = 0; i <= Math.min(r, length - 1); i++) count += src[start + i * step]
      for (let i = 0; i < length; i++) {
        const width = Math.min(length - 1, i + r) - Math.max(0, i - r) + 1
        dst[start + i * step] = Number(grow ? count > 0 : count === width)
        if (i >= r) count -= src[start + (i - r) * step]
        if (i + r + 1 < length) count += src[start + (i + r + 1) * step]
      }
    }
    return dst
  }
  return pass(pass(input, h, w, 1, w), w, h, w, 1)
}
export function fillHoles(binary: Uint8Array, width: number, height: number) {
  const work = binary.slice(),
    queue = new Int32Array(work.length)
  let head = 0,
    tail = 0
  function visit(i: number) {
    if (work[i] === 0) {
      work[i] = 2
      queue[tail++] = i
    }
  }
  for (let x = 0; x < width; x++) {
    visit(x)
    visit((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    visit(y * width)
    visit((y + 1) * width - 1)
  }
  while (head < tail) {
    const i = queue[head++],
      x = i % width
    if (x > 0) visit(i - 1)
    if (x + 1 < width) visit(i + 1)
    if (i >= width) visit(i - width)
    if (i + width < work.length) visit(i + width)
  }
  return work.map((value) => Number(value !== 2))
}
export async function changeMask(original: Buffer, edited: Buffer) {
  const { width, height } = await sharp(edited).metadata()
  const blurred = (input: Buffer) =>
    sharp(input)
      .resize(width, height, { fit: 'fill' })
      .removeAlpha()
      .toColourspace('srgb')
      .blur(2)
      .raw()
      .toBuffer()
  const [a, b] = await Promise.all([blurred(original), blurred(edited)])
  const dist = new Float32Array(width * height)
  const normalizer = 255 * Math.sqrt(3)
  for (let p = 0; p < dist.length; p++) {
    const i = p * 3
    dist[p] =
      Math.sqrt((a[i] - b[i]) ** 2 + (a[i + 1] - b[i + 1]) ** 2 + (a[i + 2] - b[i + 2]) ** 2) / normalizer
  }
  const sorted = dist.slice().sort(),
    mid = sorted.length >> 1
  const median = (sorted[mid] + sorted[(sorted.length - 1) >> 1]) / 2
  const threshold = Math.max(0.05, 2.5 * median)
  const k = Math.max(3, Math.floor(width / 256) * 2 + 1)
  let binary = Uint8Array.from(dist, (d) => Number(d > threshold))
  binary = morphology(morphology(binary, width, height, k, false), width, height, k, true)
  for (let i = 0; i < 2; i++)
    binary = morphology(morphology(binary, width, height, 3 * k, true), width, height, 3 * k, false)
  binary = fillHoles(binary, width, height)
  for (let i = 0; i < 3; i++) binary = morphology(binary, width, height, k, true)
  const alpha = await sharp(Buffer.from(binary.map((v) => v * 255)), { raw: { width, height, channels: 1 } })
    .blur(Math.max(0.3, width / 128))
    .greyscale()
    .raw()
    .toBuffer()
  let changed = 0
  for (const value of alpha) if (value > 127) changed++
  return { alpha, width, height, changedShare: changed / alpha.length }
}
export async function blend(original: Buffer, edited: Buffer) {
  const mask = await changeMask(original, edited)
  const { width, height } = await sharp(original).metadata()
  const [real, edit, alpha] = await Promise.all([
    sharp(original).removeAlpha().toColourspace('srgb').raw().toBuffer(),
    sharp(edited).resize(width, height, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer(),
    sharp(mask.alpha, { raw: { width: mask.width, height: mask.height, channels: 1 } })
      .resize(width, height, { fit: 'fill', kernel: 'linear' })
      .greyscale()
      .raw()
      .toBuffer(),
  ])
  for (let p = 0; p < alpha.length; p++) {
    if (!alpha[p]) continue
    const a = alpha[p] / 255
    for (let c = 0; c < 3; c++) {
      const i = p * 3 + c
      real[i] = Math.round(real[i] * (1 - a) + edit[i] * a)
    }
  }
  return {
    image: await sharp(real, { raw: { width, height, channels: 3 } })
      .png()
      .toBuffer(),
    changedShare: mask.changedShare,
  }
}
