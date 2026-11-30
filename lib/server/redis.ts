type Command = (string | number)[]
function config() {
  const e = process.env
  if (e.KV_REST_API_URL && e.KV_REST_API_TOKEN) return [e.KV_REST_API_URL, e.KV_REST_API_TOKEN]
  if (e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN)
    return [e.UPSTASH_REDIS_REST_URL, e.UPSTASH_REDIS_REST_TOKEN]
}
export const hasRedis = () => Boolean(config())
export function memoryAllowed() {
  return (
    ['development', 'test'].includes(process.env.NODE_ENV || '') &&
    process.env.VISUALIZE_ALLOW_MEMORY_LIMITS === '1' &&
    ![
      process.env.KV_REST_API_URL,
      process.env.KV_REST_API_TOKEN,
      process.env.UPSTASH_REDIS_REST_URL,
      process.env.UPSTASH_REDIS_REST_TOKEN,
    ].some(Boolean)
  )
}
export async function pipeline(commands: Command[]): Promise<unknown[]> {
  const credentials = config()
  if (!credentials) throw new Error('Redis is unavailable')
  const [url, token] = credentials
  const response = await fetch(url.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify(commands),
  })
  if (!response.ok) throw new Error('Redis request failed')
  const rows = await response.json()
  if (
    !Array.isArray(rows) ||
    rows.length !== commands.length ||
    rows.some((row) => !row || row.error || !Object.hasOwn(row, 'result'))
  )
    throw new Error('Redis command failed')
  return rows.map((row) => row.result)
}
export async function evalLua(script: string, keys: string[], args: (string | number)[] = []) {
  return (await pipeline([['EVAL', script, keys.length, ...keys, ...args]]))[0]
}
const rateScript = `
local hits = redis.call('INCR', KEYS[1])
if hits == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return hits`
const windows = new Map<string, { hits: number; until: number }>()
export async function withinRate(key: string, limit: number, seconds: number, allowMemory = false) {
  if (hasRedis() || !allowMemory || !memoryAllowed())
    return Number(await evalLua(rateScript, [key], [seconds])) <= limit
  return withinMemoryRate(key, limit, seconds)
}
export function withinMemoryRate(key: string, limit: number, seconds: number) {
  const now = Date.now()
  for (const [k, v] of windows) if (v.until <= now) windows.delete(k)
  const entry = windows.get(key) || { hits: 0, until: now + seconds * 1000 }
  windows.set(key, entry)
  return ++entry.hits <= limit
}
