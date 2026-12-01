---
name: UZCASA Painting & Maintenance
description: The paint counter's custom-mix label system for a local Watertown painting and repair crew.
colors:
  uniform-yellow: "#f2c230"
  uniform-yellow-hover: "#ffd34d"
  uniform-yellow-lit: "#f6cb3d"
  uniform-yellow-shade: "#ecba2a"
  forest: "#1d4f45"
  forest-deep: "#12362f"
  forest-lit: "#215a4f"
  forest-shade: "#18453c"
  thermal-ink: "#141617"
  label-stock: "#fdfdfa"
  primer: "#f1f1ec"
  muted-ink: "#4b5156"
  printed-rule: "#c9c9c1"
  steel: "#b9bec2"
  danger: "#a4231b"
  ok: "#1b6b45"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "clamp(46px, 6.2vw, 88px)"
    fontWeight: 820
    lineHeight: 0.92
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 72"
  headline:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "clamp(38px, 4.8vw, 64px)"
    fontWeight: 820
    lineHeight: 0.92
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 72"
  title-lg:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0em"
    fontVariation: "'wdth' 86"
  title:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0em"
    fontVariation: "'wdth' 86"
  step:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.25
  lede:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.375
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  field-label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.11em"
    fontVariation: "'wdth' 125"
  label-lockup:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.11em"
    fontVariation: "'wdth' 125"
rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "18px"
  pill: "999px"
spacing:
  gutter-mobile: "20px"
  gutter-desktop: "40px"
  container: "1240px"
  section-mobile: "80px"
  section-desktop: "112px"
  label-row: "11px 22px"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.label-stock}"
    rounded: "{rounded.sm}"
    padding: "0 26px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
  button-accent:
    backgroundColor: "{colors.uniform-yellow}"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.sm}"
    padding: "0 26px"
    height: "56px"
  button-accent-hover:
    backgroundColor: "{colors.uniform-yellow-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.sm}"
    padding: "0 26px"
    height: "56px"
  button-secondary-hover:
    backgroundColor: "{colors.thermal-ink}"
    textColor: "{colors.label-stock}"
  button-small:
    padding: "0 18px"
    height: "46px"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.sm}"
    padding: "12px 14px"
    height: "54px"
  chip:
    backgroundColor: "{colors.label-stock}"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "46px"
  chip-selected:
    backgroundColor: "{colors.thermal-ink}"
    textColor: "{colors.label-stock}"
  tint-label:
    backgroundColor: "{colors.label-stock}"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.md}"
  tint-label-head:
    backgroundColor: "{colors.thermal-ink}"
    textColor: "{colors.label-stock}"
    typography: "{typography.label}"
    padding: "12px 22px"
  pin-tag:
    backgroundColor: "{colors.label-stock}"
    textColor: "{colors.thermal-ink}"
    rounded: "{rounded.xs}"
    padding: "6px 10px"
---

# Design System: UZCASA Painting & Maintenance

## Overview

**Creative North Star: "Mixed to Order"**

The site is the paint counter's custom-mix label system. Every job is spelled out like a gallon tinted to order: exact, itemised and labeled. Wet paint fields own whole regions of the page (uniform yellow for the crew, the estimate request and the inner page heads; forest for the tools band and footer), and the content rides on bright label stock printed in thermal black: a black header band in expanded caps and 2px printed rules between formula rows.

The home hero is the one region that is not a paint field: one real job, one label. A real UZCASA exterior repaint is the one full-bleed photograph on the site, shown bright and as shot, with no scrim and no filter, and a single tint label sits low on its left carrying the literal headline and the working estimate form. On phones and tablets the photo stacks above the label and the label overlaps its lower edge. Yellow reaches the hero only as the roller stroke along its bottom edge, not as a field.

The density is that of a well-filled counter label: generous 18px+ body type for older readers, large controls, one monumental condensed display voice, and small expanded caps only where a printed label would carry them (label headers, row keys, pin tags, footer column heads). The paint metaphor lives in the chrome and the label headers; headings and step names stay literal ("Painting & repairs in Greater Boston", "Free written estimate").

The world refuses the local-contractor template (split hero photo, three icon cards, testimonial carousel, form) and its luxury-editorial opposite. Proof is real crew and real jobs, annotated like a spec sheet.

