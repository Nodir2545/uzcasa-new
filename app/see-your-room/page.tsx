import type { Metadata } from "next"

import { socialImage } from "@/lib/seo"

import { QuoteTicket } from "@/components/quote/quote-ticket"
import { VisualizerLoader } from "@/components/visualizer/visualizer-loader"

export const metadata: Metadata = {
  title: "See your room finished",
  description: "Upload a photo of a room that needs work, describe what you want, and see it repaired and renovated in an AI preview from UZCASA, then send the look with your free estimate request.",
  alternates: { canonical: "/see-your-room" },
  openGraph: { url: "/see-your-room", title: "See your room finished | UZCASA Painting & Maintenance", description: "Upload a room photo and try colors before UZCASA starts work.", images: [socialImage] },
}

export default function SeeYourRoomPage() {
  return (
    <>
      <section className="field-paint field-forest edge-roller on-dark pb-8 pt-10 md:pt-14">
        <div className="wrap">
          <h1 className="display max-w-[16ch] text-[clamp(42px,5.4vw,72px)] text-white">See your room finished before we start</h1>
          <p className="mt-5 max-w-[56ch] text-[20px] text-white/85">
            Add a photo of a room that needs work, or the outside of your house, and tell us in your own words how you want it to look. See it repaired and renovated your way before we start. Every result is labeled as an AI preview.
          </p>
        </div>
      </section>
      <section className="field-primer py-12 md:py-16">
        <div className="wrap">
          <VisualizerLoader />
        </div>
      </section>
      <QuoteTicket source="see-your-room" />
    </>
  )
}
