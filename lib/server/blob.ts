import { MEDIA_LIMITS, maxTotalBytes, validFile } from '../quote/media'
import { HttpError } from './http'
import { evalLua } from './redis'
import { leadPattern } from './signing'

export function safePath(path: unknown, leadId: string): path is string {
  if (typeof path !== 'string' || !leadPattern.test(leadId)) return false
  const parts = path.split('/')
  return (
    parts.length === 3 &&
    parts[0] === 'quote-uploads' &&
    parts[1] === leadId &&
    /^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,119}$/.test(parts[2])
  )
}
export function ownedBlob(url: unknown, pathname: unknown, leadId: string) {
  if (typeof url !== 'string' || !safePath(pathname, leadId)) return false
  const store = /^vercel_blob_rw_([a-z\d-]+)_/i
    .exec(process.env.BLOB_READ_WRITE_TOKEN || '')?.[1]
    .toLowerCase()
  if (!store) return false
  try {
    const u = new URL(url)
    return (
      u.protocol === 'https:' &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      ['public', 'private'].some(
        (access) => u.hostname === store + '.' + access + '.blob.vercel-storage.com',
      ) &&
      u.pathname === '/' + pathname
    )
  } catch {
    return false
  }
}
const reserveFile = `
if redis.call('EXISTS', KEYS[1]) == 0 then return -1 end
local prior = redis.call('HGET', KEYS[2], ARGV[1])
if prior then
  if prior == ARGV[2] then return 1 else return 0 end
end
local count = tonumber(redis.call('HGET', KEYS[2], 'count') or '0')
local bytes = tonumber(redis.call('HGET', KEYS[2], 'bytes') or '0')
if count >= tonumber(ARGV[4]) or bytes + tonumber(ARGV[3]) > tonumber(ARGV[5]) then return 0 end
redis.call('HSET', KEYS[2], ARGV[1], ARGV[2], 'count', count+1, 'bytes', bytes+tonumber(ARGV[3]))
redis.call('EXPIRE', KEYS[2], 10800)
return 1`
export async function reserveUpload(lead: string, pathname: string, size: unknown, type: unknown) {
  if (!safePath(pathname, lead) || !validFile(size, type)) throw new HttpError(400, 'Invalid photo or video.')
  const ok = await evalLua(
    reserveFile,
    ['lead:' + lead, 'upload:' + lead],
    [pathname, JSON.stringify([size, type]), size as number, MEDIA_LIMITS.maxFiles, maxTotalBytes],
  )
  if (ok !== 1) throw new HttpError(409, 'This request has reached its upload limit or expired.')
}
