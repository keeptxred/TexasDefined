import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {BATCH047_SOURCE_ROSTER as roster} from '../../src/data/high-school-football/batch047-prepared-evidence.ts';
const read=path=>fs.readFileSync(path);
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
const plan=JSON.parse(read('docs/football-authority/preparation/BATCH047-SOURCE-WATCH-PROPOSAL.json'));
const holds=['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita'];
test('parallel preparation does not alter exact certified B045 registry',()=>{
 const bytes=read('docs/football-authority/REGISTRY.json');
 assert.equal(createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex'),'8eb8e44625673345c1555b9d2d398c8ac7182831');
 assert.equal(reg.counts.VERIFIED,1099);assert.equal(reg.counts.NOT_REVIEWED,193);
 assert.equal(reg.batch.number,45);assert.equal(reg.batch.state,'VERIFIED_BATCH_045_COMPLETE_WITH_TWO_RESERVED_HOLDS');
 const remaining=reg.schoolRecords.filter(x=>x.status==='NOT_REVIEWED'&&x.batch===null).map(x=>x.slug);
 assert.deepEqual(roster.map(x=>x.slug),remaining.slice(25,50));
 for(const slug of holds){assert.equal(reg.schoolRecords.find(x=>x.slug===slug).status,'NOT_REVIEWED');assert.ok(!roster.some(x=>x.slug===slug));}
});
test('watch proposal maintains one physical Legacy observation without changing scheduled source registry',()=>{
 const bytes=read('docs/football-authority/official-source-watch.json');
 assert.equal(createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex'),'239fab92a8de7b22423311bcb048b68b2c756c28');
 assert.deepEqual(plan.observations.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(plan.observations.map(x=>x.url)).size,25);
 const alias=plan.aliasPolicy;
 assert.deepEqual(watch.sources.filter(x=>x.url===alias.url).map(x=>x.slug),[alias.heldSlug]);
 assert.equal(plan.observations.filter(x=>x.existingObservationOwner!==null).length,1);
 assert.deepEqual(plan.observations.find(x=>x.slug===alias.canonicalSlug),{slug:alias.canonicalSlug,url:alias.url,existingObservationOwner:alias.heldSlug});
 assert.ok(watch.sources.every(x=>!roster.some(y=>y.slug===x.slug)));
});
