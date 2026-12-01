import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

// Exercise the browser entry points with a controllable Blob transfer.
const blobModule = 'data:text/javascript,' + encodeURIComponent(
  'export let upload; export function useUpload(fn) { upload = fn }',
)
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@vercel/blob/client') return { shortCircuit: true, url: blobModule }
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts') && !specifier.endsWith('.ts'))
      return next(specifier + '.ts', context)
    return next(specifier, context)
  },
})
const { useUpload } = await import(blobModule)
const { newSubmissionKey, submitQuote, attachMedia } = await import('../lib/client/quote-client.ts')
const { getVisualizeStatus, requestVisualization } = await import('../lib/client/visualize-client.ts')
const fields = { name: 'Jo', service: 'other', phone: '1234567' }
const lead = { leadId: newSubmissionKey(), mediaToken: 'token' }
const file = new File(['photo'], 'wall.jpg', { type: 'image/jpeg' })
const req = { image: 'sample', room: 'room', mode: 'finish' }

// A real fetch also rejects body reads when its request signal aborts.
function stalledResponse(signal) {
  return { ok: true, json: () => new Promise((_, reject) => {
    if (signal.aborted) reject(signal.reason)
    else signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }) }
}
function fakeDeadlines(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.mock.method(AbortSignal, 'timeout', ms => {
    const controller = new AbortController()
    setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), ms)
    return controller.signal
  })
}
test('a quote carries its form key and returns the call/text fallback at 20 seconds', async t => {
  fakeDeadlines(t)
  const key = newSubmissionKey()
  assert.notEqual(key, newSubmissionKey())
  let signal, body
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    signal = init.signal
    body = JSON.parse(init.body)
    return stalledResponse(signal)
  })
  const result = submitQuote(fields, { submissionKey: key })
  assert.deepEqual(body, { ...fields, submissionKey: key })
  t.mock.timers.tick(19999)
  assert.equal(signal.aborted, false)
  t.mock.timers.tick(1)
  assert.equal(signal.aborted, true)
  assert.deepEqual(await result, { ok: false, fallback: true, error: 'This is taking too long. Please call or text us.' })
})
test('status stops at 8 seconds and generation at 150 seconds, preserving caller cancellation', async t => {
  fakeDeadlines(t)
  const signals = []
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    signals.push(init.signal)
    return stalledResponse(init.signal)
  })
  const unavailable = { ready: false, remaining: 0, limit: 0, error: 'status-unavailable' }
  const controller = new AbortController()
  const status = getVisualizeStatus(controller.signal)
  const generation = requestVisualization(req, controller.signal)
  t.mock.timers.tick(7999)
  assert.ok(signals.every(signal => !signal.aborted))
  t.mock.timers.tick(1)
  assert.deepEqual(await status, unavailable)
  t.mock.timers.tick(141999)
  assert.equal(signals[1].aborted, false)
  t.mock.timers.tick(1)
  assert.equal((await generation).code, 'busy')
  assert.equal(controller.signal.aborted, false)

  const canceled = requestVisualization(req, controller.signal)
  const unmounted = getVisualizeStatus(controller.signal)
  controller.abort()
  await assert.rejects(canceled, { name: 'AbortError' })
  assert.deepEqual(await unmounted, unavailable)
  assert.ok(signals.every(signal => signal.aborted))
})
test('a stalled file aborts 60 seconds after the last byte of progress', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const started = Promise.withResolvers()
  useUpload((_path, _file, options) => {
    started.resolve(options)
    return new Promise(() => {})
  })
  const result = attachMedia(lead, [file])
  const { onUploadProgress, abortSignal } = await started.promise
  t.mock.timers.tick(59000)
  onUploadProgress({ loaded: 1, total: file.size })
  t.mock.timers.tick(59000)
  onUploadProgress({ loaded: 1, total: file.size })
  t.mock.timers.tick(999)
  assert.equal(abortSignal.aborted, false)
  t.mock.timers.tick(1)
  assert.equal(abortSignal.aborted, true)
  const { uploaded, failed } = await result
  assert.equal(uploaded, 0)
  assert.deepEqual(failed.map(f => f.name), [file.name])
  assert.match(failed[0].reason, /stalled/i)
})
test('media confirmation aborts at 20 seconds and can be retried without another upload', async t => {
  fakeDeadlines(t)
  let uploads = 0
  useUpload(async pathname => {
    uploads++
    return { pathname, url: 'https://example.test/' + pathname }
  })
  const confirming = Promise.withResolvers()
  const fetch = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, '/api/quote/media')
    confirming.resolve(init.signal)
    return stalledResponse(init.signal)
  })
  const result = attachMedia(lead, [file])
  const signal = await confirming.promise
  t.mock.timers.tick(19999)
  assert.equal(signal.aborted, false)
  t.mock.timers.tick(1)
  assert.equal(signal.aborted, true)
  assert.deepEqual((await result).failed.map(f => f.name), [file.name])
  fetch.mock.mockImplementation(async () => Response.json({ ok: true }))
  assert.deepEqual(await attachMedia(lead, [file]), { uploaded: 1, failed: [] })
  assert.equal(uploads, 1)
})
