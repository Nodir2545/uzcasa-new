import { Icon } from "@/components/site/icons"
import { QuoteLink } from "@/components/site/quote-link"
import { services } from "@/lib/content"

// One paint-chip strip, light to deep, in the forest family. Each shade is a service.
const shades = [
  { bg: "#e3ebe5", fg: "#141617" },
  { bg: "#c4d6cb", fg: "#141617" },
  { bg: "#97b7a7", fg: "#141617" },
  { bg: "#6c9a88", fg: "#141617" },
  { bg: "#2f6a5c", fg: "#ffffff" },
  { bg: "#163f37", fg: "#ffffff" },
] as const

function Includes({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-2 text-[18px] font-semibold leading-snug">
      {items.map((x) => (
        <li key={x} className="flex gap-2">
          <Icon name="check" className="mt-1 size-4 flex-none" />
          {x}
        </li>
      ))}
    </ul>
  )
}

export function ServicesStrip() {
  return (
    <section id="services" aria-labelledby="services-title" className="field-primer pb-20 md:pb-28">
      <div className="wrap">
        <div data-reveal data-reveal-group className="flex flex-col gap-4 border-t-2 border-ink pt-14 md:flex-row md:items-end md:justify-between">
          <h2 id="services-title" className="display max-w-[18ch] text-[clamp(38px,4.8vw,64px)]">Painting, repairs and upkeep from one crew</h2>
          <p className="max-w-[44ch] text-[19px] text-muted">
            One call covers the whole house, and every job gets the same careful prep and clean-up.
          </p>
        </div>

        <ol data-reveal data-reveal-group data-reveal-style="swatch" className="chip-strip mt-10 grid border-2 border-ink md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const shade = shades[i % shades.length]
            return (
              <li key={s.id} className="flex flex-col gap-5 p-6" style={{ background: shade.bg, color: shade.fg }}>
                <div>
                  <h3 className="display text-[32px]">{s.name}</h3>
                  <p className="mt-3 text-[18px] leading-snug">{s.summary}</p>
                </div>
                <div className="hidden md:block"><Includes items={s.includes} /></div>
                <details className="service-includes md:hidden">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[17px] font-bold underline underline-offset-4 [&::-webkit-details-marker]:hidden">
                    What’s included
                    <Icon name="right" className="size-4" />
                  </summary>
                  <div className="mt-2"><Includes items={s.includes} /></div>
                </details>
              </li>
            )
          })}
        </ol>

        <div data-reveal className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <QuoteLink className="btn btn-primary">Get a free estimate</QuoteLink>
          <p className="text-[18px] text-muted">Something not listed? Trim, caulking, staining and small repairs too. Just ask.</p>
        </div>
      </div>
    </section>
  )
}
