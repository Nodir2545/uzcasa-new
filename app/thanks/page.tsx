import type { Metadata } from "next"
import Link from "next/link"

import { Icon } from "@/components/site/icons"
import { business } from "@/lib/content"

export const metadata: Metadata = {
  title: "Estimate request",
  robots: { index: false, follow: false },
}

type Status = "sent" | "invalid" | "fallback" | "busy"

const copy: Record<Status, { head: string; title: string; body: string }> = {
  sent: {
    head: "Request received",
    title: "Thanks. Your request is with the crew.",
    body: "We’ll reply by phone or email, whichever you gave us, to set a time for your free estimate.",
  },
  invalid: {
    head: "Missing details",
    title: "We need a name and a phone number or email.",
    body: "Go back and fill those in, or call or text us and we’ll take it from there.",
  },
  fallback: {
    head: "Not sent online",
    title: "Your request didn’t go through online.",
    body: "Please call or text us and we’ll set up your free estimate.",
  },
  busy: {
    head: "Too many requests",
    title: "We’ve had a lot of requests from this connection.",
    body: "Please call or text us instead, or try again in an hour.",
  },
}

/** Landing page for the no-JavaScript form fallback (POST /api/quote redirects here). */
export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ status?: string; ref?: string }> }) {
  const params = await searchParams
  const status: Status = params.status && params.status in copy ? (params.status as Status) : params.ref ? "sent" : "fallback"
  const c = copy[status]
  return (
    <section className="field-paint field-yellow edge-roller py-24 md:py-32">
      <div className="wrap">
        <div className="tint-label max-w-[720px]">
          <div className="tint-label__head"><span>{c.head}</span>{params.ref && status === "sent" && <span className="tabular">Ref {params.ref.slice(0, 8)}</span>}</div>
          <div className="px-6 py-8 sm:px-8">
            <h1 className="display text-[clamp(40px,5.6vw,72px)]">{c.title}</h1>
            <p className="mt-4 text-[19px] text-muted">{c.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={business.phoneHref} className="btn btn-primary"><Icon name="phone" /> Call {business.phoneDisplay}</a>
              <a href={business.smsHref} className="btn btn-secondary"><Icon name="sms" /> Text photos</a>
              <Link href="/" className="btn btn-secondary">Back to the home page</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
