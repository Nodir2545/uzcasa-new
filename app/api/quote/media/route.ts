import { head } from '@vercel/blob'
import { maxTotalBytes, MEDIA_LIMITS, type MediaItem, validFile } from '../../../../lib/quote/media'
import { ownedBlob } from '../../../../lib/server/blob'
import { emailFrame, escapeHtml, sendEmail } from '../../../../lib/server/email'
import { HttpError, isRecord, quoteError, readJson, sameOrigin } from '../../../../lib/server/http'
import { evalLua, withinRate } from '../../../../lib/server/redis'
import { authorizedLead, digest, sign } from '../../../../lib/server/signing'

export const runtime = 'nodejs'
const appendMedia = `
if redis.call('EXISTS', KEYS[1]) == 0 then return nil end
for i=1,#ARGV,3 do
  if redis.call('HGET', KEYS[2], ARGV[i]) ~= ARGV[i+1] then return nil end
end
for i=1,#ARGV,3 do
  redis.call('HSETNX', KEYS[1], 'media:' .. ARGV[i], ARGV[i+2])
end
return redis.call('HMGET', KEYS[1], 'name', 'email')`

export async function POST(request: Request) {
  try {
    sameOrigin(request)
    const { leadId, mediaToken, media } = await readJson(request, 24000)
    if (!authorizedLead(leadId, mediaToken)) throw new HttpError(403, 'This attachment link has expired.')
    if (!Array.isArray(media) || !media.length || media.length > MEDIA_LIMITS.maxFiles)
      throw new HttpError(400, 'Choose up to ten files.')
    const files: MediaItem[] = []
    for (const item of media) {
      if (
        !isRecord(item) ||
        !ownedBlob(item.url, item.pathname, leadId) ||
        typeof item.name !== 'string' ||
        !item.name.trim() ||
        item.name.length > 255 ||
        /[\x00-\x1f\x7f]/.test(item.name) ||
        !validFile(item.size, item.contentType) ||
        files.some((f) => f.pathname === item.pathname)
      )
        throw new HttpError(400, 'One of the attachments is invalid.')
      files.push({
        url: item.url as string,
        pathname: item.pathname as string,
        name: item.name.trim(),
        size: item.size as number,
        contentType: item.contentType as string,
      })
    }
    if (files.reduce((sum, f) => sum + f.size, 0) > maxTotalBytes)
      throw new HttpError(400, 'The files are too large.')
    if (!(await withinRate('media:rate:' + leadId, 20, 7200)))
      throw new HttpError(429, 'Too many attachment requests.')
    await Promise.all(
      files.map(async (f) => {
        const stored = await head(f.url, {
          token: process.env.BLOB_READ_WRITE_TOKEN,
          abortSignal: AbortSignal.timeout(15000),
        })
        if (stored.size !== f.size || stored.contentType !== f.contentType || stored.pathname !== f.pathname)
          throw new HttpError(400, 'The uploaded file details do not match.')
      }),
    )
    files.sort((a, b) => a.pathname.localeCompare(b.pathname))
    const contact = await evalLua(
      appendMedia,
      ['lead:' + leadId, 'upload:' + leadId],
      files.flatMap((f) => [f.pathname, JSON.stringify([f.size, f.contentType]), JSON.stringify(f)]),
    )
    if (!Array.isArray(contact) || typeof contact[0] !== 'string')
      throw new HttpError(409, 'The files could not be matched to this request.')
    const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin
    const expiry = Number((mediaToken as string).split('.')[0]) + 24 * 3600_000
    const links = files.map((f) => ({
      ...f,
      link: new URL('/api/quote/media/' + f.pathname + '?sig=' + sign('read-blob', f.pathname, expiry), base)
        .href,
    }))
    const subject = 'Photos/videos for ' + contact[0] + "'s request"
    await sendEmail(
      {
        subject,
        ...(contact[1] && { reply_to: contact[1] }),
        text:
          subject +
          '\nRequest ' +
          leadId +
          '\n' +
          links.map((f) => f.name + ': ' + f.link).join('\n') +
          '\nLinks expire in about one day.',
        html: emailFrame(
          subject,
          '<p>Request ' +
            leadId +
            ' · Links expire in about one day.</p>' +
            links
              .map((f) => {
                const href = escapeHtml(f.link),
                  name = escapeHtml(f.name)
                const thumbnail = f.contentType.startsWith('image/')
                  ? '<img src="' + href + '" width="240" style="max-width:100%" alt="' + name + '"><br>'
                  : ''
                return (
                  '<p><a href="' +
                  href +
                  '">' +
                  thumbnail +
                  name +
                  '</a> (' +
                  Math.ceil(f.size / 1024) +
                  ' KB)</p>'
                )
              })
              .join(''),
        ),
      },
      'media/' + digest('email', leadId + JSON.stringify(files)),
    )
    return Response.json({ ok: true })
  } catch (error) {
    return quoteError(error)
  }
}
