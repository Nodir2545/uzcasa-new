# UZCASA Contact and Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace invented contact details with verified UZCASA channels and ship a polished final CTA whose quote form opens a transparent, correctly encoded email draft.

**Architecture:** Centralize all verified channel values and root contact copy in `lib/content.ts`. Keep mail-draft construction as a pure tested utility, let a small Client Component transfer form fields into that utility, and let a Server Component own the final contact layout and direct channel links.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Tailwind CSS v4, Node 26 built-in test runner, existing Lucide and project-local social icons.

## Global Constraints

- Preserve the current UZCASA typography, spacing, colors, borders, radii, and dark-and-cream contact composition.
- Preserve every homepage section above `#contact`, the footer structure, and `/warm` and `/bold` layouts.
- Use `(617) 571-1114`, `tel:+16175711114`, and `uzcasa8@gmail.com` exactly.
- Use canonical Instagram, Facebook, and TikTok profile URLs without redirect or tracking parameters.
- Use exact CTA labels `Get a Free Quote` and `Call Now`.
- Use native form validation and never claim the email was submitted.
- Add no backend, third-party form service, analytics integration, or dependency.
- Keep the section server-rendered except for the small form Client Component.
- Do not duplicate verified phone, email, or social URLs outside `lib/content.ts`.

---

### Task 1: Replace invented shared contact data and add root contact copy

**Files:**
- Modify: `lib/content.ts`

**Interfaces:**
- Produces: verified `contact` values consumed by the hero, root contact section, footer, `/warm`, and `/bold`.
- Produces: `HomeContactContent` and `homeContact` for the root contact section.

- [x] **Step 1: Prove the invented contact values are currently present**

Run:

```bash
rg -n '\(555\)|hello@uzcasa\.com|uzcasa\.services@gmail\.com|https://instagram\.com/uzcasa|https://facebook\.com/uzcasa|https://tiktok\.com/@uzcasa' lib/content.ts app components
```

Expected: matches in the existing `contact` block and the root phone input placeholder.

- [x] **Step 2: Add typed root contact copy and verified contact values**

Replace the existing `contact` block and add the root-specific content immediately above it:

```ts
export type HomeContactContent = {
  eyebrow: string
  title: string
  description: string
  emailDraftNote: string
}

export const homeContact: HomeContactContent = {
  eyebrow: "Ready when you are",
  title: "Tell us what your home needs next.",
  description:
    "Share a few details and we’ll prepare the conversation with clear next steps and a free estimate.",
  emailDraftNote:
    "Opens a ready-to-send email in your mail app. Nothing is sent until you review and send it.",
}

export const contact = {
  phone: "(617) 571-1114",
  phoneHref: "tel:+16175711114",
  email: "uzcasa8@gmail.com",
  emailHref: "mailto:uzcasa8@gmail.com",
  gmail: "uzcasa8@gmail.com",
  gmailHref: "mailto:uzcasa8@gmail.com",
  instagram: "https://www.instagram.com/uzcasa8/",
  facebook: "https://www.facebook.com/uzcasa8",
  tiktok: "https://www.tiktok.com/@uzcasa",
  instagramHandle: "@uzcasa8",
}
```

- [x] **Step 3: Verify the content boundary compiles and old values are absent**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
rg -n '\(555\)|hello@uzcasa\.com|uzcasa\.services@gmail\.com|https://instagram\.com/uzcasa|https://facebook\.com/uzcasa' lib/content.ts
```

Expected: TypeScript exits 0 and the old-value search returns no matches.

- [x] **Step 4: Commit verified contact content**

Run:

```bash
git add lib/content.ts
git commit -m "feat: add verified UZCASA contact details"
```

Expected: one focused content commit.

---

### Task 2: Build and test the pure email-draft utility

**Files:**
- Create: `lib/quote-email.ts`
- Create: `tests/quote-email.test.mjs`

**Interfaces:**
- Produces: `QuoteRequest` and `buildQuoteMailto(recipient: string, request: QuoteRequest): string`.
- Consumed by: `components/quote-email-form.tsx` in Task 3.

- [x] **Step 1: Write the failing built-in Node tests**

Create `tests/quote-email.test.mjs`:

```js
import assert from "node:assert/strict"
import test from "node:test"

import { buildQuoteMailto } from "../lib/quote-email.ts"

test("buildQuoteMailto encodes the approved subject and multiline body", () => {
  const href = buildQuoteMailto("uzcasa8@gmail.com", {
    name: " Ana & Lee ",
    phone: " +1 (617) 555-0101 ",
    email: " homeowners@example.com ",
    project:
      "Kitchen repaint — walls & trim.\nPlease call after 5.",
  })

  const url = new URL(href)

  assert.equal(url.protocol, "mailto:")
  assert.equal(url.pathname, "uzcasa8@gmail.com")
  assert.equal(
    url.searchParams.get("subject"),
    "Free Quote Request — Ana & Lee",
  )
  assert.equal(
    url.searchParams.get("body"),
    [
      "Hello UZCASA,",
      "",
      "I'd like to request a free quote.",
      "",
      "Name: Ana & Lee",
      "Phone: +1 (617) 555-0101",
      "Email: homeowners@example.com",
      "",
      "Project details:",
      "Kitchen repaint — walls & trim.\nPlease call after 5.",
      "",
      "Thank you.",
    ].join("\n"),
  )
  assert.match(href, /%26/)
  assert.match(href, /%0A/)
})

