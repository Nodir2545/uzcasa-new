import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { business } from '@/lib/content'
import { swatches } from '@/lib/visualizer/colors'
import { loadImage, scaledCanvas } from '@/lib/visualizer/image'
import type { PaintCommand, PaintFrame, Point } from '@/lib/visualizer/paint'
import ExportActions from './export-actions'

type Tool = 'Fill' | 'Brush' | 'Erase'

export default function QuickColorTest({ src, sample, getWorker }: { src: string; sample: boolean; getWorker: () => Worker }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const port = useRef<MessagePort | null>(null)
  const queue = useRef<PaintCommand[]>([])
  const working = useRef(true)
  const [pending, setPending] = useState(true)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [failed, setFailed] = useState(false)
  const [used, setUsed] = useState<number[]>([])
  const [canUndo, setCanUndo] = useState(false)
  const [selected, setSelected] = useState(8)
  const [mode, setMode] = useState<Tool>('Fill')
  const [tolerance, setTolerance] = useState(22)
  const [radius, setRadius] = useState(26)
  const [cursor, setCursor] = useState<Point | null>(null)
  const drag = useRef<{ pointer: number; last: Point } | null>(null)
  const help = useId()
  const canvasLabel = useId()

  function pump() {
    const command = queue.current.shift()
    working.current = !!command
    setPending(!!command)
    if (command) port.current?.postMessage(command)
  }

  useEffect(() => {
    let live = true
    let painter: Worker | undefined
    const target = canvas.current!
    const fail = () => {
      if (!live) return
      setFailed(true)
      queue.current = []
      port.current?.close()
      port.current = null
    }

    async function open() {
      const image = await loadImage(src)
      if (!live) return
      const scaled = scaledCanvas(image, 1024)
      target.width = scaled.width
      target.height = scaled.height
      const ctx = target.getContext('2d')!
      ctx.drawImage(scaled, 0, 0)
      const pixels = scaled.getContext('2d')!.getImageData(0, 0, scaled.width, scaled.height)
      painter = getWorker()
      const channel = new MessageChannel()
      port.current = channel.port1
      painter.postMessage(channel.port2, [channel.port2])
      working.current = true
      painter.addEventListener('error', fail)
      channel.port1.onmessageerror = fail
      channel.port1.onmessage = ({ data }: MessageEvent<PaintFrame>) => {
        if (!live) return
        ctx.putImageData(data.image, 0, 0)
        setSize(current => current.width === target.width && current.height === target.height ? current : { width: target.width, height: target.height })
        setUsed(data.used)
        setCanUndo(data.canUndo)
        pump()
      }
      channel.port1.postMessage({ kind: 'init', image: pixels } satisfies PaintCommand, [pixels.data.buffer])
    }
    void open().catch(fail)
    return () => {
      live = false
      painter?.removeEventListener('error', fail)
      painter?.postMessage(null)
      port.current?.close()
      port.current = null
      queue.current = []
    }
  }, [src, getWorker])

  function enqueue(command: PaintCommand) {
    if (!port.current || !size.width) return
    const tail = queue.current.at(-1)
    if (command.kind === 'stroke' && !command.start && tail?.kind === 'stroke' &&
        tail.color === command.color && tail.radius === command.radius) {
      tail.points.push(...command.points.slice(1))
    } else {
      queue.current.push(command)
    }
    if (!working.current) pump()
  }

  function clamp(point: Point): Point {
    return {
      x: Math.max(0, Math.min(size.width - 1, Math.round(point.x))),
      y: Math.max(0, Math.min(size.height - 1, Math.round(point.y))),
    }
  }
  function pointAt(event: PointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect()
    return clamp({ x: (event.clientX - rect.left) * size.width / rect.width, y: (event.clientY - rect.top) * size.height / rect.height })
  }
  function mark(point: Point, previous?: Point) {
    if (mode === 'Fill') enqueue({ kind: 'fill', point, color: selected + 1, tolerance })
    else enqueue({
      kind: 'stroke', points: previous ? [previous, point] : [point], start: !previous,
      color: mode === 'Erase' ? 0 : selected + 1,
      radius: radius * size.width / canvas.current!.getBoundingClientRect().width,
    })
  }
  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || !event.isPrimary || !size.width) return
    setCursor(null)
    const point = pointAt(event)
    mark(point)
    if (mode !== 'Fill') {
      drag.current = { last: point, pointer: event.pointerId }
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    const point = pointAt(event)
    mark(point, drag.current.last)
    drag.current.last = point
  }
  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!size.width) return
    const point = cursor ?? clamp({ x: size.width / 2, y: size.height / 2 })
    const step = event.shiftKey ? 1 : Math.max(1, Math.round(Math.min(size.width, size.height) / 40))
    const moves: Record<string, Point> = {
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
    }
    if (moves[event.key]) {
      event.preventDefault()
      setCursor(clamp({ x: point.x + moves[event.key].x, y: point.y + moves[event.key].y }))
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      setCursor(point)
      mark(point)
    }
  }

  return <section aria-label="Instant color test" className="grid gap-4">
    {failed ? <p role="alert">The color test couldn’t open on this device. <a className="text-link" href={business.smsHref}>Text us your photo</a>.</p> :
      <div className="grid place-items-center overflow-hidden rounded-md bg-paper">
        <div className="relative max-w-full">
          <canvas ref={canvas} className="block max-h-[65svh] max-w-full cursor-crosshair touch-none object-contain" tabIndex={0}
            role="application" aria-labelledby={canvasLabel} aria-describedby={help}
            onFocus={() => size.width && setCursor(clamp({ x: size.width / 2, y: size.height / 2 }))}
            onBlur={() => setCursor(null)} onKeyDown={keyboard} onPointerDown={start} onPointerMove={move}
            onPointerUp={() => { drag.current = null }} onLostPointerCapture={() => { drag.current = null }}
            onPointerCancel={() => { drag.current = null }} />
          {cursor && size.width > 0 && <span aria-hidden="true" className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white ring-2 ring-ink"
            style={{ left: (cursor.x + 0.5) / size.width * 100 + '%', top: (cursor.y + 0.5) / size.height * 100 + '%' }} />}
        </div>
      </div>}
    <div className="grid gap-3">
      <h3 className="display text-3xl" id={canvasLabel}>Instant color test</h3>
      <p className="text-base text-muted" id={help}>Pick a color, then tap a wall to fill it. Use the brush for small areas. On a keyboard, move with the arrow keys and press Space to paint.</p>
      <fieldset disabled={failed || !size.width}>
        <legend className="mb-2 font-bold">Paint color · {swatches[selected][0]}</legend>
        <div className="flex flex-wrap gap-2">
          {swatches.map(([name, hex], i) => <button key={hex} type="button" className="swatch grid place-items-center"
            style={{ backgroundColor: hex }} aria-label={name} title={name} aria-pressed={i === selected} onClick={() => setSelected(i)}>
            {i === selected && <span aria-hidden="true" className="rounded-full bg-ink px-1 text-xs font-bold text-white">✓</span>}
          </button>)}
        </div>
      </fieldset>
      <fieldset disabled={failed || !size.width}>
        <legend className="mb-2 font-bold">Painting tool</legend>
        <div className="flex flex-wrap gap-2">{(['Fill', 'Brush', 'Erase'] as const).map(tool =>
          <button type="button" key={tool} className="chip" aria-pressed={mode === tool} onClick={() => setMode(tool)}>{tool}</button>)}</div>
      </fieldset>
      {mode === 'Fill'
        ? <label className="field"><span>Edge sensitivity · {tolerance}</span><input className="h-11 w-full accent-forest" type="range" min="6" max="60" value={tolerance} onChange={e => setTolerance(+e.target.value)} /></label>
        : <label className="field"><span>Brush size · {radius}</span><input className="h-11 w-full accent-forest" type="range" min="6" max="80" value={radius} onChange={e => setRadius(+e.target.value)} /></label>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-sm btn-secondary" disabled={!canUndo || pending || failed} onClick={() => enqueue({ kind: 'undo' })}>Undo</button>
        <button type="button" className="btn btn-sm btn-secondary" disabled={!used.length || pending || failed} onClick={() => enqueue({ kind: 'clear' })}>Clear paint</button>
      </div>
      <p className="font-bold">Painted areas</p>
      <div role="status" className="text-base text-muted">{!used.length ? 'No paint applied yet.' :
        <ul className="flex flex-wrap gap-2">{used.map(id => <li key={id}><button type="button" className="chip"
          aria-label={'Remove ' + swatches[id - 1][0] + ' paint'} onClick={() => enqueue({ kind: 'remove', color: id })}>
          <span className="size-4 rounded-full border border-line" style={{ background: swatches[id - 1][1] }} />{swatches[id - 1][0]} ×</button></li>)}</ul>}</div>
      {!!used.length && !failed && <ExportActions disabled={pending} getSource={() => canvas.current!.toDataURL('image/png')}
        label={(sample ? 'Sample room' : 'My photo') + ' · ' + used.map(id => swatches[id - 1][0]).join(', ')} note="Color test · colors are approximate" />}
    </div>
  </section>
}
