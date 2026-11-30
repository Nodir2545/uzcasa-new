# Designer redesign review (2026-11-30)

The designer's site (github.com/Nodir2545/uzcasa-new) was merged into branch `redesign`, replacing the old Next.js app. The old app, including the uncommitted audit work, is preserved on branch `archive/nextjs-site`.

Three independent reviews were given the same brief, the same screenshots, and the code (read-only):

| Reviewer | Score | Focus | Raw review |
|---|---|---|---|
| Fable 5.2 (high) | 6/10 | Design, UX, conversion, code | [fable-5-2-high.md](fable-5-2-high.md) |
| Gemini 4 Neon (high), via `agy` | 5.5/10 | Design, UX, conversion, code | [gemini-4-neon-high.md](gemini-4-neon-high.md) |
| GPT 6.2 Astra (high), via Codex | (no score) | Technical: 3D, APIs, performance, a11y, SEO | [gpt-6-2-astra-high.md](gpt-6-2-astra-high.md) |

## Where they agree

1. **The best portfolio photo is broken (verified).** The gallery's `class="ph big"` collides with the A+ button's `.big` rule. On desktop the exterior photo renders as an oval with a clipped caption; at 640px and below `.big{display:none}` hides it entirely. `index.html:321,345,551`.
2. **The AI visualizer and uploads are not safe to switch on with paid keys.** Quotas rely on browser-supplied IDs, rate limits are per-instance in-memory Maps, there is no global spend cap, and anyone can mint tokens for 200 MB public Blob uploads. `api/visualize.js`, `api/upload.js`.
3. **SEO regressed.** No canonical, JSON-LD, sitemap, or robots; the title has no location; old `/our-work/*` URLs have no redirects.
4. **Proof is thin and partly synthetic.** The hero and crew-portrait photos look AI-generated but are presented as the crew; there are only 3 job photos (possibly 2 of the same room); there are no reviews, no license or insurance info, and no years in business.
5. **Proof and the form are buried.** The page order is services, 3D studio, AI tool, then work, crew, and the form. On mobile, "Our work" starts roughly 60% of the way down. The 3D studio is the weakest fit for this audience.
6. **Dark mode contrast is broken** (header phone pill, green links, trust icons), and `light-dark()` has no fallback for iOS below 17.5.
7. **Hero content is hidden until three.js loads** (`.js .rv{opacity:0}`, reveal script behind a synchronous CDN script).
8. **Mobile chrome:** there is no menu under 1000px, and the bottom call/quote bar is always on, covering the hero and the form.
9. **Lead path:** the Resend test sender (`onboarding@resend.dev`) has poor deliverability, leads are not stored anywhere, and uploads run before the lead is sent.
10. **Copy honesty:** the AI section over-promises, and "your photo is only used for your designs" is inaccurate when photos go to OpenAI or Google.

## Where they disagree: the foundation

- **GPT 6.2:** keep it static and split it into modules; a framework adds little.
- **Fable 5.2 and Gemini 4 Neon:** hotfix the single file if it must ship, then port the design onto the Next.js app on `archive/nextjs-site`. That app already has SEO, tests, image optimization, and portfolio routes. Treat `index.html` as the visual spec.
