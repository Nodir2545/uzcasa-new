"use client"

import { type FormEvent } from "react"
import { ArrowRight } from "lucide-react"

import { buildQuoteMailto } from "@/lib/quote-email"

type Props = {
  recipient: string
  note: string
}

export function QuoteEmailForm({ recipient, note }: Props) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    if (!form.reportValidity()) return

    const fields = new FormData(form)
    const href = buildQuoteMailto(recipient, {
      name: String(fields.get("name") ?? ""),
      phone: String(fields.get("phone") ?? ""),
      email: String(fields.get("email") ?? ""),
      project: String(fields.get("project") ?? ""),
    })

    window.location.href = href
  }

  return (
    <form
      id="quote-form"
      className="m-1.5 rounded-[1.25rem] bg-[#fffdf8] p-5 text-[#30261f] sm:m-3 sm:rounded-[1.5rem] sm:p-9"
      aria-label="Free quote request"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <label className="grid gap-2 text-sm font-semibold">
          Name
          <input
            required
            name="name"
            type="text"
            autoComplete="name"
            className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10"
            placeholder="Your name"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Phone
          <input
            required
            name="phone"
            type="tel"
            autoComplete="tel"
            className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10"
            placeholder="Your phone number"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10"
            placeholder="Your email address"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
          How can we help?
          <textarea
            required
            name="project"
            rows={4}
            className="rounded-xl border border-[#30261f]/12 bg-white px-4 py-3 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10"
            placeholder="Tell us about your project"
          />
        </label>
        <button
          type="submit"
          aria-describedby="quote-email-note"
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#b85f42] px-6 font-semibold text-white transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42] sm:col-span-2"
        >
          Get a Free Quote
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <p
          id="quote-email-note"
          className="text-center text-xs leading-5 text-[#6f6258] sm:col-span-2"
        >
          {note}
        </p>
      </div>
    </form>
  )
}
