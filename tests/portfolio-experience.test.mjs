import assert from "node:assert/strict"
import { access, readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("portfolio data defines six complete and unique service projects", async () => {
  const {
    featuredPortfolioProject,
    getPortfolioProject,
    homepagePortfolioProjects,
    portfolioProjects,
  } = await import("../lib/portfolio-projects.ts")

  const expectedCategories = [
    "Interior & Exterior Painting",
    "Decorative / Tile Painting",
    "Drywall Repair",
    "Pressure Washing",
    "Home Maintenance",
    "Other Home Improvement Services",
  ]

  assert.equal(portfolioProjects.length, 6)
  assert.deepEqual(
    portfolioProjects.map((project) => project.category),
    expectedCategories,
  )
  assert.equal(new Set(portfolioProjects.map((project) => project.slug)).size, 6)
  assert.equal(featuredPortfolioProject, portfolioProjects[0])
  assert.deepEqual(homepagePortfolioProjects, portfolioProjects.slice(1, 3))

  for (const project of portfolioProjects) {
    assert.equal(getPortfolioProject(project.slug), project)
    assert.equal(project.gallery.length, 2)
    assert.equal(project.review.isSample, true)
    assert.equal(project.review.attribution, "Sample homeowner")
    assert.ok(project.summary.length > 30)
    assert.ok(project.condition.length > 20)
    assert.ok(project.workCompleted.length > 20)
    assert.ok(project.result.length > 20)

    for (const image of [project.before, project.after, ...project.gallery]) {
      assert.match(image.src, /^\/portfolio\//)
      assert.ok(image.alt.length > 24)
      assert.doesNotMatch(image.alt, /^(image|photo|project)$/i)
      await access(new URL(`../public${image.src}`, import.meta.url))
    }
  }

  assert.equal(getPortfolioProject("missing-project"), undefined)
})

test("portfolio source contains no unsupported trust claims", async () => {
  const source = await readSource("lib/portfolio-projects.ts")

  for (const unsupported of [
    "aggregateRating",
    "verified customer",
    "project price",
    "project duration",
  ]) {
    assert.doesNotMatch(source.toLowerCase(), new RegExp(unsupported))
  }
})

test("shared navigation routes Our work to the project index", async () => {
  const navigation = await readSource("lib/site-navigation.ts")
  const page = await readSource("app/page.tsx")
  const header = await readSource("components/site-header.tsx")
  const footer = await readSource("components/site-footer.tsx")
  const mobile = await readSource("components/mobile-header-nav.tsx")
  const contactBar = await readSource("components/mobile-contact-bar.tsx")

  assert.match(
    navigation,
    /href:\s*["']\/our-work["'].*label:\s*["']Our work["']/s,
  )
  assert.match(navigation, /href:\s*["']\/#services["']/)
  assert.match(navigation, /href:\s*["']\/#process["']/)
  assert.match(navigation, /href:\s*["']\/#reviews["']/)
  assert.match(header, /primaryNavigation\.map/)
  assert.match(mobile, /primaryNavigation/)
  assert.match(page, /<SiteSkipLink\s*\/>/)
  assert.match(page, /<SiteHeader\s*\/>/)
  assert.match(page, /<SiteFooter\s*\/>/)
  assert.match(footer, /Follow UZCASA on/)
  assert.match(contactBar, /alwaysVisible\?: boolean/)
  assert.match(contactBar, /quoteHref\?: string/)
})

test("homepage proof of work keeps captions attached and supporting images aligned", async () => {
  const proof = await readSource("components/proof-of-work.tsx")
  const card = await readSource("components/portfolio-project-card.tsx")

  assert.match(proof, /featuredPortfolioProject/)
  assert.match(proof, /homepagePortfolioProjects/)
  assert.match(proof, /View all projects/)
  assert.match(proof, /href="\/our-work"/)
  assert.doesNotMatch(proof, /minmax\(18rem,0\.75fr\)/)
  assert.doesNotMatch(proof, /sm:text-right/)
  assert.match(proof, /md:grid-cols-2/)
  assert.match(proof, /md:items-start/)
  assert.match(card, /aspect-\[4\/3\]/)
  assert.match(card, /headingLevel/)
  assert.match(card, /href=\{`\/our-work\/\$\{project\.slug\}`\}/)
})

test("the project index renders every project through one accessible grid", async () => {
  const page = await readSource("app/our-work/page.tsx")

  assert.match(page, /export const metadata:\s*Metadata/)
  assert.match(page, /canonical:\s*["']\/our-work["']/)
  assert.match(page, /<h1[^>]*>\s*Our work\s*<\/h1>/s)
  assert.match(page, /portfolioProjects\.map/)
  assert.match(page, /md:grid-cols-2/)
  assert.match(page, /<PortfolioProjectCard/)
  assert.match(page, /headingLevel=\{2\}/)
  assert.doesNotMatch(page, /filter|search|masonry/i)
  assert.match(
    page,
    /<MobileContactBar alwaysVisible quoteHref="\/#contact"\s*\/>/,
  )
})

test("case studies are static, project-specific, and honest about sample reviews", async () => {
  const page = await readSource("app/our-work/[slug]/page.tsx")

  assert.match(page, /generateStaticParams/)
  assert.match(page, /portfolioProjects\.map/)
  assert.match(page, /generateMetadata/)
  assert.match(page, /getPortfolioProject/)
  assert.match(page, /notFound\(\)/)
  assert.match(page, /<BeforeAfter/)
  assert.match(page, /<blockquote/)
  assert.match(page, /<cite/)
  assert.match(page, /Sample review/)
  assert.doesNotMatch(page, /aggregateRating|reviewRating|ratingValue/)
  assert.match(page, /Get a Free Quote/)
  assert.match(page, /Previous project/)
  assert.match(page, /Next project/)
})
