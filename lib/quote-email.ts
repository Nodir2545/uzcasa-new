export type QuoteRequest = {
  name: string
  phone: string
  email: string
  project: string
}

export function buildQuoteMailto(
  recipient: string,
  request: QuoteRequest,
) {
  const name = request.name.trim()
  const phone = request.phone.trim()
  const email = request.email.trim() || "Not provided"
  const project = request.project.trim()
  const subject = `Free Quote Request — ${name}`
  const body = [
    "Hello UZCASA,",
    "",
    "I'd like to request a free quote.",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    "",
    "Project details:",
    project,
    "",
    "Thank you.",
  ].join("\n")

  return (
    `mailto:${recipient}?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  )
}
