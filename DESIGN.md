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

The site is the paint counter's custom-mix label system. Every job is spelled out like a gallon tinted to order: exact, itemised and labeled. Wet paint fields own whole regions of the page (uniform yellow for the hero, the crew and the estimate request; forest for the tools band and footer), and the content rides on bright label stock printed in thermal black: a black header band in expanded caps, 2px printed rules between formula rows, a barcode spine, a can lid printed in ink rings.

The density is that of a well-filled counter label: generous 18px+ body type for older readers, large controls, one monumental condensed display voice, and small expanded caps only where a printed label would carry them (label headers, row keys, pin tags, footer column heads). The paint metaphor lives in the chrome and the label headers; headings and step names stay literal ("Painting & repairs in Greater Boston", "Free written estimate").

The world refuses the local-contractor template (split hero photo, three icon cards, testimonial carousel, form) and its luxury-editorial opposite. Proof is real crew and real jobs, annotated like a spec sheet.

**Key Characteristics:**
- Full-bleed wet paint fields with roller nap texture and a roller-edged bottom that laps 14px over the next section.
- Label-stock cards with a thermal-ink header band and ruled formula rows.
- Archivo condensed heavy as the only display voice; Archivo expanded caps as the printed-label voice; Figtree for everything read.
- Paint-counter artifacts per section: tint label, job ticket, chip strip, drawdown card, order ticket, can lid.
- One signature motion: the roller pass, a left-to-right clip-path reveal.

## Colors

Two wet paint colors from the crew's own world (the uniform shirt and the forest of the logo) on a primer-gray ground, with label stock and thermal ink doing all the reading work.

### Primary
- **Uniform Yellow** (`uniform-yellow`): the color of the crew's shirt. Owns the hero field, the crew section, the estimate-request field and 404/thanks pages as a full-bleed wet field; also the accent button, the text selection, the focus halo, credential keys on ink, and pin dots. Never used as small text on light grounds.
- **Uniform Yellow, fresh** (`uniform-yellow-hover`): hover state of the accent button only.
- **Uniform Yellow, lit and shaded** (`uniform-yellow-lit`, `uniform-yellow-shade`): the two outer stops of the yellow field's wet sheen, `linear-gradient(104deg, #f6cb3d 0%, #f2c230 46%, #ecba2a 100%)`, under the lap streaks. Field material only, never a fill on its own.

### Secondary
- **Forest Green** (`forest`): the primary action color (every "Get a free estimate" button), the "See your colors" tools field, the footer field, and the deepest coat of the drawdown card. Also the caret and native control accent.
- **Forest Shade** (`forest-deep`): primary button hover and the html overscroll background behind the footer.
- **Forest, lit and shaded** (`forest-lit`, `forest-shade`): the outer stops of the forest field's sheen, `linear-gradient(104deg, #215a4f 0%, #1d4f45 50%, #18453c 100%)`. Field material only.

### Neutral
- **Thermal Ink** (`thermal-ink`): all body text, 2px printed rules, label header bands, input and chip strokes, the credentials band, the barcode.
- **Label Stock** (`label-stock`): every tint label, ticket and card surface; text on forest and ink fields.
- **Primer** (`primer`): the neutral ground between paint fields (body background, services and process sections).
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
- **Display** (820, 72% width, word-spacing 0.06em, `clamp(46px, 6.2vw, 88px)` up to 88px; 40px on phones, 46px from 420px; line-height 0.92): page H1s (the hero tint label, Our Work).
- **Headline** (820, 72% width, `clamp(38px, 4.8vw, 64px)` up to 64px, 0.92): section H2s, max ~18ch. The crew section's phone numeral uses the same voice at `clamp(30px, 9vw, 60px)`.
- **Title, large** (800, 86% width, 34px, line-height 1, letter-spacing 0, word-spacing 0.08em): card and ticket titles (the two try-it cards, the home job ticket, each Our Work job ticket).
- **Title** (same voice, 32px): service titles in the chip strip.
- **Numerals** (display voice at 44px): drawdown coat numbers and the "Thanks, name." confirmation on the order ticket.
- **Step heading** (Figtree 800, 24px, leading tight): drawdown steps.
- **Lede** (Figtree 500, 19–20px, muted ink or ink on a field; 18px on phones in the hero): the one paragraph under an H1 or H2, held to 46–52ch.
- **Body** (Figtree 400–500, 18px, 1.55): paragraphs held to 40–52ch; input text; label row values (Figtree 650 at 18px); buttons (800 at 18px).
- **Secondary** (Figtree 400–700, 16–17px): helper lines under forms, confirmation notes, credential values, footer copy and lists, figcaptions, disclosure summaries, nav links (600 at 16px), small buttons (16px).
- **Field label** (Figtree 700, 15–16px): labels above inputs: 15px in the hero quick form (`.field > span`), 16px on the order ticket.
- **Label** (Archivo 700–750, 125% width, 13–14px, 0.11–0.16em tracking, uppercase): label header bands (13px on phones), formula row keys, pin tags (13px), credential keys, sticker lines, footer column heads.
- **Lockup subtitle** (label voice at 11px): "Painting & Maintenance" under the UZCASA wordmark in the header only, shown from 400px below 768px and from 1280px up. It belongs to the logo lockup, not to the label scale.

