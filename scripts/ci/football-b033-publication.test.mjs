import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH033_PUBLICATION as data} from '../../src/data/high-school-football/batch033-publication.ts';
test('033 public export covers exactly the reserved 25 schools with unique sourced paragraphs',()=>{
 const slugs=['magnolia','magnolia-west','malakoff','malakoff-cross-roads','manor','manor-new-tech','mansfield','mansfield-lake-ridge','mansfield-legacy','mansfield-summit','mansfield-timberview','manvel','marble-falls','marfa','marion','marlin','marshall','mart','mason','matador-motley-county','mathis','maud','may','maypearl','mcallen'];
 assert.deepEqual(Object.keys(data),slugs);
 const paragraphs=Object.values(data).flatMap(row=>row.body);
 assert.equal(paragraphs.length,75); assert.equal(new Set(paragraphs).size,75);
 for(const row of Object.values(data)){
  assert.ok(row.body.every(p=>p.length>=60));
  assert.equal(row.faq.length,2);
  assert.ok(new Set(row.sources).size>=3);
  assert.ok(row.sources.every(url=>new URL(url).protocol==='https:'));
 }
 assert.match(data.marshall.body.join(' '),/sensitive to flashing light/);
 assert.match(data.mason.body.join(' '),/US 87 and Ranch Road 1723/);
 assert.match(data.mathis.body.join(' '),/1615 E\. San Patricio/);
 assert.match(data.mcallen.body.join(' '),/5A Division I District 16/);
 assert.match(data.maypearl.body.join(' '),/3A Division II District 6/);
});
