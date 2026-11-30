import type { QuoteFields } from './types'

export const caps = {
  name: 100,
  phone: 40,
  email: 200,
  town: 80,
  service: 80,
  message: 4000,
  botcheck: 200,
  source: 120,
}
const services = [
  'interior-painting',
  'exterior-painting',
  'decorative-tile-painting',
  'drywall-repair',
  'pressure-washing',
  'home-maintenance',
  'other',
]
export function validateQuote(fields: QuoteFields): Partial<Record<keyof QuoteFields, string>> {
  const errors: Partial<Record<keyof QuoteFields, string>> = {}
  for (const key of Object.keys(caps) as (keyof QuoteFields)[]) {
    const value = fields[key]
    if (value === undefined) continue
    if (
      typeof value !== 'string' ||
      value.length > caps[key] ||
      (key === 'message' ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/).test(value)
    ) {
      errors[key] = `Use plain text, up to ${caps[key]} characters.`
    }
  }
  if (!errors.name && !fields.name?.trim()) errors.name = 'Please add your name.'
  if (!services.includes(fields.service)) errors.service = 'Please select a service.'
  const email = typeof fields.email === 'string' ? fields.email.trim() : ''
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  if (email && !validEmail) errors.email = 'Please check your email address.'
  if (!validEmail && (typeof fields.phone !== 'string' || fields.phone.replace(/\D/g, '').length < 7)) {
    errors.phone = 'Please add a phone number with at least seven digits or a valid email.'
  }
  return errors
}
