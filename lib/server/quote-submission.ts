import type { QuoteFields, QuoteReceipt } from '../quote/types'
import { HttpError } from './http'
import { evalLua, hasRedis, pipeline, withinMemoryRate } from './redis'

const receiptSeconds = 86400
const saveLead = `
if KEYS[4] then
  local previous = redis.call('GET', KEYS[4])
  if previous then return previous end
end
local hits = redis.call('INCR', KEYS[3])
if hits == 1 then redis.call('EXPIRE', KEYS[3], 3600) end
if hits > 6 then return 0 end
redis.call('HSET', KEYS[1], unpack(ARGV, 5))
redis.call('EXPIRE', KEYS[1], ARGV[2])
-- Drop expired IDs from the oldest end of the index.
for i=1,100 do
  local oldest = redis.call('LINDEX', KEYS[2], -1)
  if not oldest or redis.call('EXISTS', 'lead:' .. oldest) == 1 then break end
  redis.call('RPOP', KEYS[2])
end
redis.call('LPUSH', KEYS[2], ARGV[1])
redis.call('EXPIRE', KEYS[2], ARGV[2])
if KEYS[4] then redis.call('SET', KEYS[4], ARGV[3], 'EX', ARGV[4]) end
return 1`

type RecordOfSubmission = { receipt: QuoteReceipt } & (
  | { state: 'pending'; until: number }
  | { state: 'sent' }
  | { state: 'failed'; status: number; error: string }
)
const memory = new Map<string, { record: RecordOfSubmission; expires: number }>()

async function replay(record: RecordOfSubmission, key: string, redis: boolean) {
  // A concurrent caller can arrive after persistence but before Resend responds.
  for (let delay = 100; record.state === 'pending'; delay = Math.min(1000, delay * 2)) {
    if (Date.now() >= record.until) throw new HttpError(503, 'We could not confirm delivery. Please call or email us.')
    await new Promise(resolve => setTimeout(resolve, delay))
    const value = redis ? (await pipeline([['GET', key]]))[0] : undefined
    const latest = redis ? (typeof value === 'string' && JSON.parse(value)) : memory.get(key)?.record
    if (!latest) throw new Error('Receipt unavailable')
    record = latest
  }
  if (record.state === 'failed') throw new HttpError(record.status, record.error)
  return record.receipt
}

export async function deliverQuote(
  receipt: QuoteReceipt,
  submissionKey: string | undefined,
  rateKey: string,
  fields: QuoteFields,
  mediaCount: number,
  label: string | undefined,
  send: () => Promise<void>,
): Promise<QuoteReceipt> {
  const key = submissionKey && 'quote:submission:' + submissionKey
  const now = Date.now()
  const redis = hasRedis()
  const pending: RecordOfSubmission = { state: 'pending', until: now + 20000, receipt }
  let admitted: boolean
  if (redis) {
    const result = await evalLua(saveLead, ['lead:' + receipt.leadId, 'leads', rateKey, ...(key ? [key] : [])], [
      receipt.leadId, 180 * 86400, JSON.stringify(pending), receiptSeconds,
      ...Object.entries(fields).flat(), 'createdAt', new Date(now).toISOString(), 'mediaCount', mediaCount,
      ...(label ? ['designLabel', label] : []),
    ])
    if (key && typeof result === 'string') return replay(JSON.parse(result), key, redis)
    admitted = result === 1
  } else {
    for (const [id, entry] of memory) if (entry.expires <= now) memory.delete(id)
    const previous = key && memory.get(key)
    if (previous) return replay(previous.record, key!, redis)
    admitted = withinMemoryRate(rateKey, 6, 3600)
    if (admitted && key) memory.set(key, { record: pending, expires: now + receiptSeconds * 1000 })
  }
  if (!admitted) throw new HttpError(429, 'Too many requests. Please call us instead.')

  let record: RecordOfSubmission
  try {
    await send()
    record = { state: 'sent', receipt }
  } catch (error) {
    if (!key) throw error
    record = { state: 'failed', receipt, status: error instanceof HttpError ? error.status : 503,
      error: error instanceof HttpError ? error.message : 'Online requests are temporarily unavailable.' }
  }
  if (key) {
    if (redis) await pipeline([['SET', key, JSON.stringify(record), 'XX', 'KEEPTTL']])
    else memory.get(key)!.record = record
  }
  if (record.state === 'failed') throw new HttpError(record.status, record.error)
  return receipt
}
