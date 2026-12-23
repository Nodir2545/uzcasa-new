# Rebuild contracts (shared between workers)

Branch `rebuild`. Next.js 16.3.8 App Router, React 19, Tailwind 4, TypeScript strict, pnpm (`npx -y pnpm@10.15.1 ...`; there is no global pnpm). Read `node_modules/next/dist/docs/` for anything Next-specific: this Next version differs from training data.

## File ownership

| Owner | Paths |
|---|---|
| Server worker (GPT 6.2) | `app/api/**`, `lib/server/**`, `lib/client/quote-client.ts`, `lib/client/visualize-client.ts`, `lib/quote/**`, `tests/server-*.test.mjs`, `.env.example` |
| Studio worker (GPT 6.2) | `components/studio/**`, `lib/studio/**` |
| Visualizer worker (GPT 6.2) | `components/visualizer/**`, `lib/visualizer/**` |
| Claude (design lead) | everything else: `app/**` pages/layout (not `app/api`), `components/**` (not studio/visualizer), `app/globals.css`, `lib/content.ts`, `lib/seo.ts`, `next.config.mjs`, `package.json` |

Never edit another owner's files. Never run git commands that change state (commit, checkout, reset, stash). Don't add dependencies yourself; ask in your report and Claude adds them.

## Service IDs (shared)

`interior-painting`, `exterior-painting`, `decorative-tile-painting`, `drywall-repair`, `pressure-washing`, `home-maintenance`, `other`.

## Quote flow (lead first, media after)

```ts
// lib/quote/types.ts
export type ServiceId = 'interior-painting' | 'exterior-painting' | 'decorative-tile-painting' | 'drywall-repair' | 'pressure-washing' | 'home-maintenance' | 'other'
export type QuoteFields = { name: string; phone?: string; email?: string; town?: string; service: ServiceId; message?: string; botcheck?: string; source?: string }
export type QuoteDesign = { dataUrl: string; label: string }   // image/jpeg data URL, <= 1.5 MB decoded
export type QuoteOptions = { design?: QuoteDesign; mediaCount?: number; submissionKey?: string }
export type QuoteReceipt = { leadId: string; mediaToken: string }
export type SubmitResult =
  | ({ ok: true } & QuoteReceipt)
  | { ok: false; error: string; fallback?: boolean; fieldErrors?: Partial<Record<keyof QuoteFields, string>> }

// lib/client/quote-client.ts (browser)
export const MEDIA_LIMITS: { maxFiles: number; maxImageBytes: number; maxVideoBytes: number; accept: string }
export function validateQuote(fields: QuoteFields): Partial<Record<keyof QuoteFields, string>>
export function newSubmissionKey(): string
export async function submitQuote(fields: QuoteFields, opts?: QuoteOptions): Promise<SubmitResult>
export async function attachMedia(
  lead: QuoteReceipt,
  files: File[],
  onProgress?: (p: { index: number; loaded: number; total: number }) => void,
): Promise<{ uploaded: number; failed: { name: string; reason: string }[] }>
```

Native forms POST to `/api/quote` as `application/x-www-form-urlencoded` or `multipart/form-data`. They send `name`, `phone`, `email`, `town`, `service`, `message`, `company` (honeypot), and `source`. The origin check, validation, per-IP limit, lead storage, and email delivery are shared with JSON. A foreign or missing origin without a valid referer receives HTTP 403.

| Form outcome | HTTP 303 Location |
|---|---|
| Delivered | `/thanks?ref=<leadId>` |
| Invalid fields or malformed form | `/thanks?status=invalid` |
| Delivery unavailable or unconfirmed | `/thanks?status=fallback` |
| Rate limited | `/thanks?status=busy` |

The quick form calls `submitQuote(fields, { submissionKey })`. The full form calls `submitQuote(fields, { submissionKey, design: design ?? undefined, mediaCount: files.length })`. Generate the UUID with `newSubmissionKey()` once per form fill, keep it through retries (including a timeout), and discard it when starting a new request. A validated JSON submission with the same key replays its delivery outcome for 24 hours. Successful retries receive the original lead ID and media token. The token’s existing two-hour upload window starts with the first submission.

