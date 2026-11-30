---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/our-work/page.tsx","app/see-your-room/page.tsx","app/studio/page.tsx"]
---

# Surface brief: home (`/`)

Mode: Persuade. Audience: Greater Boston homeowners (many older, often on a phone) deciding whether UZCASA is a trustworthy local crew. Action: call (617) 571-1114 or request a free written estimate. Proof on hand: real crew in the yellow uniform, real exterior and two bedroom jobs, licensed (MA HIC) and insured, Google reviews exist (profile URL not yet supplied). Constraints: no invented reviews, ratings, years or job specifics; HIC number not supplied. Decision (round 3): the Google reviews line renders nothing until the real profile URL exists, because an unlinkable reviews claim cannot be checked by the visitor and a reviewer read the placeholder as unfinished; the honest-blank rule still applies to the HIC credential, which shows 'number on request'. The owner is told this proof is held back pending the URL.

Related surfaces in the same world: `/our-work`, `/see-your-room` (AI preview tool), `/studio` (3D color studio), 404.

## Direction contract

THESIS: The site is the paint counter's custom-mix label system: every job is spelled out like a gallon mixed to order, exact and labeled. It refuses the local-contractor template (split hero photo, three icon cards, testimonial carousel, form) and its luxury-editorial opposite.

OWN-WORLD: Wet paint fields own whole regions: uniform yellow #F2C230 for the hero and calls to action, forest #1D4F45 for the tools band and footer, with drawdown streaks and a roller-edged bottom. Content rides on bright label stock (#FDFDFA) printed in thermal black (#141617): a black header band in expanded Archivo caps, 2px printed rules between formula rows, a barcode edge, a paint-dab circle. Paint-counter artifacts per section: tint label, job ticket, chip strip, drawdown card, order ticket, a can lid printed in thermal-ink rings. Archivo condensed heavy is the one display voice; Figtree carries body copy at 18px+.

STORY: In seconds the visitor understands: local Watertown crew, licensed and insured, painting and repairs, free written estimate. They believe it from the real crew photos, real jobs and the itemised "formula" of how the work is done. They act by giving name, phone and job type right in the hero label, calling, or sending a fuller order ticket with photos; the AI preview and 3D studio are offered as "try the color first", never in the way.

FIRST VIEWPORT: Label-stock nav strip across the top (logo + UZCASA, links, phone, Free estimate). Full-bleed wet yellow field with a roller-edged bottom. Left ~62%: one large tint label: black header band "UZCASA CUSTOM MIX · WATERTOWN, MA"; a literal H1 naming trade and place ("Painting & repairs in Greater Boston") at up to 88px condensed; a one-line lede; three formula rows (below the strip) that carry facts a homeowner needs rather than restating the lede (PREP: floors and furniture covered, walls patched and primed; FINISH: edges cut in by hand, rooms left clean every day; PRICE: a written estimate before any work starts); the credentials band below carries Licensed, Insured and Based in, so the estimate is stated once; a barcode spine down the label's right edge. Final order at every width (one DOM order, no CSS reordering): lede, then the working 3-field strip (name, phone, job type) with the primary button "Get a free estimate", then the three formula rows, so the action stays in the first screen from 390×844 to 1440×900. Right: a printed can lid (thermal-ink rings on label stock) with the real crew photo as its paint dab, a phone tag and a lid sticker reading "Look for the yellow uniform" (insurance is already stated in the lede and the credentials band; the sticker ties the page to the uniform homeowners see at the door). The sticker shows from 1280px up; below that it covered the crew photo. Revised after round 1: the paint metaphor lives in the visual chrome and the label headers, never in headings or step names, which stay literal for older readers; three rows (not four) keep the working form inside a 900px first viewport.

FORM: Mixed to Order (paint-counter custom-mix tint labels and can lids), position 7 of the ordered list, assigned by the roll. seed:fb5dafe70ea163b2. Raises: annotation leader lines on real job photos (from Marker Zine); one job held at a time in Our Work (from Event Display); truthful contents with honest blanks (from Ekiben Wrapper); process as layered coats on a drawdown card (from Coiled Earth Tower); one monumental type voice (from Alphabet Storm). Signature interaction: the roller pass, a clip-path reveal that rolls paint on left to right (hero field on load, drawdown coats on scroll), static under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
