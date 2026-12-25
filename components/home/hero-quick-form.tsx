"use client"

import { useEffect, useId, useRef, useState } from "react"

import { newSubmissionKey, submitQuote, validateQuote } from "@/lib/client/quote-client"
import { caps } from "@/lib/quote/validation"
import { business, services } from "@/lib/content"
import type { QuoteFields, ServiceId } from "@/lib/quote/types"

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; name: string; phone: string }
  | { kind: "fallback"; error: string }
  | { kind: "error"; error: string }

export function HeroQuickForm() {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const keyRef = useRef<string | null>(null)
  const receiptRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<State>({ kind: "idle" })
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFields, string>>>({})

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const fields: QuoteFields = {
      name: String(data.get("name") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      service: ((String(data.get("service") ?? "") || "other") as ServiceId),
      botcheck: String(data.get("uz_check") ?? ""),
      source: "home-hero-label",
      message: "Quick request from the homepage. Please call me back to set up a free estimate.",
    }
    const found = validateQuote(fields)
    delete found.email
    if (found.phone || !fields.phone) found.phone = "Add a phone number with area code so we can call you back."
    setErrors(found)
    if (Object.keys(found).length) {
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)
      first?.focus()
      return
    }
    setState({ kind: "sending" })
    try {
      keyRef.current ??= newSubmissionKey()
      const res = await submitQuote(fields, { submissionKey: keyRef.current })
      if (res.ok) setState({ kind: "sent", name: fields.name, phone: fields.phone ?? "" })
      else if (res.fallback) setState({ kind: "fallback", error: res.error })
      else {
        if (res.fieldErrors) setErrors(res.fieldErrors)
        setState({ kind: "error", error: res.error })
      }
    } catch {
      setState({ kind: "fallback", error: "We couldn't send that online." })
    }
  }

  useEffect(() => {
    if (state.kind === "sent") receiptRef.current?.focus()
  }, [state.kind])

  if (state.kind === "sent") {
    return (
      <div className="print-feed-clip">
        <div className="print-feed border-t-4 border-double border-ink px-5 py-6 outline-none sm:px-7" role="status" tabIndex={-1} ref={receiptRef}>
          <p className="expanded text-[15px] text-ok">Request received</p>
          <p className="mt-2 text-[20px] font-bold leading-snug">
            Thanks, <span className="break-words">{state.name.split(" ")[0]}</span>. We’ll call you at <span className="tabular">{state.phone}</span> to set up your free estimate.
          </p>
          <p className="mt-2 text-[18px] text-muted">
            Have photos of the job? Text them to{" "}
            <a href={business.smsHref} className="text-link font-bold text-ink">{business.phoneDisplay}</a>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate method="post" action="/api/quote" className="border-t-4 border-double border-ink px-5 pb-6 pt-5 sm:px-7 lg:px-6 lg:pb-5 lg:pt-4">
      <p className="label-text !text-ink">Start your free estimate</p>
      <fieldset disabled={state.kind === "sending"} className="contents">
      <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
        <label className="field">
          <span>Your name</span>
          <input name="name" className="input" autoComplete="name" maxLength={caps.name} required aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name` : undefined} />
          {errors.name && <span id={`${id}-name`} className="field-error">{errors.name}</span>}
        </label>
        <label className="field">
          <span>Phone</span>
          <input name="phone" type="tel" inputMode="tel" className="input tabular" autoComplete="tel" maxLength={caps.phone} placeholder="(617) 555-0123…" required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone` : undefined} />
          {errors.phone && <span id={`${id}-phone`} className="field-error">{errors.phone}</span>}
        </label>
        <label className="field md:col-span-2">
          <span>What needs doing?</span>
          <select name="service" className="input" defaultValue="">
            <option value="">Choose one…</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
            <option value="other">Something else</option>
          </select>
        </label>
      </div>
      <input type="hidden" name="source" value="home-hero-label" />
      <input type="text" name="uz_check" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch lg:gap-2">
        <button type="submit" className="btn btn-primary" disabled={state.kind === "sending"}>
          {state.kind === "sending" ? "Sending…" : "Get a free estimate"}
        </button>
        <p className="text-[17px] text-muted">
          or call <a href={business.phoneHref} className="text-link tabular font-extrabold text-ink">{business.phoneDisplay}</a>
        </p>
      </div>
      </fieldset>
      <div aria-live="polite" className="empty:hidden">
        {state.kind === "fallback" && (
          <p className="mt-4 rounded-md border-2 border-ink bg-uniform/40 p-3 text-[17px] font-semibold">
            {state.error} Please call or text{" "}
            <a href={business.phoneHref} className="text-link tabular font-extrabold text-ink">{business.phoneDisplay}</a> and we’ll set up your free estimate.
          </p>
        )}
        {state.kind === "error" && <p className="field-error mt-4">{state.error} Please check the form, or call us.</p>}
      </div>
    </form>
  )
}