### Named Rules
**The One Monumental Voice Rule.** Archivo condensed heavy is the only display face. No second display family, no italic display.

**The Printed Label Rule.** Expanded caps appear only where a printed label would carry them: header bands, row keys, pin tags, stickers, footer column heads. They never sit as a kicker above a section heading.

**The Floor of Eighteen Rule.** Anything a visitor reads as a paragraph is 18px or larger. Supporting lines (helper text, footer, nav, captions, credential values) sit at 16–17px, field labels at 15–16px, label caps at 13–14px, and only the logo lockup's subtitle goes to 11px. Nothing else drops below 13px.

**The Open Narrow Rule.** Below ~48px the display voice never stays at 72% width: any `h3`, `h4`, `legend`, `label`, `p` or `span` set in `.display` opens to 86% width, weight 800, letter-spacing 0, word-spacing 0.08em, line-height 1. A heading element outside that list set this small (the Our Work ticket `h2` at 34px) applies the same values inline.

## Layout

A single centered container (`min(100% - 40px, 1240px)` on phones, `min(100% - 80px, 1240px)` from 768px) inside full-bleed fields. Sections breathe at 80px vertical on phones and 112px from 768px; the hero is tighter (32–40px) so the label and its working form fit a 900px first viewport.

Two-column splits are asymmetric and content-led: hero label to can lid at 1.7:1, process copy to drawdown at 0.8:1.4 with a sticky left column, job photo to ticket on Our Work. Everything collapses to one column below 1024px; on phones the hero's quick form moves above the formula rows so the action stays in the first screen. The chip strip runs 1, 2 then 3 columns, hiding each shade's "included" list behind a disclosure on phones.

Inside a tint label, formula rows stack key-over-value whenever the label itself is under 440px wide (a container query on `.tint-label`), and on every phone below 640px, so narrow columns in wide viewports stack too. Buttons may wrap to two centered lines below 640px (line-height 1.2, 10px block padding) instead of overflowing.

The header is a sticky 76px label-stock strip with a 2px ink rule; it un-sticks on short landscape screens. Phones get a bottom mobile bar for call and estimate, and scroll padding accounts for both bars.

## Elevation & Depth

Depth is physical, like paper labels stuck on painted walls: fields are flat and textured, labels lift off them with a soft warm drop, and stickers on the hero sit rotated with their own small shadows. There are no glass surfaces, no gradients-as-decoration beyond the paint fields' own sheen and lap streaks, and no hard offset shadows.

Paint fields stack by z-index so each roller edge laps onto the section below it: `.edge-roller` sits at z-index 2, and an `.edge-roller` that directly follows another drops to 1, so the earlier field's lap always lies over the later one.

### Shadow Vocabulary
- **Label lift** (`box-shadow: 0 1px 0 rgb(0 0 0 / 0.05), 0 2px 3px rgb(60 40 0 / 0.12), 0 26px 50px -18px rgb(70 48 0 / 0.42)`): every tint label and ticket.
- **Can lid** (`box-shadow: 0 2px 3px rgb(60 40 0 / 0.14), 0 30px 60px -22px rgb(70 48 0 / 0.5)`): the printed lid in the hero.
- **Chip strip** (`box-shadow: 0 2px 3px rgb(0 0 0 / 0.08), 0 30px 60px -30px rgb(0 0 0 / 0.35)`): the services strip.
- **Button press lip** (`box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.22)`; 0.14 on accent): a printed bottom edge on solid buttons, not an elevation.

### Named Rules
**The Paper On Paint Rule.** Only label stock casts shadows, and the shadow is warm (brown-tinted) to read against yellow. Paint fields and primer never cast.

## Shapes

