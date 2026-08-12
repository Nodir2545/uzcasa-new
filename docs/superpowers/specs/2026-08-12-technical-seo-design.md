# UZCASA Landing Page Technical SEO Design

## Objective

Prepare the approved UZCASA landing page for search engines and social sharing without changing its visual design, inventing local-business facts, or adding keyword-heavy visible copy.

The current production origin is `https://uzcasa.vercel.app`. A future custom domain must be configurable through `NEXT_PUBLIC_SITE_URL` without requiring source edits.

## Scope

This pass covers the approved landing page at `/` and the two internal design-preview routes at `/warm` and `/bold`.

It will:

- preserve exactly one descriptive H1;
- preserve and verify the existing H2/H3 content hierarchy;
- improve document landmarks and keyboard navigation without altering layout;
- add a descriptive title, meta description, canonical URL, Open Graph metadata, and Twitter card metadata;
- add a crawlable `sitemap.xml` and `robots.txt`;
- add server-rendered `HousePainter` JSON-LD using only verified UZCASA information;
- prevent `/warm` and `/bold` from being indexed;
- retain descriptive alt text for meaningful project imagery and empty alt text for duplicate comparison layers;
- verify generated HTML and metadata locally before deploying the committed result to Vercel production.

It will not:

- add a city, address, service area, opening hours, price range, license claim, rating, review count, or legal business name that has not been verified;
- mark placeholder testimonials as real reviews in structured data;
- create location pages or service pages;
- add visible search phrases solely for rankings;
- change imagery, colors, typography, spacing, layout, animations, or responsive behavior;
- add a new dependency.

## Current-State Findings

The approved page already has several strong foundations:

- one H1: “Painting, repairs, and home care, done right.”;
- one H2 per major section and H3 elements for services, projects, trust points, and process steps;
- semantic sections, articles, figures, lists, and form controls;
- a labelled desktop navigation and an accessible mobile menu that closes on Escape and restores focus;
- descriptive alt text for the hero and representative project imagery;
- responsive `next/image` delivery;
- natural service language covering interior and exterior painting, decorative tile painting, drywall repair, pressure washing, home maintenance, and other improvement work.

The missing or incomplete foundations are:

- no canonical URL or `metadataBase`;
- no Open Graph or Twitter metadata;
- no sitemap or robots route;
- no structured data;
- header and footer currently sit inside the `<main>` landmark;
- no skip link to the primary content;
- social icon links in the footer have generic accessible names;
- `/warm` and `/bold` duplicate the business content and are currently indexable;
- the root metadata still identifies `v0.app` as the generator.

## Architecture

### Central site and SEO configuration

Create `lib/seo.ts` as the single source of truth for:

- site name;
- canonical origin;
- landing-page title and description;
- representative social image details;
- verified structured-data fields;
- service catalogue used by JSON-LD.

The canonical origin will resolve from `NEXT_PUBLIC_SITE_URL` and fall back to `https://uzcasa.vercel.app`. URL construction will use the `URL` API so metadata, sitemap, robots, and JSON-LD cannot drift apart.

The existing `lib/content.ts` remains the source for verified contact details, social profiles, service names, service descriptions, and the hero image. SEO configuration may derive from this content instead of duplicating those values.

### Metadata

The root layout will define:

- `metadataBase` from the central canonical origin;
- title: `UZCASA | Residential Painting & Home Maintenance`;
- a concise description that mentions the actual service mix naturally;
- canonical `/`;
- Open Graph type `website`, URL `/`, site name `UZCASA`, locale `en_US`, title, description, and representative hero image;
- a `summary_large_image` Twitter card using the same title, description, and image;
- application name, creator, and publisher as `UZCASA`;
- search-engine robots directives allowing indexing and normal image previews for the production landing page.

The obsolete `generator: "v0.app"` field will be removed.

The existing 1200×960 hero image will be the initial social image. This avoids generating a new asset or using a logo/text graphic. Its metadata will include accurate dimensions and descriptive alt text. A purpose-built 1.91:1 social image can replace it later without changing the metadata architecture.

### Crawl routes

Create `app/sitemap.ts` using Next.js `MetadataRoute.Sitemap`. It will return only the canonical homepage URL with an appropriate `changeFrequency` and priority. It will not use `new Date()` as a fake per-build modification time.

Create `app/robots.ts` using `MetadataRoute.Robots`. It will:

- allow `/` for all crawlers;
- disallow `/warm` and `/bold`;
- expose the canonical sitemap URL;
- expose the canonical host.

The sitemap intentionally excludes preview routes. The robots exclusions reduce unnecessary crawling; route-level `noindex` metadata provides the authoritative indexing instruction.

### Preview-route indexing controls

Both `app/warm/page.tsx` and `app/bold/page.tsx` will export route metadata with:

- `robots.index: false`;
- `robots.follow: false`;
- Googlebot equivalents;
- a preview-specific title that does not compete with the landing page;
- canonical `/`.

The routes will continue to build and render for internal visual reference. No visible code in either route changes.

### Structured data

Render one JSON-LD script in the server-rendered landing page. The root entity will use `@type: "HousePainter"`, a Schema.org subtype of `HomeAndConstructionBusiness` and `LocalBusiness`.

The first version will contain only verified information:

- `@context` and `@type`;
- stable `@id` based on the canonical homepage URL;
- business name `UZCASA`;
- canonical URL;
- the existing business description;
- E.164 telephone number `+16175711114`;
- email `uzcasa8@gmail.com`;
- representative hero image URL;
- Instagram, Facebook, and TikTok profiles in `sameAs`;
- an `OfferCatalog` describing the six services already shown on the page.

