export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function sameOrigin(request: Request) {
  const host = new URL(request.url).host
  const site = process.env.NEXT_PUBLIC_SITE_URL
  const source = request.headers.get('origin') ?? request.headers.get('referer')
  try {
    const url = new URL(source || '')
    if (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      (url.host === host ||
        (site && url.host === new URL(site).host) ||
        (process.env.NODE_ENV === 'development' &&
          ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
    )
      return
  } catch {
    /* Missing and opaque origins are invalid. */
  }
  throw new HttpError(403, 'Please submit this form from the UZCASA website.')
}

export function clientIP(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown'
  )
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function readBody(request: Request, limit: number) {
  if (Number(request.headers.get('content-length')) > limit)
    throw new HttpError(413, 'The request is too large.')
  const reader = request.body?.getReader()
  if (!reader) throw new HttpError(400, 'The request is empty.')
  const parts: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > limit) {
        await reader.cancel()
        throw new HttpError(413, 'The request is too large.')
      }
      parts.push(value)
    }
    return Buffer.concat(parts)
  } finally {
    reader.releaseLock()
  }
}

export async function readJson(request: Request, limit: number) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new HttpError(415, 'Send this request as JSON.')
  try {
    const bytes = await readBody(request, limit)
    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (isRecord(value)) return value
  } catch (error) {
    if (error instanceof HttpError) throw error
    /* Malformed JSON and invalid UTF-8 are both invalid requests. */
  }
  throw new HttpError(400, 'Send a valid JSON object.')
}

export async function readQuoteForm(request: Request, limit: number): Promise<Record<string, unknown>> {
  try {
    const bytes = await readBody(request, limit)
    const form = await new Response(bytes, { headers: request.headers }).formData()
    const body: Record<string, unknown> = {}
    for (const key of ['name', 'phone', 'email', 'town', 'service', 'message', 'source']) {
      if (form.has(key)) body[key] = form.get(key)
    }
    body.botcheck = form.get('uz_check') ?? form.get('company') ?? ''
    if (!body.service) body.service = 'other'
    return body
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, 'Please check the form and try again.')
  }
}

export function decodeImage(value: unknown, maxBytes: number, jpegOnly = false) {
  if (typeof value !== 'string' || value.length > 4 * Math.ceil(maxBytes / 3) + 24)
    throw new HttpError(400, 'The photo exceeds the size limit.')
  const match = /^data:image\/(jpeg|png|webp);base64,([a-zA-Z0-9+/]+={0,2})$/.exec(value)
  if (!match || (jpegOnly && match[1] !== 'jpeg')) throw new HttpError(400, 'Unsupported photo format.')
  const bytes = Buffer.from(match[2], 'base64')
  if (!bytes.length || bytes.length > maxBytes || bytes.toString('base64') !== match[2])
    throw new HttpError(400, 'The photo is incomplete or too large.')
  return { format: match[1], bytes }
}

export function quoteError(error: unknown) {
  const status = error instanceof HttpError ? error.status : 503
  return Response.json(
    {
      ok: false,
      error: error instanceof HttpError ? error.message : 'Online requests are temporarily unavailable.',
      ...(status >= 500 && { fallback: true }),
    },
    { status },
  )
}