Corners are gently cut, like die-cut label stock: 6px on buttons, inputs and thumbnails, 10px on labels, tickets, the chip strip, photos and panels, 4px on pin tags and the global focus ring. Chips are full pills; swatches, pin dots and the can lid are true circles. Rules are always 2px solid ink (dashed at 35% ink for a perforation). The one organic edge is the roller edge: an irregular 16px masked lap along the bottom of a paint field. The barcode is a vertical spine of uneven horizontal ink bars along a label's right edge, 20px wide (10px on phones), drawn from a 300px SVG tile that repeats vertically so it runs the full height of any label.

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
- **Formula rows:** a 2px ink rule above the rows, each row a key column (`minmax(8.5em, 11em)`, expanded caps in muted ink) and a value column (Figtree 650, 18px), ruled 2px between; rows stack when the label is under 440px or the viewport under 640px. The hero label's three rows are PREP, FINISH and PRICE (the written estimate before work starts).
- **Shadow:** label lift.
- **Barcode spine:** optional, down the right edge (see Shapes).
- **Variants:** job ticket (home: one job held at a time with a "01 of 03" counter; Our Work: one ticket per job, sticky beside its photo, numbered in the head band, closing with a primary button that pre-fills the order ticket with that job's service and a note, then scrolls to it and focuses its heading), order ticket (estimate request), tool panels in the AI preview and 3D studio, which add a 2px ink stroke.

### Inputs / Fields
- **Style:** white fill, 2px ink stroke, 6px radius, 54px tall, Figtree 500 at 18px; label above in Figtree 700 at 15–16px; select uses a custom ink chevron; textarea 128px minimum.
- **Focus:** 4px yellow ring inside a 6px ink ring.
- **Error:** danger stroke with a faint danger halo and a 15px danger message below.

### Navigation
Label-stock strip, 76px, 2px ink bottom rule. Logo plus "UZCASA" in expanded caps at 18–19px tracked 0.16–0.2em, with the 11px lockup subtitle where it fits. Links are Figtree 600 at 16px, primer fill on hover, underline for the current page; the phone number is Figtree 800 with tabular numerals; "Free estimate" is a small primary button. Below 1280px the links fold into a menu; phones show a secondary "Call" button in the strip and a bottom bar.

### Can Lid (signature)
A circle printed in concentric thermal-ink rings on label stock, holding a real crew photo as its paint dab (inset 7.5%), with two rotated stickers: an ink phone tag ("Call for a free estimate" in yellow label caps over the number at 20–22px) and a label-stock "Look for the / Yellow uniform" sticker, hidden below 640px.

### Credentials Band
A thin thermal-ink field directly under the hero carrying three facts only: Licensed (MA HIC, "number on request" until supplied), Insured and Based in. Each item is a yellow check, a yellow label-caps key and a 17px Figtree 600 value in label stock; two columns on phones, a single row from 1024px. The free written estimate is stated in the hero's PRICE row, not repeated here. A "Read our Google reviews" link renders only when a real profile URL exists; until then the band shows nothing in its place.

### Chip Strip (signature)
The services grid as one paint-chip card: six shades of the forest ramp, light to deep, each a service with a 32px title, summary and a checked list, inside a 2px ink border with a 10px radius.

### Drawdown Card (signature)
The process as coats on a drawdown card: four ruled rows, each a coat of the process ramp, a 44px display numeral in an ink-ruled column, a 24px heading and body. Coats roll on left to right as the card enters the viewport, staggered 160ms.

### Pins
Annotation leader lines on real job photos: a 16px yellow dot with a 3px ink ring, a 2px ink leader (22px, 44px from 768px), and a label-stock tag in expanded caps. Also used alone as photo captions ("Sample room, before") and as the "View larger" tag on job photos.

### Job Photo
On Our Work, each job photo is a button framed in a 2px ink border with a 10px radius and a "View larger" pin tag in its corner that lifts 2px on hover. It opens the full image in a native `<dialog>` (ink backdrop at 80%, image up to 96vw by 92dvh, an accent "Close" button top right); Escape, the button or a backdrop click dismisses it.

### Motion
The roller pass is the only signature motion: a `clip-path` reveal from left to right, 1100ms on `cubic-bezier(0.65, 0, 0.2, 1)` for the hero field on load, 1000ms per drawdown coat on scroll. Interface transitions are 160ms on `cubic-bezier(0.23, 1, 0.32, 1)`. Under reduced motion every reveal is static and painted.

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
- **Don't** use hard offset shadows, glass, or decorative gradients outside the paint fields.
- **Don't** fall back to the contractor template: split hero photo, three icon cards, testimonial carousel.
- **Don't** fabricate proof: no review quotes, star ratings, counts or job histories; label blanks honestly ("number on request"). A proof link without a real destination (the Google reviews line) is hidden, not stubbed.
- **Don't** set uniform yellow as text on primer or label stock.
