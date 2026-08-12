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

test("sitemap exposes the canonical landing page and public portfolio routes", async () => {
  const sitemap = await readSource("app/sitemap.ts")
  const robots = await readSource("app/robots.ts")

  assert.match(sitemap, /MetadataRoute\.Sitemap/)
  assert.match(sitemap, /url:\s*absoluteUrl\(["']\/["']\)/)
  assert.match(sitemap, /url:\s*absoluteUrl\(["']\/our-work["']\)/)
  assert.match(sitemap, /portfolioProjects\.map/)
  assert.match(sitemap, /`\/our-work\/\$\{project\.slug\}`/)
  assert.doesNotMatch(sitemap, /new Date/)
  assert.doesNotMatch(sitemap, /warm|bold/)

  assert.match(robots, /MetadataRoute\.Robots/)
  assert.match(robots, /allow:\s*["']\/["']/)
  assert.match(robots, /disallow:\s*\[["']\/warm["'],\s*["']\/bold["']\]/)
  assert.match(robots, /sitemap:\s*absoluteUrl\(["']\/sitemap\.xml["']\)/)
})

test("design-preview routes are noindex and canonicalize to the homepage", async () => {
  for (const path of ["app/warm/page.tsx", "app/bold/page.tsx"]) {
    const source = await readSource(path)

    assert.match(source, /export const metadata:\s*Metadata/)
    assert.match(source, /canonical:\s*["']\/["']/)
    assert.match(source, /index:\s*false/)
    assert.match(source, /follow:\s*false/)
    assert.match(source, /googleBot:\s*\{/)
  }
})

test("the approved landing page keeps one H1 and a logical section hierarchy", async () => {
  const paths = [
    "components/home-hero.tsx",
    "components/services-section.tsx",
    "components/proof-of-work.tsx",
    "components/why-choose.tsx",
    "components/how-it-works.tsx",
    "components/home-testimonials.tsx",
    "components/home-contact.tsx",
  ]
  const sources = await Promise.all(paths.map(readSource))
  const combined = sources.join("\n")

  assert.equal((combined.match(/<h1\b/g) || []).length, 1)
  assert.equal((combined.match(/<h2\b/g) || []).length, 6)
  assert.ok((combined.match(/<h3\b/g) || []).length > 6)

  for (const headingId of [
    "home-heading",
    "services-heading",
    "work-heading",
    "why-choose-heading",
    "process-heading",
    "reviews-heading",
    "contact-heading",
  ]) {
    assert.match(combined, new RegExp(`aria-labelledby=["']${headingId}["']`))
    assert.match(combined, new RegExp(`id=["']${headingId}["']`))
  }
})

test("homepage landmarks and links are accessible without changing destinations", async () => {
  const page = await readSource("app/page.tsx")
  const contact = await readSource("components/home-contact.tsx")
  const skipLink = await readSource("components/site-skip-link.tsx")
  const header = await readSource("components/site-header.tsx")
  const footer = await readSource("components/site-footer.tsx")
  const navigation = await readSource("lib/site-navigation.ts")

  assert.match(skipLink, /href="#main-content"/)
  assert.match(skipLink, />\s*Skip to main content\s*</)
  assert.match(page, /<main\s+id="main-content"\s+tabIndex=\{-1\}/)
  assert.ok(page.indexOf("<SiteHeader") < page.indexOf("<main"))
  assert.ok(page.indexOf("</main>") < page.indexOf("<SiteFooter"))
  assert.ok(page.indexOf("<SiteFooter") < page.indexOf("<MobileContactBar"))
  assert.match(header, /aria-label="Primary navigation"/)
  assert.match(footer, /aria-label=\{`Follow UZCASA on \$\{social\.label\}`\}/)
  assert.match(contact, /aria-label=\{`Follow UZCASA on \$\{social\.label\}`\}/)
  assert.match(navigation, /href:\s*"\/#services"/)
  assert.match(navigation, /href:\s*"\/our-work"/)
  assert.match(navigation, /href:\s*"\/#process"/)
  assert.match(navigation, /href:\s*"\/#reviews"/)
  assert.match(header, /href="\/#contact"/)
})

test("meaningful images remain descriptive and duplicate comparison layers stay silent", async () => {
  const content = await readSource("lib/content.ts")
  const portfolio = await readSource("lib/portfolio-projects.ts")
  const comparison = await readSource("components/before-after.tsx")
  const combinedContent = `${content}\n${portfolio}`

  assert.match(combinedContent, /Professional painter applying a fresh coat/)
  assert.match(combinedContent, /craftsman house exterior/i)
  assert.match(combinedContent, /finished kitchen/i)
  assert.match(combinedContent, /hand-painted.*tile detail/i)
  assert.match(comparison, /alt=\{`\$\{alt\}, after completion`\}/)
  assert.match(comparison, /alt=""/)
  assert.doesNotMatch(
    combinedContent,
    /alt:\s*["'](?:image|photo|project)["']/i,
  )
})
