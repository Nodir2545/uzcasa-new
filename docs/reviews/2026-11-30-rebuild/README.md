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

## Motion round (owner request: "no motion when switching… we really need more motion")

Skills found through X and loaded read-only (not installed, no scripts run): LottieFiles motion-design-skill (timing, easing, choreography), motion-dev-animations-skill, the taste rules from whaleyxbt/claude-motion, Emil Kowalski's `animate` and `choreograph`, and Impeccable's `animate` playbook. Motion was built with CSS and the Web Animations API, with no new dependency. GPT 6.2 Astra (Codex) built the photo dialog, the phone menu overlay and the disclosure animations.

| Round | Fable 5.2 | Gemini 4 Neon | Impeccable motion reviewer |
|---|---|---|---|
| 1 | 6 | not scored (its sandbox could not list the packet folder) | recapture (ticket blank, missing evidence) |
| 2 (after redo 1) | 7.5 | 7 | fix (R1 black flash on rapid clicks, R2 two tickets reading as one) |
| 3 (after redo 2) | **8.5** | **8** | fix (rapid input snapped the final job), fixed after: turning a pass around no longer auto-rewinds |

What shipped:
- The job switch rolls the next photo on with a paint-roller pass in the direction the visitor moved. A pass that is interrupted keeps rolling underneath, and going back rolls it off again. Pins land at the wet edge. The ticket prints a fresh inked sheet, the selection ring travels, and the layout stays constant.
- Supporting motion: the hero card lands on the first view in a tab, the phone menu feeds down and back up, the photo dialog scales, the disclosure grows, and receipts print in.
- Every piece has a reduced-motion path.

Evidence is in `.impeccable/review/motion/`, including a real-speed clip, `job-switch-realtime.mp4`.

## Scroll motion round, 2026-12-01 ("paint as you scroll")

The owner asked for motion while scrolling top to bottom, keeping the designer's rising reveals or doing better. What was built:
- Paint fields (crew, tools band, estimate request, footer) roll on once as they arrive: an 850ms roller pass with a wet sheen. Content hung on a field rises in after the roller.
- The designer-style rise-in for headings, text and cards, staggered.
- Service chips swatch in; credential ticks draw.
- "How it works" coats are laid on per step beside a sticky heading, with the text changing colour exactly at the wet edge.
- The first job is painted onto a bare primer frame.
- The hero photo drifts on scroll.

GPT 6.2 Astra (Codex) built the reveal script and its CSS, the chip and check effects, and the field markers.

| Round | Fable 5.2 | Gemini 4 Neon | Impeccable motion reviewer |
|---|---|---|---|
| 1 | 6.5 | 5 | fix: frozen coats, content half-hidden at rest by scroll-scrubbed paint, ink void before the job intro |
| 2 (after redo 1) | 8 | 7 | recapture: reduced motion, then ship |
| 3 (after redo 2) | **8.5** | **8** | ship |

The main trade: paint tied to the scroll position (it came off on scroll-up) was dropped. A visitor who stopped mid-scroll could be left with half a heading or half the estimate form. Fields now roll on once and always finish.

Rough performance check: 390×844 at DPR 2 with the CPU throttled 4×, field rolls ran at p95 17ms with no frame over 33ms (headless Chrome). Not yet checked on a real Android phone or in iPhone Safari.

Evidence is in `.impeccable/review/motion/`: `scroll-desktop.mp4` and `scroll-phone.mp4` play at real speed.
