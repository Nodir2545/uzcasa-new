'use client'

import { business } from '@/lib/content'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

function Skeleton() {
  return <section aria-label="Room visualizer loading" aria-busy="true"
    className="grid min-h-[38rem] items-start gap-5 lg:grid-cols-[minmax(19rem,1fr)_minmax(0,1.4fr)]">
    <div className="tint-label border-2 border-ink lg:col-start-1 lg:row-start-1">
      <p className="tint-label__head">Step 1 · Add a photo</p>
      <div className="grid gap-3 p-4 sm:p-6" aria-hidden="true">
        <div className="h-32 rounded-md border-2 border-dashed border-ink bg-paper" />
        <div className="h-11 w-2/3 rounded bg-paper" />
      </div>
    </div>
    <div className="tint-label border-2 border-ink lg:col-start-2 lg:row-start-1">
      <p className="tint-label__head">Room preview</p>
      <div className="grid gap-4 p-4 sm:p-6">
        <p className="text-base text-muted">Loading your photo tools…</p>
        <div className="aspect-[3/2] rounded-md bg-paper" />
      </div>
    </div>
  </section>
}

function LoadFailure() {
  return <div className="panel p-4">
    <p role="alert">The tool didn't load. Reload the page, or call <a className="text-link" href={business.phoneHref}>{business.phoneDisplay}</a>.</p>
    <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={() => window.location.reload()}>Reload</button>
  </div>
}

const Visualizer = dynamic(() => import('./visualizer').catch(() => LoadFailure), { ssr: false, loading: Skeleton })

export function VisualizerLoader() {
  const anchor = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') { setNear(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setNear(true); observer.disconnect() }
    }, { rootMargin: '400px' })
    observer.observe(anchor.current!)
    return () => observer.disconnect()
  }, [])
  return <div ref={anchor}>
    <noscript><p>Enable JavaScript to use the room visualizer, or call <a className="text-link" href={business.phoneHref}>{business.phoneDisplay}</a>.</p></noscript>
    {near ? <Visualizer /> : <Skeleton />}
  </div>
}

export default VisualizerLoader