test("buildQuoteMailto labels a missing optional email", () => {
  const href = buildQuoteMailto("uzcasa8@gmail.com", {
    name: "Jordan",
    phone: "617-555-0102",
    email: "   ",
    project: "Exterior trim painting",
  })

  const body = new URL(href).searchParams.get("body")

  assert.match(body ?? "", /Email: Not provided/)
})
```

- [x] **Step 2: Run the tests and verify the module is missing**

Run:

```bash
node --experimental-strip-types --test tests/quote-email.test.mjs
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `lib/quote-email.ts`.

- [x] **Step 3: Implement the pure utility**

Create `lib/quote-email.ts`:

```ts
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
```

- [x] **Step 4: Run the unit and TypeScript checks**

Run:

```bash
node --experimental-strip-types --test tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: two Node subtests pass and TypeScript exits 0.

- [x] **Step 5: Commit the tested mail-draft builder**

Run:

```bash
git add lib/quote-email.ts tests/quote-email.test.mjs
git commit -m "feat: build quote request email drafts"
```

Expected: one commit containing only the pure utility and its tests.

---

### Task 3: Build the functional form and enhanced contact section

**Files:**
- Create: `components/quote-email-form.tsx`
- Create: `components/home-contact.tsx`
- Modify: `app/page.tsx`
- Modify: `app/warm/page.tsx`
- Modify: `app/bold/page.tsx`

**Interfaces:**
- Consumes: `buildQuoteMailto`, `contact`, `homeContact`, existing Lucide icons, and existing social icon components.
- Produces: `QuoteEmailForm({ recipient, note })` and `HomeContact()`.

- [x] **Step 1: Create the quote email form Client Component**

Create `components/quote-email-form.tsx`:

```tsx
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
      className="m-2 rounded-[1.5rem] bg-[#fffdf8] p-6 text-[#30261f] sm:m-3 sm:p-9"
      aria-label="Free quote request"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-5 sm:grid-cols-2">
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
```

- [x] **Step 2: Create the root contact Server Component**

Create `components/home-contact.tsx`:

```tsx
import { Mail, Phone } from "lucide-react"

import { QuoteEmailForm } from "@/components/quote-email-form"
import { Facebook, Instagram, TikTok } from "@/components/social-icons"
import { contact, homeContact } from "@/lib/content"

const socialLinks = [
  { href: contact.instagram, icon: Instagram, label: "Instagram" },
  { href: contact.facebook, icon: Facebook, label: "Facebook" },
  { href: contact.tiktok, icon: TikTok, label: "TikTok" },
]

