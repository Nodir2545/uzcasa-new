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
import { Phone, Mail, Star, ArrowRight, Check, ShieldCheck } from "lucide-react"
import { Instagram, Facebook, TikTok } from "@/components/social-icons"

const palette = {
  cream: "#f7f1e7",
  paper: "#fffdf8",
  terracotta: "#b85f42",
  teal: "#235b57",
  ink: "#30261f",
}

const SectionIntro = ({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) => (
  <div className="max-w-2xl">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">{eyebrow}</p>
    <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
      {title}
    </h2>
    {copy && <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">{copy}</p>}
  </div>
)

export default function HomePage() {
  return (
    <main className="font-inter min-h-screen overflow-hidden bg-[#fffdf8] text-[#30261f]">
      <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fffdf8]/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#top" className="font-poppins text-2xl font-semibold tracking-[-0.04em]" aria-label="UZCASA home">
            UZCASA<span className="text-[#b85f42]">.</span>
          </a>
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex">
            <a href="#services" className="transition-colors hover:text-[#235b57]">Services</a>
            <a href="#work" className="transition-colors hover:text-[#235b57]">Our work</a>
            <a href="#process" className="transition-colors hover:text-[#235b57]">Process</a>
            <a href="#reviews" className="transition-colors hover:text-[#235b57]">Reviews</a>
          </nav>
          <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-[#235b57] px-5 py-2.5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]">
            <span className="hidden sm:inline">Get a free quote</span><span className="sm:hidden">Free quote</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      <section id="top" className="bg-[#f7f1e7]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-10 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#b85f42]/20 bg-[#fffdf8]/70 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#b85f42]">
              <ShieldCheck className="h-4 w-4" /> Licensed, insured &amp; local
            </div>
            <h1 className="font-poppins mt-7 max-w-2xl text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Beautiful work, built to feel like home.
            </h1>
            <p className="mt-7 max-w-xl text-pretty text-lg leading-8 text-[#6f6258]">
              Expert painting and thoughtful home maintenance, delivered with honest communication, careful preparation, and a finish made to last.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#contact" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-[#b85f42] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(184,95,66,0.2)] transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42]">
                Request your free quote <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#work" className="inline-flex min-h-13 items-center justify-center rounded-full border border-[#30261f]/15 bg-[#fffdf8]/60 px-7 text-sm font-semibold transition-colors hover:bg-[#fffdf8]">
                Explore our work
              </a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#6f6258]">
              <div className="flex items-center gap-2"><span className="flex text-[#b85f42]" aria-label="5 star rating">{[0,1,2,3,4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span><strong className="text-[#30261f]">4.9</strong> average</div>
              <span className="hidden h-4 w-px bg-[#30261f]/15 sm:block" />
              <span>500+ completed projects</span>
            </div>
          </div>

          <div className="relative pb-6 sm:pl-10 lg:pb-10">
            <div className="overflow-hidden rounded-[2rem] bg-[#d9cbbd] shadow-[0_28px_70px_rgba(48,38,31,0.16)]">
              <img src="/hero-house.png" alt="Freshly painted modern home exterior" className="aspect-[5/4] w-full object-cover sm:aspect-[4/3] lg:aspect-[5/4]" />
            </div>
            <div className="absolute bottom-0 left-0 max-w-[15rem] rounded-2xl border border-[#30261f]/8 bg-[#fffdf8] p-4 shadow-[0_16px_40px_rgba(48,38,31,0.14)] sm:p-5">
              <p className="font-poppins text-2xl font-semibold">Care in every coat.</p>
              <p className="mt-1 text-sm leading-5 text-[#6f6258]">Meticulous prep. Premium materials. A spotless finish.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionIntro eyebrow="What we do" title="One trusted team for the work your home needs" />
            <p className="max-w-md text-base leading-7 text-[#6f6258]">From a single room to the whole exterior, every project receives the same disciplined preparation and tidy execution.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <article key={service.title} className={`rounded-2xl border p-7 sm:p-8 ${index === 0 ? "border-[#235b57] bg-[#235b57] text-[#fffdf8] shadow-[0_18px_40px_rgba(35,91,87,0.14)]" : "border-[#30261f]/8 bg-[#f7f1e7]/55"}`}>
                <service.icon className={`h-7 w-7 ${index === 0 ? "text-[#e8b39f]" : "text-[#b85f42]"}`} strokeWidth={1.6} />
                <h3 className="font-poppins mt-7 text-2xl font-semibold tracking-[-0.02em]">{service.title}</h3>
                <p className={`mt-3 text-sm leading-6 ${index === 0 ? "text-[#fffdf8]/72" : "text-[#6f6258]"}`}>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="bg-[#f7f1e7] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionIntro eyebrow="Proof of work" title="See the care behind every transformation" copy="Drag the handle across each project to compare where we started with the finished result." />
            <div className="rounded-full border border-[#30261f]/10 bg-[#fffdf8]/65 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#235b57]">Real projects · Real results</div>
          </div>
          <div className="mt-14 flex flex-col gap-16 sm:gap-24">
            {projects.map((project, index) => (
              <article key={project.title} className="grid items-center gap-7 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
                <BeforeAfter before={project.before} after={project.after} alt={project.title} className={`${index % 2 ? "lg:order-2" : ""} shadow-[0_24px_60px_rgba(48,38,31,0.14)]`} rounded="rounded-[1.5rem]" />
                <div className={index % 2 ? "lg:order-1" : ""}>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">{project.category}</p>
                  <h3 className="font-poppins mt-3 text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">{project.title}</h3>
                  <p className="mt-4 text-base leading-7 text-[#6f6258]">{project.blurb}</p>
                  <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#235b57]"><Check className="h-4 w-4" /> Finished with premium materials</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10">
          <div>
            <SectionIntro eyebrow="Why UZCASA" title="Good work starts with trust" copy="We care for your property as if it were our own—from the first walkthrough to the final clean-up." />
            <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#30261f]/10 pt-8">
              {stats.map((stat) => <div key={stat.label}><p className="font-poppins text-3xl font-semibold text-[#235b57] sm:text-4xl">{stat.value}</p><p className="mt-1 text-sm leading-5 text-[#6f6258]">{stat.label}</p></div>)}
            </div>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl border border-[#30261f]/8 bg-[#30261f]/8 sm:grid-cols-2">
            {whyChoose.map((item) => (
              <article key={item.title} className="bg-[#fffdf8] p-7">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#b85f42]/10 text-[#b85f42]"><Check className="h-4 w-4" /></span>
                <h3 className="mt-5 font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6f6258]">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="bg-[#235b57] py-20 text-[#fffdf8] sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8b39f]">A simple process</p><h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Clear from first conversation to final walkthrough</h2></div>
          <ol className="mt-12 grid gap-8 border-t border-[#fffdf8]/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => <li key={step.step}><p className="text-xs font-semibold tracking-[0.18em] text-[#e8b39f]">{step.step}</p><h3 className="font-poppins mt-5 text-2xl font-semibold">{step.title}</h3><p className="mt-3 text-sm leading-6 text-[#fffdf8]/68">{step.description}</p></li>)}
          </ol>
        </div>
      </section>

      <section id="reviews" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="text-center"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">Neighbor recommended</p><h2 className="font-poppins mx-auto mt-4 max-w-2xl text-balance text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">Homeowners notice the difference</h2></div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure key={testimonial.name} className="flex flex-col rounded-2xl border border-[#30261f]/8 bg-[#f7f1e7]/50 p-7 sm:p-8">
                <div className="flex text-[#b85f42]" aria-label={`${testimonial.rating} star review`}>{Array.from({ length: testimonial.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
                <blockquote className="font-poppins mt-6 flex-1 text-xl leading-8">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-7 border-t border-[#30261f]/10 pt-5 text-sm"><strong>{testimonial.name}</strong><span className="text-[#6f6258]"> · {testimonial.location}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="px-5 pb-5 sm:px-8 sm:pb-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#30261f] text-[#fffdf8]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="p-7 sm:p-12 lg:p-14">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8b39f]">Start your project</p>
              <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Let’s make your home feel cared for.</h2>
              <p className="mt-5 max-w-md text-base leading-7 text-[#fffdf8]/62">Tell us what you have in mind. We’ll respond with clear next steps and a free, no-obligation quote.</p>
              <div className="mt-8 flex flex-col gap-4 text-sm">
                <a href={contact.phoneHref} className="flex items-center gap-3 hover:text-[#e8b39f]"><Phone className="h-5 w-5 text-[#e8b39f]" />{contact.phone}</a>
                <a href={contact.emailHref} className="flex items-center gap-3 hover:text-[#e8b39f]"><Mail className="h-5 w-5 text-[#e8b39f]" />{contact.email}</a>
              </div>
            </div>
            <form className="m-2 rounded-[1.5rem] bg-[#fffdf8] p-6 text-[#30261f] sm:m-3 sm:p-9" aria-label="Free quote request">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold">Name<input required type="text" autoComplete="name" className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10" placeholder="Your name" /></label>
                <label className="grid gap-2 text-sm font-semibold">Phone<input required type="tel" autoComplete="tel" className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10" placeholder="(555) 000-0000" /></label>
                <label className="grid gap-2 text-sm font-semibold sm:col-span-2">Email<input type="email" autoComplete="email" className="min-h-12 rounded-xl border border-[#30261f]/12 bg-white px-4 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10" placeholder="you@example.com" /></label>
                <label className="grid gap-2 text-sm font-semibold sm:col-span-2">How can we help?<textarea rows={4} className="rounded-xl border border-[#30261f]/12 bg-white px-4 py-3 font-normal outline-none transition-shadow focus:border-[#235b57] focus:ring-3 focus:ring-[#235b57]/10" placeholder="Tell us about your project" /></label>
                <button type="submit" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#b85f42] px-6 font-semibold text-white transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42] sm:col-span-2">Request my free quote <ArrowRight className="h-4 w-4" /></button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="bg-[#fffdf8] py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 text-center text-sm text-[#6f6258] sm:px-8 md:flex-row md:text-left lg:px-10">
          <a href="#top" className="font-poppins text-xl font-semibold text-[#30261f]">UZCASA<span className="text-[#b85f42]">.</span></a>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance</p>
          <div className="flex gap-2">{[{ href: contact.instagram, icon: Instagram, label: "Instagram" }, { href: contact.facebook, icon: Facebook, label: "Facebook" }, { href: contact.tiktok, icon: TikTok, label: "TikTok" }].map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f7f1e7]"><social.icon className="h-4 w-4" /></a>)}</div>
        </div>
      </footer>
    </main>
  )
}
