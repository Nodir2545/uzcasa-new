# Next.js rebuild: review loop (2026-11-30)

Branch `rebuild`. Visual world "Mixed to Order" (paint-counter custom-mix labels), chosen on the Impeccable decision page. Design system: `DESIGN.md`, `.impeccable/design.json`; direction contract: `.impeccable/surfaces/app-page-tsx.md`.

Process the owner asked for: after each improvement turn, Fable 5.2 (high) and Gemini 4 Neon (high, via `agy`) score the site; below 8/10, apply their feedback and redo, up to 3 times. GPT 6.2 Astra (high, via Codex) did worker tasks: API routes and the TypeCast image pipeline, the 3D studio port, the visualizer, the happy-path audit and hardening. Impeccable's finish reviewer ran alongside.

| Round | Fable 5.2 | Gemini 4 Neon | Impeccable finish review |
|---|---|---|---|
| 1 | 7.1 | 7.4 | fix (8 items) |
| 2 | 7.6 | 7.4 | fix (3 partial, 2 regressions) |
| 3 | 7.8 | 7.4 | fix (1 item) |
| Final (after redo 3) | 7.4 | 7.8 | **ship** |

Neither external reviewer reached 8 within the 3 redos. Both converged on the same ceiling: proof. The site shows only three real jobs, the tickets can only describe what is visible, and the HIC number and Google profile are missing. Design and engineering items they raised were fixed in each round, including a final bug batch after the last scores: 1024px header and form, 320px reflow, visualizer skeleton order, no-JS empty job type, honeypot name, footer credential, stale prefill and focus hand-offs.

## Owner inputs that would move the score most
1. MA HIC registration number. Massachusetts generally expects it in contractor advertising; the site shows "number on request" until then. Confirm before launch.
2. Google Business profile URL. The reviews line is hidden until it exists.
3. Per job: town, month, and what was actually done (especially the two bedrooms: paint vs. wallpaper), plus original full-resolution files. Before/after pairs and more jobs.
4. Reply-time expectation for estimate requests, if there is a real one.
5. Environment for production (see `.env.example`): `OPENAI_API_KEY`, Upstash Redis (required for paid AI previews and durable rate limits), `RESEND_API_KEY` with a verified sender domain, private Vercel Blob store, `UZCASA_SIGNING_SECRET`, `NEXT_PUBLIC_SITE_URL`.

## Verified at the end
34/34 server tests, `tsc` clean, production build green, design detector clean except advisory DESIGN.md ramp drift, the primary action inside the first viewport at 1440×900, 1024×768, 834×1112 and 390×844, no horizontal overflow at 1440/1024/834/390/320 on any page, no console errors, and the no-JS form fallback redirecting to `/thanks`. Live OpenAI image edits, Resend email and Blob uploads have not been exercised (no keys in this environment).
