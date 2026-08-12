import type { Metadata } from "next"

import {
  services,
  projects,
  whyChoose,
  steps,
  testimonials,
  contact,
  stats,
} from "@/lib/content"
import { BeforeAfter } from "@/components/before-after"
import { Phone, Mail, Star, ArrowRight, Heart, MapPin } from "lucide-react"
import { Instagram, Facebook, TikTok } from "@/components/social-icons"

export const metadata: Metadata = {
  title: "Warm Design Preview | UZCASA",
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

const CREAM = "#fbf6ee"
const TERRA = "#d1613b"
const TEAL = "#2f6f6a"
const INK = "#3a3128"

export default function WarmPage() {
  return (
    <main className="font-inter min-h-screen" style={{ backgroundColor: CREAM, color: INK }}>
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-black/5" style={{ backgroundColor: `${CREAM}e6`, backdropFilter: "blur(8px)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="font-poppins flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: TERRA }}>
              U
            </span>
            UZCASA
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-600 md:flex">
            <a href="#services" className="hover:text-neutral-900">Services</a>
            <a href="#work" className="hover:text-neutral-900">Our Work</a>
            <a href="#process" className="hover:text-neutral-900">How It Works</a>
            <a href="#contact" className="hover:text-neutral-900">Contact</a>
          </nav>
          <a
            href="#contact"
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
            style={{ backgroundColor: TERRA }}
          >
            Get a Free Quote
          </a>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div className="uz-reveal">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
              style={{ backgroundColor: "#fff", color: TEAL }}
            >
              <MapPin className="h-4 w-4" /> Your friendly local painters
            </span>
            <h1 className="font-poppins mt-6 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              We treat your home <span style={{ color: TERRA }}>like our own</span>.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-neutral-600">
              From a fresh coat of paint to drywall repair and pressure washing — friendly, reliable
              pros who show up on time and clean up after.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: TERRA }}
              >
                Get my free quote <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border-2 px-6 py-3 text-sm font-semibold"
                style={{ borderColor: TEAL, color: TEAL }}
              >
                <Phone className="h-4 w-4" /> {contact.phone}
              </a>
            </div>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex" style={{ color: TERRA }}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <p className="text-sm text-neutral-600">
                <span className="font-semibold text-neutral-900">4.9/5</span> from 200+ happy neighbors
              </p>
            </div>
          </div>
          <div className="uz-reveal relative" style={{ animationDelay: "0.1s" }}>
            <div className="overflow-hidden rounded-[2rem] shadow-xl ring-4 ring-white">
              <img
                src="/painter-at-work.png"
                alt="Friendly professional painter at work"
                crossOrigin="anonymous"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-6 flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-lg">
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ backgroundColor: TEAL }}>
                <Heart className="h-4 w-4 fill-current" />
              </span>
              <div className="text-sm">
                <p className="font-semibold">Family owned</p>
                <p className="text-neutral-500">Serving locally 12+ yrs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="py-4">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 text-center shadow-sm">
              <p className="font-poppins text-3xl font-extrabold" style={{ color: TERRA }}>{s.value}</p>
              <p className="mt-1 text-sm text-neutral-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <p className="font-semibold uppercase tracking-widest" style={{ color: TEAL }}>Our services</p>
            <h2 className="font-poppins mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
              Everything your home needs
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <div
                key={s.title}
                className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-1"
              >
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: i % 2 ? `${TEAL}1a` : `${TERRA}1a`, color: i % 2 ? TEAL : TERRA }}
                >
                  <s.icon className="h-7 w-7" strokeWidth={2} />
                </span>
                <h3 className="font-poppins mt-5 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proof of Work */}
      <section id="work" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="rounded-[2.5rem] bg-white p-8 shadow-sm ring-1 ring-black/5 md:p-12">
            <div className="text-center">
              <p className="font-semibold uppercase tracking-widest" style={{ color: TERRA }}>Proof of work</p>
              <h2 className="font-poppins mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
                See the before &amp; after
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-neutral-600">
                Slide each photo to reveal the transformation. These are real homes in the neighborhood.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {projects.map((p) => (
                <div key={p.title}>
                  <BeforeAfter before={p.before} after={p.after} alt={p.title} rounded="rounded-2xl" className="ring-1 ring-black/5" />
                  <div className="mt-4">
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: `${TEAL}1a`, color: TEAL }}>
                      {p.category}
                    </span>
                    <h3 className="font-poppins mt-3 text-lg font-bold">{p.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{p.blurb}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <p className="font-semibold uppercase tracking-widest" style={{ color: TEAL }}>Why choose us</p>
            <h2 className="font-poppins mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
              Neighbors you can count on
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((w) => (
              <div key={w.title} className="flex gap-4 rounded-3xl border border-black/5 p-6" style={{ backgroundColor: "#fff" }}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: TERRA }}>
                  <Star className="h-5 w-5 fill-current" />
                </span>
                <div>
                  <h3 className="font-poppins font-bold">{w.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">{w.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="process" className="py-20" style={{ backgroundColor: TEAL }}>
        <div className="mx-auto max-w-6xl px-6 text-white">
          <div className="text-center">
            <p className="font-semibold uppercase tracking-widest text-white/70">Simple process</p>
            <h2 className="font-poppins mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
              How it works
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((st) => (
              <div key={st.step} className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/15">
                <span className="font-poppins flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-extrabold" style={{ backgroundColor: TERRA }}>
                  {st.step}
                </span>
                <h3 className="font-poppins mt-4 text-lg font-bold">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-poppins text-center text-4xl font-extrabold tracking-tight md:text-5xl">
            What our neighbors say
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5">
                <div className="flex" style={{ color: TERRA }}>
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 leading-relaxed text-neutral-700">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: TEAL }}>
                    {t.name.charAt(0)}
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-neutral-500">{t.location}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-sm ring-1 ring-black/5 md:grid md:grid-cols-2">
            <div className="p-8 md:p-12" style={{ backgroundColor: TERRA }}>
              <h2 className="font-poppins text-4xl font-extrabold tracking-tight text-white md:text-5xl">
                Ready to get started?
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-white/80">
                Reach out today for a friendly chat and a free quote. We&apos;d love to help with your project.
              </p>
              <div className="mt-8 space-y-3 text-white">
                <a href={contact.phoneHref} className="flex items-center gap-3 hover:opacity-80">
                  <Phone className="h-5 w-5" /> {contact.phone}
                </a>
                <a href={contact.emailHref} className="flex items-center gap-3 hover:opacity-80">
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
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                  >
                    <s.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
            <form className="p-8 md:p-12">
              <div className="grid gap-4">
                <input type="text" placeholder="Your name" className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-3 focus:border-black/30 focus:outline-none" />
                <input type="tel" placeholder="Phone number" className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-3 focus:border-black/30 focus:outline-none" />
                <input type="email" placeholder="Email address" className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-3 focus:border-black/30 focus:outline-none" />
                <textarea rows={4} placeholder="How can we help?" className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-3 focus:border-black/30 focus:outline-none" />
                <button type="button" className="rounded-xl px-6 py-3.5 font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5" style={{ backgroundColor: TEAL }}>
                  Send my request
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-neutral-500 md:flex-row">
          <span className="font-poppins text-xl font-extrabold text-neutral-900">UZCASA</span>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance. Made with care.</p>
          <div className="flex gap-4">
            <a href={contact.instagram} aria-label="Instagram" className="hover:text-neutral-900"><Instagram className="h-4 w-4" /></a>
            <a href={contact.facebook} aria-label="Facebook" className="hover:text-neutral-900"><Facebook className="h-4 w-4" /></a>
            <a href={contact.tiktok} aria-label="TikTok" className="hover:text-neutral-900"><TikTok className="h-4 w-4" /></a>
          </div>
        </div>
      </footer>
    </main>
  )
}
