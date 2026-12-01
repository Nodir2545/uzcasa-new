import { Icon } from "@/components/site/icons"
import { business } from "@/lib/content"

export function Credentials() {
  const items = [
    { k: "Licensed", v: business.hicNumber ? `MA HIC #${business.hicNumber}` : "MA HIC · number on request" },
    { k: "Insured", v: "Fully insured crew" },
    { k: "Based in", v: `${business.city}, ${business.region}` },
  ]
  return (
    <section aria-label="Credentials" className="field-ink on-dark">
      <div className="wrap flex flex-col gap-4 pb-5 pt-8 lg:flex-row lg:items-center lg:justify-between">
        <ul data-reveal data-reveal-group className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:flex lg:gap-12">
          {items.map((i) => (
            <li key={i.k} className="flex items-start gap-2.5 last:col-span-2 sm:last:col-span-1">
              <Icon name="check" drawCheck className="mt-0.5 size-5 flex-none text-uniform" />
              <span className="leading-tight">
                <span className="label-text block !text-uniform">{i.k}</span>
                <span className="block text-[17px] font-semibold text-card">{i.v}</span>
              </span>
            </li>
          ))}
        </ul>
        {business.googleReviews && (
          <a href={business.googleReviews} target="_blank" rel="noopener" className="text-link text-[17px] font-bold text-card">
            <Icon name="star" className="size-5 fill-uniform text-uniform" />
            Read our Google reviews
          </a>
        )}
      </div>
    </section>
  )
}
