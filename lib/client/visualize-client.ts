export type EditMode = 'finish' | 'empty' | 'stage' | 'redesign'
/** Longest wish text a visitor can send with mode 'redesign'. */
export const WISHES_MAX = 600
export type RoomKind = 'room' | 'kitchen' | 'bathroom' | 'exterior'
export type PaletteId = 'bright' | 'warm' | 'sage' | 'coastal' | 'contrast' | 'custom'
export type VisualizeRequest = {
  image: string
  room: RoomKind
  mode: EditMode
  palette?: PaletteId
  customHex?: string
  customName?: string
  work?: Array<'repair' | 'paint' | 'clean' | 'cabinets'>
  cabinetHex?: string
  cabinetName?: string
  stageStyle?: 'modern' | 'traditional' | 'family' | 'minimal'
  /** Required for mode 'redesign': what the homeowner wants, in their own words and language. */
  wishes?: string
  turnstileToken?: string
}
export type VisualizeStatus = { ready: boolean; remaining: number; limit: number; turnstileSiteKey?: string; error?: 'status-unavailable' }
export type VisualizeResult =
  | {
      ok: true
      image: string
      label: string
      changedShare: number
      judged: { kept: number; [k: string]: number }
    }
  | {
      ok: false
      error: string
      code: 'not-configured' | 'limit' | 'budget' | 'rejected' | 'invalid' | 'provider' | 'busy'
    }
export async function getVisualizeStatus(signal?: AbortSignal): Promise<VisualizeStatus> {
  try {
    const timeout = AbortSignal.timeout(8000)
    const r = await fetch('/api/visualize', { cache: 'no-store', signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
    if (r.ok) {
      const status = await r.json()
      if (typeof status?.ready === 'boolean' && Number.isInteger(status.remaining) && Number.isInteger(status.limit))
        return status
    }
  } catch {
    /* Status is optional while the visitor chooses a photo. */
  }
  return { ready: false, remaining: 0, limit: 0, error: 'status-unavailable' }
}
export async function requestVisualization(
  req: VisualizeRequest,
  signal?: AbortSignal,
): Promise<VisualizeResult> {
  try {
    const timeout = AbortSignal.timeout(150000)
    const r = await fetch('/api/visualize', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    const result = await r.json()
    if (typeof result?.ok === 'boolean') return result
  } catch (error) {
    if (signal?.aborted) throw error
  }
  return { ok: false, code: 'busy', error: 'The preview service could not be reached. Please try again.' }
}