**Key Characteristics:**
- Full-bleed wet paint fields with roller nap texture and a roller-edged bottom that laps 14px over the next section.
- Label-stock cards with a thermal-ink header band and ruled formula rows.
- Archivo condensed heavy as the only display voice; Archivo expanded caps as the printed-label voice; Figtree for everything read.
- Paint-counter artifacts per section: tint label, job ticket, chip strip, drawdown card, order ticket.
- A photographic hero: one real job shown as shot, with one tint label carrying the headline and the estimate form.
- One signature motion: the roller pass, a hard-edged clip-path reveal that rolls left to right, or the way the visitor moved when switching jobs.

## Colors

Two wet paint colors from the crew's own world (the uniform shirt and the forest of the logo) on a primer-gray ground, with label stock and thermal ink doing all the reading work.

### Primary
- **Uniform Yellow** (`uniform-yellow`): the color of the crew's shirt. Owns the crew section, the estimate-request field, the Our Work and studio page heads and the 404/thanks pages as a full-bleed wet field, and the hero's 14px roller stroke along its bottom edge (the hero itself is a photo, not a field). Also the accent button, the text selection, the focus halo, credential keys on ink, and pin dots. Never used as small text on light grounds.
- **Uniform Yellow, fresh** (`uniform-yellow-hover`): hover state of the accent button only.
- **Uniform Yellow, lit and shaded** (`uniform-yellow-lit`, `uniform-yellow-shade`): the two outer stops of the yellow field's wet sheen, `linear-gradient(104deg, #f6cb3d 0%, #f2c230 46%, #ecba2a 100%)`, under the lap streaks. Field material only, never a fill on its own.

### Secondary
- **Forest Green** (`forest`): the primary action color (every "Get a free estimate" button), the "See your colors" tools field, the footer field, and the deepest coat of the drawdown card. Also the caret and native control accent.
- **Forest Shade** (`forest-deep`): primary button hover and the html overscroll background behind the footer.
- **Forest, lit and shaded** (`forest-lit`, `forest-shade`): the outer stops of the forest field's sheen, `linear-gradient(104deg, #215a4f 0%, #1d4f45 50%, #18453c 100%)`. Field material only.

### Neutral
- **Thermal Ink** (`thermal-ink`): all body text, 2px printed rules, label header bands, input and chip strokes, the credentials band, and the ground behind the hero photo while it loads.
- **Label Stock** (`label-stock`): every tint label, ticket and card surface; text on forest and ink fields.
- **Primer** (`primer`): the neutral ground between paint fields (body background, services and process sections) and the ground under the hero label below 1024px.
- **Muted Ink** (`muted-ink`): ledes, supporting copy, label row keys. Passes AA on primer and label stock at 18px.
- **Printed Rule Gray** (`printed-rule`): light rules and the first (primer) coat of the drawdown card.
- **Steel** (`steel`): the uniform's gray sleeves; reserved neutral.
- **Danger** (`danger`) and **OK Green** (`ok`): field errors and "Request received" confirmations only.

Chip strip and drawdown ramps are local tints of forest, set inline in their components: services `#e3ebe5 → #c4d6cb → #97b7a7 → #6c9a88 → #2f6a5c → #163f37` (ink text on the four light shades, white on the two deep), process `#c9c9c1 → #f4f2ea → #7fa596 → #1d4f45`.

### Named Rules
**The Two Wet Colors Rule.** Only uniform yellow and forest may flood a region as a paint field. Everything else is label stock, primer or ink. The lit and shaded stops exist only inside those two fields' sheen gradients.

**The Forest Acts, Yellow Owns Rule.** The primary button is forest even on a yellow field; yellow is the field and the accent, not the default action.

## Typography

**Display Font:** Archivo variable, width axis (with Arial Narrow, system-ui)
**Body Font:** Figtree (with system-ui, -apple-system, Segoe UI)
**Label Font:** Archivo at 125% width, uppercase, tracked

**Character:** One heavy condensed poster voice set tight against a friendly, round, very legible body face; the same Archivo family, stretched wide and tracked, prints the labels.

