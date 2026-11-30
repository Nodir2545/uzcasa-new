import type { Metadata } from "next"

import { socialImage } from "@/lib/seo"

import { QuoteTicket } from "@/components/quote/quote-ticket"
import StudioLoader from "@/components/studio/studio-loader"

export const metadata: Metadata = {
  title: "3D color studio",
  description: "Turn a 3D two-story Greater Boston colonial and try paint colors on the siding, trim, front door and every room inside, then get a free estimate from UZCASA.",
  alternates: { canonical: "/studio" },
  openGraph: { url: "/studio", title: "3D color studio | UZCASA Painting & Maintenance", description: "Try paint colors on a 3D Greater Boston colonial, then get a free estimate from UZCASA.", images: [socialImage] },
}

export default function StudioPage() {
  return (
    <>
      <section className="field-paint field-yellow edge-roller pb-8 pt-10 md:pt-14">
        <div className="wrap">
          <h1 className="display max-w-[16ch] text-[clamp(42px,5.4vw,72px)]">Repaint a Watertown colonial</h1>
          <p className="mt-5 max-w-[56ch] text-[20px]">
            A two-story colonial like many around Greater Boston. Pick the outside or any of eleven rooms, then try colors on walls, trim, cabinets and floors.
          </p>
        </div>
      </section>
      <section className="field-primer py-12 md:py-16">
        <div className="wrap">
          <StudioLoader />
        </div>
      </section>
      <QuoteTicket source="studio" />
    </>
  )
}
