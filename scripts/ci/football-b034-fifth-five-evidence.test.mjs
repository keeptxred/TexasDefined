import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH034_PUBLICATION as profiles} from '../../src/data/high-school-football/batch034-publication.ts';
const slice=["FIRST","SECOND","THIRD","FOURTH","FIFTH"];const parts=slice.map(x=>JSON.parse(readFileSync('docs/football-authority/preparation/BATCH034-'+x+'-FIVE-IDENTITY-EVIDENCE.json','utf8')).records);
test('exact fifth slice, distinct campus and watch evidence, no PTAA substitution',()=>{const rows=parts.at(-1),all=parts.flat();assert.deepEqual(rows.map(x=>x.slug),Object.keys(profiles).slice(20,24));assert.equal(new Set(all.map(x=>x.campusKey??x.campusId)).size,24);assert.equal(new Set(all.map(x=>x.watch)).size,24);assert.ok(!profiles['mesquite-ptaa']);for(const x of rows){const r=profiles[x.slug];assert.match(x.campusId,/^48[0-9]{10}$/);assert.equal(r.county,x.county);assert.equal(r.watch,x.watch);assert.equal(r.countySource,x.countySource);assert.ok(r.sources.includes(x.identitySource));assert.ok(r.body.join(' ').split(/\s+/).length>=225,x.slug);assert.deepEqual([r.body.length,r.faq.length,r.milestones.length],[5,6,3]);}});
