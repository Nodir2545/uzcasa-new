### 1. Overall verdict — **5.5 / 10**

This is a **step up in brand identity and lead capture**, but a **step back in execution, trust, and local SEO**. The green/yellow/off-white palette, crew uniform tie-in, and real server-side quote form are much stronger than the old site's `mailto:`-only approach, yet shipped CSS collisions (hiding your main project photo on mobile), unreadable dark-mode phone links, stripped-out SEO, and two heavy interactive gimmicks above your real work currently hurt conversions.

---

### 2. Strongest parts worth keeping

* **Brand visual language:** Forest green (`#1d4f45`), primer off-white (`#fbfaf6`), uniform yellow (`#f5c62f`), round logo, and Archivo/Figtree typography look authentic to UZCASA's real shirts (`desktop-light-fold.png`).
* **Real quote + media backend:** [api/quote.js](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/api/quote.js) (Resend email with attachments) + [api/upload.js](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/api/upload.js) (direct Blob uploads) plus a graceful copy/mailto fallback ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L1311-L1314)) is a major upgrade over the old `mailto:` form.
* **"Our crew" uniform section:** Directly bridges offline uniform recognition to online trust ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L559-L576)).
* **AI photo visualizer *concept*:** Letting homeowners upload a photo and send a chosen look straight into the quote form is genuinely useful—once keys are live and it sits in the right place on the page.

---

### 3. Problems (ranked P0 / P1 / P2)

#### P0 — Hurts leads, trust, or breaks

1. **CSS `.big` collision destroys your hero portfolio photo on desktop and deletes it on mobile**
   * *Evidence:* [index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L321) reuses `.big` for the `A+` toggle (`border-radius:999px; height:48px`), colliding with `<button class="ph big rv">` ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L551)). In `desktop-light-full-03.png` and `desktop-dark-full-03.png`, "Full exterior repaint" renders as a giant oval with its caption clipped to `…repaint`. Worse, `.big{display:none}` at [index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L345) **hides the exterior photo completely on mobile** (`mobile-light-full-05.png`).
   * *Fix:* Rename the text-size button class to `.txt-toggle` and remove `.big` from the mobile hide rule.

2. **Dark-mode contrast failures + `light-dark()` breaks older iOS**
   * *Evidence:* [index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L24-L28) uses `light-dark()` with no fallback (unsupported on iOS < 17.5, common among older homeowners). Hardcoded `--green` (`#1d4f45`) on dark backgrounds makes the header phone CTA ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L319), `desktop-dark-fold.png`) and `.talk a` ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L327), `desktop-dark-full-02.png`) nearly unreadable (~2:1 contrast), and `.lbx` ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L281)) renders white `×` on a white circle in dark mode.
   * *Fix:* Lock the site to light mode (like the old site) using standard hex variables, or add accessible dark tokens (`#7fd4be` for green links, explicit `#1c1f22` on `.lbx`).

3. **AI visualizer overpromises in fallback state and looks low-craft**
   * *Evidence:* Hero badge ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L415)) and section headline ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L475)) promise instant AI previews, but without API keys visitors see flat procedural clip-art (`drawRoom()`, `desktop-light-full-02.png`) and only learn after uploading that it dumps them to the contact form ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L1165)).
   * *Fix:* Hide the AI section until a provider key is live; replace the drawn sample room with a real before/after photo pair.

4. **Serverless abuse & deliverability flaws**
   * *Evidence:* [api/upload.js](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/api/upload.js#L7-L32) allows unauthenticated uploads up to 30×200 MB/hr using an in-memory `Map` (resets on cold starts) against a 1 GB free Blob tier; [api/visualize.js](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/api/visualize.js#L74-L77) releases the Redis `demoId` if 1 of 3 parallel requests fails (allowing free retries); [api/quote.js](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/api/quote.js#L60) defaults to `onboarding@resend.dev`.
   * *Fix:* Back upload rate limits with Upstash Redis + lower caps/Turnstile; only release `demoId` if all variants fail; send from a verified domain in Resend.

#### P1 — Hurts usability & conversion

5. **No mobile navigation + crowded sticky bottom bar**
   * *Evidence:* `.nav` hides `<1000px` with no menu ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L359)), while `.mbar` ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L651)) shows immediately on load—putting 3 quote buttons and 2 call buttons on screen while covering the hero photo (`mobile-light-fold.png`).
   * *Fix:* Add a mobile nav drawer and show `.mbar` only when neither hero nor contact is visible.

