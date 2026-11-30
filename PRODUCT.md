# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Homeowners in Watertown, MA and the surrounding Greater Boston towns who need painting, repairs or upkeep on their own home. Many are older and not technical. They arrive from Google searches, Instagram/Facebook/TikTok, a neighbor's referral, or the phone number printed on the crew's uniform. Their job: decide quickly whether UZCASA is trustworthy and local, then call or send a quote request, often from a phone.

## Product Purpose
The public website of UZCASA Painting & Maintenance Service LLC. It exists to turn visitors into phone calls and written quote requests for free estimates. Success is more qualified calls and quote requests (with photos) from Greater Boston homeowners.

## Positioning
A local, uniformed crew that handles painting, drywall repair, pressure washing, decorative/tile painting and general home maintenance as one team, and lets homeowners see their own room finished before work starts (AI preview of their photo, plus a 3D color studio).

## Operating Context
- Homeowners usually call or text (617) 571-1114; the same number and "FREE ESTIMATE" are printed on the back of every uniform shirt.
- Quote requests arrive by email at uzcasa8@gmail.com (via Resend), with optional photos/videos of the job (Vercel Blob).
- The crew visits for a free written estimate before any work begins.
- Deployed on Vercel (uzcasa.vercel.app today).

## Capabilities and Constraints
- Services: interior and exterior painting; decorative / tile painting; drywall repair; pressure washing; home maintenance; other improvements (trim, caulking, staining, minor repairs).
- AI room preview may show: repainting (walls, ceiling, trim, cabinets), repairs (drywall, cracks, damage), cleanup, and furniture removal / staging. It follows the TypeCast room-editing playbook (change-mask composite onto the real photo, registration, judge gate, never serve unjudged output, label every AI image). Paid generation must be capped and abuse-resistant before keys go live. Model is configurable; default gpt-image-2.6 family.
- 3D color studio: a two-story colonial "Watertown-style" house to try colors room by room.
- Stack: Next.js 16 (App Router) + Tailwind 4 on Vercel. The designer's static redesign is kept at `design/reference/` as a visual reference.
- Open: MA HIC registration number, years in business, Google Business profile URL and review count/rating are not yet supplied.

## Brand Commitments
- Name: UZCASA (legal: UZCASA Painting & Maintenance Service LLC). Logo: mountains, pines and a house over a black "UZCASA" banner (`public/brand/`).
- Uniform: yellow shirt with gray sleeves/collar, gray cap, logo on chest; "FREE ESTIMATE (617) 571-1114" on the back.
- Voice: a trusted local crew; plain-spoken, confident, tidy. No hype.
- Contact: (617) 571-1114 · uzcasa8@gmail.com · Watertown, MA · Instagram @uzcasa8, Facebook uzcasa8, TikTok @uzcasa.

## Evidence on Hand
- Crew photos (owner-confirmed real): uniformed painter shots `design/reference/uzcasa-images/crew-*.jpg` and the 3072×5504 `branded-painter*` originals on branch `archive/nextjs-site`; two-person team on site `public/images/crew/`.
- Job photos: white two-story exterior (drone), two bedrooms with wallpaper accent walls (`public/images/work/`).
- Credentials (owner-confirmed): licensed in Massachusetts (HIC) and fully insured; has Google reviews.
- Do not fabricate: review quotes, star ratings, review counts, customer names, project histories, years in business, HIC number. The old site's "representative" portfolio case studies and sample reviews are not real and must not return.
- The "lighting-social-screenshot" images are another company's social posts; never use them.

## Product Principles
1. Every page leads to a call or a quote request; the phone number is never more than a glance away.
2. Proof over promises: real crew, real jobs, real credentials; nothing invented.
3. Older homeowners first: large type, obvious controls, plain words, works on an old phone.
4. Interactive tools serve the quote, never replace it; they must be fast, honest about being AI, and safe to run.

## Accessibility & Inclusion
WCAG 2.2 AA. Readable at large text sizes, 44px+ touch targets, full keyboard use, reduced-motion respected, no information carried by color alone.
