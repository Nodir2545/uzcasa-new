# GPT 6.2 Astra (high, via Codex): technical audit

**P0 before enabling paid AI.** The server limits demo IDs, but providers charge per image. The README's nine-image maximum per customer is unenforced. This was a read-only source and asset audit of `redesign`. Production settings, browser timings, and GPU performance were not measured.

## P0: Paid generation

- **A demo can authorize repeated paid work.**
  - Device and demo IDs originate in the browser.
  - Redis checks a demo's rank without consuming an image allowance.
  - A failed sibling request releases the entire demo even if another design succeeded.
  - The hourly IP limit is per instance, and Redis failures fall back to process memory. Vercel normally overwrites forwarded IPs, but IP limits cannot bound total spend.
  - Fix: issue server-side jobs after bot verification, atomically reserve at most three distinct outputs, deduplicate retries, enforce a global daily budget, and disable paid generation when Redis is unavailable.
  - Evidence: `README.md:29–38`, `index.html:1151–1154,1166–1175`, `api/visualize.js:43–80,194–220`.

## P1: Leads, uploads, and usability

- **Anonymous uploads expose storage and customer photos.**
  - Tokens restrict path, MIME type and size, but allow 200 MiB for images too.
  - The ten-file and 25 MiB photo caps exist only in the browser.
  - Uploads are public, cleanup is manual, and quote emails accept links from any public Vercel Blob store.
  - Email HTML is escaped and provider keys stay server-side.
  - The handlers accept string bodies without origin checks.
  - Fix: bind short-lived tokens to a verified quote session, enforce file and total byte limits in shared storage, accept only references to your own objects, and expire private uploads. Require JSON and validate browser origins alongside server quotas.
  - Evidence: `api/upload.js:7–36`, `api/quote.js:7–21,30–64`, `index.html:1264–1285`, `README.md:71–78`, `api/visualize.js:13–15,63`.
- **Payload failures can lose photos silently.**
  - The browser sends two base64 images per design.
  - Only the primary input has a length cap, validation happens after quota is consumed, and generated images come back inline.
  - Quote accepts up to 5.4 MB of attachment strings, yet silently drops oversized individual attachments.
  - Vercel's default limit is 4.5 MB for both inbound requests and buffered responses.
  - Fix: validate decoded size, type, dimensions and allowed fields before claiming quota. Pass private object references both ways, and report rejected attachments explicitly.
  - Evidence: `index.html:1173–1179,1308–1310`, `api/visualize.js:65–89,119,128–129,154`, `api/quote.js:30–35`.
- **Quote submission depends on unrelated JavaScript.**
  - Without its late submit handler, the form defaults to GET and puts named contact fields in the URL.
  - Changing photos mid-generation can leave Generate disabled when the stale request returns.
  - Fix: give the form a working native POST action and initialize quote handling independently. Reset the button state when the source photo is replaced.
  - Evidence: `index.html:613–628,1031,1168–1172,1182,1297`.
- **The studio spends GPU time while idle.**
  - Procedural textures and shared paint materials suit recoloring.
  - Trim pieces get individual geometries, and hidden interiors are built eagerly.
  - Antialiasing, DPR up to 2 and 2048² soft shadows compound the cost on mobile.
  - ResizeObserver updates the camera correctly. Offscreen rendering stops, but requestAnimationFrame stays scheduled, with no explicit hidden-tab pause or teardown.
  - Fix: lazy-initialize, instance repeated geometry, lower mobile shadows and DPR, and render only during interaction or transitions. Cancel requestAnimationFrame, disconnect observers and dispose GPU resources on teardown.
  - Evidence: `index.html:767–790,806–811,830–845,939–962`.
- **Keyboard and mobile visitors lose controls or content.**
  - The photo picker is hidden inside a label that can't take focus.
  - Selecting a swatch replaces the focused button.
  - House drag supports pointer capture and vertical page scrolling, but there is no keyboard rotation.
  - WebGL failure produces only CSS explanatory text.
  - `.big` hides the exterior gallery photo below 641px, not just the text-size button.
  - Fix: use a focusable input, preserve focus, add rotation buttons and a DOM fallback showing the selected colors. Scope `.big` to the text-size button.
  - Evidence: `index.html:74–79,345,450–462,491,551,770–771,944–946,975–997`.

## P2: Loading, accessibility, and search

- **Reveal timing matters more than the advertised intro.**
  - The splash CSS has no corresponding element.
  - The likely desktop LCP image has high fetch priority and reserved dimensions, but its wrapper starts transparent.
  - The pinned r149 global script blocks parsing at the footer, before reveal initialization, and has no SRI.
  - Google Fonts uses preconnect and `swap`, but its stylesheet blocks rendering, and font substitution can shift text.
  - The four 1200×800 sample canvases are built up front.
  - Fix: render the hero immediately, lazy-import a self-hosted Three.js module, and check paint colors after the upgrade. Self-host font subsets with matched fallback metrics. Defer the sample canvases and move pixel processing to a worker.
  - Evidence: `index.html:12–17,207–213,356–379,411–413,653–654,723,1026–1049,1212,1258–1261`.
- **Serve responsive image variants.** Byte sizes and source dimensions are measured; display widths are calculated for a 1440px viewport. Keep gallery originals for enlargement, and lazy-load the full logo with the studio. Evidence: `index.html:43–44,67,246–249,274–287,313–315,413,551–563,646,662–663`.

  | Asset | Bytes · source pixels | Display width |
  |---|---:|---:|
  | Hero painter | 195,242 · 1400×1120 | 584px |
  | Exterior | 257,703 · 1200×675 | 555px |
  | Bedroom wide / angle | 74,500 / 80,360 · 640×853 | 326px each |
  | Uniform / team | 153,072 · 900×1599 / 82,511 · 640×360 | 397 / 327px |
  | Round logos, small / full | 44,272 · 160² / 165,709 · 360² | 52–56 / 140px |

- **Strengthen focus contrast.** White on green measures 9.31:1 and dark text on yellow 10.25:1, but yellow focus outlines on white measure only 1.62:1. Use a two-tone ring. Keep the heading hierarchy, labeled quote fields, reduced-motion reveals and rotation suppression. Evidence: `index.html:25–50,242,358,399,432,617–628,949–950`.
- **Keep static delivery.**
  - The 124,831-byte page has a title, description and basic OG tags.
  - Restore the archive's canonical URL, `HousePainter` JSON-LD, sitemap and robots file, and redirect `/our-work` to the gallery.
  - Put the service copy in the HTML, split the CSS and feature modules, and keep Blob's dynamic import.
  - A framework migration adds little here.
  - Evidence: `index.html:6–18,547,654,708–714,1280`, `vercel.json:1–13`. On `archive/nextjs-site`: `app/layout.tsx:29–45`, `app/page.tsx:20–25`, `app/sitemap.ts:5–16`, `app/robots.ts:5–13`.

## Top 5 fixes in order

1. Enforce atomic per-image quotas and a global spend cap.
2. Bind private uploads to verified quote sessions.
3. Replace base64 API payloads with validated object references.
4. Make quote submission and photo selection reliable without studio initialization.
5. Load the studio on demand and stop rendering idle frames.
