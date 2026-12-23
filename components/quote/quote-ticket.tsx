"use client"

import Image from "next/image"
import { useCallback, useEffect, useId, useRef, useState } from "react"

import { Icon } from "@/components/site/icons"
import { MEDIA_LIMITS, attachMedia, newSubmissionKey, submitQuote, validateQuote } from "@/lib/client/quote-client"
import { business, services } from "@/lib/content"
import type { QuoteDesign, QuoteFields, ServiceId } from "@/lib/quote/types"
import { caps } from "@/lib/quote/validation"

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "uploading"; done: number; total: number; pct: number }
  | { kind: "sent"; name: string; uploaded: number; failed: { name: string; reason: string }[] }
  | { kind: "fallback"; error: string; message: string }
  | { kind: "error"; error: string }

const MB = 1024 * 1024
const fmtSize = (n: number) => (n >= MB ? `${Number((n / MB).toFixed(1))} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export function QuoteTicket({ source = "home-quote" }: { source?: string }) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const lastStudioPrefill = useRef("")
  const keyRef = useRef<string | null>(null)
  const receiptRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: "idle" })
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFields, string>>>({})
  const [files, setFiles] = useState<File[]>([])
  const [fileNote, setFileNote] = useState("")
  const [design, setDesign] = useState<QuoteDesign | null>(null)
  const [prefill, setPrefill] = useState<{ service?: ServiceId; message?: string; source?: string }>({})

  // Prefill from the 3D studio / visualizer (contract: docs/rebuild/contracts.md)
  useEffect(() => {
    const read = () => {
      try {
        const p = sessionStorage.getItem("uzcasa:quote-prefill")
        if (p) { setPrefill(JSON.parse(p)); sessionStorage.removeItem("uzcasa:quote-prefill") }
        const d = sessionStorage.getItem("uzcasa:quote-design")
        if (d) { setDesign(JSON.parse(d)); sessionStorage.removeItem("uzcasa:quote-design") }
      } catch { /* storage blocked */ }
    }
    read()
    const onPrefill = (e: Event) => { setPrefill((e as CustomEvent).detail ?? {}); try { sessionStorage.removeItem("uzcasa:quote-prefill") } catch {} }
    const onDesign = (e: Event) => { setDesign((e as CustomEvent).detail ?? null); try { sessionStorage.removeItem("uzcasa:quote-design") } catch {} }
    window.addEventListener("uzcasa:quote-prefill", onPrefill)
    window.addEventListener("uzcasa:quote-design", onDesign)
    return () => {
      window.removeEventListener("uzcasa:quote-prefill", onPrefill)
      window.removeEventListener("uzcasa:quote-design", onDesign)
    }
  }, [])

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    if (prefill.service) (form.elements.namedItem("service") as HTMLSelectElement | null)?.setAttribute("data-prefilled", "1")
    if (prefill.service) { const s = form.elements.namedItem("service") as HTMLSelectElement | null; if (s) s.value = prefill.service }
    const message = form.elements.namedItem("message") as HTMLTextAreaElement | null
    if (!message || !prefill.message) return
    if (!message.value || message.value === lastStudioPrefill.current) {
      message.value = prefill.message
    } else if (prefill.source === "wishes") {
      // Add the wishes under notes the homeowner already typed, once.
      if (!message.value.includes(prefill.message)) message.value = (message.value.trimEnd() + "\n" + prefill.message).slice(0, message.maxLength > 0 ? message.maxLength : undefined)
    } else if (prefill.source === "studio") {
      // Keep the homeowner’s notes when they return with a revised design.
      const [summary, link] = prefill.message.split("\n")
      const [oldSummary, oldLink] = lastStudioPrefill.current.split("\n")
      if (link?.startsWith("Design link: ")) {
        const notes = message.value.split("\n").filter(line => line !== oldLink && line !== link)
        if (oldSummary && notes[0] === oldSummary) notes[0] = summary
        message.value = [...notes, link].join("\n")
      }
    }
    lastStudioPrefill.current = prefill.source === "studio" ? prefill.message : ""
  }, [prefill])

  const addFiles = useCallback((list: FileList | null) => {
    if (!list) return
    const next = [...files]
    const skipped: string[] = []
    for (const f of Array.from(list)) {
      const isVideo = f.type.startsWith("video/")
      const isImage = f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)
      const max = isVideo ? MEDIA_LIMITS.maxVideoBytes : MEDIA_LIMITS.maxImageBytes
      if (!isVideo && !isImage) { skipped.push(`${f.name} (not a photo or video)`); continue }
      if (f.size > max) { skipped.push(`${f.name} (over ${fmtSize(max)})`); continue }
      if (next.length >= MEDIA_LIMITS.maxFiles) { skipped.push(`${f.name} (limit is ${MEDIA_LIMITS.maxFiles} files)`); continue }
      next.push(f)
    }
    setFiles(next)
    setFileNote(skipped.length ? `Skipped: ${skipped.join(", ")}.` : "")
  }, [files])

  const composed = (f: QuoteFields) =>
    `Hi UZCASA, I'd like a free estimate.\nName: ${f.name}\nPhone: ${f.phone || "-"}\nEmail: ${f.email || "-"}\nTown: ${f.town || "-"}\nJob: ${services.find((s) => s.id === f.service)?.name ?? "Other"}\n${f.message ?? ""}`

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const fields: QuoteFields = {
      name: String(data.get("name") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim() || undefined,
      email: String(data.get("email") ?? "").trim() || undefined,
      town: String(data.get("town") ?? "").trim() || undefined,
      service: (String(data.get("service") ?? "") || "other") as ServiceId,
      message: String(data.get("message") ?? "").trim() || undefined,
      botcheck: String(data.get("uz_check") ?? ""),
      source: prefill.source ? `${source}+${prefill.source}` : source,
    }
    const found = validateQuote(fields)
    setErrors(found)
    if (Object.keys(found).length) {
      const order: (keyof QuoteFields)[] = ["name", "phone", "email", "town", "service", "message"]
      const firstKey = order.find((k) => found[k]) ?? Object.keys(found)[0]
      formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus()
      return
    }
    setStatus({ kind: "sending" })
    let res
    try {
      keyRef.current ??= newSubmissionKey()
      res = await submitQuote(fields, { submissionKey: keyRef.current, design: design ?? undefined, mediaCount: files.length })
    } catch {
      setStatus({ kind: "fallback", error: "We couldn't reach our server.", message: composed(fields) })
      return
    }
    if (!res.ok) {
      if (res.fallback) setStatus({ kind: "fallback", error: res.error, message: composed(fields) })
      else { if (res.fieldErrors) setErrors(res.fieldErrors); setStatus({ kind: "error", error: res.error }) }
      return
    }
    let uploaded = 0
    let failed: { name: string; reason: string }[] = []
    if (files.length) {
      setStatus({ kind: "uploading", done: 0, total: files.length, pct: 0 })
      const totals = files.map((f) => f.size)
      const loaded = files.map(() => 0)
      try {
        const r = await attachMedia({ leadId: res.leadId, mediaToken: res.mediaToken }, files, (p) => {
          loaded[p.index] = p.loaded
          const pct = Math.round((loaded.reduce((a, b) => a + b, 0) / totals.reduce((a, b) => a + b, 0)) * 100)
          setStatus({ kind: "uploading", done: loaded.filter((l, i) => l >= totals[i]).length, total: files.length, pct })
        })
        uploaded = r.uploaded
        failed = r.failed
      } catch {
        failed = files.map((f) => ({ name: f.name, reason: "upload failed" }))
      }
    }
    keyRef.current = null
    setStatus({ kind: "sent", name: fields.name, uploaded, failed })
    formRef.current?.reset()
    setFiles([])
    setDesign(null)
  }

  const busy = status.kind === "sending" || status.kind === "uploading"

  useEffect(() => {
    if (status.kind === "sent") receiptRef.current?.focus()
  }, [status.kind])

  return (
    <section id="quote" aria-labelledby="quote-title" className="field-paint field-yellow edge-roller paint-scroll py-20 md:py-28">
      <span className="paint-roller" aria-hidden="true" />
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="quote-title" className="display text-[clamp(38px,4.8vw,64px)]">Get a free written estimate</h2>
          <p className="mt-5 max-w-[40ch] text-[20px]">
            Tell us what needs doing. We’ll call or email you back to set a time, look at the job, and hand you a written price.
          </p>
          <ul className="mt-8 grid gap-4 text-[19px]" data-reveal data-reveal-group>
            <li><a href={business.phoneHref} className="text-link font-extrabold text-ink"><Icon name="phone" className="size-6" /> <span className="tabular">{business.phoneDisplay}</span></a></li>
            <li><a href={business.smsHref} className="text-link font-bold text-ink"><Icon name="sms" className="size-6" /> Text us photos instead</a></li>
            <li><a href={`mailto:${business.email}`} className="text-link break-all font-bold text-ink"><Icon name="mail" className="size-6 flex-none" /> {business.email}</a></li>
          </ul>
        </div>

        <div className="tint-label">
          <div className="tint-label__head"><span>Estimate request</span><span>No obligation</span></div>

          {status.kind === "sent" ? (
            <div className="print-feed px-6 py-10 outline-none sm:px-8" role="status" tabIndex={-1} ref={receiptRef}>
              <p className="expanded text-[15px] text-ok">Request received</p>
              <p className="display mt-3 break-words text-[44px]">Thanks, {status.name.split(" ")[0]}.</p>
              <p className="mt-3 max-w-[48ch] text-[19px]">
                Your request is with the UZCASA team. We’ll reply by phone or email, whichever you gave us.
                {status.uploaded > 0 && ` ${status.uploaded} file${status.uploaded === 1 ? "" : "s"} attached.`}
              </p>
              {status.failed.length > 0 && (
                <p className="mt-4 rounded-md border-2 border-ink bg-uniform/40 p-3 text-[17px]">
                  {status.failed.length} file{status.failed.length === 1 ? "" : "s"} didn’t upload ({status.failed.map((f) => f.name).join(", ")}). Your request still went through; text them to{" "}
                  <a href={business.smsHref} className="tabular font-bold">{business.phoneDisplay}</a>.
                </p>
              )}
              <button type="button" className="btn btn-secondary mt-6" onClick={() => setStatus({ kind: "idle" })}>Send another request</button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate method="post" action="/api/quote" className="px-5 py-6 sm:px-8 sm:py-8">
              <fieldset disabled={busy} className="grid min-w-0 gap-5">
              <p className="text-[17px] text-muted">A phone number or an email is enough. We’ll reply the same way.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={`${id}-name`} label="Name" error={errors.name}>
                  <input id={`${id}-name`} name="name" className="input" autoComplete="name" maxLength={caps.name} required aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
                </Field>
                <Field id={`${id}-phone`} label="Phone" error={errors.phone}>
                  <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" className="input tabular" autoComplete="tel" maxLength={caps.phone} placeholder="(617) 555-0123…" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-err` : undefined} />
                </Field>
                <Field id={`${id}-email`} label="Email (or phone)" error={errors.email}>
                  <input id={`${id}-email`} name="email" type="email" inputMode="email" spellCheck={false} className="input" autoComplete="email" maxLength={caps.email} placeholder="you@example.com…" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-err` : undefined} />
                </Field>
                <Field id={`${id}-town`} label="Town (optional)" error={errors.town}>
                  <input id={`${id}-town`} name="town" className="input" autoComplete="address-level2" maxLength={caps.town} placeholder="Watertown…" aria-invalid={!!errors.town} aria-describedby={errors.town ? `${id}-town-err` : undefined} />
                </Field>
              </div>
              <Field id={`${id}-service`} label="What needs doing?">
                <select id={`${id}-service`} name="service" className="input" defaultValue="">
                  <option value="">Choose one…</option>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  <option value="other">Something else</option>
                </select>
              </Field>
              <Field id={`${id}-message`} label="Details (optional)" error={errors.message}>
                <textarea id={`${id}-message`} name="message" className="input" maxLength={caps.message} aria-invalid={!!errors.message} aria-describedby={errors.message ? `${id}-message-err` : undefined} placeholder="Rooms or surfaces, rough size, and when you’d like to start…" />
              </Field>

              {design && (
                <div className="flex items-center gap-4 rounded-md border-2 border-ink bg-paper p-3">
                  <Image src={design.dataUrl} alt="" width={96} height={72} unoptimized className="h-[72px] w-24 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="label-text !text-ink">{prefill.source === "designer" ? "Attached 3D design" : design.label.startsWith("Room photo") ? "Attached photo" : "Attached AI preview"}</p>
                    <p className="truncate text-[16px]">{design.label}</p>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDesign(null)} aria-label="Remove the attached preview">Remove</button>
                </div>
              )}

              <div className="field">
                <span>Photos or videos of the job (optional)</span>
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-md border-2 border-dashed border-ink px-4 py-4 focus-within:shadow-[0_0_0_4px_var(--color-uniform)] ${dragging ? "bg-uniform/40" : "bg-paper"}`}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
                >
                  <input type="file" accept={MEDIA_LIMITS.accept} multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = "" }} />
                  <Icon name="camera" className="size-8 flex-none" />
                  <span>
                    <span className="block text-[18px] font-bold">Add photos or videos (or drop them here)</span>
                    <span className="block text-[16px] text-muted">Up to {MEDIA_LIMITS.maxFiles} files. Photos up to {fmtSize(MEDIA_LIMITS.maxImageBytes)}, videos up to {fmtSize(MEDIA_LIMITS.maxVideoBytes)}.</span>
                  </span>
                </label>
                {files.length > 0 && (
                  <ul className="mt-2 grid gap-2">
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 rounded-md border-2 border-ink/20 bg-card px-3 py-2 text-[16px]">
                        <span className="min-w-0 truncate">{f.name} <span className="text-muted">· {fmtSize(f.size)}</span></span>
                        <button type="button" className="inline-flex min-h-11 items-center px-2 text-[16px] font-bold underline" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove<span className="sr-only"> {f.name}</span></button>
                      </li>
                    ))}
                  </ul>
                )}
                {fileNote && <p className="field-error" role="status">{fileNote}</p>}
              </div>

              <input type="hidden" name="source" value={source} />
              <input type="text" name="uz_check" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {status.kind === "sending" ? "Sending…" : status.kind === "uploading" ? `Uploading files… ${status.pct}%` : "Send my estimate request"}
              </button>
              <p className="text-[16px] text-muted">We use your details only to reply about this estimate. Your photos stay private to the UZCASA team.</p>
              </fieldset>

              <div aria-live="polite" className="empty:hidden">
                {status.kind === "uploading" && (
                  <p className="sr-only">Request sent. Uploading {status.total} file{status.total === 1 ? "" : "s"}: {status.done} done.</p>
                )}
                {status.kind === "uploading" && (
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink/15" aria-hidden="true">
                    <div className="h-full bg-forest transition-[width] duration-200" style={{ width: `${status.pct}%` }} />
                  </div>
                )}
                {status.kind === "error" && <p className="field-error mt-4">{status.error} Fix the marked fields, or call {business.phoneDisplay}.</p>}
                {status.kind === "fallback" && <Fallback message={status.message} />}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id} className="text-[16px] font-bold leading-tight">{label}</label>
      {children}
      {error && <span id={`${id}-err`} className="field-error">{error}</span>}
    </div>
  )
}

function Fallback({ message }: { message: string }) {
  const [copied, setCopied] = useState(false)
  const [showText, setShowText] = useState(false)
  return (
    <div className="mt-4 rounded-md border-2 border-ink bg-uniform/35 p-4">
      <p className="text-[18px] font-bold">Online requests aren’t going through right now.</p>
      <p className="mt-1 text-[17px]">Your details are ready to send another way:</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={business.phoneHref} className="btn btn-primary btn-sm"><Icon name="phone" /> Call</a>
        <a href={`${business.smsHref}?&body=${encodeURIComponent(message)}`} className="btn btn-secondary btn-sm"><Icon name="sms" /> Text</a>
        <a href={`mailto:${business.email}?subject=${encodeURIComponent("Free estimate request")}&body=${encodeURIComponent(message)}`} className="btn btn-secondary btn-sm"><Icon name="mail" /> Email</a>
        <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true) } catch { setShowText(true) } }}>
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
      {showText && (
        <label className="field mt-3">
          <span>Your message (select it and copy)</span>
          <textarea readOnly className="input text-[16px]" value={message} onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </div>
  )
}
