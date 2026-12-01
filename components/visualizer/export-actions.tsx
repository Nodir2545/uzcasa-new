import { useEffect, useRef, useState } from 'react'
import { downloadPreview, quoteDesign, sendDesign } from '@/lib/visualizer/image'

export default function ExportActions({ getSource, label, note, disabled = false }: {
  getSource: () => string
  label: string
  note: string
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
    setMessage('Preparing your design…')
    try {
      const src = getSource()
      if (toQuote) {
        const design = await quoteDesign(src, label, note)
        if (mounted.current) sendDesign(design)
      } else {
        await downloadPreview(src, note)
      }
      if (mounted.current) setMessage(toQuote ? 'Design added to your quote.' : 'Your download is ready.')
    } catch {
      if (mounted.current) setMessage('We couldn’t save this image. Please try again.')
    } finally {
      if (mounted.current) setBusy(false)
    }
  }

  return <div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-accent" disabled={busy || disabled} onClick={() => void save(true)}>Send this design with my quote</button>
      <button type="button" className="btn btn-secondary" disabled={busy || disabled} onClick={() => void save(false)}>Download image</button>
    </div>
    <p role="status" className="mt-1 text-base text-muted">{message}</p>
  </div>
}
