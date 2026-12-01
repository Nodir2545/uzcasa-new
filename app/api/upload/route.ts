import { handleUpload } from '@vercel/blob/client'
import { HttpError, isRecord, quoteError, readJson, sameOrigin } from '../../../lib/server/http'
import { authorizedLead } from '../../../lib/server/signing'
import { reserveUpload } from '../../../lib/server/blob'

export const runtime = 'nodejs'
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN)
    return Response.json({ error: 'Uploads are not switched on yet.' }, { status: 503 })
  try {
    sameOrigin(request)
    const body = await readJson(request, 8192)
    if (
      body.type !== 'blob.generate-client-token' ||
      !isRecord(body.payload) ||
      typeof body.payload.pathname !== 'string' ||
      typeof body.payload.clientPayload !== 'string' ||
      typeof body.payload.multipart !== 'boolean'
    )
      throw new HttpError(400, 'Invalid upload request.')
    const { pathname, clientPayload, multipart } = body.payload
    const token = await handleUpload({
      request,
      body: { type: body.type, payload: { pathname, clientPayload, multipart } },
      async onBeforeGenerateToken(path, payload) {
        let data: unknown
        try {
          data = JSON.parse(payload || '')
        } catch {
          throw new HttpError(400, 'Invalid upload details.')
        }
        if (!isRecord(data) || !authorizedLead(data.leadId, data.mediaToken))
          throw new HttpError(403, 'The upload link has expired.')
        await reserveUpload(data.leadId, path, data.size, data.contentType)
        return {
          allowedContentTypes: [data.contentType as string],
          maximumSizeInBytes: data.size as number,
          // A token can be replayed. Fix the pathname and disallow overwrites so it can create at most one file.
          allowOverwrite: false,
          addRandomSuffix: false,
          validUntil: Math.min(Date.now() + 15 * 60_000, Number((data.mediaToken as string).split('.')[0])),
        }
      },
    })
    return Response.json(token, { headers: { 'cache-control': 'no-store' } })
  } catch (error) {
    return quoteError(error)
  }
}
