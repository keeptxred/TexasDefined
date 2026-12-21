import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {B039_ASSIGNMENT,B039_HELD_SLUGS} from './football-b039-intake.mjs';
import {getB039HeldFootballStatus} from '../../src/data/high-school-football/b039-held-football-status.ts';
const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'],widths=[1366,390,320];
const prefix='/texas-high-school-football-teams/';
const supportPaths=['/county/howard','/county/bee','/texas-high-school-football-districts/2a-division-ii-district-3','/texas-high-school-football-districts/1a-division-ii-district-16',prefix+'mesquite-ptaa','/texas-high-school-football-teams'];
const eligible=["panhandle","paradise","paris","paris-chisum","parish-episcopal","pasadena","pasadena-dobie","pasadena-memorial","pasadena-rayburn","pasadena-south-houston","pattonville-prairiland","pearland","pearland-dawson","pearsall","peaster","pecos","penelope","perryton","petersburg"],staged=["pampa","paris-north-lamar","perrin-whitt","petrolia"];
const ordinary=B039_ASSIGNMENT.slugs.filter(x=>!B039_HELD_SLUGS.includes(x));
const key=(x)=>x.slug+':'+x.width;
const sameKeys=(a,expected)=>assert.deepEqual([...a].sort(),[...expected].sort());
export function combineEvidence(a,b){
 assert.equal(a.batch,39);assert.equal(a.scope,'23 normal candidates only; held evidence separate');
 assert.equal(b.scope,'B039-held-status-only');assert.equal(a.technicalOnly,true);assert.equal(b.technicalOnly,true);assert.equal(a.noGraduation,true);assert.equal(b.noGraduation,true);
 assert.deepEqual(a.assignedSlugs,B039_ASSIGNMENT.slugs);assert.deepEqual(a.schoolSlugs,ordinary);assert.deepEqual(a.heldSlugs,B039_HELD_SLUGS);
 for(const k of ['sourceCommit','workerVersion','deployRun','deployAttempt','ledgerId','evidenceRun','evidenceAttempt']){assert.ok(a[k]);assert.equal(a[k],b[k],k)}
 assert.match(a.sourceCommit,/^[a-f0-9]{40}$/);assert.match(a.workerVersion,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
 for(const k of ['deployRun','deployAttempt','ledgerId','evidenceRun','evidenceAttempt'])assert.match(String(a[k]),/^[1-9][0-9]*$/);
 for(const proofs of [a.openingOriginProof,a.closingOriginProof,b.opening,b.closing]){assert.equal(proofs.length,2);sameKeys(proofs.map(x=>x.origin),origins);assert.ok(proofs.every(x=>x.status===200&&x.workerVersion===a.workerVersion))}
 assert.deepEqual(a.failures,[]);assert.deepEqual(b.failures,[]);
 const expected=ordinary.flatMap(slug=>widths.map(width=>slug+':'+width));
 for(const k of ['schoolChecks','identityChecks','screenshots']){assert.equal(a[k].length,69);sameKeys(a[k].map(key),expected);if(k!=='screenshots')assert.ok(a[k].every(x=>x.pass===true))}
 assert.equal(a.countyChecks.length,23);sameKeys(a.countyChecks.map(x=>x.slug),ordinary);assert.ok(a.countyChecks.every(x=>x.pass===true));
 assert.equal(a.googleDeliveryChecks.length,23);sameKeys(a.googleDeliveryChecks.map(x=>x.slug),ordinary);
 assert.equal(a.eligibilityManifestGitBlob,'23b64dbdc2787f597a9a8bf3d0a15354f66081a7');
 assert.deepEqual(a.manifestPolicy.eligible,eligible);assert.deepEqual(a.manifestPolicy.staged,staged);
 const held=b.checks.filter(x=>x.disposition==='STATUS_ONLY_NOT_REVIEWED');
 assert.equal(held.length,12);sameKeys(held.map(x=>x.origin+':'+key(x)),origins.flatMap(origin=>B039_HELD_SLUGS.flatMap(slug=>widths.map(width=>origin+':'+slug+':'+width))));
 for(const x of held){
  assert.equal(x.path,prefix+x.slug);assert.equal(x.status,200);assert.equal(x.workerVersion,a.workerVersion);assert.equal(x.pass,true);assert.equal(x.globalNoindex,x.slug==='pathway-academy');assert.equal(x.googleNoindex,true);
  assert.equal(x.activeSeason,false);assert.equal(x.teamSchema,false);assert.equal(x.faqSchema,false);assert.match(x.rawHash,/^[a-f0-9]{64}$/);
  assert.deepEqual(x.sourceUrls,getB039HeldFootballStatus(x.slug).sources.map(([,url])=>url));
 }
 const support=b.checks.filter(x=>x.disposition==='SUPPORT_CONTROL');assert.equal(support.length,36);sameKeys(support.map(x=>x.origin+':'+x.path+':'+x.width),origins.flatMap(origin=>supportPaths.flatMap(path=>widths.map(width=>origin+':'+path+':'+width))));
 assert.equal(b.checks.length,48);assert.ok(b.checks.every(x=>x.pass===true&&x.workerVersion===a.workerVersion&&x.status===200));
 assert.equal(b.sitemaps.length,4);sameKeys(b.sitemaps.map(x=>x.origin+':'+x.feed),origins.flatMap(origin=>['/sitemap.xml','/sitemap-bing-football.xml'].map(feed=>origin+':'+feed)));assert.ok(b.sitemaps.every(x=>x.workerVersion===a.workerVersion&&x.locCount>0));
 const images=[...a.screenshots.map(x=>x.path),...b.checks.map(x=>x.screenshot)];assert.equal(new Set(images).size,117);
 return {sourceCommit:a.sourceCommit,workerVersion:a.workerVersion,deployRun:a.deployRun,deployAttempt:a.deployAttempt,ledgerId:a.ledgerId,evidenceRun:a.evidenceRun,evidenceAttempt:a.evidenceAttempt,scope:'Technical evidence only; no registry changes or graduation',normalCandidates:ordinary,heldCandidates:[...B039_HELD_SLUGS],normalViewportChecks:69,heldPublicViewportChecks:6,heldDirectViewportChecks:6,additionalHeldSupportControls:36,technicalOnly:true,certifiedCountAdded:0,noGraduation:true};
}
if(process.argv.includes('--self-test')){
 const v='11111111-1111-1111-1111-111111111111',pins={sourceCommit:'a'.repeat(40),workerVersion:v,deployRun:'1',deployAttempt:'1',ledgerId:'2',evidenceRun:'3',evidenceAttempt:'1',technicalOnly:true,noGraduation:true,failures:[]};
 const proofs=origins.map(origin=>({origin,status:200,workerVersion:v})),cases=ordinary.flatMap(slug=>widths.map(width=>({slug,width,pass:true,path:'ordinary/'+slug+'-'+width+'.png'})));
 const a={...pins,batch:39,scope:'23 normal candidates only; held evidence separate',assignedSlugs:B039_ASSIGNMENT.slugs,schoolSlugs:ordinary,heldSlugs:B039_HELD_SLUGS,openingOriginProof:proofs,closingOriginProof:proofs,schoolChecks:cases,identityChecks:cases,screenshots:cases,countyChecks:ordinary.map(slug=>({slug,pass:true})),googleDeliveryChecks:ordinary.map(slug=>({slug})),eligibilityManifestGitBlob:'23b64dbdc2787f597a9a8bf3d0a15354f66081a7',manifestPolicy:{eligible,staged}};
 const held=origins.flatMap(origin=>B039_HELD_SLUGS.flatMap(slug=>widths.map(width=>({origin,slug,width,path:prefix+slug,status:200,workerVersion:v,pass:true,disposition:'STATUS_ONLY_NOT_REVIEWED',globalNoindex:slug==='pathway-academy',googleNoindex:true,activeSeason:false,teamSchema:false,faqSchema:false,rawHash:'b'.repeat(64),sourceUrls:getB039HeldFootballStatus(slug).sources.map(([,url])=>url),screenshot:origin+'/'+slug+'-'+width+'.png'}))));
 const support=origins.flatMap(origin=>supportPaths.flatMap(path=>widths.map(width=>({origin,path,width,disposition:'SUPPORT_CONTROL',pass:true,status:200,workerVersion:v,screenshot:'support/'+origin+path+'-'+width+'.png'}))));
 const b={...pins,scope:'B039-held-status-only',opening:proofs,closing:proofs,checks:[...held,...support],sitemaps:origins.flatMap(origin=>['/sitemap.xml','/sitemap-bing-football.xml'].map(feed=>({origin,feed,workerVersion:v,locCount:1})))};
 assert.equal(combineEvidence(a,b).certifiedCountAdded,0);
 for(const mutate of [
  (x,y)=>x.schoolChecks.pop(),(x,y)=>x.schoolSlugs[0]='pathway-academy',(x,y)=>x.identityChecks[0].slug='pawnee',
  (x,y)=>y.checks[0].globalNoindex=false,(x,y)=>y.checks[0].teamSchema=true,(x,y)=>y.checks[0].googleNoindex=false,
  (x,y)=>y.checks[0].activeSeason=true,(x,y)=>y.checks[0].sourceUrls.pop(),(x,y)=>y.checks[0].rawHash='bad',
  (x,y)=>y.checks[0].origin='https://example.com',(x,y)=>y.workerVersion='bad',(x,y)=>y.closing.pop(),
  (x,y)=>y.checks.pop(),(x,y)=>x.noGraduation=false,(x,y)=>y.checks[1].screenshot=y.checks[0].screenshot
 ]){const x=structuredClone(a),y=structuredClone(b);mutate(x,y);assert.throws(()=>combineEvidence(x,y))}
 console.log('B039 combined evidence self-test passed 1 positive + 15 negative controls; no production reads.');
}else{
 const read=p=>JSON.parse(readFileSync(p,'utf8'));
 const a=read('artifacts/b039-chrome-report.json'),b=read('artifacts/b039-held-chrome-report.json');
 const summary=combineEvidence(a,b);writeFileSync('artifacts/b039-combined-evidence.json',JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));
}
