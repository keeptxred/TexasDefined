import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadScope,evaluateReader,inspectSitemap,ORIGIN} from './verify-texas-icons-maintenance-live.mjs';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/texas-icons-maintenance-live-140.json',import.meta.url),'utf8'));
const rows=loadScope(fixture),worker='12345678-1234-1234-1234-123456789abc';
const identity={worker,javascript:true};
function observation(r){
 const path=ORIGIN+r.canonical;
 const desc='A complete source-backed description for this exact Texas history profile.';
 const fields={};
 for(const [f,d] of Object.entries(r.expectedVisible)){
   fields[f]=d.new.map(x=> f==='sources'?{label:x.label+' ↗',url:new URL(x.url).href}:f==='texasPlaces'?{...x,href:x.href?new URL(x.href,ORIGIN).href:null}:x);
 }
 return {status:200,url:path,worker,h1:[r.name],title:[r.name],canonical:[path],description:[desc],ogDescription:[desc],twitterDescription:[desc],robots:['index, follow'],robotsHeader:null,schemas:[{'@type':'Person',url:path,name:r.name,description:r.schemaDescription},{'@type':'BreadcrumbList',itemListElement:[{item:path}]}],reviewed:['LAST REVIEWED '+r.reviewed],styleReady:true,rootHydrated:true,overflow:0,links:[ORIGIN+'/texas-icons',...r.relatedTargets.map(x=>new URL(x,ORIGIN).href)],images:[],fields,pageErrors:[]};
}
test('exact all 140 unique profile fixtures and every production checker accepts positive control',()=>{
  assert.equal(rows.length,140);
  for(const r of rows){const x=evaluateReader(r,observation(r),identity);assert.ok(Object.values(x.checks).every(Boolean),r.slug+': '+JSON.stringify(x.checks))}
});
test('each new exact visible witness is required; each retired witness is forbidden',()=>{
 let checked=0;
 for(const r of rows){
  for(const [field,delta] of Object.entries(r.expectedVisible)){
    for(let i=0;i<delta.new.length;i++){
      const a=observation(r);a.fields[field].splice(i,1);
      assert.equal(evaluateReader(r,a,identity).checks['visible:'+field],false,r.slug+': missing '+field);checked++;
    }
    for(const old of delta.old){
      const a=observation(r);
      a.fields[field].push(field==='sources'?{label:old.label+' ↗',url:new URL(old.url).href}:field==='texasPlaces'?{...old,href:old.href?new URL(old.href,ORIGIN).href:null}:old);
      assert.equal(evaluateReader(r,a,identity).checks['visible:'+field],false,r.slug+': old '+field);checked++;
    }
  }
 }
 assert.ok(checked>250,checked+' exact mutation controls');
});
test('incorrect identity, duplicate metadata, noindex, stale review date, graph, link, image and JavaScript fail closed',()=>{
 const r=rows[0];
 for(const [key,mutate] of [
  ['status',a=>a.worker='wrong'],['status',a=>a.url=ORIGIN+'/wrong'],['status',a=>a.status=503],
  ['heading',a=>a.h1.push(r.name)],['metadata',a=>a.description.push(a.description[0])],
  ['metadata',a=>a.canonical=[ORIGIN+'/wrong']],['metadata',a=>a.robotsHeader='noindex'],
  ['metadata',a=>a.robots=['noindex, follow']],['metadata',a=>a.ogDescription=['wrong']],
  ['schema',a=>a.schemas[0].description='wrong'],['schema',a=>a.schemas.push(null)],
  ['date',a=>a.reviewed=['LAST REVIEWED 2026-12-30']],['date',a=>a.reviewed=['LAST REVIEWED '+r.reviewed+' (incorrect suffix)']],['styles',a=>a.styleReady=false],['rootHydration',a=>a.rootHydrated=false],['layout',a=>a.overflow=553],
  ['links',a=>a.links=[]],['image',a=>a.images=[{alt:'',loaded:true,rights:true}]],
  ['image',a=>a.images=[{alt:'test',loaded:false,rights:true}]],['javascript',a=>a.pageErrors=['error']],
 ]){const a=observation(r);mutate(a);assert.equal(evaluateReader(r,a,identity).checks[key],false,key)}
});
test('exact source label/URL pair, no substring acceptance, and old shortened text is not confused with a longer replacement',()=>{
 const r=rows.find(x=>x.expectedVisible.sources?.new.length);
 const a=observation(r);a.fields.sources[0].label='different';
 assert.equal(evaluateReader(r,a,identity).checks['visible:sources'],false);
 const b=observation(r);b.fields.sources[0].url=ORIGIN+'/wrong';
 assert.equal(evaluateReader(r,b,identity).checks['visible:sources'],false);
 const old=rows.find(x=>x.expectedVisible.overview?.old.length&&x.expectedVisible.overview.new.length);
 const c=observation(old);c.fields.overview[0]='Prefix '+c.fields.overview[0];
 assert.equal(evaluateReader(old,c,identity).checks['visible:overview'],false);
});
test('all 140 sitemap members with exact dates, duplicate/missing/stale worker/dates rejected',()=>{
 const row=r=>'<url><loc>'+ORIGIN+r.canonical+'</loc>'+(r.expectedSitemapDate?'<lastmod>'+r.expectedSitemapDate+'</lastmod>':'')+'</url>';
 const xml=rows.map(row).join('');
 assert.ok(inspectSitemap(xml,rows,worker,worker,200).ok);
 assert.equal(inspectSitemap(xml+row(rows[0]),rows,worker,worker,200).ok,false);
 assert.equal(inspectSitemap(rows.slice(1).map(row).join(''),rows,worker,worker,200).ok,false);
 assert.equal(inspectSitemap(xml,rows,'wrong',worker,200).ok,false);
 const date=rows.find(r=>r.expectedSitemapDate);
 assert.equal(inspectSitemap(xml.replace(row(date),row({...date,expectedSitemapDate:'2026-12-30'})),rows,worker,worker,200).ok,false);
});

test('rendered CSS uppercase or plain date must match exact ISO day; no-JS still requires styled steady-state layout',()=>{
 const r=rows[0];
 const a=observation(r);a.reviewed=['Sources','Last reviewed '+r.reviewed];a.rootHydrated=false;
 const ssr={worker,javascript:false};
 assert.ok(Object.values(evaluateReader(r,a,ssr).checks).every(Boolean));
 a.reviewed=['SOURCES','LAST REVIEWED '+r.reviewed];assert.equal(evaluateReader(r,a,ssr).checks.date,true);
 a.reviewed=['LAST REVIEWED '+r.reviewed+' extra'];assert.equal(evaluateReader(r,a,ssr).checks.date,false);
 a.reviewed=['LAST REVIEWED 2026-12-30'];assert.equal(evaluateReader(r,a,ssr).checks.date,false);
 a.reviewed=['LAST REVIEWED '+r.reviewed];a.styleReady=false;a.overflow=553;
 const measured=evaluateReader(r,a,ssr);assert.equal(measured.checks.styles,false);assert.equal(measured.checks.layout,false);
 a.styleReady=true;assert.equal(evaluateReader(r,a,ssr).checks.layout,false,'Even styled 553px overflow remains failed');
 a.overflow=0;assert.equal(evaluateReader(r,a,ssr).checks.layout,true);
 a.rootHydrated=true;assert.equal(evaluateReader(r,a,ssr).checks.rootHydration,false);
});
