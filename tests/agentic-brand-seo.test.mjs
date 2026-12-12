import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (file) => readFileSync(path.join(root, file), "utf8")
const distFile = (file) => path.join(root, "dist", file)
const decode = (value) =>
  value.replaceAll("&amp;", "&").replaceAll("&#39;", "'")

const html = read("dist/index.html")
const markdown = read("dist/index.md")
const llms = read("dist/llms.txt")
const vercel = JSON.parse(read("vercel.json"))

function graph() {
  const match = html.match(
    /<script type="application\/ld\+json">([^<]*)<\/script>/
  )
  assert.ok(match, "home page contains an inline JSON-LD graph")
  const payload = JSON.parse(match[1])
  assert.equal(payload["@context"], "https://schema.org")
  assert.ok(Array.isArray(payload["@graph"]))
  return payload["@graph"]
}

test("title pairs the brand with the main product terms", () => {
  const title = decode(html.match(/<title>([^<]*)<\/title>/)[1])
  assert.match(title, /^Syed Umair Ali — AI-Native Engineer/)
  assert.doesNotMatch(title, /Python|\bGo\b/)
})

test("meta keywords expose the brand and product terms", () => {
  const match = html.match(/<meta name="keywords" content="([^"]*)"/)
  assert.ok(match, "meta keywords tag is present")
  const terms = match[1].split(",").map((term) => term.trim())
  for (const term of ["Syed Umair Ali", "AI-Native Engineer", "FastAPI"]) {
    assert.ok(terms.includes(term), `keywords include ${term}`)
  }
  assert.ok(
    !terms.some((term) => /Python|\bGo\b/.test(term)),
    "keywords no longer use Python or Go"
  )
})

test("JSON-LD exposes product terms in every place Ora checks", () => {
  const nodes = graph()
  const ofType = (type) => nodes.filter((node) => node["@type"] === type)
  const [person] = ofType("Person")
  const [website] = ofType("WebSite")
  const [service] = ofType("Service")
  assert.ok(
    person && website && service,
    "Person, WebSite and Service nodes exist"
  )

  // Primary source: knowsAbout on the Person entity.
  assert.ok(person.knowsAbout.includes("AI-Native Engineer"))
  assert.ok(!person.knowsAbout.some((value) => /Python|\bGo\b/.test(value)))
  assert.ok(
    !person.hasOccupation.skills.some((value) => /Python|\bGo\b/.test(value))
  )
  assert.ok(person.alternateName.includes("syedumaircodes.com"))

  // Primary source: keywords on the WebSite CreativeWork.
  assert.deepEqual(website.keywords.slice(0, 3), [
    "Syed Umair Ali",
    "AI-Native Engineer",
    "FastAPI",
  ])
  assert.ok(!website.keywords.some((value) => /Python|\bGo\b/.test(value)))
  assert.equal(website.url, "https://syedumaircodes.com/")
  assert.ok(website.alternateName.includes("syedumaircodes.com"))

  // Fallback source: serviceType on the main Service.
  assert.equal(service.name, "AI-Native Engineer")
  assert.deepEqual([service.serviceType].flat(), ["AI-Native Engineer"])
  assert.deepEqual(service.provider, {
    "@id": "https://syedumaircodes.com/#person",
  })
  assert.equal(service.url, "https://syedumaircodes.com/")
})

test("product terms also appear in visible homepage copy", () => {
  const body = decode(html)
  assert.match(body, /I'm Syed Umair Ali, an AI-Native Engineer in Karachi\./)
  assert.match(
    body,
    /<h2[^>]*data-index-label[^>]*>What I work with: AI-Native Engineer<\/h2>/
  )
})

test("markdown and plain-text profiles keep brand and product together", () => {
  assert.match(markdown, /^# Syed Umair Ali/m)
  assert.match(markdown, /## What I work with: AI-Native Engineer/)
  assert.match(markdown, /I'm Syed Umair Ali, an AI-Native Engineer in Karachi/)
  assert.match(llms, /Name: Syed Umair Ali/)
  assert.match(llms, /Website: https:\/\/syedumaircodes\.com/)
  assert.match(llms, /Syed Umair Ali is an AI-Native Engineer/)
  assert.match(llms, /FastAPI, Next\.js and GCP/)
  assert.doesNotMatch(llms, /Python, Go, FastAPI/)
})

test("public endpoints and machine-readable files are emitted", () => {
  const files = [
    "index.html",
    "index.md",
    "llms.txt",
    "robots.txt",
    "sitemap.xml",
    "resume.pdf",
    "og-image.png",
    "favicon.ico",
    "site.webmanifest",
    ".well-known/ard.json",
    ".well-known/ai-catalog.json",
    ".well-known/api-catalog",
  ]
  for (const file of files) {
    assert.ok(existsSync(distFile(file)), `${file} is emitted`)
  }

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
  assert.ok(
    vercel.headers.some(
      (entry) =>
        entry.source === "/.well-known/api-catalog" &&
        entry.headers.some(
          (header) =>
            header.key === "Content-Type" &&
            header.value === "application/linkset+json"
        )
    ),
    "API catalog is served with the linkset media type"
  )
  assert.equal(
    vercel.redirects,
    undefined,
    "no redirect rules mask the canonical domain"
  )
})

test("the canonical domain is consistent across every file", () => {
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/syedumaircodes\.com\/"/
  )
  assert.equal(
    JSON.parse(read("dist/.well-known/ard.json")).host.identifier,
    "did:web:syedumaircodes.com"
  )
  assert.equal(
    JSON.parse(read("dist/.well-known/api-catalog")).linkset[0].anchor,
    "https://syedumaircodes.com/"
  )
  assert.match(
    read("dist/sitemap.xml"),
    /<loc>https:\/\/syedumaircodes\.com\/<\/loc>/
  )
  assert.match(read("dist/robots.txt"), /Allow: \//)
})
