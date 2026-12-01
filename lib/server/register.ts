import sharp from 'sharp'

// Strided radix-2 FFT. Zero padding the windowed edge maps allows arbitrary
// photo dimensions while keeping the phase correlation dependency-free.
function fft(
  re: Float64Array,
  im: Float64Array,
  offset: number,
  stride: number,
  n: number,
  inverse: boolean,
) {
  let j = 0
  for (let i = 1; i < n; i++) {
    let bit = n >> 1
    while (j & bit) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) {
      const a = offset + i * stride,
        b = offset + j * stride
      const r = re[a],
        v = im[a]
      re[a] = re[b]
      im[a] = im[b]
      re[b] = r
      im[b] = v
    }
  }
  for (let span = 2; span <= n; span *= 2) {
    const theta = ((inverse ? 2 : -2) * Math.PI) / span,
      cr = Math.cos(theta),
      ci = Math.sin(theta)
    for (let start = 0; start < n; start += span) {
      let wr = 1,
        wi = 0
      for (let k = 0; k < span / 2; k++) {
        const a = offset + (start + k) * stride,
          b = a + (span / 2) * stride
        const r = wr * re[b] - wi * im[b],
          v = wr * im[b] + wi * re[b]
        re[b] = re[a] - r
        im[b] = im[a] - v
        re[a] += r
        im[a] += v
        const next = wr * cr - wi * ci
        wi = wr * ci + wi * cr
        wr = next
      }
    }
  }
}
function fft2(re: Float64Array, im: Float64Array, w: number, h: number, inverse = false) {
  for (let y = 0; y < h; y++) fft(re, im, y * w, 1, w, inverse)
  for (let x = 0; x < w; x++) fft(re, im, x, w, h, inverse)
}
const pow2 = (n: number) => 2 ** Math.ceil(Math.log2(n))
const hann = (i: number, n: number) => (n <= 1 ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)))
function edgeSpectrum(gray: Buffer, w: number, h: number, scale: number) {
  const pw = pow2(w),
    ph = pow2(h)
  const re = new Float64Array(pw * ph),
    im = new Float64Array(pw * ph)
  const pixels = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    const sy = Math.min(h - 1, Math.max(0, (y - h / 2) / scale + h / 2)),
      y0 = Math.floor(sy),
      y1 = Math.min(h - 1, y0 + 1),
      fy = sy - y0
    for (let x = 0; x < w; x++) {
      const sx = Math.min(w - 1, Math.max(0, (x - w / 2) / scale + w / 2)),
        x0 = Math.floor(sx),
        x1 = Math.min(w - 1, x0 + 1),
        fx = sx - x0
      pixels[y * w + x] =
        (1 - fy) * ((1 - fx) * gray[y0 * w + x0] + fx * gray[y0 * w + x1]) +
        fy * ((1 - fx) * gray[y1 * w + x0] + fx * gray[y1 * w + x1])
    }
  }
  let sum = 0,
    squares = 0
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        v = pixels[i]
      const edge = Math.abs(v - pixels[x ? i - 1 : i]) + Math.abs(v - pixels[y ? i - w : i])
      re[y * pw + x] = edge
      sum += edge
      squares += edge * edge
    }
  const mean = sum / (w * h),
    sd = Math.sqrt(Math.max(0, squares / (w * h) - mean ** 2)) + 1e-6
  const wx = Float64Array.from({ length: w }, (_, i) => hann(i, w))
  for (let y = 0; y < h; y++) {
    const wy = hann(y, h)
    for (let x = 0; x < w; x++) re[y * pw + x] = ((re[y * pw + x] - mean) / sd) * wx[x] * wy
  }
  fft2(re, im, pw, ph)
  return { re, im }
}
export async function register(reference: Buffer, moving: Buffer) {
  const { width, height } = await sharp(moving).metadata()
  const factor = Math.min(1, 640 / Math.max(width, height))
  const w = Math.max(1, Math.round(width * factor)),
    h = Math.max(1, Math.round(height * factor)),
    pw = pow2(w),
    ph = pow2(h)
  const gray = (buf: Buffer) =>
    sharp(buf).resize(w, h, { fit: 'fill', kernel: 'linear' }).greyscale().raw().toBuffer()
  const [a, b] = await Promise.all([gray(reference), gray(moving)])
  const ref = edgeSpectrum(a, w, h, 1)
  let best = { dx: 0, dy: 0, scale: 1, peak: 0 }
  for (const scale of [1, 0.97, 0.985, 1.015, 1.03]) {
    const { re, im } = edgeSpectrum(b, w, h, scale)
    for (let i = 0; i < re.length; i++) {
      const r = ref.re[i] * re[i] + ref.im[i] * im[i],
        v = ref.im[i] * re[i] - ref.re[i] * im[i]
      const amplitude = Math.hypot(r, v) + 1e-9
      re[i] = r / amplitude
      im[i] = v / amplitude
    }
    fft2(re, im, pw, ph, true)
    let peakAt = 0,
      total = 0
    for (let i = 0; i < re.length; i++) {
      total += Math.abs(re[i])
      if (re[i] > re[peakAt]) peakAt = i
    }
    const peak = re[peakAt] / (total / re.length + 1e-9)
    if (peak > best.peak) {
      const x = peakAt % pw,
        y = Math.floor(peakAt / pw)
      best = {
        scale,
        dx: Math.round(((x > pw / 2 ? x - pw : x) * width) / w),
        dy: Math.round(((y > ph / 2 ? y - ph : y) * height) / h),
        peak,
      }
    }
  }
  const { dx, dy, scale, peak } = best
  const applied =
    peak > 6 &&
    Math.abs(dx) <= 0.06 * width &&
    Math.abs(dy) <= 0.06 * height &&
    (scale !== 1 || dx !== 0 || dy !== 0)
  if (!applied) return { image: moving, applied, ...best }
  const sw = Math.max(1, Math.round(width * scale)),
    sh = Math.max(1, Math.round(height * scale))
  const x = Math.round((width - sw) / 2) + dx,
    y = Math.round((height - sh) / 2) + dy
  const left = Math.max(0, x),
    top = Math.max(0, y)
  const scaled = await sharp(moving).resize(sw, sh, { fit: 'fill', kernel: 'cubic' }).png().toBuffer()
  const overlap = await sharp(scaled)
    .extract({
      left: Math.max(0, -x),
      top: Math.max(0, -y),
      width: Math.min(width, x + sw) - left,
      height: Math.min(height, y + sh) - top,
    })
    .png()
    .toBuffer()
  // Retain the real photograph wherever registration uncovers a border.
  const image = await sharp(reference)
    .resize(width, height, { fit: 'fill' })
    .composite([{ input: overlap, left, top }])
    .removeAlpha()
    .png()
    .toBuffer()
  return { image, applied, ...best }
}
