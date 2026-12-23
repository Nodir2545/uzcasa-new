import sharp from 'sharp'
import { WISHES_MAX, type VisualizeRequest } from '../client/visualize-client'
import { decodeImage, HttpError } from './http'

export async function validateImageRequest(body: Record<string, unknown>) {
  const invalid = () => {
    throw new HttpError(400, 'Please check the photo and preview settings.')
  }
  const enums = {
    mode: ['finish', 'empty', 'stage', 'redesign'],
    room: ['room', 'kitchen', 'bathroom', 'exterior'],
    palette: ['bright', 'warm', 'sage', 'coastal', 'contrast', 'custom'],
    stageStyle: ['modern', 'traditional', 'family', 'minimal'],
  }
  const keys = [
    ...Object.keys(enums),
    'image',
    'customHex',
    'customName',
    'work',
    'cabinetHex',
    'cabinetName',
    'wishes',
    'turnstileToken',
  ]
  if (Object.keys(body).some((key) => !keys.includes(key))) invalid()
  for (const [key, values] of Object.entries(enums)) {
    if (
      (body[key] !== undefined || key === 'mode' || key === 'room') &&
      !values.includes(body[key] as string)
    )
      invalid()
  }
  for (const key of ['customHex', 'cabinetHex'])
    if (body[key] !== undefined && (typeof body[key] !== 'string' || !/^#[\da-f]{6}$/i.test(body[key])))
      invalid()
  if (body.palette === 'custom' && !body.customHex) invalid()
  for (const key of ['customName', 'cabinetName'])
    if (
      body[key] !== undefined &&
      (typeof body[key] !== 'string' || !/^[\p{L}\p{N} #'-]{1,40}$/u.test(body[key]))
    )
      invalid()
  if (
    body.work !== undefined &&
    (!Array.isArray(body.work) ||
      body.work.length > 4 ||
      new Set(body.work).size !== body.work.length ||
      body.work.some((w) => !['repair', 'paint', 'clean', 'cabinets'].includes(w)))
  )
    invalid()
  if (body.wishes !== undefined || body.mode === 'redesign') {
    if (typeof body.wishes !== 'string' || body.wishes.length > WISHES_MAX) invalid()
    // One plain line without control characters or the marks that fence the wishes in the prompt.
    body.wishes = (body.wishes as string).replace(/[\p{C}\s<>"]+/gu, ' ').trim()
    if (body.mode === 'redesign' && (body.wishes as string).length < 3) invalid()
  }
  if (
    body.turnstileToken !== undefined &&
    (typeof body.turnstileToken !== 'string' || body.turnstileToken.length > 2048)
  )
    invalid()
  const { bytes, format } = decodeImage(body.image, 3 * 1024 ** 2)
  try {
    const pipeline = sharp(bytes, { limitInputPixels: 2048 ** 2, failOn: 'warning' })
    const meta = await pipeline.metadata()
    if (
      meta.format !== format ||
      !meta.width ||
      !meta.height ||
      Math.max(meta.width, meta.height) > 2048 ||
      (meta.pages || 1) !== 1
    )
      invalid()
    const original = await pipeline
      .autoOrient()
      .flatten({ background: 'white' })
      .toColourspace('srgb')
      .removeAlpha()
      .png()
      .toBuffer()
    return { req: body as VisualizeRequest, original }
  } catch {
    throw new HttpError(
      400,
      'Upload a complete JPEG, PNG or WebP photo up to 2048 pixels on its longest side.',
    )
  }
}
export async function frame(input: Buffer) {
  const { width, height } = await sharp(input).metadata()
  const ratio = width / height
  const w = ratio >= 1.25 ? 1536 : 1024
  const h = ratio <= 0.8 ? 1536 : 1024
  const scale = Math.min(w / width, h / height)
  const innerW = Math.max(1, Math.round(width * scale)),
    innerH = Math.max(1, Math.round(height * scale))
  const left = Math.floor((w - innerW) / 2),
    top = Math.floor((h - innerH) / 2)
  const png = await sharp(input)
    .resize(innerW, innerH, { fit: 'fill' })
    .extend({ left, top, right: w - innerW - left, bottom: h - innerH - top, background: 'black' })
    .png()
    .toBuffer()
  return { png, w, h, box: { left, top, width: innerW, height: innerH } }
}
export async function unframe(bytes: Buffer, framed: Awaited<ReturnType<typeof frame>>) {
  const resized = await sharp(bytes, { limitInputPixels: 16777216 })
    .resize(framed.w, framed.h, { fit: 'fill' })
    .removeAlpha()
    .png()
    .toBuffer()
  return sharp(resized).extract(framed.box).png().toBuffer()
}
export async function jpegUrl(input: Buffer, judge = false) {
  let side = judge ? 768 : 1600
  for (;;) {
    const bytes = await sharp(input)
      .resize(side, side, { fit: 'inside', withoutEnlargement: !judge })
      .jpeg({ quality: judge ? 88 : 84 })
      .toBuffer()
    if (judge || bytes.length <= 1.5 * 1024 ** 2) return 'data:image/jpeg;base64,' + bytes.toString('base64')
    side = Math.floor(side * 0.85)
  }
}
