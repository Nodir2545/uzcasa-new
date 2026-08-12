"use client"

import { useCallback, useRef, useState } from "react"
import { MoveHorizontal } from "lucide-react"

type Props = {
  before: string
  after: string
  alt: string
  className?: string
  rounded?: string
  aspectClassName?: string
  loading?: "eager" | "lazy"
  onInteractionStart?: () => void
  onInteractionEnd?: () => void
}

export function BeforeAfter({
  before,
  after,
  alt,
  className = "",
  rounded = "rounded-2xl",
  aspectClassName = "aspect-[4/3]",
  loading = "lazy",
  onInteractionStart,
  onInteractionEnd,
}: Props) {
  const [position, setPosition] = useState(50)
  const ref = useRef<HTMLDivElement>(null)

  const update = useCallback((clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPosition(Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100)))
  }, [])

  const handlePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.buttons === 1 || event.pointerType === "touch") update(event.clientX)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    setPosition((current) => Math.min(96, Math.max(4, current + (event.key === "ArrowRight" ? 4 : -4))))
  }

  return (
    <div
      ref={ref}
      className={`group relative w-full touch-pan-y select-none overflow-hidden bg-[#d9cbbd] ${aspectClassName} ${rounded} ${className}`}
      onPointerDown={(event) => {
        onInteractionStart?.()
        event.currentTarget.setPointerCapture(event.pointerId)
        update(event.clientX)
      }}
      onPointerMove={handlePointer}
      onPointerUp={() => onInteractionEnd?.()}
      onPointerCancel={() => onInteractionEnd?.()}
      onLostPointerCapture={() => onInteractionEnd?.()}
      role="group"
      aria-label={`Before and after comparison for ${alt}`}
    >
      <img
        src={after}
        alt={`${alt}, after completion`}
        width={1200}
        height={800}
        loading={loading}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${position}%` }} aria-hidden="true">
        <img
          src={before}
          alt=""
          width={1200}
          height={800}
          loading={loading}
          decoding="async"
          className="absolute inset-0 h-full max-w-none object-cover"
          style={{ width: ref.current?.offsetWidth ?? "100%" }}
          draggable={false}
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#30261f]/82 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]">Before</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#fffdf8]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30261f] backdrop-blur-sm sm:right-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]">After</span>

      <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white shadow-[0_0_0_1px_rgba(48,38,31,0.12)]" style={{ left: `${position}%` }}>
        <button
          type="button"
          aria-label="Adjust before and after comparison. Use left and right arrow keys."
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(position)}
          role="slider"
          onKeyDown={handleKeyDown}
          className="pointer-events-auto absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-4 border-white bg-[#235b57] text-white shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#b85f42] active:scale-95"
        >
          <MoveHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
