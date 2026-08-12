import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("Next.js image optimization is enabled", async () => {
  const config = await readSource("next.config.mjs")

  assert.doesNotMatch(config, /unoptimized\s*:\s*true/)
  assert.doesNotMatch(config, /loader\s*:/)
  assert.doesNotMatch(config, /loaderFile\s*:/)
})

test("before-and-after images use responsive Next Image layers", async () => {
  const comparison = await readSource("components/before-after.tsx")
  const proof = await readSource("components/proof-of-work.tsx")
  const testimonials = await readSource("components/testimonial-carousel.tsx")

  assert.match(comparison, /import Image from "next\/image"/)
  assert.doesNotMatch(comparison, /<img\b/)
  assert.match(comparison, /sizes\?: string/)
  assert.match(comparison, /sizes=\{sizes\}/)
  assert.match(comparison, /fill/)
  assert.match(comparison, /clipPath/)
  assert.match(comparison, /loading=\{loading\}/)
  assert.match(proof, /sizes="\(min-width: 1280px\) 1200px/)
  assert.match(testimonials, /sizes="\(min-width: 1280px\) 720px/)
})

test("hero and supporting projects use the intended responsive image policy", async () => {
  const hero = await readSource("components/home-hero.tsx")
  const proof = await readSource("components/proof-of-work.tsx")
  const projectCard = await readSource("components/portfolio-project-card.tsx")
  const comparison = await readSource("components/before-after.tsx")
  const testimonials = await readSource("components/testimonial-carousel.tsx")

  assert.match(hero, /import Image from "next\/image"/)
  assert.doesNotMatch(hero, /<img\b/)
  assert.match(hero, /priority/)
  assert.match(hero, /sizes="\(min-width: 1280px\) 650px/)
  assert.match(projectCard, /import Image from "next\/image"/)
  assert.doesNotMatch(projectCard, /<img\b/)
  assert.match(projectCard, /fill/)
  assert.match(projectCard, /loading\?: "eager" \| "lazy"/)
  assert.match(projectCard, /loading = "lazy"/)
  assert.match(projectCard, /loading=\{loading\}/)
  assert.match(projectCard, /sizes=\{sizes\}/)
  assert.match(proof, /\(min-width: 1280px\) 580px/)
  assert.match(proof, /82vw/)
  assert.doesNotMatch(
    comparison + proof + projectCard + testimonials,
    /\bpriority\b|\bpreload\b/,
  )
})

test("case-study media reserves space and uses responsive image sizes", async () => {
  const page = await readSource("app/our-work/[slug]/page.tsx")

  assert.match(page, /aspect-\[4\/3\].*lg:aspect-\[16\/10\]/s)
  assert.match(page, /loading="eager"/)
  assert.match(page, /loading="lazy"/)
  assert.match(page, /sizes="\(min-width: 1280px\) 1200px/)
  assert.match(page, /sizes="\(min-width: 1280px\) 580px/)
  assert.doesNotMatch(page, /<img\b/)
})

test("the portfolio index eagerly loads only its likely LCP card", async () => {
  const page = await readSource("app/our-work/page.tsx")

  assert.match(page, /portfolioProjects\.map\(\(project, index\)/)
  assert.match(page, /loading=\{index === 0 \? "eager" : "lazy"\}/)
})
