import {batch042PreAssignmentView} from './football-b042-intake.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { BATCH042_SOURCE_ROSTER } from '../../src/data/high-school-football/batch042-prepared-evidence.ts';
import { certifiedBatch041, batch041PendingView } from './football-b041-intake.mjs';
const reg=batch042PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url))));
const bytes=Buffer.from(JSON.stringify(reg,null,2)+'\n');
const ids=BATCH042_SOURCE_ROSTER.map(r=>r.id);
const assertExactBase=(r)=> {
  assert.equal(certifiedBatch041(r),true);
  assert.equal(r.counts.VERIFIED,1001);
  assert.equal(r.counts.NOT_REVIEWED,291);
  assert.equal(r.completedBatches.length,41);
  assert.equal(r.schoolRecords.find(x=>x.slug==='priddy').status,'NOT_REVIEWED');
  assert.equal(r.schoolRecords.find(x=>x.slug==='priddy').batch,41);
  const exact=r.schoolRecords.filter(x=>x.status==='NOT_REVIEWED'&&x.batch===null).slice(0,25);
  assert.deepEqual(exact.map(r=>[r.id,r.slug,r.url]),BATCH042_SOURCE_ROSTER.map(r=>[r.id,r.slug,r.url]));
};
test('draft B042 accepts only untouched certified B041 and projects exactly 25 reservations independently of registry',()=>{
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),'abe2d7a27648ea392119200c33e6c2a8998c743d');
  assertExactBase(reg);
  assert.equal(new Set(ids).size,25);
  const next=structuredClone(reg);
  for(const row of next.schoolRecords)if(ids.includes(row.id))row.batch=42;
  assert.deepEqual(next.schoolRecords.filter((r,i)=>r.batch!==reg.schoolRecords[i].batch).map(r=>r.id),ids);
  assert.equal(next.schoolRecords.filter(r=>r.batch===42&&r.status==='NOT_REVIEWED').length,25);
  assert.deepEqual(next.counts,reg.counts);
  assert.deepEqual(next.completedBatches,reg.completedBatches);
  for(const row of next.schoolRecords)if(ids.includes(row.id))row.batch=null;
  assert.deepEqual(next,reg);
  assert.notEqual(batch041PendingView(reg),reg);
});
test('draft rejects an early graduation, Priddy reuse, or altered candidate order',()=>{
  for(const modify of [
    r=>r.schoolRecords.find(x=>x.id===ids[0]).status='VERIFIED',
    r=>r.schoolRecords.find(x=>x.slug==='priddy').batch=null,
    r=>r.schoolRecords.reverse()
  ]){
    const bad=structuredClone(reg); modify(bad); assert.throws(()=>assertExactBase(bad));
  }
});
