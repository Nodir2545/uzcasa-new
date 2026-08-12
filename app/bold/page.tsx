import type { Metadata } from "next"

import {
  services,
  projects,
  gallery,
  whyChoose,
  steps,
  testimonials,
  contact,
  stats,
} from "@/lib/content"
import { BeforeAfter } from "@/components/before-after"
import { Phone, Mail, Star, ArrowUpRight } from "lucide-react"
import { Instagram, Facebook, TikTok } from "@/components/social-icons"

export const metadata: Metadata = {
  title: "Bold Design Preview | UZCASA",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
}

const BG = "#0e0f0d"
const CARD = "#17190f"
const LIME = "#c6f24e"

export default function BoldPage() {
  return (
    <main className="font-inter min-h-screen" style={{ backgroundColor: BG, color: "#f4f4f0" }}>
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-white/10" style={{ backgroundColor: `${BG}cc`, backdropFilter: "blur(10px)" }}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#top" className="font-space text-2xl font-bold tracking-tight">
            UZ<span style={{ color: LIME }}>CASA</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-white/60 md:flex">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#work" className="hover:text-white">Work</a>
            <a href="#process" className="hover:text-white">Process</a>
            <a href="#contact" className="hover:text-white">Contact</a>
          </nav>
          <a
            href="#contact"
            className="rounded-full px-5 py-2.5 text-sm font-bold text-black transition-transform hover:scale-105"
            style={{ backgroundColor: LIME }}
          >
            Get a Quote
          </a>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-16 md:pt-24">
          <div className="uz-reveal">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/70">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: LIME }} /> Now booking new projects
            </span>
            <h1 className="font-space mt-6 text-balance text-6xl font-bold leading-[0.95] tracking-tight md:text-8xl">
              Homes that
              <br />
              <span style={{ color: LIME }}>demand a look.</span>
            </h1>
            <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-lg leading-relaxed text-white/60">
                Painting, design tile, drywall, and pressure washing done with bold precision. We
                make your property impossible to ignore.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-black transition-transform hover:scale-105"
                  style={{ backgroundColor: LIME }}
                >
                  Start your project <ArrowUpRight className="h-4 w-4" />
                </a>
                <a href="#work" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold hover:bg-white/5">
                  View portfolio
                </a>
              </div>
            </div>
          </div>
          <div className="uz-reveal relative mt-14 overflow-hidden rounded-3xl" style={{ animationDelay: "0.1s" }}>
            <img
              src="/hero-house.png"
              alt="Freshly painted modern home exterior"
              crossOrigin="anonymous"
              className="h-[380px] w-full object-cover md:h-[520px]"
            />
            <div className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-px border-t border-white/10 bg-white/10 md:grid-cols-4" style={{ backdropFilter: "blur(6px)" }}>
              {stats.map((s) => (
                <div key={s.label} className="px-6 py-5" style={{ backgroundColor: `${BG}b3` }}>
                  <p className="font-space text-3xl font-bold" style={{ color: LIME }}>{s.value}</p>
                  <p className="text-sm text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-space max-w-xl text-balance text-5xl font-bold tracking-tight md:text-6xl">
              Full-service, no compromises
            </h2>
            <p className="max-w-xs text-white/60">Six ways we transform residential and commercial spaces.</p>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div
                key={s.title}
                className="group relative overflow-hidden rounded-3xl border border-white/10 p-8 transition-colors hover:border-white/25"
                style={{ backgroundColor: CARD }}
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-black" style={{ backgroundColor: LIME }}>
                    <s.icon className="h-7 w-7" strokeWidth={2} />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-white/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
                <h3 className="font-space mt-6 text-2xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proof of Work — featured before/after */}
      <section id="work" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: LIME }} />
            <p className="text-sm font-semibold uppercase tracking-widest text-white/60">Proof of work</p>
          </div>
          <h2 className="font-space mt-4 text-balance text-5xl font-bold tracking-tight md:text-7xl">
            Before. After. <span style={{ color: LIME }}>Wow.</span>
          </h2>

          <div className="mt-14 space-y-6">
            {projects.map((p, i) => (
              <div
                key={p.title}
                className="grid items-stretch gap-6 rounded-3xl border border-white/10 p-4 md:grid-cols-[1.4fr_1fr]"
                style={{ backgroundColor: CARD }}
              >
                <div className={i % 2 ? "md:order-2" : ""}>
                  <BeforeAfter before={p.before} after={p.after} alt={p.title} rounded="rounded-2xl" />
                </div>
                <div className="flex flex-col justify-center p-6">
                  <span className="w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-black" style={{ backgroundColor: LIME }}>
                    {p.category}
                  </span>
                  <h3 className="font-space mt-4 text-3xl font-bold md:text-4xl">{p.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-white/60">{p.blurb}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Gallery grid */}
          <h3 className="font-space mt-20 text-3xl font-bold tracking-tight">More from the portfolio</h3>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {gallery.map((g) => (
              <div key={g.title} className="group relative overflow-hidden rounded-2xl border border-white/10">
                <img
                  src={g.src || "/placeholder.svg"}
                  alt={g.title}
                  crossOrigin="anonymous"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: LIME }}>{g.category}</p>
                  <p className="font-space text-lg font-bold">{g.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-space text-5xl font-bold tracking-tight md:text-6xl">
            Why UZCASA
          </h2>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((w, i) => (
              <div key={w.title} className="rounded-3xl border border-white/10 p-8" style={{ backgroundColor: CARD }}>
                <p className="font-space text-4xl font-bold text-white/15">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-space mt-4 text-xl font-bold" style={{ color: LIME }}>{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{w.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="process" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-space text-5xl font-bold tracking-tight md:text-6xl">How it works</h2>
          <div className="mt-14 grid gap-4 md:grid-cols-4">
            {steps.map((st, i) => (
              <div key={st.step} className="relative rounded-3xl border border-white/10 p-8" style={{ backgroundColor: i === 0 ? LIME : CARD, color: i === 0 ? "#000" : undefined }}>
                <p className="font-space text-6xl font-bold" style={{ color: i === 0 ? "#000" : "rgba(255,255,255,0.15)" }}>{st.step}</p>
                <h3 className="font-space mt-4 text-xl font-bold">{st.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${i === 0 ? "text-black/70" : "text-white/60"}`}>{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-space text-5xl font-bold tracking-tight md:text-6xl">
            Clients who <span style={{ color: LIME }}>rave</span>
          </h2>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-3xl border border-white/10 p-8" style={{ backgroundColor: CARD }}>
                <div className="flex" style={{ color: LIME }}>
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                <blockquote className="font-space mt-5 text-xl leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 text-sm text-white/60">
                  <span className="font-bold text-white">{t.name}</span> · {t.location}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-[2.5rem] p-8 md:p-14" style={{ backgroundColor: LIME, color: "#000" }}>
            <div className="grid gap-12 md:grid-cols-2">
              <div>
                <h2 className="font-space text-5xl font-bold leading-[0.95] tracking-tight md:text-6xl">
                  Let&apos;s make it
                  <br />happen.
                </h2>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-black/70">
                  Free quotes, fast turnarounds, and finishes that turn heads. Reach out and let&apos;s talk.
                </p>
                <div className="mt-8 space-y-3 font-medium">
                  <a href={contact.phoneHref} className="flex items-center gap-3 hover:opacity-70">
                    <Phone className="h-5 w-5" /> {contact.phone}
                  </a>
                  <a href={contact.emailHref} className="flex items-center gap-3 hover:opacity-70">
                    <Mail className="h-5 w-5" /> {contact.email}
                  </a>
                </div>
                <div className="mt-8 flex gap-3">
                  {[
                    { href: contact.instagram, icon: Instagram, label: "Instagram" },
                    { href: contact.facebook, icon: Facebook, label: "Facebook" },
                    { href: contact.tiktok, icon: TikTok, label: "TikTok" },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white transition-transform hover:scale-105"
                    >
                      <s.icon className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              </div>
              <form className="rounded-3xl bg-black p-8 text-white">
                <div className="grid gap-4">
                  <input type="text" placeholder="Your name" className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 placeholder:text-white/40 focus:border-white/40 focus:outline-none" />
                  <input type="tel" placeholder="Phone number" className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 placeholder:text-white/40 focus:border-white/40 focus:outline-none" />
                  <input type="email" placeholder="Email address" className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 placeholder:text-white/40 focus:border-white/40 focus:outline-none" />
                  <textarea rows={4} placeholder="Tell us about your project" className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 placeholder:text-white/40 focus:border-white/40 focus:outline-none" />
                  <button type="button" className="rounded-xl px-6 py-3.5 font-bold text-black transition-transform hover:scale-[1.02]" style={{ backgroundColor: LIME }}>
                    Get my free quote
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-white/50 md:flex-row">
          <span className="font-space text-xl font-bold text-white">UZ<span style={{ color: LIME }}>CASA</span></span>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance. All rights reserved.</p>
          <div className="flex gap-4">
            <a href={contact.instagram} aria-label="Instagram" className="hover:text-white"><Instagram className="h-4 w-4" /></a>
            <a href={contact.facebook} aria-label="Facebook" className="hover:text-white"><Facebook className="h-4 w-4" /></a>
            <a href={contact.tiktok} aria-label="TikTok" className="hover:text-white"><TikTok className="h-4 w-4" /></a>
          </div>
        </div>
      </footer>
    </main>
  )
}
