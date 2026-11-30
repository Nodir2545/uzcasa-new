import { setTimeout as delay } from 'node:timers/promises'
import { frame, jpegUrl, unframe } from './visualize-image'
import { evalLua, hasRedis } from './redis'

export class JudgeError extends Error {}
export class ProviderError extends Error {}
const appendLedger = `
redis.call('LPUSH', KEYS[1], ARGV[1])
redis.call('LTRIM', KEYS[1], 0, 4999)
return 1`
async function call<T>(
  path: string,
  task: string,
  model: string,
  body: FormData | string,
  parse: (value: unknown) => T,
  deadline: number,
): Promise<T> {
  const judge = path === '/decisions'
  const problem = () =>
    judge
      ? new JudgeError('The preview could not be verified.')
      : new ProviderError('The image service could not complete the preview.')
  for (let attempt = 0; attempt < 3; attempt++) {
    const started = Date.now(),
      timeout = Math.min(90000, deadline - started)
    if (timeout <= 0) throw problem()
    let status: string | number = 'network',
      units = 0
    try {
      const r = await fetch('https://api.openai.com/v1' + path, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
        headers: {
          authorization: 'Bearer ' + process.env.OPENAI_API_KEY,
          ...(judge && { 'content-type': 'application/json' }),
        },
        body,
      })
      status = r.status
      if (r.ok) {
        units = judge ? 0 : 1
        const value = parse(await r.json())
        return value
      }
      await r.body?.cancel()
      if (attempt === 2 || (r.status !== 429 && r.status < 500)) throw problem()
    } catch {
      if (typeof status === 'number' && status >= 200 && status < 300) status = 'invalid-response'
      throw problem()
    } finally {
      if (hasRedis())
        await evalLua(
          appendLedger,
          ['viz:ledger'],
          [
            JSON.stringify({
              at: new Date(started).toISOString(),
              task,
              model,
              status,
              ms: Date.now() - started,
              units,
            }),
          ],
        )
    }
    await delay(Math.min(1000 * 2 ** attempt, Math.max(0, deadline - Date.now())))
  }
  throw problem()
}

export async function edit(
  original: Buffer,
  task: 'finish' | 'empty' | 'stage',
  prompt: string,
  deadline: number,
) {
  const model =
    task === 'stage'
      ? process.env.UZCASA_STAGE_MODEL || 'gpt-image-2.6-sunburst'
      : process.env.UZCASA_EDIT_MODEL || 'gpt-image-2.6-flare'
  const framed = await frame(original)
  const form = new FormData()
  form.append('model', model)
  form.append('image', new Blob([new Uint8Array(framed.png)], { type: 'image/png' }), 'room.png')
  form.append('size', framed.w + 'x' + framed.h)
  form.append('quality', process.env.UZCASA_IMAGE_QUALITY || 'medium')
  form.append('n', '1')
  form.append(
    'prompt',
    prompt +
      (task !== 'empty' && (framed.box.width !== framed.w || framed.box.height !== framed.h)
        ? ' The black bars are letterboxing outside the frame: keep them plain black.'
        : ''),
  )
  const bytes = await call(
    '/images/edits',
    task,
    model,
    form,
    (value) => {
      const data = (value as { data?: { b64_json?: string }[] })?.data?.[0]?.b64_json
      if (typeof data !== 'string' || !data || data.length > 48 * 1024 ** 2) throw new Error()
      return Buffer.from(data, 'base64')
    },
    deadline,
  )
  try {
    return await unframe(bytes, framed)
  } catch {
    throw new ProviderError('The image service returned an unreadable photo.')
  }
}
export async function judge(
  task: string,
  inputs: Buffer[],
  questions: Record<string, string>,
  deadline: number,
): Promise<Record<string, number>> {
  const model = process.env.UZCASA_JUDGE_MODEL || 'gpt-6-luna'
  const content = await Promise.all(
    inputs.map(async (input) => ({ type: 'input_image', image_url: await jpegUrl(input, true) })),
  )
  const keys = Object.keys(questions)
  const body = JSON.stringify({
    model,
    input: [{ type: 'message', role: 'user', content }],
    questions: Object.values(questions).map((instructions) => ({ type: 'predicate', instructions })),
  })
  return call(
    '/decisions',
    task,
    model,
    body,
    (value) => {
      const answers = (value as { answers?: { probability?: unknown }[] })?.answers
      if (!Array.isArray(answers) || answers.length !== keys.length) throw new Error()
      return Object.fromEntries(
        answers.map((answer, i) => {
          const p = answer?.probability
          if (typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 1) throw new Error()
          return [keys[i], p]
        }),
      )
    },
    deadline,
  )
}
