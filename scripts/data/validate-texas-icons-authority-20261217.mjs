import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const read = (path) => fs.readFileSync(path, "utf8");
const data = JSON.parse(read("src/data/texas-icons-authority-20261217.json"));
const exact = "tom-slick david-robinson red-mccombs james-baker rick-perry tom-landry robert-mcnair doak-walker george-mitchell lyle-lovett wallace-jefferson sam-rayburn adina-de-zavala allan-shivers anson-jones babe-didrikson-zaharias cody-johnson jose-antonio-navarro lyndon-b-johnson ma-ferguson michael-johnson sammy-baugh satanta scottie-scheffler vanilla-ice".split(" ");
assert.deepEqual(Object.keys(data), exact, "exact reviewed cohort");
const files = fs.readdirSync("src/data");
const originals = files.filter((name) => /^texas-icons-research-.*\.server\.ts$/.test(name)).map((name) => read("src/data/" + name)).join("\n");
const titles = new Set(), descriptions = new Set(), headings = new Set(), content = new Set(), sources = new Set();
let countWords = 0;
const words = (s) => s.trim().split(/\s+/).length;

for (const [slug, record] of Object.entries(data)) {
  assert.equal([...originals.matchAll(new RegExp('slug:\\s*"' + slug + '"', "g"))].length, 1, slug + ": existing research biography");
  assert(record.seoTitle.length >= 30 && record.seoTitle.length <= 60, slug + ": title length");
  assert(record.description.length >= 70 && record.description.length <= 160, slug + ": description length");
  for (const [set, value] of [[titles, record.seoTitle], [descriptions, record.description], [headings, record.heading]]) {
    assert(!set.has(value), slug + ": editorial metadata must be distinct");
    set.add(value);
  }
  assert.equal(record.notes.length, 2, slug + ": two documented narrative paragraphs");
  const urls = record.notes.map((note) => {
    assert(words(note.body) >= 55, slug + ": substantive paragraph");
    assert(!content.has(note.body), slug + ": duplicated narrative");
    content.add(note.body);
    assert(note.source.label.length > 10, slug + ": source label");
    const url = new URL(note.source.url);
    assert.equal(url.protocol, "https:", slug + ": source protocol");
    assert(url.pathname.split("/").filter(Boolean).length >= 1, slug + ": direct evidence link");
    sources.add(note.source.url);
    return note.source.url;
  });
  assert.equal(new Set(urls).size, 2, slug + ": distinct evidence");
  assert.deepEqual(record.question.sources, urls, slug + ": direct-answer evidence");
  assert(record.question.question.endsWith("?") && words(record.question.answer) >= 20, slug + ": direct answer");
  const total = words(record.notes.map((n) => n.body).join(" ")) + words(record.question.answer);
  assert(total >= 150, slug + ": total new narrative depth");
  countWords += total;
  assert.equal(record.relatedLinks.length, 2);
  assert.equal(new Set(record.relatedLinks.map((link) => link.href)).size, 2);
  for (const link of record.relatedLinks) {
    const target = link.href.replace(/^\/texas-icons\//, "");
    assert(exact.includes(target) && target !== slug && link.href === "/texas-icons/" + target, slug + ": link to existing own-route cohort member");
    assert(link.label && words(link.description) >= 6, slug + ": useful link context");
  }
}
const resolver = read("src/data/texas-icons-authority-20261217.server.ts");
assert(resolver.includes('const REVIEWED_AT = "2026-12-17"'));
assert(resolver.includes("Object.hasOwn(contexts, profile.slug)"));
const bridge = read("src/data/texas-icons.functions.ts");
assert(bridge.includes('import("./texas-icons-authority-20261217.server")'));
assert(bridge.includes("enrichTexasIconAuthorityContext(enrichTexasIconNarrativeContent(researchProfile))"));
const route = read("src/routes/texas-icons_.$slug.tsx");
for (const marker of ["talentProfile ?? researchProfile", "authorityContext?.seoTitle", "authorityContext?.description", "authorityContext?.reviewedAt", "profile.authorityContext.heading", "profile.authorityContext.notes.map", "note.source.url", "profile.authorityContext.question.answer", "profile.authorityContext?.relatedLinks", "authorityPortraits[icon.slug]", "portrait.licenseUrl", "portrait.sourcePage", "canonicalLink(texasDefinedBrand, canonicalPath)"]) assert(route.includes(marker), "route: " + marker);
const sitemap = read("src/routes/sitemap-texas-icons[.]xml.ts");
assert(sitemap.includes("texasIconAuthorityLastmod(path)"));
assert(sitemap.includes("icon.indexableAtOwnRoute && icon.href"));
const portraits = read("src/data/texas-icons-authority-portraits.ts");
const pictureSlugs = [...portraits.matchAll(/^  "([^"]+)": \{/gm)].map((m) => m[1]);
assert.deepEqual(new Set(pictureSlugs), new Set(["rick-perry", "lyndon-b-johnson", "adina-de-zavala", "david-robinson", "babe-didrikson-zaharias"]));
for (const key of ["src", "width", "height", "alt", "caption", "credit", "sourcePage", "license", "licenseUrl"]) {
  assert.equal([...portraits.matchAll(new RegExp("\\b" + key + ":", "g"))].length, pictureSlugs.length, "complete image metadata: " + key);
}
assert.equal([...portraits.matchAll(/licenseUrl: PUBLIC_DOMAIN/g)].length, pictureSlugs.length);
// The two source-linked, unedited public-domain previews must be served as
// first-party files rather than an original-size Wikimedia redirect that
// rate-limited production browser requests. Verify the exact reviewed bytes.
for (const [slug, file, width, height, digest] of [
  ["lyndon-b-johnson", "lyndon-b-johnson-1964.jpg", 500, 734, "ef9dd903a2f32d7b53b49c86a3d16aaab24579dc52b7c9caa527512d35efb192"],
  ["david-robinson", "david-robinson-1986.jpg", 500, 666, "0d753b84c3fad4c63d8e9d3b5e9f9c073e272b3bc3145c360d08aaa98608e3f7"],
]) {
  const block = portraits.split('  "' + slug + '": {')[1].split("  },")[0];
  assert(block.includes('src: "https://texasdefined.com/images/editorial/texas-icons/' + file + '"'));
  assert(block.includes(`width: ${width}, height: ${height}`));
  assert.equal(createHash("sha256").update(fs.readFileSync("public/images/editorial/texas-icons/" + file)).digest("hex"), digest);
}
assert(data["tom-landry"].notes.some((note) => note.source.url === "https://www.dallascowboys.com/news/ring-of-honor-tom-landry"));
const imageSources = [...portraits.matchAll(/sourcePage: "(https:\/\/[^"]+)"/g)].map((m) => m[1]);
for (const url of imageSources) sources.add(url);

console.log(`Texas Icons authority cohort: ${exact.length} existing biographies; ${countWords} new narrative words, ${sources.size - imageSources.length} unique evidence links, ${pictureSlugs.length} complete rights records; own-route canonical, separate revision dates and server-only context preserved.`);
if (process.argv.includes("--watch")) {
  const errors = [];
  const reviews = new Date(Date.now() - Date.parse("2026-12-17")).getTime() / 86400000;
  if (reviews >= 90) errors.push("Editorial source and fact review is due; do not automatically change the editorial review date.");
  // A reachable URL does not establish that its historical evidence is unchanged.
  // Any failure is an editorial review flag, never an automatic content edit.
  const pending = [...sources];
  const workers = Array.from({ length: 4 }, async () => {
    while (pending.length) {
      const source = pending.shift();
      try {
        const response = await fetch(source, {
          method: "GET", redirect: "follow", signal: AbortSignal.timeout(12000),
          headers: { "User-Agent": "TexasDefined editorial source review (https://texasdefined.com)" }
        });
        const status = response.status;
        await response.body?.cancel();
        console.log(status, source, response.redirected ? "→ " + response.url : "");
        if (!response.ok || response.redirected && new URL(response.url).hostname !== new URL(source).hostname) {
          errors.push(`${status} or redirected to another host: ${source}`);
        }
      } catch (error) { errors.push(`${source}: ${error.message}`); }
    }
  });
  await Promise.all(workers);
  assert.deepEqual(errors, [], "editorial source-review flags (verify manually)");
}
