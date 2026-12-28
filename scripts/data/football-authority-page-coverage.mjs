// Static no-network refresh enrollment for every current football route or disposition.
// Scores/standings retain their independent existing day-after-game research policy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire, registerHooks } from 'node:module';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXTRA_FOOTBALL_ASSOCIATION_SOURCES } from './football-authority-association-watch.mjs';

const SITE='https://texasdefined.com';
const TEAM='/texas-high-school-football-teams';
const DISTRICT='/texas-high-school-football-districts';
const MATCHUPS='/texas-high-school-football-matchups';
const SOURCE_WORKFLOW='.github/workflows/check-football-authority-official-sources.yml';
const SCORE_WORKFLOW='.github/workflows/refresh-football-scores-brackets.yml';
const CHAMPIONSHIP='/texas-high-school-football-championship-history';
const ISD='/texas-high-school-football-isds';
const PLAYOFFS='/texas-high-school-football-playoff-brackets';
const SOURCE_QUEUE='Football official sources: date-sensitive changes require verified editorial review';
const dir=fileURLToPath(new URL('../../src/data/high-school-football/',import.meta.url));
const require=createRequire(import.meta.url);
export function staticFootballRouteInventory(){
 const hook=registerHooks({resolve(specifier,context,nextResolve){
   if(context.parentURL?.startsWith(pathToFileURL(dir).href)&&specifier.startsWith('./')){
     const resolved=new URL(specifier,context.parentURL);
     if(!/\.(?:json|ts|js)$/.test(resolved.pathname)&&existsSync(fileURLToPath(resolved)+'.ts'))return nextResolve(resolved.href+'.ts',context);
     if(resolved.pathname.endsWith('.json'))return {...nextResolve(resolved.href,{...context,importAttributes:{type:'json'}}),importAttributes:{type:'json'}};
   }
   return nextResolve(specifier,context);
 }});
 try{
   const {UIL_FOOTBALL_PROGRAMS_2026:programs}=require(join(dir,'uil-football-alignments-2026.server.ts'));
   const {footballProgramSlug}=require(join(dir,'program-slugs.ts'));
   const {FEATURED_HIGH_SCHOOL_FOOTBALL_PROGRAMS:featured,normalizeFeaturedFootballName}=require(join(dir,'featured-programs.ts'));
   const {getAllFootballDistricts}=require(join(dir,'football-districts.server.ts'));
   const names=new Set(programs.map(p=>normalizeFeaturedFootballName(p.schoolName)));
   const uil=programs.map(p=>footballProgramSlug(p.schoolName));
   const other=featured.filter(p=>![p.displayName,p.searchName,...p.aliases].some(n=>names.has(normalizeFeaturedFootballName(n)))).map(p=>p.slug);
   return {uil,other,districts:getAllFootballDistricts()};
 } finally {hook.deregister();}
}
export function buildFootballAuthorityPageCoverage({registry,ledger,routeInventory,matchups}){
 const {uil,other,districts}=routeInventory;
 const exact=(values,n,label)=>{assert.equal(values.length,n,label);assert.equal(new Set(values).size,n,label+' duplicate');return new Set(values);};
 const uilSet=exact(uil,1268,'UIL route universe'), otherSet=exact(other,24,'Other route universe');
 assert.ok([...otherSet].every(s=>!uilSet.has(s)),'UIL and non-UIL identity overlap');
 const records=registry.schoolRecords;
 exact(records.map(r=>r.slug),1292,'Registry school dispositions');
 const watchIds=new Map(ledger.sources.map(row=>[row.slug,row]));
 assert.equal(watchIds.size,ledger.sources.length,'Duplicate source IDs');
 const source=(id)=>{const row=watchIds.get(id);assert.ok(row,'Missing refresh source '+id);return row;};
 for(const [id,expected] of Object.entries(EXTRA_FOOTBALL_ASSOCIATION_SOURCES))assert.equal(source(id).url,expected.url,'Governing source pin '+id);
 const pages=[];
 const add=(path,kind,sourceIds,action,opts={})=>{
   assert.ok(path.startsWith('/'));assert.ok(sourceIds.length);
   sourceIds.forEach(source);
   pages.push({url:SITE+path,kind,sourceIds,sourceWorkflow:SOURCE_WORKFLOW,sourceQueue:SOURCE_QUEUE,action,...opts});
 };
 for(const r of records){
   const expected=r.association==='UIL'?uilSet:otherSet;
   assert.ok(expected.has(r.slug),'Registry route identity '+r.slug);
   assert.equal(r.url,SITE+TEAM+'/'+r.slug);
   const row=source(r.slug);
   const held=r.status!=='VERIFIED';
   add(TEAM+'/'+r.slug,'school-disposition',[r.slug,...(r.slug==='utopia'?['uil-2026-alpha-alignment']:[])],
     row.watchScope==='association-only-school-source-needed'?'Acquire exact reviewed school-specific official athletics/campus evidence; reconcile governing evidence without inferred scores.':
       'Recheck official identity, participation, schedules, current factual changes, links, rights and date-sensitive visitor guidance. Implement source-backed correction only after protected review and production regrade.',
     {registryStatus:r.status,held,watchScope:row.watchScope||'existing-school-source-watch',scoreWorkflow:SCORE_WORKFLOW,scorePolicy:'Only pages actually displaying eligible results enter score research; no automatic score claim.'});
 }
 const districtSources=Object.entries(EXTRA_FOOTBALL_ASSOCIATION_SOURCES).filter(([,x])=>x.scope==='district-alignment');
 exact(districts.map(d=>d.slug),192,'UIL district resolver');
 for(const d of districts){
   const marker=districtSources.find(([,x])=>x.url===d.sourceUrl);
   assert.ok(marker,'Missing exact alignment source '+d.slug);
   assert.equal(d.enrollmentSourceUrl,source('uil-district-enrollment-alpha').url);
   assert.equal(d.profilePath,DISTRICT+'/'+d.slug);
   add(d.profilePath,'uil-district',[marker[0],'uil-district-enrollment-alpha'],'Reconcile the exact published UIL district alignment and enrollment; correct affected member pages/links and source-verified standings under protected review.',{scoreWorkflow:SCORE_WORKFLOW});
 }
 const alignmentIds=districtSources.map(([id])=>id);
 const historyIds=['uil-football-all-time-appearances','uil-football-recent-archives'];
 add(TEAM,'hub',['uil-2026-alignment','tapps-2026-27-football-alignment',...alignmentIds],'Reconcile verified team directory identity, association and links; preserve held/alias dispositions.');
 add(DISTRICT,'hub',[...alignmentIds,'uil-district-enrollment-alpha'],'Reconcile exact UIL district membership and source links.');
 add(ISD,'hub',['uil-2026-alignment',...alignmentIds,'uil-district-enrollment-alpha'],'Validate the ISD source-owner family and its current static bridge/route contracts; runtime AskTED data is not hydrated by this scheduled watch.',{staticFamilyValidator:'scripts/data/validate-high-school-football-isds.mjs'});
 add(CHAMPIONSHIP,'hub',historyIds,'Reconcile changed official UIL championship history; independently verify original facts before correcting the archive guide.');
 add(MATCHUPS,'hub',['uil-2026-alignment'],'Preserve matchups and team links; research published results only under existing day-after-game workflow.',{scoreWorkflow:SCORE_WORKFLOW});
 add(PLAYOFFS,'hub',['uil-football-playoff-brackets'],'Reconcile official bracket links/rounds and independently verified game results; no licensed-feed scraping.',{scoreWorkflow:SCORE_WORKFLOW});
 for(const game of matchups.games){
   assert.match(game.slug,/^[a-z0-9-]+$/);
   add(MATCHUPS+'/'+game.slug,'matchup',['uil-2026-alignment'],'Review scheduled or published fixture through existing bounded score research; no inferred final.',{scoreWorkflow:SCORE_WORKFLOW});
 }
 exact(pages.map(p=>p.url),1292+192+6+matchups.games.length,'Static URL coverage');
 const summary={schoolDispositions:1292,uilDistricts:192,hubs:6,matchups:matchups.games.length,uniqueStaticUrls:pages.length,
   heldDispositions:records.filter(r=>r.status!=='VERIFIED').length,
   schoolSourceAcquisitionRequired:records.filter(r=>source(r.slug).watchScope==='association-only-school-source-needed').map(r=>r.slug),
   committedSourceRows:ledger.sources.length,committedSuccessObservations:ledger.sources.filter(r=>r.lastObservedAt!==null).length,
   uniqueSourceEndpoints:new Set(ledger.sources.map(r=>r.url)).size,
   dynamicIsdFamily:{route:ISD+'/$slug',sourceOwner:'src/data/high-school-football/football-directory.server.ts',source:'Official TEA AskTED runtime directory with shared six-hour cache',validator:'scripts/data/validate-high-school-football-isds.mjs',exactRuntimeUrlCount:null,policy:'Static route/source contract checked; no live directory hydration or claim of complete exact ISD enumeration.'},
   separatelyScheduledRelatedFamily:'/sports/friday-night-lights'};
 return {schemaVersion:1,summary,pages};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const registry=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
 const ledger=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
 const matchups=JSON.parse(readFileSync('src/data/high-school-football/football-matchups.snapshot.json','utf8'));
 const report=buildFootballAuthorityPageCoverage({registry,ledger,routeInventory:staticFootballRouteInventory(),matchups});
 const bytes=JSON.stringify(report,null,2)+'\n';
 console.log('Football permanent source/page refresh coverage',JSON.stringify(report.summary),'SHA256',createHash('sha256').update(bytes).digest('hex'));
 if(process.argv[2]==='--report'){
   const out=process.argv[3];assert.ok(out);mkdirSync(dirname(out),{recursive:true});writeFileSync(out,bytes);
 }else assert.equal(process.argv[2],'--validate');
}
