import Image from "next/image"
import Link from "next/link"

import designerPoster from "@/components/designer/designer-poster.webp"
import studioPoster from "@/components/studio/exterior-poster.webp"

const cardClass =
  "group tint-label flex flex-col no-underline transition-[transform,box-shadow] duration-200 ease-[var(--ease-out)] hover:-translate-y-1 hover:shadow-[0_2px_3px_rgb(0_0_0/0.12),0_36px_60px_-20px_rgb(0_0_0/0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"

export function TryIt() {
  return (
    <section id="see-it-first" aria-labelledby="try-title" className="field-paint field-forest edge-roller paint-scroll on-dark py-20 md:py-28">
      <span className="paint-roller" aria-hidden="true" />
      <div className="wrap">
        <h2 id="try-title" className="display max-w-[18ch] text-[clamp(38px,4.8vw,64px)] text-white">See your colors before we start</h2>
        <p className="mt-5 max-w-[50ch] text-[19px] text-white/85">
          Three free tools to help you choose colors and finishes. Bring what you pick to your free estimate.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3" data-reveal data-reveal-group>
          <Link href="/see-your-room" className={cardClass}>
            <div className="tint-label__head"><span>AI preview</span></div>
            <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink">
              <Image src="/images/tools/sample-room-unfinished.jpg" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              <span className="pin__tag absolute left-3 top-3">Sample room, before</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h3 className="display text-[34px] text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">See your own room finished</h3>
              <p className="text-[18px] text-muted">Upload a room photo and try paint colors on it right away. When AI previews are switched on, see it repaired and repainted in about 20 to 40 seconds, always labeled as AI.</p>
              <span className="btn btn-primary mt-auto self-start">Upload a room photo</span>
            </div>
          </Link>

          <Link href="/design-your-room" className={cardClass}>
            <div className="tint-label__head"><span>Room designer</span><span>14 rooms</span></div>
            <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink bg-[#132b26]">
              <Image src={designerPoster} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" />
              <span className="pin__tag absolute left-3 top-3">3D room</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h3 className="display text-[34px] text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">Design your room yourself</h3>
              <p className="text-[18px] text-muted">Pick paint, wallpaper, panels or tile for each wall, then the floor, ceiling, door, curtains and furniture. Look around in 360°.</p>
              <span className="btn btn-primary mt-auto self-start">Design my room</span>
            </div>
          </Link>

          <Link href="/studio" className={cardClass}>
            <div className="tint-label__head"><span>3D studio</span><span>11 rooms</span></div>
            <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink bg-[linear-gradient(180deg,#d6e4ee,#eef1ee)]">
              <Image src={studioPoster} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-[50%_60%]" />
              <span className="pin__tag absolute left-3 top-3">3D model</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h3 className="display text-[34px] text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">Repaint a Watertown colonial</h3>
              <p className="text-[18px] text-muted">Turn a 3D two-story house and try colors on the siding, trim, door and every room inside.</p>
              <span className="btn btn-secondary mt-auto self-start">Open the 3D studio</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
