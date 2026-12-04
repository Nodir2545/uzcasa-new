import Image from "next/image"
import Link from "next/link"

import { Icon } from "@/components/site/icons"
import { business, services, towns } from "@/lib/content"

export function SiteFooter() {
  return (
    <footer className="field-paint field-forest paint-scroll on-dark pb-28 pt-16 md:pb-14">
      <span className="paint-roller" aria-hidden="true" />
      <div className="wrap grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]" data-reveal data-reveal-group>
        <div className="max-w-sm">
          <Image src="/brand/logo-round.png" alt="UZCASA Painting & Maintenance Service LLC" width={120} height={120} className="size-28 rounded-full" />
          <p className="mt-6 text-[17px] text-white/85">
            {business.legalName}. Painting, repairs and home maintenance from {business.city}, {business.region}.
          </p>
          <p className="mt-3 flex items-center gap-2 text-[16px] font-semibold text-white">
            <Icon name="shield" className="size-5 text-uniform" />
            Licensed (MA HIC) · Fully insured
          </p>
        </div>

        <div>
          <h2 className="label-text !text-uniform">Get in touch</h2>
          <ul className="mt-4 grid gap-3 text-[18px]">
            <li>
              <a href={business.phoneHref} className="text-link font-bold text-white">{business.phoneDisplay}</a>
              <span className="block text-[15px] text-white/75">Call or text, same number</span>
            </li>
            <li><a href={`mailto:${business.email}`} className="text-link break-all text-white">{business.email}</a></li>
            <li className="text-white/85">{business.city}, {business.region}</li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
            <li><a className="btn btn-secondary-light btn-sm" href={business.social.instagram} target="_blank" rel="noopener">Instagram</a></li>
            <li><a className="btn btn-secondary-light btn-sm" href={business.social.facebook} target="_blank" rel="noopener">Facebook</a></li>
            <li><a className="btn btn-secondary-light btn-sm" href={business.social.tiktok} target="_blank" rel="noopener">TikTok</a></li>
          </ul>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-1">
          <div>
            <h2 className="label-text !text-uniform">Services</h2>
            <ul className="mt-3 grid text-[17px] text-white/90">
              {services.map((s) => (
                <li key={s.id}><Link href="/#services" className="inline-flex min-h-11 items-center text-white/90 underline decoration-white/40 underline-offset-4 hover:decoration-white">{s.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="label-text !text-uniform">Serving</h2>
            <p className="mt-4 text-[16px] text-white/85">{towns.join(", ")} and nearby Greater Boston towns.</p>
          </div>
        </div>
      </div>
      <div className="wrap mt-14 flex flex-col gap-3 border-t border-white/20 pt-6 text-[16px] text-white/75 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {business.legalName}</p>
        <p className="flex flex-wrap gap-x-5">
          <Link href="/our-work" className="inline-flex min-h-11 items-center text-white/85">Our work</Link>
          <Link href="/see-your-room" className="inline-flex min-h-11 items-center text-white/85">See your room</Link>
          <Link href="/design-your-room" className="inline-flex min-h-11 items-center text-white/85">Design your room</Link>
          <Link href="/studio" className="inline-flex min-h-11 items-center text-white/85">3D studio</Link>
        </p>
      </div>
    </footer>
  )
}
