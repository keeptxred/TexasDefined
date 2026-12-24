import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(fs.readFileSync('docs/football-authority/preparation/BATCH049-DRAFT-PREVIEW.json','utf8'));
const hash=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const registry=fs.readFileSync('docs/football-authority/REGISTRY.json','utf8');
assert.equal(hash(registry),manifest.registryBlob,'draft preview uses the exact previously certified registry only; rebind after prior batches');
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
