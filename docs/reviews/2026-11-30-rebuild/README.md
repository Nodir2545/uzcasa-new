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

## 3D whole-house tour, 2026-12-01 ("see the full inside of the house… walk around inside")

The owner asked for a view of the whole interior, a way to walk around inside, or to see the insides from the outside, drawing on their AboveGround/T-Raider (BostonHacks) and Typecast (HackPrinceton) three.js work. Spec: `docs/specs/2026-12-01-house-tour.md`. What was built:
- One house built from the floor plan (11 furnished rooms, two floors, exterior shell, liftable roof) instead of one model per room. The exterior was rebuilt to match the plan, and the loading poster was re-rendered from it.
- **Outside · Inside · Floor 1 · Floor 2** switch. Inside lifts the roof, drops the walls facing you and raises the upper floor (an exploded dollhouse) with a name tag on every room. Walls swap as you orbit.
- Tap a room, its tag or the floor plan to fly into it. Its far walls stand and neighbours drop low.
- **Walk inside**: drag to look, tap where you want to go (A* through doorways), stairs between floors, a mini plan with a "you are here" marker, Step forward, and a colour panel that follows the room you stand in.
- **Share this design**: a short `#view=` link with the view, camera and changed colours. The link is also added to quote requests.

GPT 6.2 Astra (Codex, high, fast mode) built all of it from the lead's spec and fix briefs, in two build stages and two fix batches.

| Round | Fable 5.2 | Gemini 4 Neon | Impeccable motion reviewer |
|---|---|---|---|
| 1 | 7 (walk ≈5.5) | 6.8 (walk ≈5) | 6, fix: walk fly-in/leave through walls and garden, first-open hitch, arrival facing a wall, tag entrance, momentum lost on interrupt |
| 2 (after redo 1) | **8**, ship | **8.3**, ship | **8**, small fixes: lawn pop on walk entry and exit, phone arrival framing |

After round 2, a final polish batch went in: the lawn pop, a wall flash on leaving walk, tag stems crossing on phones, wall-tap stand-off, glare, mini plan legibility, phone caption chips, desktop Step forward, faster long routes and a stable footer.

Measured: 120 fps through every transition on an M4 Pro. Walk-mode walls render at 0.90–0.91× their swatch at the brightest and 0.72× at the darkest. All tags fit at 390×844 and 360×740. No console errors. Not yet checked on a real mid-range Android phone or in iPhone Safari.

Evidence is in `.impeccable/review/house/` (round 1) and `.impeccable/review/house2/` (round 2). The real-time GPU screencasts and their action marks are `r*-desk.mp4`, `r*-phone.mp4` and `r*-phone-reduced.mp4`.
