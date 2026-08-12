import assert from "node:assert/strict"
import test from "node:test"

import { shouldShowMobileContactBar } from "../lib/mobile-contact.ts"

test("hides while the hero intersects", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: true,
      contactIntersecting: false,
    }),
    false,
  )
})

test("shows between the hero and contact section", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: false,
      contactIntersecting: false,
    }),
    true,
  )
})

test("hides as soon as the contact section intersects", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: false,
      contactIntersecting: true,
    }),
    false,
  )
})

test("stays hidden if hero and contact both intersect on a tall viewport", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: true,
      contactIntersecting: true,
    }),
    false,
  )
})