export function HomeContact() {
  return (
    <section id="contact" className="px-5 pb-5 sm:px-8 sm:pb-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#30261f] text-[#fffdf8]">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="p-7 sm:p-12 lg:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8b39f]">
              {homeContact.eyebrow}
            </p>
            <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
              {homeContact.title}
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[#fffdf8]/62">
              {homeContact.description}
            </p>

            <div className="mt-8 grid gap-3">
              <a
                href={contact.phoneHref}
                className="flex min-h-14 w-full items-center justify-between gap-2 rounded-xl bg-[#b85f42] px-3 text-white transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f] sm:gap-3 sm:px-4"
              >
                <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  Call Now
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums min-[360px]:text-sm">
                  {contact.phone}
                </span>
              </a>
              <a
                href={contact.emailHref}
                className="flex min-h-12 items-center gap-3 rounded-xl border border-[#fffdf8]/14 px-4 text-sm text-[#fffdf8]/78 transition-colors hover:border-[#e8b39f]/55 hover:text-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f]"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#e8b39f]" aria-hidden="true" />
                <span className="break-all">{contact.email}</span>
              </a>
            </div>

            <div className="mt-8 border-t border-[#fffdf8]/10 pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#fffdf8]/46">
                Follow UZCASA
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`UZCASA on ${social.label}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#fffdf8]/14 px-3 text-xs font-semibold text-[#fffdf8]/78 transition-colors hover:border-[#e8b39f]/55 hover:text-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f]"
                  >
                    <social.icon className="h-4 w-4 text-[#e8b39f]" />
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <QuoteEmailForm
            recipient={contact.email}
            note={homeContact.emailDraftNote}
          />
        </div>
      </div>
    </section>
  )
}
```

- [x] **Step 3: Replace only the inline root contact section**

In `app/page.tsx`:

1. Add:

```tsx
import { HomeContact } from "@/components/home-contact"
```

2. Change the Lucide import to:

```tsx
import { ArrowRight } from "lucide-react"
```

3. Replace the complete inline `<section id="contact">...</section>` block with:

```tsx
<HomeContact />
```

Keep the `contact` and social-icon imports because the existing footer still consumes them.

In both `app/warm/page.tsx` and `app/bold/page.tsx`, remove the second contact link that renders `contact.gmailHref` and `contact.gmail`. The verified email and Gmail are the same address, so each alternate concept should render the existing `contact.emailHref` row once rather than showing a duplicate.

- [x] **Step 4: Run source, unit, and production checks**

Run:

```bash
node --experimental-strip-types --test tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
rg -n '\(555\)|hello@uzcasa\.com|uzcasa\.services@gmail\.com|https://instagram\.com/uzcasa|https://facebook\.com/uzcasa' app components lib
git diff --check
```

Expected:

- Two quote-email tests pass.
- TypeScript exits 0.
- The production build lists `/`, `/warm`, and `/bold` as static routes.
- The old-value search returns no matches.
- `git diff --check` exits 0.

- [x] **Step 5: Commit the contact experience**

Run:

```bash
git add app/page.tsx app/warm/page.tsx app/bold/page.tsx components/home-contact.tsx components/quote-email-form.tsx
git commit -m "feat: improve homepage contact conversion"
```

Expected: one root contact integration commit.

---

### Task 4: Verify the complete conversion experience in production

**Files:**
- Modify: `docs/superpowers/plans/2026-08-11-contact-conversion-implementation.md` checkboxes after every acceptance check passes.

**Interfaces:**
- Validates: verified shared data, direct contact actions, email-draft wiring, accessibility, responsive presentation, and route isolation.
- Leaves: the production preview running at `http://127.0.0.1:3011/#contact`.

- [x] **Step 1: Start the final production preview**

Run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports Ready at `http://127.0.0.1:3011`.

- [x] **Step 2: Verify root contact content and direct actions**

At 1280 by 900, open `/#contact` and verify:

- Heading is `Tell us what your home needs next.`.
- `Call Now` is present, shows `(617) 571-1114`, and has `href="tel:+16175711114"`.
- Email shows `uzcasa8@gmail.com` and has `href="mailto:uzcasa8@gmail.com"`.
- Instagram, Facebook, and TikTok each have visible labels, the approved canonical `href`, `target="_blank"`, and `rel="noopener noreferrer"`.
- The form button is exactly `Get a Free Quote`.
- The mail-app disclosure is visible and linked through `aria-describedby`.
- No old phone, email, or social value appears in the root DOM.
- Document width equals viewport width.

Expected: every direct conversion action is real, recognizable, and transparent.

- [x] **Step 3: Verify native form validity and draft construction without launching an email app**

Use browser DOM inspection to confirm:

- Empty form `checkValidity()` is false.
- Name, Phone, and How can we help? are required.
- Email is optional but rejects an invalid nonempty address.
- All fields have the approved names, types, autocomplete values, and neutral placeholders.

Use the passing Node tests as the authoritative draft-string check for punctuation, line breaks, missing optional email, recipient, subject, and body. Confirm source wiring calls `buildQuoteMailto` and assigns its result to `window.location.href`. Do not activate a valid submission during QA, because that intentionally hands control to the operating system's email application.

Expected: native validation guards the handoff and the tested utility constructs the exact approved mail draft.

- [x] **Step 4: Verify mobile phone prominence and responsive layout**

Review `/#contact` at:

- 768 by 900: stacked contact panel and form, balanced spacing, no clipping.
- 390 by 844: full-width high-contrast phone action appears before email/social links and form, all labels readable, no overflow.
- 320 by 720: phone label and number remain on one line, social links wrap cleanly, form controls remain at least 48 pixels high, no overflow.

Expected: `document.documentElement.scrollWidth === window.innerWidth` at every size.

- [x] **Step 5: Verify shared-data consumers and runtime health**

Confirm:

- Root hero `Call Now` resolves to `tel:+16175711114`.
- Root footer Instagram, Facebook, and TikTok resolve to the canonical URLs.
- `/warm` and `/bold` render `(617) 571-1114`, `uzcasa8@gmail.com`, and three real social links without layout regression.
- Browser logs contain no application error or warning. The local Vercel Web Analytics informational message is not an application error.

Expected: no route exposes invented shared contact data.

- [x] **Step 6: Complete the plan and final audit**

After every prior check passes, change every checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
node --experimental-strip-types --test tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
git diff --check
git status --short
git log --oneline -8
```

Expected: tests and build pass; after removing build-generated untracked `next-env.d.ts` if present, only this completed plan is modified.

- [x] **Step 7: Commit the completed plan**

Run:

```bash
git add docs/superpowers/plans/2026-08-11-contact-conversion-implementation.md
git commit -m "docs: complete contact conversion plan"
```

Expected: clean worktree and final preview running at `/#contact`.