### Hierarchy
- **Display** (820, 72% width, word-spacing 0.06em, line-height 0.92): page H1s. Our Work at `clamp(46px, 6.2vw, 88px)`; the hero tint label's H1 at 40px on phones, 46px from 420px and `clamp(46px, 5vw, 72px)` from 640px; studio, thanks and 404 between 72px and 80px at most.
- **Headline** (820, 72% width, `clamp(38px, 4.8vw, 64px)` up to 64px, 0.92): section H2s, max ~18ch. The crew section's phone numeral uses the same voice at `clamp(30px, 9vw, 60px)`.
- **Title, large** (800, 86% width, 34px, line-height 1, letter-spacing 0, word-spacing 0.08em): card and ticket titles (the two try-it cards, the home job ticket, each Our Work job ticket).
- **Title** (same voice, 32px): service titles in the chip strip.
- **Numerals** (display voice at 44px): drawdown coat numbers and the "Thanks, name." confirmation on the order ticket.
- **Step heading** (Figtree 800, 24px, leading tight): drawdown steps.
- **Lede** (Figtree 500, 19–20px, muted ink or ink on a field; 18px on phones in the hero): the one paragraph under an H1 or H2, held to 46–52ch.
- **Body** (Figtree 400–500, 18px, 1.55): paragraphs held to 40–52ch; input text; label row values (Figtree 650 at 18px); buttons (800 at 18px).
- **Secondary** (Figtree 400–700, 16–17px): helper lines under forms, confirmation notes, credential values, footer copy and lists, figcaptions, disclosure summaries, nav links (600 at 16px), small buttons (16px).
- **Field label** (Figtree 700, 15–16px): labels above inputs: 15px in the hero quick form (`.field > span`), 16px on the order ticket.
- **Label** (Archivo 700–750, 125% width, 13–14px, 0.11–0.16em tracking, uppercase): label header bands (13px on phones), formula row keys, pin tags (13px), credential keys, the hero form's "Start your free estimate" line, footer column heads.
- **Lockup subtitle** (label voice at 11px): "Painting & Maintenance" under the UZCASA wordmark in the header only, shown from 400px below 768px and from 1280px up. It belongs to the logo lockup, not to the label scale.

### Named Rules
**The One Monumental Voice Rule.** Archivo condensed heavy is the only display face. No second display family, no italic display.

**The Printed Label Rule.** Expanded caps appear only where a printed label would carry them: header bands, row keys, pin tags, credential keys, footer column heads. They never sit as a kicker above a section heading.

**The Floor of Eighteen Rule.** Anything a visitor reads as a paragraph is 18px or larger. Supporting lines (helper text, footer, nav, captions, credential values) sit at 16–17px, field labels at 15–16px, label caps at 13–14px, and only the logo lockup's subtitle goes to 11px. Nothing else drops below 13px.

**The Open Narrow Rule.** Below ~48px the display voice never stays at 72% width: any `h3`, `h4`, `legend`, `label`, `p` or `span` set in `.display` opens to 86% width, weight 800, letter-spacing 0, word-spacing 0.08em, line-height 1. A heading element outside that list set this small (the Our Work ticket `h2` at 34px) applies the same values inline.

## Layout

A single centered container (`min(100% - 40px, 1240px)` on phones, `min(100% - 80px, 1240px)` from 768px) inside full-bleed fields. Sections breathe at 80px vertical on phones and 112px from 768px.

The hero is layered, not split. From 1024px it is a flex column aligned to the bottom, at least `clamp(600px, calc(100svh - 78px), 940px)` tall: the photo fills it (`object-position: 50% 42%`), the pin tag sits 24px from the top, right-aligned to the 1240px container (z 1), the tint label sits low on the left of the container (z 2, max 600px) with 72px above and 64px below it, and the roller stroke runs along the bottom (z 5). Below 1024px the photo stacks above the label on a primer ground and the label runs the full container width: phones get a `clamp(170px, 44vw, 300px)` strip that the label overlaps by 40px (44px below it); from 640px the 16:9 photo shows whole at `min(56.25vw, 576px)` and the label overlaps it by 64px (60px below it).

Two-column splits are asymmetric and content-led: process copy to drawdown at 0.8:1.4 with a sticky left column, job photo to ticket on Our Work. Everything collapses to one column below 1024px. The chip strip runs 1, 2 then 3 columns, hiding each shade's "included" list behind a disclosure on phones.

