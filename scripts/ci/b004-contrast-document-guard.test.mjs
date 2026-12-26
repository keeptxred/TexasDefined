import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canRestartB004Document as retry,b004DocumentIssue as issue} from './b004-contrast-document-guard.mjs';
const u='https://texasdefined.com/texas-high-school-football-teams/aubrey';
const good={attempt:1,expectedUrl:u,observedUrl:u,navigations:[u],missingPhotoClaims:0,row:{rawViolation:0,rawIncomplete:2,errors:[],focused:[{status:'RESCAN_ERROR',error:'Execution context was destroyed, most likely because of a navigation'},{status:'RESCAN_ERROR',error:"Cannot read properties of undefined (reading 'run')"}]}};
test('actual same-route navigation/context-loss sequence permits one complete new document audit',()=>{assert.equal(retry(good),true);assert.match(issue(good),/document replaced/);assert.equal(issue({...good,navigations:[]}),null);});
test('never restart after second attempt, changed path, no observed navigation, confirmed violation, rights defect, or missing evidence',()=>{
 const mutations=[x=>x.attempt=2,x=>x.observedUrl=u+'/wrong',x=>x.navigations.push(u+'/wrong'),x=>x.navigations.push(u),x=>x.navigations=[],x=>x.row.rawViolation=1,x=>x.row.focused[0].status='FAIL_CONTRAST',x=>x.row.focused[1].status='NOT_FOUND',x=>x.row.focused[1].status='NO_EVIDENCE',x=>x.row.focused[0].error="Cannot read properties of undefined (reading 'run')",x=>x.row.focused.pop(),x=>x.missingPhotoClaims=1,x=>x.row.errors.push('unrelated error')];
 for(const mutate of mutations){const x=structuredClone(good);mutate(x);assert.equal(retry(x),false);}
 assert.match(issue({...good,observedUrl:u+'/wrong'}),/route drifted/);
});
