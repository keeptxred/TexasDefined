import { createHash } from 'node:crypto';
type Digest = string;
type Batch = { number:number; state:string; slugs?:string[]; [key:string]:unknown };
type School = { slug:string; batch:number|null; status:string; [key:string]:unknown };
type Registry = { batch:Batch; schoolRecords:School[]; completedBatches:Batch[]; counts:{VERIFIED:number;NOT_REVIEWED:number;IMPLEMENTED:number;[k:string]:number}; [key:string]:unknown };
type Lane = { batch:number; preview:string; slugs:string[]; googleEligible:string[]; holds:string[] };
type Wave = { schemaVersion:1; baselineGitBlob:Digest; indexManifestGitBlob:Digest; lanes:Lane[] };
type Release = { sourceCommit:Digest; workerVersion:string; deployRun:number; deployAttempt:number; ledgerId:number; waveDigest:Digest };
type ReceiptPin = { batch:number; chromeRun:number; chromeAttempt:number; chromeJob:number; artifactId:number; artifactSha256:Digest; artifactBytes:number; reportSha256:Digest };
type Receipt = ReceiptPin & Release & { slugs:string[]; googleEligible:string[]; googleStaged:string[]; indexManifestGitBlob:Digest; decodedScreenshots:number; countyReciprocals:number; criticalFailures:number; technicalOnly:true; opening:Origin[]; closing:Origin[] };
type Origin = { origin:string; workerVersion:string; status:number };