6. **Heavy interactive toys bury real proof**
   * *Evidence:* A generic 11-room low-poly 3D house ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L440-L470), `desktop-light-full-01.png`, synchronously loading Three.js at [index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L653)) plus the AI tool push "Our work" and "Our crew" 4+ mobile screens down (`mobile-light-full-02..05.png`).
   * *Fix:* Move Our Work and Our Crew directly under Services; cut the 3D dollhouse (or move it to a secondary page/lazy-load on click).

7. **Trust & copy slips**
   * *Evidence:* [index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L548) claims *"two bedrooms"* when both photos are two angles of the same bedroom (`desktop-light-full-03.png`); `crew-uniform.jpg` looks visibly synthetic beside the candid `team-at-site.jpg` (`desktop-light-full-04.png`); no reviews or licensed/insured badges appear.
   * *Fix:* Correct the copy, lead with genuine crew/job photos, and add verified Google reviews + insurance/licensing info.

#### P2 — Code hygiene

8. **Stacked overrides, dead code, and `zoom` toggle**
   * *Evidence:* `v1`/`v2`/`v3` CSS layers override each other ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L73-L325)), unused `.intro` CSS/JS remains ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L17), [L207-L213](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L207-L213)), leftover `window.claude` hooks sit in production JS ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L1109-L1113)), and `A+` uses `body{zoom:1.14}` ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L323)) while hiding on mobile ([index.html](file:///Users/zukhriddin/Documents/HackathonProjects/uzcasa/index.html#L345)).
   * *Fix:* Clean out dead code/CSS and scale root `font-size` for `A+` on mobile too.

---

### 4. Valuable things the old site had that should come back

* **Local SEO essentials:** `HousePainter` JSON-LD ([structured-data.ts](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/lib/structured-data.ts)), [sitemap.ts](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/app/sitemap.ts), [robots.ts](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/app/robots.ts), canonical URLs, Twitter cards, and a location/service-rich `<title>` ([layout.tsx](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/app/layout.tsx)).
* **Scalable `/our-work` routes:** Dedicated portfolio & case-study pages ([our-work/page.tsx](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/app/our-work/page.tsx)) ready to grow as you document real jobs (without keeping the old placeholder examples).
* **Smarter mobile chrome:** Accessible [mobile-header-nav.tsx](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/components/mobile-header-nav.tsx) and IntersectionObserver-gated [mobile-contact-bar.tsx](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/components/mobile-contact-bar.tsx).
* **Engineering basics:** `next/image` responsive WebP/AVIF delivery, `@vercel/analytics` conversion visibility, and `test` + `typecheck` scripts ([package.json](file:///private/tmp/claude-501/-Users-zukhriddin-Documents-HackathonProjects-uzcasa/ef6390b2-ea2d-439f-ac25-d66cae6c2ce5/scratchpad/old-site/package.json#L9-L11)).

---

### 5. Foundation recommendation

**Rebuild on the existing Next.js 16 + Tailwind foundation** (from `archive/nextjs-site`) and port the redesign's visual tokens, copy, crew section, and hardened `/api/*` handlers into it—do **not** iterate on the single-file `index.html`.

Even after just three designer passes, the 1,319-line monolith produced silent global CSS collisions (`.big`), unverified dark-mode regressions, dead code, unoptimized images, and zero type/test safety. Because you plan to keep iterating—adding real job case studies, service/town SEO pages (Watertown, Newton, Belmont, Waltham), verified reviews, and an evolving AI visualizer—Next.js gives you scoped styling, `next/image`, typed route handlers, built-in sitemap/metadata/JSON-LD, and isolated code-splitting so heavy tools never slow down your landing page.
