'use client'

import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from 'react'
import { business } from '@/lib/content'
import type { EditMode, PaletteId, RoomKind, VisualizeRequest } from '@/lib/client/visualize-client'
import { colorName, palettes } from '@/lib/visualizer/colors'
import { loadImage, preparePhoto, prepareStamp } from '@/lib/visualizer/image'
import { createPaintWorker } from '@/lib/visualizer/paint'
import { sampleRoom } from '@/lib/visualizer/sample-room'
import QuickColorTest from './quick-color-test'
import ExportActions from './export-actions'
import { Compare, previewLabel, previewNote, Results } from './results'
import { usePreviews, type Plan } from './use-previews'
import { WishesField } from './wishes'
import './visualizer.css'

const rooms: Record<RoomKind, string> = { room: 'Room', kitchen: 'Kitchen', bathroom: 'Bathroom', exterior: 'Outside of the house' }
const modes: Record<EditMode, string> = { redesign: 'Renovate it my way', finish: 'Repair and repaint', empty: 'Empty the room', stage: 'Add furniture' }
const heading = 'display text-3xl text-ink'
const note = 'text-base text-muted'

type Source = { kind: 'sample' | 'upload'; image: string } & (
  | { ready: false; aspectRatio?: undefined }
  | { ready: true; aspectRatio: number }
)
type StageStyle = NonNullable<VisualizeRequest['stageStyle']>