export const EXACT_PAIR = [{"batch":42,"preview":"1d2aa5182265ab16cddb29e68a14f70ad18b6971","slugs":["rice","richardson","richardson-berkner","richardson-lake-highlands","richardson-pearce","richland-springs","richmond-foster","richmond-george-ranch","richmond-randle","richmond-tomas","riesel","rio-grande-city","rio-grande-city-grulla","rio-hondo","rio-vista","rising-star","river-oaks-castleberry","riviera-kaufer","robert-lee","robinson","robstown","roby","rochelle","rockdale","rockport-fulton"]},{"batch":43,"preview":"e6e892b63bf611e572c10843a0244f1b57813726","slugs":["rocksprings","rockwall","rockwall-heath","rogers","roma","ropes","roscoe-collegiate","roscoe-highland","rosebud-lott","rosenberg-lamar-consolidated","rosenberg-terry","rotan","round-rock","round-rock-cedar-ridge","round-rock-mcneil","round-rock-stony-pt","round-rock-westwood","royal","royse-city","rule","runge","rusk","sabinal","sabine-pass","sadler-s-and-s-consolidated"]}];
const originSet=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
const req=(x:unknown,why:string)=>{if(!x)throw Error(why)};
const j=(x:unknown)=>JSON.stringify(x);
const unique=(a: unknown[])=>Array.isArray(a)&&new Set(a).size===a.length;
const githex=(x:unknown)=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const hex=(x:unknown)=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const newid=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0;
const worker=(x:unknown)=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(x);
export const gitBlob=(x:unknown)=>{const b=Buffer.from(JSON.stringify(x,null,2)+'\n');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};
export const waveDigest=(x:unknown)=>createHash('sha256').update(j(x)).digest('hex');
function passOrigins(a:Origin[],w:string){return Array.isArray(a)&&a.length===2&&unique(a.map(r=>r.origin))&&a.every(r=>originSet.includes(r.origin)&&r.workerVersion===w&&r.status===200);}
export function reserveWave(baseline:Registry,wave:Wave,protectedBaselineGitBlob:Digest,indexManifest:IndexManifest){
 req(githex(protectedBaselineGitBlob)&&gitBlob(baseline)===protectedBaselineGitBlob&&wave.baselineGitBlob===protectedBaselineGitBlob,'exact protected baseline');
 req(baseline.batch.number===41&&baseline.batch.state.startsWith('VERIFIED_BATCH_041_COMPLETE')&&baseline.completedBatches.length===41&&j(baseline.batch)===j(baseline.completedBatches.at(-1)),'immutable historical singleton B041 boundary');
 req(baseline.schoolRecords.length===1292&&unique(baseline.schoolRecords.map(x=>x.slug))&&baseline.counts.IMPLEMENTED===0,'unique canonical inventory');
 for(const status of ['VERIFIED','NOT_REVIEWED','IMPLEMENTED'])req(baseline.counts[status]===baseline.schoolRecords.filter(r=>r.status===status).length,'baseline count integrity '+status);
 req(wave.schemaVersion===1&&Array.isArray(wave.lanes)&&wave.lanes.length===2&&githex(wave.indexManifestGitBlob)&&gitBlob(indexManifest)===wave.indexManifestGitBlob&&unique(indexManifest.teamIndexableSlugs),'exact index manifest');
 const ordered=baseline.schoolRecords.filter(r=>r.batch===null&&r.status==='NOT_REVIEWED').slice(0,50).map(r=>r.slug);
 const all=wave.lanes.flatMap(l=>l.slugs);req(all.length===50&&unique(all)&&j(ordered)===j(all),'duplicate or out-of-order assignment');
 wave.lanes.forEach((l,k)=>{
   const p=EXACT_PAIR[k];req(l.batch===p.batch&&l.preview===p.preview&&j(l.slugs)===j(p.slugs),'not exact approved prospective lane');
   req(Array.isArray(l.holds)&&l.holds.length===0,'status holds require separate explicit policy; no implicit exception');
   req(unique(l.googleEligible)&&j(l.googleEligible)===j(l.slugs.filter(s=>indexManifest.teamIndexableSlugs.includes(s))),'wrong Google eligibility');
 });
 req(!('groupedWave' in baseline),'unexpected already reserved wave');
 const slots=new Map(wave.lanes.flatMap(l=>l.slugs.map(s=>[s,l.batch])));
 const pending={...baseline,schoolRecords:baseline.schoolRecords.map(r=>slots.has(r.slug)?{...r,batch:slots.get(r.slug)}:r),groupedWave:{digest:waveDigest(wave),batches:[42,43]}};
 req(gitBlob(rollbackPending(pending,wave))===protectedBaselineGitBlob,'reservation reverse digest');
 return pending;
}
export function rollbackPending(pending:Registry & {groupedWave?:unknown},wave:Wave){
 const {groupedWave,...base}=pending;const slugs=new Set(wave.lanes.flatMap(l=>l.slugs));
 return {...base,schoolRecords:base.schoolRecords.map(r=>slugs.has(r.slug)?{...r,batch:null}:r)};
}
export function graduateWave({baseline,pending,wave,protectedBaselineGitBlob,indexManifest,release,trustedNativePins,receipts}:GraduationInput){
 const expectedPending=reserveWave(baseline,wave,protectedBaselineGitBlob,indexManifest);
 req(gitBlob(pending)===gitBlob(expectedPending),'pending changed or history altered');
 req(githex(release.sourceCommit)&&worker(release.workerVersion)&&[release.deployRun,release.deployAttempt,release.ledgerId].every(newid)&&release.waveDigest===waveDigest(wave),'invalid signed release binding');
 req(Array.isArray(receipts)&&receipts.length===2&&Array.isArray(trustedNativePins)&&trustedNativePins.length===2,'pair requires both independent receipts');
 for(const field of ['chromeRun','chromeJob','artifactId','artifactSha256','reportSha256'])req(unique(trustedNativePins.map(r=>r[field])),'shared audit evidence '+field);
 const results=wave.lanes.map((lane,k)=>{
   const pin=trustedNativePins[k],rec=receipts[k];
   req(pin.batch===lane.batch&&rec.batch===lane.batch,'receipt cohort order mismatch');
   req([pin.chromeRun,pin.chromeAttempt,pin.chromeJob,pin.artifactId,pin.artifactBytes].every(newid)&&hex(pin.artifactSha256)&&hex(pin.reportSha256),'invalid independent artifact pins');
   for(const f of ['batch','chromeRun','chromeAttempt','chromeJob','artifactId','artifactSha256','artifactBytes','reportSha256'])req(rec[f]===pin[f],'wrong receipt '+f);
   for(const f of ['sourceCommit','workerVersion','deployRun','deployAttempt','ledgerId','waveDigest'])req(rec[f]===release[f],'wrong signed '+f);
   req(j(rec.slugs)===j(lane.slugs)&&j(rec.googleEligible)===j(lane.googleEligible)&&j(rec.googleStaged)===j(lane.slugs.filter(s=>!lane.googleEligible.includes(s)))&&rec.indexManifestGitBlob===wave.indexManifestGitBlob,'receipt roster/index mismatch');
   req(rec.technicalOnly===true&&rec.decodedScreenshots===75&&rec.countyReciprocals===25&&rec.criticalFailures===0,'incomplete independent technical proof');
   req(passOrigins(rec.opening,release.workerVersion)&&passOrigins(rec.closing,release.workerVersion),'both-origin exact Worker mismatch');
   return {number:lane.batch,state:'VERIFIED_BATCH_'+String(lane.batch).padStart(3,'0')+'_COMPLETE',slugs:lane.slugs,technicalAcceptance:{...release,...pin,googleEligible:lane.googleEligible.length,schoolCount:25,technicalOnly:true}};
 });
 // Do not mutate a count or row until both audit receipts have passed.
 const {groupedWave,...rest}=expectedPending;let next=rest;
 for(const cert of results){
  const slots=new Set(cert.slugs);
  next={...next,batch:cert,completedBatches:[...next.completedBatches,cert],counts:{...next.counts,VERIFIED:next.counts.VERIFIED+25,NOT_REVIEWED:next.counts.NOT_REVIEWED-25},schoolRecords:next.schoolRecords.map(r=>slots.has(r.slug)?{...r,status:'VERIFIED',groupedTechnicalReceipt:cert.technicalAcceptance.artifactSha256}:r)};
 }
 req(gitBlob(rollbackGraduation(next,wave,baseline))===protectedBaselineGitBlob,'graduation reverse digest');
 return next;
}
export function rollbackGraduation(next:Registry,wave:Wave,baseline:Registry){
 const slugs=new Set(wave.lanes.flatMap(l=>l.slugs));
 return {...next,batch:baseline.batch,completedBatches:next.completedBatches.slice(0,-2),counts:{...next.counts,VERIFIED:next.counts.VERIFIED-50,NOT_REVIEWED:next.counts.NOT_REVIEWED+50},
  schoolRecords:next.schoolRecords.map(r=>{if(!slugs.has(r.slug))return r;const {groupedTechnicalReceipt,...rest}=r;return {...rest,status:'NOT_REVIEWED',batch:null};})};
}
