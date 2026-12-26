import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(fs.readFileSync('docs/football-authority/preparation/BATCH053-DRAFT-PREVIEW.json','utf8'));
const hash=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const registry=fs.readFileSync('docs/football-authority/REGISTRY.json','utf8');
assert.equal(hash(registry),manifest.registryBlob,'draft preview uses the exact previously certified registry only; rebind after prior batches');
const watch=fs.readFileSync('docs/football-authority/official-source-watch.json','utf8');
assert.equal(hash(watch),manifest.watchBlob,'protected active watch changes require an explicit rebind');
const rows=JSON.parse(registry).schoolRecords;
assert.equal(manifest.cohort.length,12);
assert.equal(new Set(manifest.sourceWatchProposal.map(x=>x.url)).size,12);
for(const x of manifest.sourceWatchProposal){assert.equal(rows.find(r=>r.slug===x.slug)?.status,'NOT_REVIEWED'); assert.equal(rows.find(r=>r.slug===x.slug)?.batch,null); assert.ok(!JSON.parse(watch).sources.some(r=>r.slug===x.slug||r.url===x.url));}
for(const x of manifest.existingHolds)assert.equal(rows.find(r=>r.slug===x)?.status,'NOT_REVIEWED');
const apply=process.argv.includes('--apply-preview');
for(const [path,m] of Object.entries(manifest.sharedIntegration)){
 const original=fs.readFileSync(path,'utf8');
 assert.equal(hash(original),m.preimage,path+' protected reader preimage changed; rebind explicitly');
 let next=original;
 for(const [from,to] of m.replacements){
  assert.equal(next.split(from).length,2,path+' replacement must match exactly once');
  next=next.replace(from,to);
 }
 assert.notEqual(next,original,path);
 if(apply)fs.writeFileSync(path,next);
}
console.log(apply?'Applied four temporary reader preview adapters; no registry changes or publication':'Exact four reader preview preimages matched; no edits');
