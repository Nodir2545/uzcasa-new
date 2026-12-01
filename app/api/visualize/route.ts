import { readJson, sameOrigin } from '../../../lib/server/http'
import { configured, generate, identity, status, visualizationError } from '../../../lib/server/visualize'
import { validateImageRequest } from '../../../lib/server/visualize-image'

export const runtime = 'nodejs'
export const maxDuration = 300
export const GET = status
export async function POST(request: Request) {
  let headers = new Headers({ 'cache-control': 'private, no-store' })
  try {
    sameOrigin(request)
    if (!configured())
      return Response.json(
        { ok: false, code: 'not-configured', error: 'AI previews are not switched on yet.' },
        { status: 503, headers },
      )
    const dev = identity(request)
    headers = dev.headers
    const { req, original } = await validateImageRequest(await readJson(request, 4 * 1024 ** 2 + 8192))
    return Response.json(await generate(request, dev.id, req, original), { headers })
  } catch (error) {
    const result = visualizationError(error)
    return Response.json(result.body, { status: result.status, headers })
  }
}
