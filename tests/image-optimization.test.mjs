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
