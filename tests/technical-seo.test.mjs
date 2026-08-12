import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("canonical URL configuration is normalized and validates protocols", async () => {
  const { DEFAULT_SITE_ORIGIN, resolveSiteOrigin } = await import(
    "../lib/site-url.ts"
  )

  assert.equal(DEFAULT_SITE_ORIGIN, "https://uzcasa.vercel.app")
  assert.equal(resolveSiteOrigin(""), DEFAULT_SITE_ORIGIN)
  assert.equal(
    resolveSiteOrigin("https://www.example.com/services?draft=1#top"),
    "https://www.example.com",
  )
  assert.equal(resolveSiteOrigin("http://localhost:3000/path"), "http://localhost:3000")
  assert.throws(() => resolveSiteOrigin("ftp://example.com"), /http or https/)
  assert.throws(() => resolveSiteOrigin("not a url"), /Invalid URL/)
})

test("root metadata defines canonical search and social fields", async () => {
  const layout = await readSource("app/layout.tsx")
  const seo = await readSource("lib/seo.ts")

  assert.match(layout, /metadataBase:\s*new URL\(siteOrigin\)/)
  assert.match(layout, /alternates:\s*\{\s*canonical:\s*["']\/["']/s)
  assert.match(layout, /openGraph:\s*\{/)
  assert.match(layout, /type:\s*["']website["']/)
  assert.match(layout, /twitter:\s*\{/)
  assert.match(layout, /card:\s*["']summary_large_image["']/)
  assert.match(layout, /robots:\s*\{/)
  assert.doesNotMatch(layout, /generator:/)
  assert.match(seo, /UZCASA \| Residential Painting & Home Maintenance/)
  assert.match(seo, /drywall repair/)
  assert.match(seo, /pressure washing/)
  assert.match(seo, /home maintenance/)
  assert.match(seo, /homeHero\.image\.alt/)
})

test("HousePainter structured data contains verified facts and no local inventions", async () => {
  const { buildHousePainterJsonLd, serializeJsonLd } = await import(
    "../lib/structured-data.ts"
  )
  const data = buildHousePainterJsonLd({
    id: "https://example.com/#business",
    name: "UZCASA",
    url: "https://example.com/",
    description: "Residential painting and home maintenance.",
    telephone: "+16175711114",
    email: "uzcasa8@gmail.com",
    image: "https://example.com/hero.webp",
    sameAs: ["https://www.instagram.com/uzcasa8/"],
    services: [
      { name: "Drywall Repair", description: "Repair damaged walls." },
      { name: "Pressure Washing", description: "Clean exterior surfaces." },
    ],
  })

  assert.equal(data["@type"], "HousePainter")
  assert.equal(data.telephone, "+16175711114")
  assert.equal(data.email, "uzcasa8@gmail.com")
  assert.deepEqual(data.sameAs, ["https://www.instagram.com/uzcasa8/"])
  assert.deepEqual(
    data.hasOfferCatalog.itemListElement.map((offer) => offer.itemOffered.name),
    ["Drywall Repair", "Pressure Washing"],
  )

  const serialized = serializeJsonLd({ value: "</script><script>alert(1)</script>" })
  assert.doesNotMatch(serialized, /<\/script>/)
  assert.match(serialized, /\\u003c\/script>/)

  for (const unsupported of [
    "address",
    "areaServed",
    "aggregateRating",
    "review",
    "openingHours",
    "priceRange",
    "geo",
  ]) {
    assert.equal(unsupported in data, false)
  }
})

test("the homepage renders one verified UZCASA JSON-LD entity", async () => {
  const page = await readSource("app/page.tsx")
  const seo = await readSource("lib/seo.ts")

  assert.equal((page.match(/type="application\/ld\+json"/g) || []).length, 1)
  assert.match(page, /serializeJsonLd\(housePainterJsonLd\)/)
  assert.match(seo, /buildHousePainterJsonLd/)
  assert.match(seo, /contact\.phoneHref\.replace\(["']tel:["'],\s*["']["']\)/)
  assert.match(seo, /contact\.instagram/)
  assert.match(seo, /contact\.facebook/)
  assert.match(seo, /contact\.tiktok/)
  assert.match(seo, /homeServices\.featured/)
  assert.match(seo, /homeServices\.supporting/)
  assert.match(seo, /homeServices\.additional/)
})
