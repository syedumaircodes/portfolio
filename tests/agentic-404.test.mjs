import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (file) => readFileSync(path.join(root, file), "utf8")
const vercel = JSON.parse(read("vercel.json"))

test("the 404 Markdown body is emitted with recovery links", () => {
  const file = path.join(root, "dist", "404.md")
  assert.ok(existsSync(file), "dist/404.md is emitted")
  const body = readFileSync(file, "utf8")
  assert.ok(body.length >= 20, "body is long enough to explain the error")
  assert.match(body, /# Page not found/)
  assert.match(body, /does not exist/)
  assert.match(body, /https:\/\/syedumaircodes\.com\/llms\.txt/)
  assert.match(body, /https:\/\/syedumaircodes\.com\/sitemap\.xml/)
})

test("unknown paths with Accept: text/markdown return 404 with that body", () => {
  const rule = vercel.rewrites.find(
    (entry) => entry.destination === "/404.md" && entry.statusCode === 404
  )
  assert.ok(rule, "rewrite serves /404.md with a 404 status")
  assert.equal(rule.source, "/:path*")
  assert.deepEqual(rule.has, [
    {
      type: "header",
      key: "accept",
      value: { re: "(?i)text/markdown" },
    },
  ])
})

test("the Markdown content type is set on the 404 body", () => {
  const entry = vercel.headers.find((header) => header.source === "/404.md")
  assert.ok(entry, "/404.md has explicit response headers")
  const contentType = entry.headers.find(
    (header) => header.key === "Content-Type"
  )
  assert.equal(contentType.value, "text/markdown; charset=utf-8")
  assert.ok(
    entry.headers.some(
      (header) => header.key === "Vary" && header.value === "Accept"
    ),
    "Vary: Accept is set on the negotiated body"
  )
})

test("existing content negotiation and discovery are unchanged", () => {
  const route = vercel.routes.find((entry) => entry.src === "/")
  assert.equal(route.dest, "/index.md")
  assert.equal(route.headers["Content-Type"], "text/markdown; charset=utf-8")

  const rootHeaders = vercel.headers.find((entry) => entry.source === "/")
  const link = rootHeaders.headers.find((entry) => entry.key === "Link").value
  for (const resource of [
    "/.well-known/ard.json",
    "/.well-known/api-catalog",
    "/llms.txt",
    "/index.md",
  ]) {
    assert.ok(link.includes(resource), `Link header advertises ${resource}`)
  }
  assert.equal(vercel.redirects, undefined, "no redirect rules were added")
})
