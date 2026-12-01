import { HttpError } from './http'
import type { QuoteFields } from '../quote/types'

let warned = false
export function escapeHtml(s: string) {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return s.replace(/[&<>"']/g, (c) => entities[c])
}
export function emailFrame(heading: string, content: string) {
  return (
    '<div style="max-width:540px;margin:auto;font:17px/1.55 Arial,sans-serif;color:#17211c">' +
    '<div style="padding:14px 20px;background:#17211c;color:#ffdb45;font-weight:bold">UZCASA · Painting &amp; Maintenance</div>' +
    '<h2>' +
    escapeHtml(heading) +
    '</h2>' +
    content +
    '</div>'
  )
}
export function quoteEmail(fields: QuoteFields, leadId: string, mediaCount: number, designLabel?: string) {
  const rows = [
    ['Name', fields.name],
    ['Phone', fields.phone],
    ['Email', fields.email],
    ['Town', fields.town],
    ['Service', fields.service.replaceAll('-', ' ')],
    ['Project details', fields.message],
    ['Source', fields.source],
    ['Design attachment', designLabel],
    ['Photos/videos expected', String(mediaCount)],
    ['Request ID', leadId],
  ].filter(([, v]) => v)
  return {
    subject: 'New quote request · ' + fields.name + ' · ' + fields.service,
    text: rows.map(([k, v]) => k + ': ' + v).join('\n'),
    html: emailFrame(
      'New quote request',
      rows
        .map(
          ([k, v]) =>
            '<p style="white-space:pre-wrap;overflow-wrap:anywhere"><strong>' +
            k +
            '</strong><br>' +
            escapeHtml(v!) +
            '</p>',
        )
        .join(''),
    ),
    ...(fields.email && { reply_to: fields.email }),
  }
}
type Message = {
  subject: string
  text: string
  html: string
  reply_to?: string
  attachments?: { filename: string; content: string }[]
}
export async function sendEmail(message: Message, idempotencyKey: string) {
  if (!process.env.RESEND_API_KEY)
    throw new HttpError(503, 'Online requests are not switched on yet. Please call or email us.')
  const from = process.env.QUOTE_FROM_EMAIL || 'UZCASA Website <onboarding@resend.dev>'
  if (!warned && from.includes('onboarding@resend.dev')) {
    warned = true
    console.warn('The Resend test sender has poor deliverability. Configure a verified QUOTE_FROM_EMAIL.')
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      headers: {
        authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'content-type': 'application/json',
        'idempotency-key': idempotencyKey,
      },
      body: JSON.stringify({ from, to: [process.env.QUOTE_TO_EMAIL || 'uzcasa8@gmail.com'], ...message }),
    })
    if (r.ok) return
    console.error('Resend delivery failed (HTTP %d)', r.status)
  } catch {
    console.error('Resend delivery could not be confirmed')
  }
  throw new HttpError(502, 'We could not deliver this email. Please call or email us.')
}