With Redis configured, one atomic operation claims the key, applies the rate limit, and saves the lead before email delivery. When Redis is absent, the key and rate limit are process-local. A Redis request failure returns a fallback response. The delivery result also records an email failure so a retry can show the same fallback.

`submitQuote` returns `{ ok: false, fallback: true, error: 'This is taking too long. Please call or text us.' }` after 20 seconds. The UI offers call, text, email and a copyable message when delivery fails or cannot be confirmed. `attachMedia` cancels a file after 60 seconds without new bytes uploaded, lists it in `failed`, and continues with the other files. Its confirmation POST has a 20-second deadline. Retry confirmation with the same lead and File objects to reuse completed uploads.

## Cross-component events (browser)

- Prefill: `sessionStorage['uzcasa:quote-prefill'] = JSON.stringify({ service?, message?, source? })` and `window.dispatchEvent(new CustomEvent('uzcasa:quote-prefill', { detail }))`. The studio then scrolls to the current page’s `#quote` and focuses the first input. The quote form reads sessionStorage on mount and listens for the event, then removes the key.
- Attach an AI design: `window.dispatchEvent(new CustomEvent('uzcasa:quote-design', { detail: QuoteDesign }))`, plus the same object in `sessionStorage['uzcasa:quote-design']` for cross-page navigation. Then navigate/scroll to `#quote`.

## Visualizer API

```ts
// lib/client/visualize-client.ts (browser)
export type EditMode = 'finish' | 'empty' | 'stage' | 'redesign'
// redesign = renovate the photographed space to the visitor's own words in `wishes` (repairs and clean-up always included)
// finish = repair + repaint (+ cleanup); empty = remove furniture; stage = furnish/restage (empties first when needed)
export type RoomKind = 'room' | 'kitchen' | 'bathroom' | 'exterior'
export type PaletteId = 'bright' | 'warm' | 'sage' | 'coastal' | 'contrast' | 'custom'
export type VisualizeRequest = {
  image: string                    // JPEG data URL, long side <= 2048, <= 3 MB decoded
  room: RoomKind
  mode: EditMode
  palette?: PaletteId; customHex?: string; customName?: string
  work?: Array<'repair' | 'paint' | 'clean' | 'cabinets'>
  cabinetHex?: string; cabinetName?: string
  stageStyle?: 'modern' | 'traditional' | 'family' | 'minimal'
  wishes?: string                  // required for redesign, 3 to 600 characters, any language
  turnstileToken?: string
}
export type VisualizeStatus = { ready: boolean; remaining: number; limit: number; turnstileSiteKey?: string; error?: 'status-unavailable' }
export type VisualizeResult =
  | { ok: true; image: string; label: string; changedShare: number; judged: { kept: number; [k: string]: number } }
  | { ok: false; error: string; code: 'not-configured' | 'limit' | 'budget' | 'rejected' | 'invalid' | 'provider' | 'busy' }
export async function getVisualizeStatus(signal?: AbortSignal): Promise<VisualizeStatus>
export async function requestVisualization(req: VisualizeRequest, signal?: AbortSignal): Promise<VisualizeResult>
```

Previews need one AI key (`OPENAI_API_KEY`, or `GEMINI_API_KEY` when there is no OpenAI key) and Redis. `GET /api/visualize` lists what is still missing by setting name in `missing`. To change a finished design, send it back as `image` with new `wishes`. The signing secret is derived from the Redis token unless `UZCASA_SIGNING_SECRET` is set.

One request = one finished image (the client asks again for another palette). `code: 'rejected'` means the judge gate failed after one retry: the UI shows the original photo with a plain message, never a bad edit. Every served image is labeled as an AI preview.

Status checks have an eight-second deadline. An unavailable status returns `{ ready: false, remaining: 0, limit: 0, error: 'status-unavailable' }` and shows **Try again**. Unmounting aborts the status request. A generation request that reaches 150 seconds returns `code: 'busy'`. Explicit caller cancellation still rejects the generation request.
