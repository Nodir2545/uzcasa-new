import { randomUUID } from 'node:crypto'
import type { EditMode, VisualizeRequest, VisualizeResult } from '../client/visualize-client'
import { blend, changeMask } from './change-mask'
import { clientIP, HttpError } from './http'
import { register } from './register'
import { hasRedis, memoryAllowed, withinRate } from './redis'
import { digest, hasSigningSecret, leadPattern, sign, verify } from './signing'
import { limits, QuotaDenied, release, reserve } from './visualize-quota'
import {
  colors,
  corridorQuestion,
  emptyPrompt,
  emptyQuestion,
  finishPrompt,
  furnishedQuestion,
  keptQuestion,
  redesignPrompt,
  redesignQuestions,
  stagePrompt,
  styleBrief,
} from './visualize-prompts'
import { edit, judge, JudgeError, provider, ProviderError } from './visualize-provider'
import { jpegUrl } from './visualize-image'

/** What the owner still has to set up in Vercel, by setting name only (never a value). */
export function missingSettings() {
  const dev = ['test', 'development'].includes(process.env.NODE_ENV || '')
  const redis = hasRedis() || memoryAllowed()
  return [
    !provider() && 'OPENAI_API_KEY or GEMINI_API_KEY',
    !redis && 'Upstash Redis (KV_REST_API_URL and KV_REST_API_TOKEN)',
    redis && !dev && !hasSigningSecret() && 'UZCASA_SIGNING_SECRET',
    process.env.TURNSTILE_SECRET_KEY &&
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  ].filter((name): name is string => Boolean(name))
}
export const configured = () => missingSettings().length === 0
export function identity(request: Request) {
  const value = /(?:^|;\s*)uz_dev=([^;]*)/.exec(request.headers.get('cookie') || '')?.[1] || ''
  const [id, ...parts] = value.split('.')
  const headers = new Headers({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  if (leadPattern.test(id) && verify('device', id, parts.join('.'))) return { id, headers }
  const fresh = randomUUID(),
    seconds = 365 * 86400
  const token = sign('device', fresh, Date.now() + seconds * 1000)
  headers.set(
    'set-cookie',
    'uz_dev=' +
      fresh +
      '.' +
      token +
      '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
      seconds +
      (new URL(request.url).protocol === 'https:' || process.env.NODE_ENV === 'production' ? '; Secure' : ''),
  )
  return { id: fresh, headers }
}
export async function status(request: Request) {
  const limit = limits()[0]
  const missing = missingSettings()
  const result = {
    ready: !missing.length,
    limit,
    remaining: 0,
    ...(missing.length && { missing }),
    ...(process.env.TURNSTILE_SECRET_KEY && { turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY }),
  }
  let headers = new Headers({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  try {
    if (!result.ready && !hasSigningSecret() && process.env.NODE_ENV === 'production')
      return Response.json(result, { headers })
    const dev = identity(request)
    headers = dev.headers
    if (result.ready) result.remaining = (await reserve(dev.id, clientIP(request), 0)).remaining
  } catch (error) {
    if (!(error instanceof QuotaDenied))
      return Response.json({ ready: false, remaining: 0, limit: 0, error: 'status-unavailable' }, { status: 503, headers })
  }
  return Response.json(result, { headers })
}
async function verifyTurnstile(request: Request, token?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return
  if (!token) throw new HttpError(403, 'Please complete the verification and try again.')
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({ secret, response: token, remoteip: clientIP(request) }),
  })
  if (!response.ok) throw new Error('Verification service unavailable')
  const data = await response.json()
  if (
    data.success !== true ||
    (data.hostname &&
      ![
        new URL(request.url).hostname,
        process.env.NEXT_PUBLIC_SITE_URL && new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname,
      ].includes(data.hostname))
  )
    throw new HttpError(403, 'Verification expired. Please verify again.')
}
function questionsFor(mode: EditMode, req: VisualizeRequest): Record<string, string> {
  if (mode === 'redesign') return redesignQuestions(req)
  if (mode === 'empty') return { kept: keptQuestion, empty: emptyQuestion }
  if (mode === 'stage')
    return {
      kept: keptQuestion,
      fits: 'Does the second image look furnished for this brief? ' + styleBrief(req),
      corridor: corridorQuestion,
    }
  return {
    kept: 'Ignoring the requested paint and repairs, are the camera, architecture, openings, fixtures, flooring and every piece of furniture preserved in their original locations?',
    painted:
      'In the second image, do the ' +
      (req.room === 'exterior' ? 'siding surfaces' : 'walls') +
      ' look freshly painted in ' +
      colors(req).wall +
      '?',
  }
}
function accepted(mode: EditMode, changed: number, p: Record<string, number>) {
  if (mode === 'redesign')
    return p.kept >= 0.6 && p.wished >= 0.5 && p.finished >= 0.5 && p.unsuitable < 0.3
  if (mode === 'stage') return p.kept >= 0.6 && p.fits >= 0.5 && p.corridor < 0.5
  return p.kept >= 0.7 && (mode === 'empty' ? changed <= 0.65 : changed <= 0.9 && p.painted >= 0.5)
}
export async function generate(
  request: Request,
  device: string,
  req: VisualizeRequest,
  original: Buffer,
): Promise<VisualizeResult> {
  const ip = clientIP(request),
    deadline = Date.now() + 270000
  // Bound paid decision-only calls too, including repeated already-empty photos.
  if (!(await withinRate('viz:attempt:' + digest('ip', ip), 36, 3600, true))) throw new QuotaDenied(false)
  await verifyTurnstile(request, req.turnstileToken)
  const receipts: Awaited<ReturnType<typeof reserve>>['receipt'][] = []
  async function claim(n: number) {
    receipts.push((await reserve(device, ip, n)).receipt)
  }
  try {
    let furnished: number | undefined
    if (req.mode === 'empty' || req.mode === 'stage') {
      const available = await reserve(device, ip, 0)
      if (!available.remaining) throw new QuotaDenied(available.dailyRemaining === 0)
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          furnished = (await judge('furnished', [original], { furnished: furnishedQuestion }, deadline))
            .furnished
          break
        } catch (e) {
          if (!(e instanceof JudgeError) || attempt === 1) throw e
        }
      }
    }
    const skip = req.mode === 'empty' && furnished! < 0.5
    const strikeFirst = req.mode === 'stage' && furnished! >= 0.5
    if (!skip) await claim(strikeFirst ? 2 : 1)
    async function pass(mode: EditMode, source: Buffer, noEdit = false) {
      const prompt =
        mode === 'empty'
          ? emptyPrompt
          : mode === 'finish'
            ? finishPrompt(req)
            : mode === 'redesign'
              ? redesignPrompt(req)
              : stagePrompt(req)
      for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt && !noEdit) await claim(1)
        let image = source,
          changedShare = 0
        if (!noEdit) {
          const result = await edit(source, mode, prompt, deadline)
          const aligned = await register(source, result)
          // A redesign may change every surface, so nothing is blended back from the photo.
          if (mode === 'stage' || mode === 'redesign') {
            image = aligned.image
            changedShare = (await changeMask(original, image)).changedShare
          } else {
            const composite = await blend(source, aligned.image)
            image = composite.image
            changedShare = composite.changedShare
          }
        }
        const output = await jpegUrl(image)
        const served = Buffer.from(output.slice(output.indexOf(',') + 1), 'base64')
        try {
          const p = await judge(mode + '-gate', [original, served], questionsFor(mode, req), deadline)
          if (accepted(mode, changedShare, p))
            return { image, output, changedShare, judged: { ...p, kept: p.kept } }
        } catch (e) {
          if (!(e instanceof JudgeError)) throw e
        }
      }
      throw new JudgeError('We could not verify a faithful preview of your photo.')
    }
    const strike = strikeFirst ? await pass('empty', original) : undefined
    const final = await pass(req.mode, strike?.image || original, skip)
    const description =
      req.mode === 'redesign'
        ? 'renovated to your wishes'
        : req.mode === 'stage'
        ? (req.stageStyle || 'modern') + ' staging'
        : req.mode === 'empty'
          ? skip
            ? 'already empty'
            : 'furniture removed'
          : (req.room === 'exterior' ? 'siding ' : 'walls ') + colors(req).name
    return {
      ok: true,
      image: final.output,
      label: 'AI preview · ' + description + ' · not a real photo',
      changedShare: final.changedShare,
      judged: {
        ...final.judged,
        ...(furnished !== undefined && { furnished }),
        ...(strike && { emptyKept: strike.judged.kept }),
      },
    }
  } catch (error) {
    await Promise.all(receipts.map(release))
    throw error
  }
}
export function visualizationError(error: unknown): { status: number; body: VisualizeResult } {
  if (error instanceof QuotaDenied)
    return { status: 429, body: { ok: false, code: error.code, error: error.message } }
  if (error instanceof HttpError)
    return { status: error.status, body: { ok: false, code: 'invalid', error: error.message } }
  if (error instanceof JudgeError)
    return {
      status: 422,
      body: {
        ok: false,
        code: 'rejected',
        error: 'We could not verify a faithful preview of your photo. Please try another photo.',
      },
    }
  if (error instanceof ProviderError)
    return { status: 502, body: { ok: false, code: 'provider', error: error.message } }
  return {
    status: 503,
    body: { ok: false, code: 'busy', error: 'The preview service is temporarily unavailable.' },
  }
}
