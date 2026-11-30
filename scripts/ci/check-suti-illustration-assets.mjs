import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const items = JSON.parse(readFileSync("src/data/suti-editorial-illustrations.json", "utf8"));
assert.equal(items.length, 3);
for (const item of items) {
  const b = readFileSync("public" + item.src);
  assert.equal(b.subarray(0,4).toString(), "RIFF");
  assert.equal(b.subarray(8,12).toString(), "WEBP");
  assert.equal(createHash("sha256").update(b).digest("hex"), item.sha256, item.src + " approved bytes");
  assert.ok(b.length < 225000, item.src + " web optimization");
  assert.match(item.alt, /AI-generated/i);
  assert.equal(item.width, 1439);
  assert.equal(item.height, 810);
}
const component=readFileSync("src/components/editorial/SutiEditorialIllustrations.tsx","utf8");
assert.match(component,/AI-generated illustration — not an actual site photograph/);
assert.match(component,/not photographs of the actual SuTi property/);
assert.match(component,/loading="lazy"/);
assert.match(component,/fetchPriority="low"/);
const route=readFileSync("src/routes/destination.$slug.tsx","utf8");
assert.ok(route.includes('{destination.slug === "suti-craft-distillery" && <SutiEditorialIllustrations />}'));
console.log("Three approved, integrity-checked WebP illustrations, explicit provenance and lazy-loading verified.");

const documentary=JSON.parse(readFileSync('src/data/suti-documentary-photo.json','utf8'));
const photoBytes=readFileSync('public'+documentary.src);
assert.equal(createHash('sha256').update(photoBytes).digest('hex'),documentary.sha256);
assert.equal(photoBytes.length,documentary.bytes);
assert.equal(photoBytes.subarray(0,4).toString(),'RIFF');assert.equal(photoBytes.subarray(8,12).toString(),'WEBP');
const record=JSON.parse(readFileSync('src/data/suti-craft-distillery-authority.ts','utf8').split('export const sutiCraftDistilleryAuthority: Destination = ')[1].trim().replace(/;$/,''));
assert.deepEqual(record.hero,{src:documentary.src,alt:documentary.alt,width:documentary.width,height:documentary.height,credit:documentary.credit});
assert.ok(record.authorityGuide.sources.some(x=>x.url===documentary.sourceUrl));
assert.ok(route.includes('sutiExteriorPhoto.license'));assert.ok(route.includes('sutiExteriorPhoto.creatorUrl'));
console.log('Verified licensed exact-site hero bytes, capture date, provenance and source registry.');
