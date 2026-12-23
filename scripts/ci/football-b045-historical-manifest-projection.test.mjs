import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {historicalManifestBeforeB045 as project} from './football-b045-historical-manifest-projection.mjs';
test('exact inverse alias-only change reproduces immutable historical manifest and rejects scope drift',()=>{
 const actual=readFileSync('src/data/high-school-football/google-index-eligibility.generated.json','utf8'),prior=project(actual);
 const b=Buffer.from(prior);assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'23b64dbdc2787f597a9a8bf3d0a15354f66081a7');assert.equal(project(prior),prior);
 for(const mutate of [m=>m.teamIndexableSlugs.push('fake'),m=>m.teamIndexableSlugs=m.teamIndexableSlugs.filter(s=>s!=='southwest-legacy'),m=>m.districtIndexableSlugs.pop(),m=>m.teamIndexableSlugs.reverse()]){const bad=JSON.parse(actual);mutate(bad);assert.throws(()=>project(JSON.stringify(bad,null,2)+'\n'));}
});
