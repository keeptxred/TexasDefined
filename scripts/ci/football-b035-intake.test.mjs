import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B035_ASSIGNMENT,batch035PreAssignmentView as prior} from './football-b035-intake.mjs';
import {batch036PreAssignmentView} from './football-b036-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const reg=batch036PreAssignmentView(batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url)))))));
const selected=new Set(B035_ASSIGNMENT.slugs);
const base=reg.batch.number===35?prior(reg):reg;
const candidate={...base,batch:structuredClone(B035_ASSIGNMENT),schoolRecords:base.schoolRecords.map(x=>selected.has(x.slug)?{...x,batch:35}:x)};
const school=(x,slug)=>x.schoolRecords.find(r=>r.slug===slug);
test('all 25 initially unreserved candidates preserve exact signed Batch034 and hold',()=>{
 assert.notEqual(prior(candidate),candidate);
 assert.deepEqual(prior(candidate),base);
 assert.equal(school(candidate,'mesquite-ptaa').batch,34);
 assert.equal(school(candidate,'mesquite-ptaa').status,'NOT_REVIEWED');
 const slices=['FIRST','SECOND','THIRD','FOURTH','FIFTH'].flatMap(n=>JSON.parse(readFileSync(new URL('../../docs/football-authority/preparation/BATCH035-'+n+'-FIVE-IDENTITY-EVIDENCE.json',import.meta.url))).records.map(x=>x.slug));
 assert.deepEqual(slices,B035_ASSIGNMENT.slugs);
});
for(const [label,mutate] of [
 ['partial',r=>r.batch.slugs.pop()],
 ['duplicate',r=>r.batch.slugs[1]=r.batch.slugs[0]],
 ['reordered',r=>r.batch.slugs.reverse()],
 ['substituted',r=>r.batch.slugs[0]='mesquite-ptaa'],
 ['promoted outside ordinary proof',r=>school(r,r.batch.slugs[0]).status='VERIFIED'],
 ['source-present claimed implemented',r=>school(r,r.batch.slugs[0]).status='IMPLEMENTED'],
 ['held record changed',r=>school(r,'mesquite-ptaa').batch=35],
 ['altered signed evidence',r=>r.completedBatches.at(-1).technicalAcceptance.chromeArtifactId++],
 ['new improperly completed state',r=>r.batch.state='VERIFIED_BATCH_035_COMPLETE']
])test('reject '+label,()=>{const bad=structuredClone(candidate);mutate(bad);assert.equal(prior(bad),bad);});
