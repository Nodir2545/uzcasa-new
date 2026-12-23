import { useId, useState } from 'react'
import type { Card } from './use-previews'

export const previewNote = 'AI preview - colors and details are approximate.'
export const previewLabel = 'AI preview - not a real photo'
const issues = {
  image: 'This preview couldn’t be opened. Try again or choose a different photo.',
  rejected: "We couldn't make a faithful preview of this photo. Try a straighter, brighter photo or simpler wishes, or send it to us.",
  'not-configured': 'Text us your photo.',
  limit: 'You’ve reached your preview limit. Our crew can help you choose a finish with your quote.',
  budget: 'We’ve used today’s preview budget. Text us your photo.',
  invalid: 'We couldn’t use this request. Try again or choose another photo.',
  provider: 'The image service couldn’t finish this design. Please try again.',
  busy: 'We couldn’t reach the preview service. Please try again.',
}

export function Compare({ original, aspectRatio, card }: { original: string; aspectRatio: number; card: Card }) {
  const [split, setSplit] = useState(50)
  const hint = useId()
  return <div>
    <div className="relative isolate max-h-[65svh] w-full overflow-hidden rounded-md bg-paper" style={{ aspectRatio }}>
      <img src={original} alt="Original before the changes" className="absolute inset-0 size-full object-contain" />
      <img src={card.image} alt={card.title + ' after the changes'} className="absolute inset-0 size-full object-contain"
        style={{ clipPath: 'inset(0 0 0 ' + split + '%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: split + '%' }}>
        <span className="absolute top-1/2 left-0 grid size-11 -translate-1/2 place-items-center rounded-full border-2 border-ink bg-uniform text-xl font-bold text-ink">↔</span>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-3 flex justify-between text-sm font-bold">
        <span className="rounded bg-card px-2 py-1 text-ink">Before</span><span className="rounded bg-forest px-2 py-1 text-white">After</span>
      </div>
      <input type="range" aria-label="Compare before and after" aria-describedby={hint} aria-valuetext={split + '% original photo'}
        min="0" max="100" value={split} onChange={event => setSplit(+event.target.value)}
        className="viz-compare absolute inset-0 m-0 h-full min-h-11 w-full cursor-ew-resize appearance-none bg-transparent" />
    </div>
    <p id={hint} className="mt-2 text-sm text-muted">Drag across the image or use the left and right arrow keys to compare.</p>
  </div>
}

export function Results({ cards, selected, working, mayRetry, choose, retry }: {
  cards: Card[]; selected: number | null; working: boolean; mayRetry: boolean
  choose: (index: number) => void; retry: (index: number) => void
}) {
  return <ul className="mt-3 grid gap-3 sm:grid-cols-2">
    {cards.map((card, index) => {
      const rejected = card.failure === 'rejected'
      const image = rejected ? card.request.image : card.image
      return <li key={index} className="min-w-0 rounded-md border border-line bg-card p-3">
        {image && <button type="button" onClick={() => choose(index)} aria-pressed={selected === index}
          aria-label={'Compare ' + card.title + (rejected ? ', original photo' : '')}
          className="block w-full overflow-hidden rounded border border-line text-left">
          <img alt="" src={image} className="h-24 w-full object-cover" />
          <span className="block px-2 py-1 text-base font-bold">{selected === index ? '✓ Viewing' : rejected ? 'View original' : 'Compare design'}</span>
        </button>}
        <h4 className="mt-2 font-bold">{card.title}</h4>
        {card.state === 'done' && <><p className="text-base">{card.sample ? 'Sample illustration' : previewLabel}</p>
          <p className="mt-1 text-sm text-muted">{card.sample ? 'Sample colors and details are approximate.' : previewNote}</p></>}
        {card.state === 'queued' && <p>Waiting for the previous design…</p>}
        {card.state === 'working' && <p>Making this preview…</p>}
        {card.state === 'canceled' && <p>Canceled.</p>}
        {card.failure && <p className="text-base">{issues[card.failure]}</p>}
        {card.failure && ['limit', 'budget', 'rejected', 'not-configured'].includes(card.failure) &&
          <a href="#quote" className="inline-flex min-h-11 items-center font-bold text-forest underline">Ask for a quote</a>}
        {(card.state === 'canceled' || (card.failure && ['busy', 'provider', 'invalid', 'image'].includes(card.failure))) &&
          (card.sample || mayRetry) && <button type="button" className="btn btn-secondary btn-sm mt-2" disabled={working} onClick={() => retry(index)}>Retry {card.title}</button>}
      </li>
    })}
  </ul>
}
