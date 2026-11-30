# Fable 5.2 (high): independent review

**Evidence caveat (from the reviewer).** The full-page captures wrap back to the top at 8,192px. So the desktop footer, and everything on mobile after the first gallery photo (crew, why, process, form, footer), were reviewed from code only. The reviewer ran nothing.

## 1. Verdict: 6/10
It is a real step up in visual polish (type, colour, spacing, hero, sticky call/quote bar) and in quote plumbing (a real API form replaces the old `mailto:` form). It is not yet a step up in persuasion: proof is thinner, the two "toy" tools push real work and the form far down the page, and there are shipped bugs. The foundation will fight further iteration.

## 2. Keep
- **Brand system:** forest green, uniform yellow and off-white with Archivo/Figtree. Consistent and calm (`desktop-light-full-00`).
- **Hero structure:** two CTAs with the phone number written out, a trust strip, and "number on every shirt" tied to the uniform.
- **Quote form logic:** phone or email is enough, there is a honeypot, and failure falls back to copy/mail/call (`index.html:1297-1314`).
- **Honesty:** the old site's sample reviews and placeholder case studies are gone.
- **Visualizer mechanics:** before/after slider and "send this design with my quote" hand-off (`index.html:1196-1206`).
- **Older-reader touches:** 48-52px targets, 16px+ inputs, reduced-motion handling.

## 3. Problems

### P0
1. **Best portfolio photo is broken.** Gallery `class="ph big"` (`index.html:551`) collides with the A+ button's `.big` (`:321`, `:345`). On desktop it renders as an ellipse with a clipped caption (`desktop-light-full-03`). On mobile `.big{display:none}` removes it entirely (`mobile-light-full-05`). Fix: rename one class.
2. **Proof is thin and partly synthetic.**
   - The hero (`crew-painting.jpg`, `:413`) and crew portrait (`crew-uniform.jpg`, `:562`) look AI-generated, yet alt text and copy present them as the crew.
   - There are only three real job photos, two of the same bedroom, at 640px.
   - There are no reviews, no licence/insurance or HIC number, and no years in business.
   - Fix: lead with the real team photo and real jobs, add Google reviews with a link, add verifiable credentials.
3. **Lead path is not launch-safe.**
   - Without `RESEND_API_KEY` the form returns 503 (`api/quote.js:13`).
   - The default sender `onboarding@resend.dev` (`:60`) is a shared test address with poor deliverability.
   - Leads are stored nowhere, and the customer gets no confirmation.
   - Uploads run before the lead is sent (`index.html:1306`), so a stalled 200MB video on cellular delays or loses it.
   - Fix: verified domain; send the lead first and attach media after; persist leads and add an SMS/Telegram notification; test end to end.
4. **Proof and form are buried.** Order is services → 3D studio → AI tool → work → … → form. On mobile "Our work" starts about 7,900px down a 13,829px page. Fix: hero → trust → work and reviews → services → quote, with the tools after.

### P1
- **Hero is invisible until three.js loads.** `.js .rv{opacity:0}` (`:17`, `:356`) hides hero text and image. The reveal observer (`:722`) and the JS-injected services/why/process content (`:708-714`) sit behind a synchronous CDN script (`:653`). Fix: put content in HTML, never hide above the fold, lazy-load three when the studio scrolls into view.
- **AI tool over-promises.**
  - "See it finished by UZCASA" offers floor refinishing and new furniture (`api/visualize.js:34`, `:163`) with no "illustration only" disclaimer.
  - "Your photo is only used for your designs" (`:495`) while photos go to OpenAI/Google.
  - Fallbacks promise designs made by hand by "our designers" (`:1165`, `:1186`).
  - Fix: limit to paint and repair, add a disclaimer and privacy note, reword the fallback.
- **Unconfigured state is a cartoon room** (`desktop-light-full-02`). Hide the section until a key is live, or use a real before/after pair.
- **3D studio is the weakest fit for this audience.** It shows a generic low-poly house, not their work. Move it off the main path or cut it.
- **API abuse and cost.**
  - Rate limits are per-instance Maps (`quote.js:5`, `upload.js:7`, `visualize.js:43`), which do little on serverless.
  - Anyone can mint tokens for 200MB public blobs (`upload.js:25-31`).
  - There is no global AI spend cap.
  - A preview is claimed before validation and not released on a 400 (`visualize.js:67-82`).
  - Fix: Upstash limits, Turnstile, a daily cap, a smaller video limit.
- **Dark mode contrast.** The header phone pill, trust icons and green links use `--green` on near-black (`:262`, `:319`, `:327`; `desktop-dark-full-00`). Lighten the green in dark mode, or ship light only.
- **SEO regression.** No canonical, JSON-LD, sitemap or robots; the title has no location (`:6`); `og:image` is hard-coded to vercel.app (`:10`); old `/our-work/*` URLs have no redirects in `vercel.json`.

### P2
- No navigation under 1000px (`:359`); the bottom bar never hides, even over the form (`:353`, `:370`); A+ is hidden on phones (`:345`).
- `light-dark()` has no fallback (`:24-28`), so iOS below 17.5 loses colours and borders.
- `.f input:focus{outline:none}` (`:190`) weakens keyboard focus.
- Copy says "text us" but there is no `sms:` link; no analytics or call tracking.
- Dead code: intro CSS with no markup (`:207-213`), a `window.claude` branch (`:1109-1113`), `x.txt` placeholder files.

## 4. Bring back from the old site
- **SEO layer:** canonical and `metadataBase`, HousePainter JSON-LD (`lib/structured-data.ts`), `sitemap.ts`, `robots.ts`, Twitter/OG metadata.
- **Portfolio structure:** the `/our-work` and `[slug]` case-study routes and the before/after component, filled with real jobs. Photos in the old `public/uzcasa-images/` (`team-at-site-wide`, `branded-painters-room`) are worth checking for real ones.
- **Reviews section shell** with Google "read / leave a review" links, using real reviews only.
- **Mobile menu,** and the contact bar that hides over the hero and the form (`lib/mobile-contact.ts`).
- **Tests** (SEO, quote, mobile, images) and `next/image` optimisation.
- **"Licensed & Insured",** only if it is true.

## 5. Foundation: rebuild on the framework
Hotfix the single file for launch (P0 items 1 and 3), then port. Do not keep iterating on it.
- **Why not the single file:** it is 125KB with one-line CSS in three override layers ("v2", "v3"), which is exactly what caused the `.big` collision. Content is injected by JS, 3D and AI code share one script scope, and there are no tests or components.
- **Why it matters for leads:** more leads will come from service, town and project pages, which a single file cannot provide.
- **Recommendation:** use the existing Next.js 16 app on `archive/nextjs-site`, which already has SEO, tests and image optimisation. Treat the designer's page as the visual spec: port the tokens and sections as server-rendered components, make the visualizer (and the studio, if kept) lazy client islands, and move `api/*.js` into route handlers with shared rate limiting.
