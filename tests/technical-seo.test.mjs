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
