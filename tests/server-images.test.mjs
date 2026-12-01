import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { blend, changeMask, fillHoles } from '../lib/server/change-mask.ts'
import { register } from '../lib/server/register.ts'

test('the change mask fills an unchanged island inside a changed outline, preserving real pixels outside', async () => {
  const width = 192,
    height = 128
  const source = Buffer.alloc(width * height * 3)
  for (let i = 0; i < source.length; i++) source[i] = 100 + ((i * 17) % 27)
  const edited = Buffer.from(source.map((v) => v + 2))
  for (let y = 34; y < 94; y++)
    for (let x = 56; x < 132; x++) {
      if (x < 67 || x > 120 || y < 45 || y > 82)
        edited.fill(240, (y * width + x) * 3, (y * width + x + 1) * 3)
    }
  const png = (pixels) =>
    sharp(pixels, { raw: { width, height, channels: 3 } })
      .png()
      .toBuffer()
  const [original, moving] = await Promise.all([png(source), png(edited)])
  const mask = await changeMask(original, moving)
  assert.equal(mask.alpha[64 * width + 96], 255)
  assert.equal(mask.alpha[12 * width + 16], 0)
  const full = await sharp(original)
    .resize(width * 2, height * 2)
    .png()
    .toBuffer()
  const result = await blend(full, moving)
  assert.ok(result.changedShare > 0.15 && result.changedShare < 0.45)
  const [actual, expected] = await Promise.all([result.image, full].map((i) => sharp(i).raw().toBuffer()))
  assert.deepEqual(actual.subarray(0, width * 2 * 3 * 20), expected.subarray(0, width * 2 * 3 * 20))
  assert.notDeepEqual(actual, expected)
  const raw = Uint8Array.from([0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1])
  assert.equal(fillHoles(raw, 5, 3)[8], 1)
  assert.equal(fillHoles(raw, 5, 3)[5], 0)
})

test('phase correlation recovers a known horizontal and vertical camera shift', async () => {
  const width = 192,
    height = 160,
    data = Buffer.alloc(width * height * 3)
  let seed = 3782
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  const reference = await sharp(data, { raw: { width, height, channels: 3 } })
    .blur(0.7)
    .png()
    .toBuffer()
  const part = await sharp(reference)
    .extract({ left: 0, top: 4, width: width - 7, height: height - 4 })
    .png()
    .toBuffer()
  const moving = await sharp({ create: { width, height, channels: 3, background: 'black' } })
    .composite([{ input: part, left: 7, top: 0 }])
    .removeAlpha()
    .png()
    .toBuffer()
  const result = await register(reference, moving)
  assert.equal(result.applied, true)
  assert.deepEqual([result.dx, result.dy, result.scale], [-7, 4, 1])
  const crop = (image) =>
    sharp(image).extract({ left: 12, top: 12, width: 128, height: 120 }).removeAlpha().raw().toBuffer()
  assert.deepEqual(await crop(result.image), await crop(reference))
})
