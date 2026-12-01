import { get } from '@vercel/blob'
import { safePath } from '../../../../../lib/server/blob'
import { verify } from '../../../../../lib/server/signing'
import { mediaTypes } from '../../../../../lib/quote/media'

export const runtime = 'nodejs'
export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  const pathname = path.join('/')
  const headers = {
    'cache-control': 'private, no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  }
  try {
    if (
      !safePath(pathname, path[1] || '') ||
      !verify('read-blob', pathname, new URL(request.url).searchParams.get('sig'))
    )
      return new Response(null, { status: 403, headers })
    const range = request.headers.get('range')
    if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return new Response(null, { status: 416, headers })
    const token = process.env.BLOB_READ_WRITE_TOKEN
    if (!token) return new Response(null, { status: 503, headers })
    const file = await get(pathname, {
      token,
      access: 'private',
      abortSignal: request.signal,
      ...(range && { headers: { range } }),
    })
    if (file?.statusCode !== 200) return new Response(null, { status: 404, headers })
    if (!mediaTypes.includes(file.blob.contentType)) {
      await file.stream.cancel()
      return new Response(null, { status: 404, headers })
    }
    const contentRange = file.headers.get('content-range')
    return new Response(file.stream, {
      status: contentRange ? 206 : 200,
      headers: {
        ...headers,
        'accept-ranges': 'bytes',
        ...(contentRange && { 'content-range': contentRange }),
        'content-type': file.blob.contentType,
        ...(file.headers.has('content-length') && { 'content-length': String(file.blob.size) }),
        'content-disposition': 'inline',
      },
    })
  } catch {
    return new Response(null, { status: 503, headers })
  }
}
