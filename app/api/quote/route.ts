import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import type { QuoteFields } from '../../../lib/quote/types'
import { caps, validateQuote } from '../../../lib/quote/validation'
import {
  clientIP,
  decodeImage,
  HttpError,
  isRecord,
  quoteError,
  readJson,
  readQuoteForm,
  sameOrigin,
} from '../../../lib/server/http'
import { digest, leadPattern, sign } from '../../../lib/server/signing'
import { deliverQuote } from '../../../lib/server/quote-submission'
import { quoteEmail, sendEmail } from '../../../lib/server/email'

export const runtime = 'nodejs'

function thanks(query: string) {
  return new Response(null, { status: 303, headers: { Location: '/thanks?' + query } })
}

export async function POST(request: Request) {
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  const form = type === 'application/x-www-form-urlencoded' || type === 'multipart/form-data'
  try {
    sameOrigin(request)
    const body = form ? await readQuoteForm(request, 2150000) : await readJson(request, 2150000)
    const leadId = randomUUID()
    if (body.botcheck)
      return form ? thanks('ref=' + leadId) : Response.json({ ok: true, leadId, mediaToken: randomUUID() })
    const submissionKey = body.submissionKey
    if (submissionKey !== undefined && (typeof submissionKey !== 'string' || !leadPattern.test(submissionKey)))
      throw new HttpError(400, 'Please check the submission key.')
    const fieldErrors = validateQuote(body as QuoteFields)
    if (Object.keys(fieldErrors).length) {
      if (form) return thanks('status=invalid')
      return Response.json(
        { ok: false, error: 'Please check the highlighted fields.', fieldErrors },
        { status: 400 },
      )
    }
    const fields = Object.fromEntries(
      Object.keys(caps)
        .filter((k) => k !== 'botcheck' && body[k] !== undefined)
        .map((k) => [k, (body[k] as string).trim()]),
    ) as QuoteFields
    const mediaCount = body.mediaCount === undefined ? 0 : body.mediaCount
    if (typeof mediaCount !== 'number' || !Number.isInteger(mediaCount) || mediaCount < 0 || mediaCount > 10)
      throw new HttpError(400, 'Choose up to ten photos or videos.')
    let label: string | undefined
    let attachments: { filename: string; content: string }[] | undefined
    if (body.design !== undefined) {
      if (
        !isRecord(body.design) ||
        typeof body.design.label !== 'string' ||
        !body.design.label.trim() ||
        body.design.label.length > 240
      )
        throw new HttpError(400, 'Please check the design attachment.')
      const { bytes } = decodeImage(body.design.dataUrl, 1.5 * 1024 ** 2, true)
      try {
        if ((await sharp(bytes, { limitInputPixels: 24_000_000 }).metadata()).format !== 'jpeg')
          throw new Error()
        await sharp(bytes, { limitInputPixels: 24_000_000 }).resize(1, 1).raw().toBuffer()
      } catch {
        throw new HttpError(400, 'Please attach a valid JPEG design.')
      }
      label = body.design.label.trim()
      attachments = [{ filename: 'uzcasa-design.jpg', content: bytes.toString('base64') }]
    }
    const mediaToken = sign('lead-media', leadId, Date.now() + 2 * 3600_000)
    const receipt = await deliverQuote(
      { leadId, mediaToken },
      submissionKey,
      'quote:rate:' + digest('ip', clientIP(request)),
      fields,
      mediaCount,
      label,
      () => sendEmail({ ...quoteEmail(fields, leadId, mediaCount, label), attachments }, 'lead/' + leadId),
    )
    return form ? thanks('ref=' + receipt.leadId) : Response.json({ ok: true, ...receipt })
  } catch (error) {
    const response = quoteError(error)
    if (!form || response.status === 403) return response
    if (response.status === 429) return thanks('status=busy')
    return thanks(response.status < 500 ? 'status=invalid' : 'status=fallback')
  }
}