The home job switcher keeps one constant frame for every job: 16:10 from 640px, 4:3 on phones, so switching never reflows the page. Portrait jobs do not change the frame; they hang inside it as a print. Below 1024px the order is photo, thumbnails, ticket, then the "View the job photos larger" link in one column (20px row gap): the three thumbnails sit directly under the photo as `clamp(84px, 24vw, 120px)` squares 12px apart, so a tapped job's roller pass stays in view, and the photo is capped at `max(320px, calc((100svh - 300px) * 1.6))` wide so the photo and its thumbnails fit one view on short screens. From 1024px it splits 1.45:1 (1.6:1 from 1280px), the photo spanning the left column and the ticket, the thumbnails (thirds of the column) and the link stacked on the right.

Inside a tint label, formula rows stack key-over-value whenever the label itself is under 440px wide (a container query on `.tint-label`), and on every phone below 640px, so narrow columns in wide viewports stack too. Buttons may wrap to two centered lines below 640px (line-height 1.2, 10px block padding) instead of overflowing.

The header is a sticky 76px label-stock strip with a 2px ink rule; it un-sticks on short landscape screens. Below 1024px its menu opens as an overlay panel hung from the header's bottom edge, over the page rather than pushing it down. Phones get a bottom mobile bar for call and estimate, and scroll padding accounts for both bars.

## Elevation & Depth

Depth is physical, like paper labels stuck on painted walls: fields are flat and textured, labels lift off them with a soft warm drop, and the hero label lifts off the photo the same way. There are no glass surfaces, no gradients-as-decoration beyond the paint fields' own sheen and lap streaks, and no hard offset shadows.

Paint fields stack by z-index so each roller edge laps onto the section below it: `.edge-roller` sits at z-index 2, and an `.edge-roller` that directly follows another drops to 1, so the earlier field's lap always lies over the later one.

### Shadow Vocabulary
- **Label lift** (`box-shadow: 0 1px 0 rgb(0 0 0 / 0.05), 0 2px 3px rgb(60 40 0 / 0.12), 0 26px 50px -18px rgb(70 48 0 / 0.42)`): every tint label and ticket.
- **Chip strip** (`box-shadow: 0 2px 3px rgb(0 0 0 / 0.08), 0 30px 60px -30px rgb(0 0 0 / 0.35)`): the services strip.
- **Button press lip** (`box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.22)`; 0.14 on accent): a printed bottom edge on solid buttons, not an elevation.

### Named Rules
**The Paper On Paint Rule.** Only label stock casts shadows, and the shadow is warm (brown-tinted) to read against yellow; the hero label keeps the same warm lift over the photo. Paint fields, primer and the photo never cast.

## Shapes

Corners are gently cut, like die-cut label stock: 6px on buttons, inputs and thumbnails, 10px on labels, tickets, the chip strip, photos and panels, 4px on pin tags and the global focus ring. The full-bleed hero photo is the one square-edged photograph. Chips are full pills. Swatches and pin dots are true circles. Rules are always 2px solid ink (dashed at 35% ink for a perforation). The one organic edge is the roller edge: an irregular 16px masked lap along the bottom of a paint field.

## Components

### Buttons
Solid, heavy and obvious, sized for older thumbs.
- **Shape:** gently rounded (6px), 56px tall, 26px side padding; small variant 46px with 18px padding.
- **Primary:** forest with label-stock text, Figtree 800 at 18px, inset 3px dark lip. Used for every estimate action.
- **Accent:** uniform yellow, ink text, 2px ink stroke. For actions on ink or forest fields.
- **Ink:** thermal ink with label-stock text.
- **Secondary:** transparent with a 2px ink stroke; fills ink on hover. A light variant uses a white stroke on forest.
- **Hover / Focus / Active:** hover shifts to the deep or fresh shade (fine pointers only); active scales to 0.97 over 160ms; focus is the global ring (3px ink outline, 3px offset, 7px yellow halo, 4px radius; inverted on dark fields).
- **Phones:** below 640px labels may wrap to two centered lines rather than overflow; long labels like "Get an estimate for interior painting" stay whole.

### Chips
- **Style:** 46px pill, 2px ink stroke, label-stock fill, Figtree 700 at 16px.
- **State:** pressed, selected or checked inverts to ink fill with label-stock text. Used in the 3D studio part and room pickers.

