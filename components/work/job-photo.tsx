"use client"

import Image from "next/image"
import { useRef } from "react"

import { Icon } from "@/components/site/icons"

/** A job photo that opens full size in a native dialog (Escape or the close button dismisses it). */
export function JobPhoto({
  src,
  alt,
  width,
  height,
  sizes,
  priority,
  className = "",
}: {
  src: string
  alt: string
  width: number
  height: number
  sizes: string
  priority?: boolean
  className?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className={`group relative block w-full overflow-hidden rounded-[var(--radius-md)] border-2 border-ink bg-ink ${className}`}
        style={{ aspectRatio: `${width} / ${height}` }}
        aria-label={`View larger: ${alt}`}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover"
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
        />
        <span className="job-photo-tag pin__tag absolute bottom-3 right-3 hidden items-center gap-1.5 sm:inline-flex">
          <Icon name="camera" className="size-4" /> View larger
        </span>
      </button>
      <dialog
        ref={dialog}
        data-job-photo-dialog
        className="m-auto max-h-[92dvh] max-w-[min(96vw,1400px)] overflow-hidden rounded-[var(--radius-md)] border-2 border-ink bg-ink p-0 backdrop:bg-ink/80"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close() }}
        style={{ overscrollBehavior: "contain" }}
      >
        <div className="relative">
          <Image src={src} alt={alt} width={width} height={height} sizes="96vw" className="h-auto max-h-[92dvh] w-auto max-w-full object-contain" />
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-accent btn-sm absolute right-3 top-3" aria-label="Close photo">
            <Icon name="close" /> Close
          </button>
        </div>
      </dialog>
    </>
  )
}
