export type ServiceId =
  | 'interior-painting'
  | 'exterior-painting'
  | 'decorative-tile-painting'
  | 'drywall-repair'
  | 'pressure-washing'
  | 'home-maintenance'
  | 'other'
export type QuoteFields = {
  name: string
  phone?: string
  email?: string
  town?: string
  service: ServiceId
  message?: string
  botcheck?: string
  source?: string
}
export type QuoteDesign = { dataUrl: string; label: string }
export type QuoteOptions = { design?: QuoteDesign; mediaCount?: number; submissionKey?: string }
export type QuoteReceipt = { leadId: string; mediaToken: string }
export type SubmitResult =
  | ({ ok: true } & QuoteReceipt)
  | { ok: false; error: string; fallback?: boolean; fieldErrors?: Partial<Record<keyof QuoteFields, string>> }
