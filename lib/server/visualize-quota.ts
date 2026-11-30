import { randomUUID } from 'node:crypto'
import { evalLua, hasRedis, memoryAllowed } from './redis'
import { digest } from './signing'

const month = 30 * 86400_000
const day = 86400_000
function limit(name: string, fallback: number) {
  const s = process.env[name]?.trim()
  if (!s) return fallback
  const n = Number(s)
  return Number.isSafeInteger(n) && n >= 0 ? n : 0
}
export function limits() {
  return [
    limit('VISUALIZE_DEVICE_LIMIT', 9),
    limit('VISUALIZE_IP_LIMIT', 18),
    limit('VISUALIZE_DAILY_IMAGE_BUDGET', 60),
  ]
}
// Each unit has a unique member. A rollback never subtracts from someone else's
// counter, even if the original window has rolled over before the request finishes.
const claim = `
local remaining = 2147483647
local counts = {}
for i=1,3 do
  redis.call('ZREMRANGEBYSCORE', KEYS[i], '-inf', ARGV[i+1])
  counts[i] = redis.call('ZCARD', KEYS[i])
  remaining = math.min(remaining, tonumber(ARGV[i+4]) - counts[i])
end
local n = tonumber(ARGV[8])
if counts[3]+n > tonumber(ARGV[7]) then return {-2,0} end
if remaining < n then return {-1,0} end
if n > 0 then
  for i=1,3 do
    for j=1,n do redis.call('ZADD', KEYS[i], ARGV[1], ARGV[8+j]) end
    redis.call('PEXPIRE', KEYS[i], i==3 and 172800000 or 2592001000)
  end
end
return {1,math.max(0,remaining-n),math.max(0,tonumber(ARGV[7])-counts[3]-n)}`
const refund = `
for i=1,3 do redis.call('ZREM', KEYS[i], unpack(ARGV)) end
return 1`
const entries = new Map<string, Map<string, number>>()
type Receipt = { keys: string[]; members: string[] }
export class QuotaDenied extends Error {
  code: 'budget' | 'limit'
  constructor(budget: boolean) {
    super(
      budget
        ? 'Today’s preview budget has been used. Please try tomorrow.'
        : 'The free preview limit for this device or network has been reached.',
    )
    this.code = budget ? 'budget' : 'limit'
  }
}
export async function reserve(device: string, ip: string, units: number, now = Date.now()) {
  if (!Number.isInteger(units) || units < 0 || units > 2) throw new Error('Invalid unit count')
  const today = Math.floor(now / day)
  const keys = ['viz:device:' + device, 'viz:ip:' + digest('ip', ip), 'viz:day:' + today]
  const cutoffs = [now - month, now - month, today * day - 1]
  const caps = limits()
  const members = Array.from({ length: units }, () => randomUUID())
  let remaining: number, dailyRemaining: number
  if (hasRedis()) {
    const result = await evalLua(claim, keys, [now, ...cutoffs, ...caps, units, ...members]).catch(
      async (error: unknown) => {
        // The database may have committed before the transport lost its response.
        await release({ keys, members })
        throw error
      },
    )
    if (!Array.isArray(result)) throw new Error('Invalid quota response')
    if (result[0] === -1 || result[0] === -2) throw new QuotaDenied(result[0] === -2)
    if (result[0] !== 1 || result.length !== 3 || !result.every(Number.isSafeInteger))
      throw new Error('Invalid quota response')
    remaining = result[1]
    dailyRemaining = result[2]
  } else {
    if (!memoryAllowed()) throw new Error('Quota storage is unavailable')
    for (const [key, bucket] of entries) {
      for (const [member, at] of bucket)
        if (at <= now - month || (key.startsWith('viz:day:') && at < today * day)) bucket.delete(member)
      if (!bucket.size) entries.delete(key)
    }
    const buckets = keys.map((key) => entries.get(key) || new Map<string, number>())
    const available = buckets.map((bucket, i) => caps[i] - bucket.size)
    if (units > available[2] || units > Math.min(...available)) throw new QuotaDenied(units > available[2])
    remaining = Math.min(...available) - units
    dailyRemaining = available[2] - units
    if (units)
      buckets.forEach((bucket, i) => {
        members.forEach((member) => bucket.set(member, now))
        entries.set(keys[i], bucket)
      })
  }
  return { remaining, dailyRemaining, receipt: { keys, members } }
}
export async function release(receipt: Receipt) {
  if (!receipt.members.length) return
  if (hasRedis()) {
    try {
      await evalLua(refund, receipt.keys, receipt.members)
    } catch {
      // ZREM is idempotent even if the preceding call committed.
      await evalLua(refund, receipt.keys, receipt.members)
    }
  } else if (memoryAllowed())
    for (const key of receipt.keys) for (const member of receipt.members) entries.get(key)?.delete(member)
}
