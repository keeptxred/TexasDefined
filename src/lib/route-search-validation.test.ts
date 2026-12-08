import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { parseExploreSearch, parseGlobalSearch } from './route-search-validation.ts';
const formerGlobal = z.object({ q: z.string().optional() });
const text = z.string().optional().catch('').default('');
const formerExplore = z.object({ q: text, category: text, region: text, season: text, accessible: text, origin: text, radius: text });
const cases = [{}, {q:undefined}, {q:''}, {q:' Caddo Lake ', unknown:'strip'}, {q:123}, {q:null},{q:false},{q:['a','b']},{q:{q:'x'}}, {category:'lakes', region:'piney-woods', season:'spring', accessible:'1',origin:'Palestine',radius:'75'}, {category:42, region:null, season:[], accessible:false, origin:{}, radius:undefined}, null, [], 'x', 0];
function verifyParity<T>(before: {parse: (input:unknown)=>T}, after: (input:never)=>T) {
  for (const input of cases) {
    let expected: T;
    try { expected=before.parse(input); } catch { assert.throws(()=>after(input as never));continue; }
    assert.deepEqual(after(input as never),expected);
  }
}
describe('lightweight route search validators',()=>{
 it('keeps the newsletter schema out of the initial footer module without weakening submission validation',()=>{
   const source = readFileSync(new URL('../components/editorial/NewsletterSignup.tsx',import.meta.url),'utf8');
   const submit = source.slice(source.indexOf('async function onSubmit'),source.indexOf('  return ('));
   assert.doesNotMatch(source,/import\s+\{\s*newsletterSignupSchema\s*\}\s+from/);
   assert.match(submit,/await import\("@\/domain\/validation\/schemas"\)/);
   assert.match(submit,/newsletterSignupSchema\.safeParse\(\{ email, brandId: brand\.identity\.id \}\)/);
   assert.match(submit,/JSON\.stringify\(result\.data\)/);
 });
 it('retains strict global q and strips unknown keys',()=>verifyParity(formerGlobal,parseGlobalSearch));
 it('retains the explore string defaults, malformed fallback, and unknown-key stripping',()=>verifyParity(formerExplore,parseExploreSearch));
});
