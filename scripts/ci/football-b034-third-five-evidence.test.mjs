import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH034_PUBLICATION as profiles} from '../../src/data/high-school-football/batch034-publication.ts';
const read=p=>JSON.parse(readFileSync('docs/football-authority/preparation/BATCH034-'+p+'-FIVE-IDENTITY-EVIDENCE.json','utf8')).records;
test('third five exact campus and watch evidence, with new campus county pinned separately from mailing city',()=>{
 const rows=read('THIRD'), all=[...read('FIRST'),...read('SECOND'),...rows];
 assert.deepEqual(rows.map(x=>x.slug),Object.keys(profiles).slice(10,15));
 assert.equal(new Set(all.map(x=>x.campusKey??x.campusId)).size,15);
 assert.equal(new Set(all.map(x=>x.watch)).size,15);
 assert.deepEqual([rows[0].slug,rows[0].campusId,rows[0].county],['medina-valley-creek-view',null,'Medina']);
 assert.match(rows[0].countySource,/geocoding.geo.census.gov/);
 assert.ok(!profiles['mesquite-ptaa']);
 for(const x of rows){const r=profiles[x.slug];assert.equal(r.county,x.county);assert.equal(r.countySource,x.countySource);assert.equal(r.watch,x.watch);assert.ok(r.sources.includes(x.identitySource));assert.ok(r.body.join(' ').split(/\s+/).length>=225,x.slug);assert.deepEqual([r.body.length,r.faq.length,r.milestones.length],[5,6,3]);}
});
