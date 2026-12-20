import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH034_FIRST_FIVE_PUBLICATION as first} from '../../src/data/high-school-football/batch034-first-five-publication.ts';
import {BATCH034_FIRST_FIVE_AUTHORITY_DEPTH as depth} from '../../src/data/high-school-football/batch034-first-five-authority-depth.ts';
import {BATCH034_SECOND_FIVE_PUBLICATION as second} from '../../src/data/high-school-football/batch034-second-five-publication.ts';
const ids=['mcallen-memorial','mcallen-rowe','mccamey','mcgregor','mckinney'];
test('Batch 034 positions 1–10 match exact reservation with primary-source depth',()=>{
 assert.deepEqual(Object.keys(first),ids);
 assert.deepEqual(Object.keys(depth),ids);
 assert.deepEqual(Object.keys(second),['mckinney-boyd','mckinney-north','mclean','meadow','medina']);
 const combined={...Object.fromEntries(ids.map(id=>[id,{...depth[id],body:[...first[id].body,...depth[id].body],faq:[...first[id].faq,...depth[id].faq],sources:[...first[id].sources,...(depth[id].sources??[])]}])),...second};
 const paragraphs=Object.values(combined).flatMap(x=>x.body);
 assert.equal(paragraphs.length,50);
 assert.equal(new Set(paragraphs).size,50);
 for(const [id,row] of Object.entries(combined)){
  assert.ok(row.body.join(' ').split(/\s+/).length >= 180,id);
  assert.equal(row.faq.length,6,id);
  assert.equal(row.milestones.length,3,id);
  const urls=[...row.sources,row.watch,row.countySource,...row.milestones.map(x=>x[2])];
  assert.ok(urls.every(url=>new URL(url).protocol==='https:'),id);
 }
 assert.match(combined.mckinney.body.join(' '),/Ron Poe Stadium.*4201 S. Hardin/s);
 assert.match(combined.mccamey.body.join(' '),/2006–07.*eleven-man/s);
 assert.match(combined.medina.body.join(' '),/Bandera County/);
 assert.match(combined.meadow.body.join(' '),/Lockney ISD/);
});