### Swatches
46px circles with a faint 2px ink ring and an inner wet-paint highlight; the selected swatch gets a 3px ink outline offset 3px.

### Tint Label (signature)
The label-stock card every section's content rides on.
- **Corner Style:** 10px, clipped.
- **Head band:** thermal ink, label-stock text in expanded caps 14px at 0.16em tracking, 12px by 22px, split left and right (product name, place or count).
- **Formula rows:** a 2px ink rule above the rows, each row a key column (`minmax(8.5em, 11em)`, expanded caps in muted ink) and a value column (Figtree 650, 18px), ruled 2px between; rows stack when the label is under 440px or the viewport under 640px. Used in the job tickets (Service, In the photo) on home and Our Work.
- **Shadow:** label lift.
- **Hero variant:** head band "UZCASA custom mix" with the city on the right (from 420px), the literal H1 and lede, then the three-field quick estimate form under a 4px double ink rule. No formula rows.
- **Variants:** job ticket (home: one job held at a time with a "01 of 03" counter, every job's ticket body stacked in one grid cell so the label always holds the tallest one's height and nothing below it moves; Our Work: one ticket per job, sticky beside its photo, numbered in the head band, closing with a primary button that pre-fills the order ticket with that job's service and a note, then scrolls to it and focuses its heading), order ticket (estimate request), tool panels in the AI preview and 3D studio, which add a 2px ink stroke.

### Inputs / Fields
- **Style:** white fill, 2px ink stroke, 6px radius, 54px tall, Figtree 500 at 18px; label above in Figtree 700 at 15–16px; select uses a custom ink chevron; textarea 128px minimum.
- **Focus:** 4px yellow ring inside a 6px ink ring.
- **Error:** danger stroke with a faint danger halo and a 15px danger message below.

### Navigation
Label-stock strip, 76px, 2px ink bottom rule. Logo plus "UZCASA" in expanded caps at 18–19px tracked 0.16–0.2em, with the 11px lockup subtitle where it fits. Links are Figtree 600 at 16px, primer fill on hover, underline for the current page; the phone number is Figtree 800 with tabular numerals; "Free estimate" is a small primary button. Below 1024px the links fold into a menu: an overlay panel absolutely positioned under the sticky header, full width, label stock, scrolling inside itself up to the viewport height below the strip (`calc(100dvh - 76px)`), with 56px rows of 20px Figtree 700 links ruled at 15% ink, a call and an estimate button, a soft drop (`0 18px 30px -18px rgb(20 22 23 / 0.45)`), and a closing 2px ink rule along its bottom edge. Below 640px the strip shows a secondary "Call" button; phones also get a bottom bar.

### Hero: One Real Job, One Label (signature)
The real UZCASA full exterior repaint (`exterior-repaint.jpg`, 16:9) as the first screen, bright and untouched: `object-position: 50% 42%`, no scrim, no filter. One hero tint label carries the H1, lede and quick estimate form. A pin tag reads "Our job · Full exterior repaint" at the top right ("Our job" alone on phones), decorative and `aria-hidden`. A 14px yellow roller stroke runs along the bottom edge and rolls on at load.

### Credentials Band
A thin thermal-ink field directly under the hero carrying three facts only: Licensed (MA HIC, "number on request" until supplied), Insured and Based in. Each item is a yellow check, a yellow label-caps key and a 17px Figtree 600 value in label stock; two columns on phones, a single row from 1024px. The free estimate is stated in the hero (the form's "Start your free estimate" line), not repeated here. A "Read our Google reviews" link renders only when a real profile URL exists; until then the band shows nothing in its place.

### Chip Strip (signature)
The services grid as one paint-chip card: six shades of the forest ramp, light to deep, each a service with a 32px title, summary and a checked list, inside a 2px ink border with a 10px radius.

### Drawdown Card (signature)
The process as coats on a drawdown card: four ruled rows, each a coat of the process ramp, a 44px display numeral in an ink-ruled column, a 24px heading and body. Coats roll on left to right as the card enters the viewport, staggered 160ms.

### Job Switcher (signature)
The home work section ("Jobs around Greater Boston") holds one job at a time in a single frame: a 2px ink border, 10px radius, ink ground, 16:10 from 640px and 4:3 on phones, constant across all three jobs.
- **Landscape jobs** fill the frame (`object-fit: cover`).
- **Portrait jobs** hang as a print on the forest paint mat: the frame becomes a `field-forest` field and the photo sits centered at full height at its own aspect ratio, edged left and right with a 2px ink rule.
- **Pins** annotate all three jobs, from 640px (see Pins).
- **Thumbnails:** three square buttons, 6px radius, 2px stroke (ink when selected, 40% ink otherwise), scale 0.97 on press. One yellow selection ring (4px uniform yellow, 6px radius) travels between them rather than each thumbnail carrying its own.
- **Ticket:** the home job ticket (see Tint Label), its count window ticking in the head band.
- **Roller bar:** during a pass, a yellow roller (`clamp(14px, 2.4vw, 22px)` wide) rides the wet edge, shaded `#c99a14 → #ffd34d → #f2c230 → #b98c10` with 2px ink ends and a soft 18px ink glow. It is roller material, shown only in motion.

### Pins
Annotation leader lines on real job photos: a 16px yellow dot with a 3px ink ring, a 2px ink leader (22px, 44px from 768px; held at 22px on portrait prints so tags stay over the photo), and a label-stock tag in expanded caps. On the home job switcher every job carries pins from 640px; on phones the ticket's "In the photo" row carries the same list. Also used alone as photo captions ("Sample room, before") and as the "View larger" tag on job photos.

### Job Photo
On Our Work, each job photo is a button framed in a 2px ink border with a 10px radius and a "View larger" pin tag in its corner that lifts 2px on hover. It opens the full image in a native `<dialog>` (ink backdrop at 80%, image up to 96vw by 92dvh, an accent "Close" button top right); Escape, the button or a backdrop click dismisses it.

### Motion
The roller pass is the signature motion: a hard-edged `clip-path` reveal, used three ways.
- The hero's 14px roller stroke rolls on at load: 1100ms on `cubic-bezier(0.65, 0, 0.2, 1)` (`--ease-roll`), with an 80ms delay.
- Each drawdown coat rolls on as it scrolls into view: 1000ms on `--ease-roll`.
- Switching jobs on the home page rolls the next photo over the last: 720ms on `cubic-bezier(0.4, 0, 0.4, 1)` (`--ease-pass`), from just outside one edge of the frame to just past the other, in the direction the visitor moved (forward paints left to right, back paints right to left). A yellow roller bar rides the wet edge on the same clock, trailed by a faint wet sheen (60px of white from 15% to 0), and leaves the frame. The old photo's pins are painted over. Each new pin starts as the edge reaches it: dot (220ms), leader line drawing from the dot (200ms), then tag (240ms), all on `--ease-out`. A pass interrupted by a new choice keeps rolling under the new one, and the last fully painted photo stays underneath until a pass covers it, so the frame is never empty. Choosing a job that is still on the stack sends every pass above it back off the way it came; pins that have not landed yet hold still while it does. Turning a pass around keeps its current position (it never auto-rewinds).

Scrolling paints the page.
- Each paint field below the fold (crew, tools band, estimate request, footer) is rolled on once, left to right, once a band of it (18% of the screen, above the phone call bar) is in view: an 850ms `clip-path` pass on `--ease-pass`, with a roller (shaded bar, 2px ink edges, offset cast shadow) and a faint wet sheen riding the edge. Fields already on screen at load stay painted, and tapping "Free estimate" shows the estimate field already painted. Content hung on a field waits only for the time the roller still needs (340ms from the roll's start, less if it arrives later), then rises.
- Headings, ledes and cards rise in 18px over 640ms on `--ease-out` as they arrive, staggered 0/70/130/180/220/250ms. Groups taller than 60% of the screen arrive child by child. Only elements that start below the screen are ever hidden, and only by script.
- The service paint chips are swatched in from the top, one by one. The credential checks draw left to right.
- "How it works" keeps its heading sticky while each step's coat is laid on (700ms) as that step scrolls up past 80% of the screen. Each coat carries a painted copy of its step, so the text turns colour exactly at the wet edge.
- The first job is painted onto a bare primer frame the first time the work section arrives, and its ticket prints.
- The hero photo drifts down 8% of its height as the hero scrolls away (scroll-linked where supported, translate only; the gap it opens is always off screen).
- Anchor links scroll smoothly; route changes do not (`data-scroll-behavior="smooth"`).

Labels move like thermal-printed stock.
- When a job ticket changes, a fresh sheet feeds down out of the black header band over the old one: 480ms on `--ease-out`, with its leading edge inked (2px) and a soft drop below it. The old sheet's ink falls to 22% at once, so two jobs never read as one. The count in the band ticks up in 260ms.
- Estimate receipts print in the same way (460ms).
- The phone menu overlays the page and feeds down from the header with a `clip-path` (220ms), then feeds back up when it closes (180ms).

Supporting motion stays quiet and short:
- the job selection ring travels between thumbnails (300ms, `--ease-in-out`);
- the hero label card lands 20px on the first home view in a tab (600ms);
- the photo dialog scales in from 0.96 (220ms in, 150ms out);
- the phone disclosure animates its height and turns its chevron (240ms and 200ms);
- thumbnails zoom their image 5% under a mouse pointer (260ms);
- interface feedback (buttons, fields, pin tags) is 150–160ms on `--ease-out`.

Nothing loops, except one turntable: the 3D studio's exterior turns slowly on its own (0.09 rad/s, a turn in about 70 seconds) after 2 seconds idle, pausing for 3 seconds after any drag, turn or colour change. It never turns under reduced motion, and it stops while the studio is off screen or the tab is hidden.

The studio's whole-house tour opens the model like a doll's house, with one focal move per change:
- **Camera flights** run on `cubic-bezier(0.65, 0, 0.35, 1)`: 950ms between views, 750ms room to room, taking the short way round.
- **Outside → Inside** is a sequence:
  - the roof lifts straight up and out of frame (520ms, ease-in);
  - the walls facing you drop from 180ms (420ms on `--ease-out`, nearest first, 26ms apart, the stagger capped at 260ms);
  - the upper floor rises from 240ms (800ms).
- **Closing** reverses that order. The upper floor seats first, then the roof comes down (650ms, ease-out).
- **Walls swap as you orbit:** they drop in 420ms and rise in 520ms.
- **Room tags** wait until the camera and the house have settled, then fade in together with their stems (160ms, 18ms apart). They disappear at once when you leave.
- **Walk inside** comes in over 1100ms:
  - the camera travels above the wall tops, then descends into the room, looking at it the whole way;
  - the walls rise around you once you are inside, and the ceilings close last;
  - leaving is the same path in reverse.
- **Walking** moves at 1.5m/s with short ramps (faster on long routes), pivoting before moving off rather than backing up.
- **Interrupting** any of these keeps its momentum rather than stopping dead.

Under reduced motion, reveals are static and painted, and changes become short fades with no movement:
- the job photo crossfades in 220ms, its pins with it;
- the new ticket fades in over blank label stock in 180ms (the old sheet is hidden, so there is no double exposure), and receipts fade in 200ms;
- the menu and the photo dialog fade in 150ms and out 120ms, and the phone disclosure fades its content in 150ms;
- the hero card and the roller stroke are simply there, and the selection ring jumps;
- in the 3D studio, every view change, fly-in and walk is a single cut, and tags appear without fading.

## Do's and Don'ts

### Do:
- **Do** flood a whole region with uniform yellow or forest as a textured paint field, finished with the roller edge where it meets primer.
- **Do** put content on label stock with a thermal-ink header band and 2px ink rules.
- **Do** use the forest primary button for every estimate action, at 56px tall.
- **Do** keep headings and step names literal; let the paint metaphor live in label headers, artifacts and chrome.
- **Do** annotate real job photos with pins rather than captions in a grid.
- **Do** keep reading text at 18px or larger and touch targets at 44px or larger.
- **Do** make every roller reveal static under reduced motion.

### Don't:
- **Don't** introduce a third paint field color or a second display family.
- **Don't** use expanded caps as a kicker or eyebrow above a section heading.
- **Don't** use hard offset shadows, glass, or decorative gradients outside the paint fields. The hero photo is shown as shot, with no scrim or filter over it.
- **Don't** fall back to the contractor template: split hero photo, three icon cards, testimonial carousel.
- **Don't** fabricate proof: no review quotes, star ratings, counts or job histories; label blanks honestly ("number on request"). A proof link without a real destination (the Google reviews line) is hidden, not stubbed.
- **Don't** set uniform yellow as text on primer or label stock.
