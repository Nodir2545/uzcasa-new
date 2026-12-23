import { useCallback, useEffect, useRef, useState } from 'react'
import { getVisualizeStatus, requestVisualization, type VisualizeRequest, type VisualizeResult, type VisualizeStatus } from '@/lib/client/visualize-client'
import { loadImage } from '@/lib/visualizer/image'
import { sampleRoom } from '@/lib/visualizer/sample-room'
import { verificationToken } from '@/lib/visualizer/verification'

type Failure = Extract<VisualizeResult, { ok: false }>['code']
export type Plan = {
  title: string; request: VisualizeRequest; sample: boolean
  /** Everything the visitor asked for up to this design, oldest first. */
  asked?: string[]
}
export type Card = Plan & {
  state: 'queued' | 'working' | 'done' | 'failed' | 'canceled'
  label?: string
  image?: string
  failure?: Failure | 'image'
}
const unavailable = { ready: false, remaining: 0, limit: 0 }

export function usePreviews() {
  const [status, setStatus] = useState<VisualizeStatus | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(0)
  const active = useRef<AbortController | null>(null)
  const challenge = useRef<HTMLDivElement>(null)
  const checking = useRef<AbortController | null>(null)

  const refreshStatus = useCallback(async () => {
    checking.current?.abort()
    const controller = new AbortController()
    checking.current = controller
    const value = await getVisualizeStatus(controller.signal)
    if (!controller.signal.aborted) setStatus(value)
  }, [])

  useEffect(() => {
    void refreshStatus()
    return () => { checking.current?.abort(); active.current?.abort() }
  }, [refreshStatus])

  function cancel() {
    active.current?.abort()
    active.current = null
    setRunning(false)
    setCards(current => current.map(card =>
      card.state === 'working' || card.state === 'queued' ? { ...card, state: 'canceled' } : card))
  }
  function reset() {
    cancel()
    setCards([])
    setSelected(null)
  }

  async function generate(plans: Plan[], { retryIndex, append = false }: { retryIndex?: number; append?: boolean } = {}) {
    if (active.current || !plans.length) return
    const controller = new AbortController()
    const { signal } = controller
    active.current = controller
    if (!plans[0].sample) checking.current?.abort()
    setRunning(true)
    const update = (index: number, change: Partial<Card>) =>
      setCards(current => current.map((card, i) => i === index ? { ...card, ...change } : card))
    // A follow-up change keeps the earlier designs next to the new one.
    const first = append ? cards.length : 0
    if (append) {
      setCards(current => [...current, ...plans.map(plan => ({ ...plan, state: 'queued' as const }))])
    } else if (retryIndex === undefined) {
      setSelected(null)
      setCards(plans.map(plan => ({ ...plan, state: 'queued' })))
    }

    let terminal: Failure | undefined
    for (const [offset, plan] of plans.entries()) {
      const index = retryIndex ?? first + offset
      if (signal.aborted) return
      if (terminal) {
        update(index, { state: 'failed', failure: terminal })
        continue
      }
      update(index, { state: 'working', failure: undefined })
      try {
        let image: string
        let label: string | undefined
        if (plan.sample) {
          // Give the UI a turn to show progress before drawing the requested variant.
          await new Promise(resolve => setTimeout(resolve, 0))
          if (signal.aborted) return
          image = sampleRoom(plan.request.palette, plan.request.customHex)
        } else {
          const sitekey = status?.turnstileSiteKey
          const token = sitekey && challenge.current ? await verificationToken(sitekey, challenge.current, signal) : undefined
          if (signal.aborted) return
          const result = await requestVisualization({ ...plan.request, turnstileToken: token }, signal)
          if (signal.aborted) return
          if (!result.ok) {
            update(index, { state: 'failed', failure: result.code })
            if (['not-configured', 'limit', 'budget'].includes(result.code)) terminal = result.code
            if (result.code === 'not-configured') setStatus(unavailable)
            if (result.code === 'limit' || result.code === 'budget') setStatus(s => s && { ...s, remaining: 0 })
            if (result.code === 'rejected') setSelected(current => current ?? index)
            continue
          }
          image = result.image
          label = result.label || 'AI preview · ' + plan.title
          setStatus(s => s && { ...s, remaining: Math.max(0, s.remaining - 1) })
        }
        try {
          await loadImage(image)
        } catch {
          if (!signal.aborted) update(index, { state: 'failed', failure: 'image' })
          continue
        }
        if (signal.aborted) return
        update(index, { state: 'done', image, label })
        setSelected(current => current === null || append || current === retryIndex ? index : current)
      } catch {
        if (signal.aborted) return
        update(index, { state: 'failed', failure: plan.sample ? 'image' : 'busy' })
      }
    }
    if (signal.aborted) return
    active.current = null
    setRunning(false)
    setCompleted(count => count + 1)
    if (!plans[0].sample && !terminal) void refreshStatus()
  }
  return { status, refreshStatus, cards, selected, setSelected, running, completed, challenge, generate, cancel, reset }
}