It will deliberately omit address, `areaServed`, geo coordinates, opening hours, price range, aggregate rating, reviews, founding date, legal identifiers, and license data. Google requires an address for LocalBusiness rich-result eligibility, so this staged markup is intended for honest machine-readable entity context, not a claim that the page currently qualifies for that rich result.

The JSON will be serialized on the server and escape `<` as `\u003c` before insertion. It will add no client JavaScript.

### Semantic HTML and accessible navigation

Restructure only the outer document landmarks:

- render the sticky `<header>` before `<main>`;
- assign `id="main-content"` to `<main>`;
- render `<footer>` after `<main>`;
- keep the sticky mobile contact `<aside>` outside the main content;
- add a visually hidden “Skip to main content” link as the first focusable element;
- preserve the labelled primary navigation and mobile navigation;
- keep all existing section IDs and CTA destinations;
- give footer social links descriptive accessible names such as “Follow UZCASA on Instagram.”

Each major section will gain an `aria-labelledby` connection to its existing H2. Heading IDs will be stable and descriptive. This does not alter the heading copy or appearance.

The current hierarchy remains:

1. one H1 describing the overall business offering;
2. H2 headings for Services, Proof of Work, Why Choose UZCASA, How It Works, Testimonials, and Contact;
3. H3 headings for individual services, projects, trust points, and process steps.

### Link text and image alternatives

Visible text links already use action-oriented labels such as “Get a Free Quote,” “Call Now,” “Read Google Reviews,” and named navigation destinations. These remain unchanged.

Icon-only social links must receive brand- and destination-specific accessible names. The UZCASA logo link retains its home label.

Meaningful image alternatives remain concise and contextual. The clipped “before” layer in each comparison keeps `alt=""` because the adjacent visible “after” layer describes the same comparison and the component itself exposes an accessible group label; reading both would be repetitive. Placeholder imagery remains explicitly described as representative wherever the current content does so.

## Local Search Readiness

The landing page already uses the actual service vocabulary a homeowner would expect: residential painting, interior and exterior painting, decorative tile painting, drywall repair, pressure washing, and home maintenance. Metadata and structured data will reinforce this existing meaning without repeating city placeholders or unnatural keyword variants.

When the real service area is verified, a later pass can safely add:

- city and region to the title and description where natural;
- `address` and `areaServed` to JSON-LD;
- service-area content visible to customers;
- local service pages only where each page provides unique, useful information;
- a custom production domain and corresponding canonical origin;
- verified Google Business Profile and review links.

## Error Handling and Configuration Safety

- The canonical origin must be a valid absolute `http:` or `https:` URL.
- The value will be normalized to an origin without a trailing path, query, or hash.
- Local development and builds work without environment configuration by using the Vercel production fallback.
- No structured-data property appears when its underlying fact is not verified.
- Sitemap, robots, metadata, and JSON-LD share the same URL helper.
- Preview-route exclusion is enforced independently by both route metadata and robots policy.

## Verification Strategy

Add focused source tests that verify:

- canonical fallback and environment-driven origin behavior;
- metadata title, description, canonical, Open Graph, and Twitter configuration;
- one JSON-LD script with `HousePainter`, verified contact details, social URLs, and all six service names;
- absence of fabricated address, area, ratings, reviews, and opening hours;
- `/sitemap.xml` includes only `/`;
- `/robots.txt` references the sitemap and excludes `/warm` and `/bold`;
- both preview routes export `noindex, nofollow` metadata;
- the homepage source contains one H1 and correctly ordered H2/H3 headings;
- the outer landmark order is skip link, header, main, footer, mobile contact aside;
- meaningful images keep descriptive alt text and comparison duplicate layers keep empty alternatives;
- navigation and social links retain descriptive accessible names.

Run the existing image, mobile-contact, quote-email, and visual-regression tests alongside the new SEO suite, then run TypeScript and a production build.

Start the production build locally and verify in rendered output:

- exactly one H1;
- expected heading hierarchy and landmarks;
- canonical, description, Open Graph, Twitter, and robots meta elements;
- parseable JSON-LD with no unverified business properties;
- successful `/sitemap.xml` and `/robots.txt` responses;
- `noindex, nofollow` on `/warm` and `/bold`;
- no horizontal overflow or visual changes at mobile and desktop widths;
- no browser errors and no regressions in menu, slider, carousel, form, or contact behavior.

After all checks pass, commit the runtime source, deploy that exact commit to the linked Vercel project, and repeat the metadata, crawl-route, responsive, and error-log smoke checks on `https://uzcasa.vercel.app`.

## Acceptance Criteria

The work is complete when:

- `/` exposes one H1 and a logical, verified H2/H3 hierarchy;
- header, main, footer, sections, figures, articles, lists, form, navigation, and contact aside use appropriate landmarks;
- the first keyboard focus target is a working skip link;
- title, description, canonical, Open Graph, and Twitter metadata resolve to the configured canonical origin;
- every meaningful landing-page image has an accurate alternative and no duplicate comparison image is announced twice;
- `/sitemap.xml` exposes only the canonical homepage;
- `/robots.txt` allows the homepage, references the sitemap, and excludes preview routes;
- `/warm` and `/bold` emit `noindex, nofollow`;
- one parseable `HousePainter` JSON-LD entity contains only verified UZCASA details and all six visible service categories;
- no visible city placeholder, invented local claim, rating markup, testimonial markup, or keyword stuffing is introduced;
- the approved design remains visually unchanged at mobile and desktop sizes;
- all existing and new tests, TypeScript, production build, local browser checks, deployment, and production smoke checks pass.
