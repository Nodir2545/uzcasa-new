import { useEffect, useRef, useState } from 'react'
import { downloadPreview, quoteDesign, sendDesign } from '@/lib/visualizer/image'

export default function ExportActions({ getSource, label, note, message: wishes, photoOnly = false, disabled = false }: {
  getSource: () => string
  label: string
  note: string
  /** Added to the quote message, such as the homeowner's wishes. */
  message?: string
  /** Sends the visitor's own photo instead of a design. */
  photoOnly?: boolean
  disabled?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  async function save(toQuote: boolean) {
    setBusy(true)
    setMessage(photoOnly ? 'Preparing your photo…' : 'Preparing your design…')
    try {
      const src = getSource()
      if (toQuote) {
        const design = await quoteDesign(src, label, note)
        if (mounted.current) sendDesign(design, wishes)
      } else {
        await downloadPreview(src, note)
      }
      if (mounted.current) setMessage(toQuote ? photoOnly ? 'Photo added to your quote.' : 'Design added to your quote.' : 'Your download is ready.')
    } catch {
      if (mounted.current) setMessage('We couldn’t save this image. Please try again.')
    } finally {
      if (mounted.current) setBusy(false)
    }
  }

  return <div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-accent" disabled={busy || disabled} onClick={() => void save(true)}>{photoOnly ? 'Send my photo and wishes for a quote' : 'Send this design with my quote'}</button>
      {!photoOnly && <button type="button" className="btn btn-secondary" disabled={busy || disabled} onClick={() => void save(false)}>Download image</button>}
    </div>
    <p role="status" className="mt-1 text-base text-muted">{message}</p>
  </div>
}
