import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

const homepageFiles = [
  "app/layout.tsx",
  "app/page.tsx",
  "components/site-skip-link.tsx",
  "components/site-header.tsx",
  "components/site-footer.tsx",
  "components/mobile-header-nav.tsx",
  "components/home-hero.tsx",
  "components/services-section.tsx",
  "components/proof-of-work.tsx",
  "components/before-after.tsx",
  "components/why-choose.tsx",
  "components/how-it-works.tsx",
  "components/home-testimonials.tsx",
  "components/testimonial-carousel.tsx",
  "components/home-contact.tsx",
  "components/quote-email-form.tsx",
]

test("homepage uses the approved neutral surfaces", async () => {
  const sources = await Promise.all(homepageFiles.map(readSource))
  const homepageSource = sources.join("\n")
  const page = await readSource("app/page.tsx")
  const hero = await readSource("components/home-hero.tsx")

  assert.doesNotMatch(homepageSource, /#f7f1e7/i)
  assert.doesNotMatch(homepageSource, /bg-gradient|linear-gradient|radial-gradient/i)
  assert.match(page, /bg-\[#fcfbf8\]/)
  assert.match(hero, /bg-\[#f2f1ec\]/)
})

test("hero assurances are one quiet list without repeated dividers", async () => {
  const hero = await readSource("components/home-hero.tsx")

  assert.match(hero, /aria-label="Service assurances"/)
  assert.doesNotMatch(hero, /border-r/)
  assert.doesNotMatch(hero, /<Check/)
})

test("services use open rows instead of a repeated card grid", async () => {
  const services = await readSource("components/services-section.tsx")

  assert.doesNotMatch(services, /What we do/)
  assert.doesNotMatch(services, /AdditionalIcon/)
  assert.match(services, /data-service-list/)
  assert.match(services, /border-b border-\[#30261f\]\/10/)
  assert.match(services, /lg:grid-cols-\[0\.86fr_1\.14fr\]/)
})

test("trust uses one green field and one open list", async () => {
  const trust = await readSource("components/why-choose.tsx")

  assert.doesNotMatch(trust, /panels\.map/)
  assert.doesNotMatch(trust, /rounded-full/)
  assert.match(trust, /md:border-l/)
  assert.match(trust, /homeTrust\.craftsmanship\.map/)
  assert.match(trust, /homeTrust\.service\.map/)
})

test("process uses open numbered rows instead of cards", async () => {
  const process = await readSource("components/how-it-works.tsx")

  assert.doesNotMatch(process, /rounded-2xl/)
  assert.doesNotMatch(process, /left-\[12\.5%\]/)
  assert.match(process, /lg:grid-cols-\[0\.72fr_1\.28fr\]/)
  assert.match(process, /border-b border-\[#30261f\]\/12/)
})

test("testimonial carousel has no decorative side previews", async () => {
  const carousel = await readSource("components/testimonial-carousel.tsx")

  assert.doesNotMatch(carousel, /function ReviewPreview/)
  assert.doesNotMatch(carousel, /side="previous"/)
  assert.doesNotMatch(carousel, /side="next"/)
  assert.match(carousel, /lg:max-w-6xl/)
})

test("contact form is a flush pane inside one structural block", async () => {
  const contact = await readSource("components/home-contact.tsx")
  const form = await readSource("components/quote-email-form.tsx")

  assert.doesNotMatch(contact, /homeContact\.eyebrow/)
  assert.match(contact, /rounded-2xl/)
  assert.doesNotMatch(form, /m-1\.5|sm:m-3|rounded-\[1\.25rem\]|sm:rounded-\[1\.5rem\]/)
  assert.match(form, /bg-\[#fcfbf8\]/)
  assert.match(form, /lg:border-l/)
})
