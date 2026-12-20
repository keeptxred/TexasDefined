import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH034_PUBLICATION as profiles} from '../../src/data/high-school-football/batch034-publication.ts';
const read=p=>JSON.parse(readFileSync('docs/football-authority/preparation/BATCH034-'+p+'-FIVE-IDENTITY-EVIDENCE.json','utf8')).records;
test('second five identities, distinct county records, watches and profile evidence; PTAA remains held',()=>{
const first=read('FIRST'), rows=read('SECOND');assert.deepEqual(rows.map(x=>x.slug),Object.keys(profiles).slice(5,10));assert.equal(new Set([...first,...rows].map(x=>x.campusId)).size,10);assert.equal(new Set([...first,...rows].map(x=>x.watch)).size,10);assert.ok(!profiles['mesquite-ptaa']);
for(const x of rows){const r=profiles[x.slug];assert.equal(r.county,x.county);assert.equal(r.countySource,x.countySource);assert.equal(r.watch,x.watch);assert.ok(r.sources.includes(x.identitySource));assert.ok(r.body.join(' ').split(/\s+/).length>=225,x.slug);assert.deepEqual([r.body.length,r.faq.length,r.milestones.length],[5,6,3]);}
});
