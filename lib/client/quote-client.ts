import type { QuoteOptions, QuoteReceipt, QuoteFields, SubmitResult } from '../quote/types'
import { MEDIA_LIMITS, maxTotalBytes, validFile, type MediaItem } from '../quote/media'
import { validateQuote } from '../quote/validation'

export { validateQuote, MEDIA_LIMITS }
export function newSubmissionKey(): string {
  return crypto.randomUUID()
}
export async function submitQuote(
  fields: QuoteFields,
  opts?: QuoteOptions,
): Promise<SubmitResult> {
  const fieldErrors = validateQuote(fields)
  if (Object.keys(fieldErrors).length)
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const r = await fetch('/api/quote', {
      signal: controller.signal,
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...fields, ...opts }),
    })
    const data = await r.json()
    if (
      (r.ok && data.ok === true && typeof data.leadId === 'string' && typeof data.mediaToken === 'string') ||
      (data.ok === false && typeof data.error === 'string')
    )
      return data
  } catch {
    if (controller.signal.aborted)
      return { ok: false, fallback: true, error: 'This is taking too long. Please call or text us.' }
  } finally {
    clearTimeout(timeout)
  }
  return { ok: false, fallback: true, error: 'We could not confirm delivery. Please call or email us.' }
}
// Retrying a notification for the same files must not create more blobs or
// consume another share of this lead's upload allowance.
const previousUploads = new WeakMap<File, { leadId: string; pathname: string; item?: MediaItem }>()
async function uploadFile(
  pathname: string, file: File, lead: QuoteReceipt, contentType: string,
  progress: (loaded: number, total: number) => void,
) {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  let loaded = 0
  function armWatchdog() {
    clearTimeout(timer)
    timer = setTimeout(() => controller.abort(new DOMException('Upload stalled', 'TimeoutError')), 60000)
  }
  const stalled = new Promise<never>((_, reject) => {
    controller.signal.addEventListener('abort', () => reject(controller.signal.reason), { once: true })
  })
  armWatchdog()
  try {
    const transfer = import('@vercel/blob/client').then(({ upload }) => {
      if (controller.signal.aborted) throw controller.signal.reason
      return upload(pathname, file, {
        access: 'private',
        handleUploadUrl: '/api/upload',
        abortSignal: controller.signal,
        multipart: file.size > 8 * 1024 ** 2,
        contentType,
        clientPayload: JSON.stringify({ ...lead, size: file.size, contentType }),
        onUploadProgress: (p) => {
          if (controller.signal.aborted) return
          if (p.loaded > loaded) {
            loaded = p.loaded
            armWatchdog()
          }
          progress(p.loaded, p.total)
        },
      })
    })
    return await Promise.race([transfer, stalled])
  } finally {
    clearTimeout(timer)
  }
}
export async function attachMedia(
  lead: QuoteReceipt,
  files: File[],
  onProgress?: (p: { index: number; loaded: number; total: number }) => void,
): Promise<{ uploaded: number; failed: { name: string; reason: string }[] }> {
  const failed: { name: string; reason: string }[] = []
  const media: MediaItem[] = []
  let totalBytes = 0
  for (const [index, file] of files.entries()) {
    const extension = file.name.split('.').pop()?.toLowerCase() || ''
    const inferred: Record<string, string> = {
      heic: 'image/heic',
      heif: 'image/heif',
      '3gp': 'video/3gpp',
      mov: 'video/quicktime',
    }
    const contentType = file.type || inferred[extension]
    if (
      !validFile(file.size, contentType) ||
      media.length >= MEDIA_LIMITS.maxFiles ||
      totalBytes + file.size > maxTotalBytes
    ) {
      failed.push({ name: file.name, reason: 'The file type, size, or total exceeds the upload limits.' })
      continue
    }
    try {
      const prior = previousUploads.get(file)
      if (prior?.leadId === lead.leadId && prior.item) {
        if (!media.some((f) => f.pathname === prior.pathname)) {
          media.push(prior.item)
          totalBytes += file.size
        }
        onProgress?.({ index, loaded: file.size, total: file.size })
        continue
      }
      const safeName = file.name.replace(/[^\w.-]+/g, '-').slice(-78) || 'file'
      const pathname =
        prior?.leadId === lead.leadId
          ? prior.pathname
          : 'quote-uploads/' + lead.leadId + '/' + crypto.randomUUID() + '-' + safeName
      previousUploads.set(file, { leadId: lead.leadId, pathname })
      const blob = await uploadFile(pathname, file, lead, contentType,
        (loaded, total) => onProgress?.({ index, loaded, total }))
      onProgress?.({ index, loaded: file.size, total: file.size })
      totalBytes += file.size
      const item = {
        pathname: blob.pathname,
        url: blob.url,
        name: file.name.slice(0, 255),
        size: file.size,
        contentType,
      }
      previousUploads.set(file, { leadId: lead.leadId, pathname, item })
      media.push(item)
    } catch (error) {
      const reason = error instanceof Error && error.name === 'TimeoutError'
        ? 'Upload stalled. You can text this file to the crew.'
        : 'Upload failed. You can text this file to the crew.'
      failed.push({ name: file.name, reason })
    }
  }
  if (media.length) {
    try {
      const res = await fetch('/api/quote/media', {
        signal: AbortSignal.timeout(20000),
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...lead, media }),
      })
      if (!res.ok || !(await res.json()).ok) throw new Error()
    } catch {
      return {
        uploaded: 0,
        failed: [
          ...failed,
          ...media.map((f) => ({
            name: f.name,
            reason: 'Your quote was sent. File delivery could not be confirmed.',
          })),
        ],
      }
    }
  }
  return { uploaded: media.length, failed }
}