export default function Visualizer() {
  const previews = usePreviews()
  const { status, cards, selected, running } = previews
  const [example, setExample] = useState('')
  const [source, setSource] = useState<Source | null>(null)
  const [uploadError, setUploadError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [room, setRoom] = useState<RoomKind>('room')
  const [mode, setMode] = useState<EditMode>('redesign')
  const [wishes, setWishes] = useState('')
  const [change, setChange] = useState('')
  const [picked, setPicked] = useState<PaletteId[]>(['bright'])
  const [custom, setCustom] = useState('#a9b49a')
  const [cabinets, setCabinets] = useState(false)
  const [cabinetColor, setCabinetColor] = useState('#fbfaf5')
  const [style, setStyle] = useState<StageStyle>('modern')
  const [view, setView] = useState<'auto' | 'photo' | 'paint'>('auto')
  const [paintOpened, setPaintOpened] = useState(false)
  const tool = useRef<HTMLElement>(null)
  const stageHeading = useRef<HTMLHeadingElement>(null)
  const resultsHeading = useRef<HTMLHeadingElement>(null)
  const objectUrl = useRef('')
  const uploadId = useRef(0)
  const painter = useRef<Worker | null>(null)
  const getWorker = useCallback(() => {
    if (!painter.current) {
      const worker = createPaintWorker()
      worker.onerror = event => {
        event.preventDefault()
        worker.terminate()
        if (painter.current === worker) painter.current = null
      }
      painter.current = worker
    }
    return painter.current
  }, [])
  const fileId = useId()
  const sample = source?.kind === 'sample'
  const offline = status?.ready === false && !status.error
  const active = selected === null ? undefined : cards[selected]
  const painting = !!source?.ready && (view === 'paint' || (view === 'auto' && offline && !sample && !active))
  const canDesign = sample || status?.ready
  const mayRetry = !!status?.ready && status.remaining > 0
  const wished = wishes.trim().length >= 3
  const selectedCount = mode === 'finish' ? picked.length : mode === 'redesign' ? Number(wished) : 1
  const overQuota = !sample && !!status?.ready && selectedCount > status.remaining
  const original = source?.image || example

  useEffect(() => {
    // The loader mounts this component only as the section approaches the viewport.
    try {
      if (!document.createElement('canvas').getContext('2d')) throw new Error('Canvas unavailable')
      setExample(sampleRoom())
    } catch {
      setUploadError('This device couldn’t draw the sample room. You can text us your photo.')
    }
    // Fetch the local worker and stamp while connected. Keep the worker alive across photos.
    try { getWorker() } catch { /* A device without workers can still use the other tools. */ }
    void prepareStamp().catch(() => {})
    return () => {
      uploadId.current++
      painter.current?.terminate()
      painter.current = null
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    }
  }, [getWorker])
  useEffect(() => {
    const focus = document.activeElement
    if (previews.completed && (focus === document.body || tool.current?.contains(focus))) {
      resultsHeading.current?.focus()
    }
  }, [previews.completed])
  const serviceStopped = cards.some(card => card.failure === 'not-configured')
  useEffect(() => {
    if (serviceStopped) setView('paint')
  }, [serviceStopped])
  useEffect(() => {
    if (painting) setPaintOpened(true)
  }, [painting])

  function resetSource() {
    uploadId.current++
    previews.reset()
    setChange('')
    setUploadError('')
    setView('auto')
    setPaintOpened(false)
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = ''
  }
  async function upload(file: File) {
    if (file.type && !file.type.startsWith('image/')) {
      setUploadError('Please choose a photo, such as a JPEG or PNG.')
      return
    }
    // The sample only shows paint colors, so a real photo starts with the visitor's own wishes.
    if (sample) setMode('redesign')
    resetSource()
    const id = uploadId.current
    let url: string | undefined
    try {
      url = URL.createObjectURL(file)
      objectUrl.current = url
      setSource({ kind: 'upload', image: url, ready: false })
      const image = await preparePhoto(file, url)
      if (uploadId.current !== id) return
      const decoded = await loadImage(image)
      if (uploadId.current === id) {
        setSource({ kind: 'upload', image, ready: true, aspectRatio: decoded.naturalWidth / decoded.naturalHeight })
      }
    } catch {
      if (uploadId.current === id) {
        setSource(null)
        setUploadError('This photo couldn’t be opened. Try saving it as a JPEG or PNG, or text it to us.')
      }
    } finally {
      if (url && uploadId.current === id) { URL.revokeObjectURL(url); objectUrl.current = '' }
    }
  }
  function drop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void upload(file)
  }

  function trySample(paint = false) {
    resetSource()
    if (!example) {
      setSource(null)
      setUploadError('This device couldn’t draw the sample room. You can text us your photo.')
      return
    }
    const image = example
    setRoom('room')
    setMode('finish')
    setCabinets(false)
    setSource({ kind: 'sample', image, ready: true, aspectRatio: 3 / 2 })
    if (paint) {
      setView('paint')
      stageHeading.current?.focus()
    } else {
      const choices = picked.length ? picked : ['bright' as const]
      if (!picked.length) setPicked(choices)
      void previews.generate(choices.map(palette => ({
        sample: true, title: palettes[palette].name,
        request: { image, room: 'room', mode: 'finish', palette, customHex: palette === 'custom' ? custom : undefined },
      })))
    }
  }
  function generate() {
    if (!source?.ready || !canDesign || !selectedCount || overQuota) return
    const base = { image: source.image, room, mode }
    let plans: Plan[]
    if (mode === 'finish') {
      plans = picked.map(palette => {
        const request: VisualizeRequest = { ...base, palette, work: ['repair', 'paint', 'clean'] }
        if (palette === 'custom') { request.customHex = custom; request.customName = colorName(custom) }
        if (cabinets && room !== 'exterior' && !sample) {
          request.work!.push('cabinets')
          request.cabinetHex = cabinetColor
          request.cabinetName = colorName(cabinetColor)
        }
        return { request, title: palette === 'custom' ? 'My color · ' + colorName(custom) : palettes[palette].name, sample }
      })
    } else if (mode === 'redesign') {
      plans = [{ sample: false, title: 'Your renovation', asked: [wishes.trim()], request: { ...base, wishes: wishes.trim() } }]
    } else {
      plans = [{ sample: false, title: mode === 'stage' ? 'Staged · ' + style : 'Empty room',
        request: mode === 'stage' ? { ...base, stageStyle: style } : base }]
    }
    setView('photo')
    void previews.generate(plans)
  }
  function changeDesign() {
    if (!active?.image || sample || change.trim().length < 3 || running || !mayRetry) return
    const plan: Plan = { sample: false, title: 'Change ' + cards.length, asked: [...(active.asked ?? []), change.trim()], request: { image: active.image, room, mode: 'redesign', wishes: change.trim() } }
    setChange('')
    setView('photo')
    void previews.generate([plan], { append: true })
  }
  function chooseCard(index: number) {
    previews.setSelected(index)
    setView('photo')
    stageHeading.current?.focus()
  }
  function togglePaint() {
    if (!source) { trySample(true); return }
    setView(painting ? 'photo' : 'paint')
  }

  const inProgress = cards.findIndex(card => card.state === 'working')
  const activeMode = cards[inProgress]?.request.mode ?? mode
  const readyCount = cards.filter(card => card.state === 'done').length
  const progress = running
    ? sample ? 'Drawing the sample design…' : (activeMode === 'redesign' ? 'Renovating your room the way you described' : activeMode === 'finish' ? 'Repairing and painting' : activeMode === 'stage' ? 'Staging your room' : 'Removing furniture') +
      (activeMode === 'redesign' ? '… this can take a minute or two. Design ' : '… usually 20–40 seconds per design. Design ') + (Math.max(0, inProgress) + 1) + ' of ' + cards.length + '.'
    : source && !source.ready ? 'Preparing your photo…' : cards.length ? readyCount + (readyCount === 1 ? ' design ready.' : ' designs ready.') : ''

  return <section ref={tool} aria-label="Room visualizer" className="viz-tool grid min-h-[38rem] items-start gap-5 font-body text-ink lg:grid-cols-[minmax(19rem,1fr)_minmax(0,1.4fr)] lg:grid-rows-[auto_1fr]"
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault() }} onDrop={drop}>
    <section className="tint-label min-w-0 border-2 border-ink lg:col-start-1 lg:row-start-1">
      <h2 className="tint-label__head">Step 1 · Add a photo</h2>
      <div className="p-4 sm:p-6">
        <div className={'grid justify-items-center gap-2 rounded-md border-2 border-dashed px-3 py-5 text-center ' +
          (dragging ? 'border-forest bg-uniform' : 'border-ink bg-paper')}
          onDragOver={e => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={() => setDragging(false)}>
          <label htmlFor={fileId} className="btn btn-primary relative text-center">
            Take or choose a photo
            <input id={fileId} type="file" accept="image/*" className="absolute inset-0 size-full cursor-pointer opacity-0"
              onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void upload(file) }} />
          </label>
          <span className={note}>Or drop your photo here</span>
        </div>
        <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => trySample()}>Try the sample room</button>
        {uploadError && <p role="alert" className="mt-2 text-base text-danger">{uploadError} <a className="text-link" href={business.smsHref}>Text the crew</a></p>}
      </div>
      {status?.error && <aside className="border-t-2 border-ink p-4 sm:px-6">
        <p role="status">We couldn’t check preview availability.</p>
        <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={() => void previews.refreshStatus()}>Try again</button>
      </aside>}
      {status && !status.ready && <aside className="border-t-2 border-ink p-4 sm:px-6">
        <h3 className={heading}>Our crew will plan it with you</h3>
        <p className="mt-2 text-[17px] text-muted">AI previews are resting right now. Add your photo, write what you want, and send both with a free quote request. You can also try paint colors on your photo with the instant color test.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={business.smsHref} className="btn btn-primary btn-sm">Text the crew</a>
          <a href={business.phoneHref} className="btn btn-secondary btn-sm">Call {business.phoneDisplay}</a>
        </div>
      </aside>}
    </section>

    <section className="tint-label min-w-0 border-2 border-ink lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-2">
      <header className="tint-label__head">
        <h2 tabIndex={-1} ref={stageHeading}>Room preview</h2>
      </header>
      <div className="grid gap-4 p-4 sm:p-6">
        <p className="label-text">{painting ? 'Instant color test' : !source || sample ? 'Sample illustration' : active?.image ? 'AI design' : 'Your original photo'}</p>
        <button type="button" className="btn btn-secondary btn-sm justify-self-start" disabled={!!source && !source.ready} aria-pressed={painting}
          onClick={togglePaint}>{painting ? active?.image ? 'Back to design' : 'View original photo' : 'Try the instant color test'}</button>
        <div hidden={painting}>
          {source?.ready && active?.image
            ? <Compare key={active.image} original={source.image} aspectRatio={source.aspectRatio} card={active} />
            : original ? <img src={original} alt={sample || !source ? 'Unfinished room with taped drywall seams, primer patches and a stepladder on a drop cloth.' : 'Your original uploaded photo'}
                style={{ aspectRatio: source ? source.aspectRatio : 3 / 2 }}
                className="block max-h-[65svh] w-full rounded-md bg-paper object-contain" />
              : <div className="aspect-[3/2] rounded-md bg-paper" />}
          <div className="mt-4 grid gap-2">
            <h3 className={heading}>{active?.image ? active.title : sample || !source ? 'The unfinished room' : 'Your photo'}</h3>
            {active?.image && source ? <>
              <p className={note}>{sample ? 'Drawn sample · colors are approximate.' : previewLabel}</p>
              <ExportActions key={active.image} getSource={() => active.image!}
                message={active.asked && ('What I asked the AI preview for: ' + active.asked.join('. Then: ')).slice(0, 1800)}
                label={active.label ?? 'Sample illustration · ' + active.title} note={sample ? 'Sample illustration · colors are approximate' : previewNote} />
              {!sample && active.state === 'done' && status?.ready && <form className="mt-2 grid gap-2 rounded-md border-2 border-ink bg-paper p-4"
                onSubmit={event => { event.preventDefault(); changeDesign() }}>
                <label className="field"><span>Want something different? Tell the AI what to change</span>
                  <input className="input" maxLength={300} value={change} disabled={running || !mayRetry} placeholder="Example: make the floor darker and add a big rug"
                    onChange={event => setChange(event.target.value)} /></label>
                <button type="submit" className="btn btn-primary btn-sm justify-self-start" disabled={running || !mayRetry || change.trim().length < 3}>Change this design</button>
                {!mayRetry && <p className={note}>You have used your free previews. Send this design with your quote and we will plan the rest with you.</p>}
              </form>}
            </> : <p className={note}>{!source ? 'Add your own photo or try a finish on this sample room.' :
              active?.failure === 'rejected' ? "We couldn't make a faithful preview of this photo. Try a straighter, brighter photo or simpler wishes, or send it to us." :
              canDesign ? 'Tell the AI what you want, or try paint colors directly on this image.' : 'Try paint colors directly on this image.'}</p>}
          </div>
        </div>
        {(painting || paintOpened) && source?.ready && <div hidden={!painting}><QuickColorTest key={source.image} src={source.image} sample={sample} getWorker={getWorker} /></div>}
        {cards.length > 0 && <section className="border-t-2 border-ink pt-4" aria-labelledby={fileId + '-results'}>
          <h3 id={fileId + '-results'} ref={resultsHeading} tabIndex={-1} className={heading}>Your {sample ? 'sample designs' : 'results'}</h3>
          <Results cards={cards} selected={painting ? null : selected} working={running} mayRetry={mayRetry}
            choose={chooseCard} retry={index => { setView('photo'); void previews.generate([cards[index]], { retryIndex: index }) }} />
        </section>}
      </div>
    </section>

    {canDesign && <div className="grid min-w-0 gap-5 lg:col-start-1 lg:row-start-2">
      <section className="tint-label border-2 border-ink">
        <h2 className="tint-label__head"><label htmlFor={fileId + '-room'}>Step 2 · What’s in the photo?</label></h2>
        <div className="p-4 sm:p-6">
          <select id={fileId + '-room'} className="input" value={room} disabled={sample || running} onChange={e => {
            const kind = e.target.value as RoomKind
            setRoom(kind)
            if (kind === 'exterior') { if (mode !== 'redesign') setMode('finish'); setCabinets(false) }
          }}>{Object.entries(rooms).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
        </div>
      </section>
      <section className="tint-label border-2 border-ink">
        <h2 className="tint-label__head">Step 3 · Tell the AI what you want</h2>
        <fieldset disabled={running} className="min-w-0 p-4 sm:p-6">
          <legend className="sr-only">Preview options</legend>
          {sample ? <p className={note}>Try a palette on the illustration.{status?.ready && ' Add your own photo for more options.'}</p> :
            <div className="flex flex-wrap gap-2" role="group" aria-label="Design mode">
              {(Object.keys(modes) as EditMode[]).filter(id => room !== 'exterior' || id === 'finish' || id === 'redesign').map(id =>
                <button key={id} type="button" className="chip" aria-pressed={mode === id} onClick={() => setMode(id)}>{modes[id]}</button>)}
            </div>}
          {mode === 'redesign' && <div className="mt-4"><WishesField id={fileId + '-wishes'} label="How should it look when it’s done?" room={room} value={wishes} change={setWishes}
            hint="Write it your way, in any language. We repair damage and clean up in every design." /></div>}
          {mode === 'finish' && <div className="mt-4 grid gap-3">
            <p className={note}>{sample ? 'Choose up to three palettes.' : 'Repair, clean up and repaint. Choose up to three palettes.'}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Finish palettes">
              {(Object.keys(palettes) as PaletteId[]).map(id => {
                const chosen = picked.includes(id)
                return <button key={id} type="button" className="chip disabled:opacity-55" aria-pressed={chosen}
                  disabled={!chosen && picked.length >= 3} onClick={() => setPicked(current => current.includes(id) ? current.filter(p => p !== id) : [...current, id])}>
                  <span aria-hidden="true" className="grid size-5 place-items-center rounded-full border border-line text-xs font-bold text-ink"
                    style={{ background: id === 'custom' ? custom : palettes[id].wall }}>{chosen ? '✓' : ''}</span>{palettes[id].name}
                </button>
              })}
            </div>
            {picked.includes('custom') && <ColorField title="Custom paint color" value={custom} change={setCustom} />}
            {!sample && room !== 'exterior' && <label className="flex min-h-11 items-center gap-3 font-bold">
              <input type="checkbox" className="size-5 accent-forest" checked={cabinets} onChange={e => setCabinets(e.target.checked)} />Paint the cabinets
            </label>}
            {cabinets && !sample && room !== 'exterior' && <ColorField title="Cabinet color" value={cabinetColor} change={setCabinetColor} />}
          </div>}
          {mode === 'stage' && <label className="field mt-3"><span>Furniture style</span><select className="input" value={style}
            onChange={e => setStyle(e.target.value as StageStyle)}>{(['modern', 'traditional', 'family', 'minimal'] as const).map(item =>
              <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label>}
          {mode === 'empty' && <p className={'mt-3 ' + note}>Remove the furniture to see the open space.</p>}
        </fieldset>
        <div className="grid gap-3 border-t-2 border-ink p-4 sm:p-6">
          {status?.ready && <div className="text-base font-bold text-forest">
            {status.remaining} {status.remaining === 1 ? 'preview' : 'previews'} left for your photos.
            {status.remaining === 0 && <p className="text-muted">Our crew can help you choose a finish. <a href="#quote" className="inline-flex min-h-11 items-center underline">Ask for a quote</a></p>}
            {overQuota && status.remaining > 0 && <p className={note}>Choose fewer palettes to fit your remaining previews.</p>}
          </div>}
          <div>
            <button type="button" className="btn btn-accent w-full" disabled={!source?.ready || running || selectedCount === 0 || overQuota}
              onClick={generate}>{sample ? 'Show sample finishes' : mode === 'redesign' ? 'Show my room renovated' : 'Make my preview'}</button>
            {!source ? <p className={'mt-2 ' + note}>Add a photo to make your preview.</p>
              : mode === 'redesign' && !wished && <p className={'mt-2 ' + note}>Write what you want, or tap an idea above.</p>}
          </div>
          <div ref={previews.challenge} className="empty:hidden" />
          {running && <button type="button" className="btn btn-secondary" onClick={previews.cancel}>Cancel previews</button>}
          {!sample && <p className="text-sm text-muted">Your photo is sent to our AI provider (OpenAI or Google) only to make your preview. We don&apos;t publish it.</p>}
        </div>
      </section>
    </div>}
    {!canDesign && status && !status.ready && <section className="tint-label min-w-0 border-2 border-ink lg:col-start-1 lg:row-start-2">
      <h2 className="tint-label__head">Step 2 · Tell us what you want</h2>
      <div className="grid gap-4 p-4 sm:p-6">
        <label className="field"><span>What’s in the photo?</span>
          <select className="input" value={room} onChange={e => setRoom(e.target.value as RoomKind)}>
            {Object.entries(rooms).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <WishesField id={fileId + '-wishes'} label="How should it look when it’s done?" room={room} value={wishes} change={setWishes} />
        {source?.kind === 'upload' && source.ready
          ? <ExportActions key={source.image} photoOnly disabled={!wished} getSource={() => source.image} label={'Room photo from the customer · ' + rooms[room]}
              note="Customer photo, before the work" message={'What I want: ' + wishes.trim()} />
          : <p className={note}>Add a photo above to send it with your wishes.</p>}
      </div>
    </section>}
    <div role="status" aria-live="polite" aria-atomic="true" className="empty:hidden lg:col-start-2">{progress}</div>
  </section>
}

function ColorField({ title, value, change }: { title: string; value: string; change: (value: string) => void }) {
  return <label className="field"><span>{title} · {colorName(value)}</span>
    <input className="input cursor-pointer" type="color" value={value} onChange={event => change(event.target.value)} />
  </label>
}
