import type { QuoteDesign } from '@/lib/quote/types'

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not open the image.'))
    image.src = src
  })
}

export function scaledCanvas(image: HTMLImageElement | ImageBitmap | HTMLCanvasElement, max: number) {
  const width = image instanceof HTMLImageElement ? image.naturalWidth : image.width
  const height = image instanceof HTMLImageElement ? image.naturalHeight : image.height
  const scale = Math.min(1, max / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

async function boundedJpeg(canvas: HTMLCanvasElement, maxBytes: number): Promise<string> {
  for (;;) {
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not save the image.')), 'image/jpeg', 0.86)
    })
    if (blob.size <= maxBytes) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error('Could not read the image.'))
        reader.readAsDataURL(blob)
      })
    }
    canvas = scaledCanvas(canvas, Math.floor(Math.max(canvas.width, canvas.height) * 0.8))
  }
}

export async function preparePhoto(file: File, localUrl: string) {
  let bitmap: ImageBitmap | undefined
  try {
    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => undefined)
    }
    const image = bitmap ?? await loadImage(localUrl)
    return await boundedJpeg(scaledCanvas(image, 2048), 3_000_000)
  } finally {
    bitmap?.close()
  }
}

let stamp: Promise<HTMLImageElement> | undefined
export function prepareStamp() {
  stamp ??= loadImage('/brand/logo-mark.png').catch(error => { stamp = undefined; throw error })
  return stamp
}

async function stampedCanvas(src: string, note: string) {
  const [image, logo] = await Promise.all([loadImage(src), prepareStamp()])
  const canvas = scaledCanvas(image, 1600)
  const ctx = canvas.getContext('2d')!
  const size = Math.min(canvas.width, canvas.height)
  const pad = Math.max(2, Math.round(size * 0.014))
  const logoHeight = Math.max(1, Math.round(size * 0.075))
  const logoWidth = logoHeight * logo.naturalWidth / logo.naturalHeight
  const band = logoHeight + 2 * pad
  ctx.fillStyle = 'rgba(250,250,245,.94)'
  ctx.fillRect(0, canvas.height - band, canvas.width, band)
  ctx.drawImage(logo, canvas.width - pad - logoWidth, canvas.height - pad - logoHeight, logoWidth, logoHeight)
  ctx.fillStyle = '#16181a'
  ctx.font = '600 ' + Math.max(1, Math.round(size * 0.027)) + 'px system-ui'
  ctx.textBaseline = 'middle'
  ctx.fillText(note, pad, canvas.height - band / 2, Math.max(1, canvas.width - 3 * pad - logoWidth))
  return canvas
}

export async function downloadPreview(src: string, note: string) {
  const canvas = await stampedCanvas(src, note)
  const link = document.createElement('a')
  link.download = 'uzcasa-preview.jpg'
  link.href = await boundedJpeg(canvas, 3_000_000)
  link.click()
}

export async function quoteDesign(src: string, label: string, note: string): Promise<QuoteDesign> {
  return { label, dataUrl: await boundedJpeg(await stampedCanvas(src, note), 1_500_000) }
}

export function sendDesign(design: QuoteDesign, message?: string) {
  const key = 'uzcasa:quote-design'
  if (message) {
    // Same prefill contract as the studio and the room designer.
    const detail = { message, source: 'wishes' }
    try { sessionStorage.setItem('uzcasa:quote-prefill', JSON.stringify(detail)) } catch { /* The mounted form receives the event. */ }
    window.dispatchEvent(new CustomEvent('uzcasa:quote-prefill', { detail }))
  }
  try { sessionStorage.setItem(key, JSON.stringify(design)) } catch { /* The mounted form also receives the event. */ }
  window.dispatchEvent(new CustomEvent(key, { detail: design }))
  const quote = document.getElementById('quote')
  if (quote) {
    quote.scrollIntoView({ block: 'start' })
    // focus the form heading, not an input, so phones don't open the keyboard over the form
    const heading = quote.querySelector<HTMLElement>('h2')
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }) }
  } else {
    window.location.hash = 'quote'
  }
}
