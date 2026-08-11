import assert from "node:assert/strict"
import test from "node:test"

import { buildQuoteMailto } from "../lib/quote-email.ts"

test("buildQuoteMailto encodes the approved subject and multiline body", () => {
  const href = buildQuoteMailto("uzcasa8@gmail.com", {
    name: " Ana & Lee ",
    phone: " +1 (617) 555-0101 ",
    email: " homeowners@example.com ",
    project:
      "Kitchen repaint — walls & trim.\nPlease call after 5.",
  })

  const url = new URL(href)

  assert.equal(url.protocol, "mailto:")
  assert.equal(url.pathname, "uzcasa8@gmail.com")
  assert.equal(
    url.searchParams.get("subject"),
    "Free Quote Request — Ana & Lee",
  )
  assert.equal(
    url.searchParams.get("body"),
    [
      "Hello UZCASA,",
      "",
      "I'd like to request a free quote.",
      "",
      "Name: Ana & Lee",
      "Phone: +1 (617) 555-0101",
      "Email: homeowners@example.com",
      "",
      "Project details:",
      "Kitchen repaint — walls & trim.\nPlease call after 5.",
      "",
      "Thank you.",
    ].join("\n"),
  )
  assert.match(href, /%26/)
  assert.match(href, /%0A/)
})

test("buildQuoteMailto labels a missing optional email", () => {
  const href = buildQuoteMailto("uzcasa8@gmail.com", {
    name: "Jordan",
    phone: "617-555-0102",
    email: "   ",
    project: "Exterior trim painting",
  })

  const body = new URL(href).searchParams.get("body")

  assert.match(body ?? "", /Email: Not provided/)
})
