import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('District16 names all four official revised schools and links only the governed inventory',()=>{
 const reg=JSON.parse(read('docs/football-authority/REGISTRY.json')); const s=reg.schoolRecords.map(x=>x.slug);
 assert.ok(['benavides','pawnee','runge'].every(x=>s.includes(x)));assert.ok(!s.includes('westhoff-academy'));
 const src=read('src/routes/texas-high-school-football-districts_.$slug.lazy.tsx');assert.ok(src.includes("district.slug === '1a-division-ii-district-16' &&"));assert.ok(src.includes("UIL’s June 15 revised alignment lists Benavides, Pawnee, Runge and Westhoff Academy in this district. The directory below links only the three schools with existing Texas Defined profiles. Westhoff Academy is named in the official alignment, but does not have a verified team profile in this directory; no game record, venue or team link is inferred. San Perlita was omitted from the revised alignment and its current varsity tackle activity remains unverified."));assert.ok(src.includes('href={district.sourceUrl}'));assert.ok(!src.includes('/texas-high-school-football-teams/westhoff-academy'));
 const verifier=read('scripts/ci/verify-football-b045-held-status-production.mjs');assert.ok(verifier.includes("expected:['benavides','pawnee','runge']"));assert.ok(verifier.includes("unlinked:prefix+'westhoff-academy'"));assert.ok(verifier.includes("!allLinks(data,c.unlinked)"));
});
