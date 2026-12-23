import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

// Next can load the same helper in separate route bundles in one development process.
const state = globalThis as typeof globalThis & { uzcasaDevelopmentSecret?: string }
// Without a dedicated secret, derive a stable one from the Redis write token. That token is already
// server-only and high-entropy, so connecting the database is enough to switch signing on.
function configuredSecret() {
  const e = process.env
  if (e.UZCASA_SIGNING_SECRET) return e.UZCASA_SIGNING_SECRET
  const token =
    (e.KV_REST_API_URL && e.KV_REST_API_TOKEN) || (e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN)
  return token ? createHash('sha256').update('uzcasa-signing-v1:' + token).digest('hex') : undefined
}
export const hasSigningSecret = () => Boolean(configuredSecret())
function secret() {
  const configured = configuredSecret()
  if (configured) return configured
  if (!['test', 'development'].includes(process.env.NODE_ENV || '')) throw new Error('Missing signing secret')
  if (!state.uzcasaDevelopmentSecret) {
    state.uzcasaDevelopmentSecret = randomBytes(32).toString('hex')
    console.warn('UZCASA is using a temporary development signing secret. Links expire on restart.')
  }
  return state.uzcasaDevelopmentSecret
}
export function digest(scope: string, value: string) {
  return createHmac('sha256', secret())
    .update(JSON.stringify([scope, value]))
    .digest('base64url')
}
export function sign(scope: string, value: string, expiry: number) {
  return expiry + '.' + digest(scope, JSON.stringify([value, expiry]))
}
export function verify(scope: string, value: string, token: unknown, now = Date.now()) {
  if (typeof token !== 'string' || !/^\d{1,15}\.[\w-]{43}$/.test(token)) return false
  const expiry = Number(token.split('.')[0])
  if (expiry <= now || String(expiry) !== token.split('.')[0]) return false
  return timingSafeEqual(Buffer.from(token), Buffer.from(sign(scope, value, expiry)))
}
export const leadPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/
export function authorizedLead(leadId: unknown, token: unknown): leadId is string {
  return typeof leadId === 'string' && leadPattern.test(leadId) && verify('lead-media', leadId, token)
}
