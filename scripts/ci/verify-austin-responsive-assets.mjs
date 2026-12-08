import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read=p=>readFileSync(p,"utf8");
const roster=JSON.parse(read("src/lib/austin-reviewed-image-sources.json"));
const root="public/images/editorial/optimized/austin-v1";
const report=JSON.parse(read(root+"/provenance.json"));
assert.equal(roster.length,8);assert.equal(report.records.length,8);
const seen=new Set();
for(const r of roster){
 const p=report.records.find(x=>x.slug===r.slug&&x.kind===r.kind);
 assert.ok(p,r.slug+" "+r.kind);assert.equal(p.file,r.file);
 assert.equal(p.source,"https://commons.wikimedia.org/wiki/Special:Redirect/file/"+encodeURIComponent(r.file)+"?width="+r.sourceWidth);
 assert.ok([p.source,"https://texasdefined.com/media/remote?url="+encodeURIComponent(p.source)].includes(p.deliveredFrom));
 assert.match(p.sourceSha256,/^[a-f0-9]{64}$/);
 assert.deepEqual(p.assets.map(x=>x.width),r.widths);
 for(const x of p.assets){
  assert.equal(x.path,root+"/"+r.slug+"-"+r.kind+"-"+x.width+".webp");
  assert.ok(!seen.has(x.path));seen.add(x.path);
  const bytes=readFileSync(x.path);assert.equal(bytes.subarray(0,4).toString(),"RIFF");assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  assert.equal(bytes.length,x.bytes);assert.equal(createHash("sha256").update(bytes).digest("hex"),x.sha256);
  assert.ok(x.bytes<p.sourceBytes,"derivative must reduce original size");
  if(r.kind==="hero"&&x.width===768)assert.ok(x.bytes<=120000);
  assert.ok(x.height>=150&&Math.abs(x.height/x.width-p.sourceHeightActual/p.sourceWidthActual)<.01);
 }
}
assert.equal(seen.size,16);
const route=read("src/routes/destination.$slug.tsx"),relationship=read("src/data/destination-relationships.functions.ts");
const articleRoute=read("src/routes/article.$slug.tsx");
for (const [label, source] of [["destination", route], ["article", articleRoute]]) {
  assert.ok(source.includes('import("@/data/knowledge-graph")'), `${label}: statewide graph must load on demand`);
  assert.doesNotMatch(source, /^import\s+(?!type\b)[^;]*\sfrom\s+["\']@\/data\/knowledge-graph["\']/m, `${label}: no eager statewide graph in the shared entry`);
}
for(const s of ["responsiveHero?.srcSet","responsiveGallery?.srcSet","AUSTIN_REVIEWED_SLUGS.has(destination.slug)","? Promise.resolve([])"])assert.ok(route.includes(s),s);
assert.ok(relationship.includes("featuredDestinationRelationships(origin, groups)"),"only actually displayed relationship records");
console.log("AUSTIN_RESPONSIVE_ASSET_CONTRACT_PASS: eight exact licensed source identities, sixteen binary hashes and responsive render wiring");
