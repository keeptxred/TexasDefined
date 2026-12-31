import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const read = path => readFileSync(new URL("../../"+path, import.meta.url), "utf8");
const module = await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(read("src/data/held-history-hero-evidence.ts"), {mode:"strip"})).toString("base64"));
const manifest = JSON.parse(read("scripts/data/evergreen-hero-rights-manifest.json"));
const items = [
  ["james-bowie-texas-alamo-life-legend",1920,2754,"https://creativecommons.org/publicdomain/zero/1.0/","Daderot"],
  ["audie-murphy-texas-war-hero-actor",1104,1600,"https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg#Licensing","U.S. Army"],
];
for (const [slug,width,height,license,creator] of items) {
  const expected=manifest.find(x=>x.slug===slug);
  const src=expected.heroUrl, rights=module.heldHistoryHeroEvidenceFor(slug,src);
  assert.equal(rights.width,width); assert.equal(rights.height,height);
  assert.equal(rights.rights.license,license); assert.equal(rights.rights.acquireLicensePage,expected.sourcePage);
  assert.equal(rights.rights.creator.name,creator);
  const proxy="/media/remote?url="+encodeURIComponent(src);
  assert.deepEqual(module.heldHistoryHeroEvidenceFor(slug,proxy),rights);
  assert.deepEqual(module.heldHistoryHeroEvidenceFor(slug,"https://texasdefined.com"+proxy),rights);
  for (const wrong of [src+"?unverified=1",proxy+"&extra=1","https://other.example"+proxy,proxy+"#x",src.replace("https://","http://"),"/images/other.jpg"])
    assert.equal(module.heldHistoryHeroEvidenceFor(slug,wrong),null);
  assert.equal(module.heldHistoryHeroEvidenceFor("other-slug",src),null);
  const article={slug,brandId:"texasdefined",updatedAt:"2026-12-30",hero:{src,alt:"old",width:1600,height:900,credit:expected.credit}};
  const revised=module.applyReviewedHeldHistoryHeroMetadata(article);
  assert.equal(revised.updatedAt,article.updatedAt);assert.equal(revised.hero.src,src);assert.equal(revised.hero.credit,expected.credit);
  assert.equal(revised.hero.width,width);assert.equal(revised.hero.height,height);
  assert.equal(module.applyReviewedHeldHistoryHeroMetadata(revised),revised);
  const unrelated={...article,brandId:"other"};assert.equal(module.applyReviewedHeldHistoryHeroMetadata(unrelated),unrelated);
}
const route=read("src/routes/article.$slug.tsx"),queries=read("src/data/queries.ts");
for(const marker of ["heldHistoryHeroEvidenceFor(article.slug, article.hero.src)?.rights","shouldNoindexTexasGatewayArticle(article)","imageWidth: article.hero.width","imageHeight: article.hero.height","imageRights.acquireLicensePage"])assert.ok(route.includes(marker),marker);
assert.ok(queries.includes("article = applyReviewedHeldHistoryHeroMetadata(article);"));
const live=read("scripts/ci/verify-remote-evergreen-production.mjs");
assert.ok(live.includes("held && !verifiedHeldImageWitness(slug,html,url)"));
console.log("Two exact held historical hero rights, dimensions, delivery variants, nonmatching images and unchanged date/index guard passed.");
