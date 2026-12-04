import type { Metadata } from "next"

import { socialImage } from "@/lib/seo"

import { RoomDesigner } from "@/components/designer/room-designer"
import { QuoteTicket } from "@/components/quote/quote-ticket"

export const metadata: Metadata = {
  title: "Design your room yourself",
  description: "Walk through 14 rooms of a Boston-area home in 3D. Pick paint, wallpaper, panels or tile for each wall, the flooring, ceiling, door, window, curtains and furniture, then send your design with your free estimate request.",
  alternates: { canonical: "/design-your-room" },
  openGraph: { url: "/design-your-room", title: "Design your room yourself | UZCASA Painting & Maintenance", description: "Design 14 rooms in 3D, then get a free estimate from UZCASA.", images: [socialImage] },
}

export default function DesignYourRoomPage() {
  return (
    <>
      <section className="field-paint field-yellow edge-roller pb-8 pt-10 md:pt-14">
        <div className="wrap">
          <h1 className="display max-w-[16ch] text-[clamp(42px,5.4vw,72px)]">Design your room yourself</h1>
          <p className="mt-5 max-w-[60ch] text-[20px]">
            Walk through 14 rooms of a Boston-area home in 3D. Choose every finish on its own: paint, wallpaper, panels or tile for each wall, the flooring, ceiling, door, window and curtains, and swap or recolor the furniture. Then view it in 360° and send it with your free estimate.
          </p>
        </div>
      </section>
      <section className="py-10 md:py-14" style={{ background: "#132b26" }} aria-label="Room designer">
        <div className="wrap">
          <RoomDesigner />
        </div>
      </section>
      <QuoteTicket source="designer" />
    </>
  )
}
