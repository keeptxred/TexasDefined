import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const origin='https://texasdefined.com';
const pages=[
{path:'/property-tax/taxing-unit/knox-county',cadence:30,reviewFile:'src/components/property/TaxingUnitRatePage.tsx',markers:['0.59693','0.46310','0.00050','How do I verify my own property?'],sources:[
'https://knoxcad.com/publications/','https://knoxcad.com/wp-content/uploads/2026/04/2025-KNOX-TAX-RATE.pdf','https://knoxcad.com/wp-content/uploads/2026/04/2024-KNOX-TAX-RATE.pdf','https://knoxcad.com/truth-in-taxation-information/','https://comptroller.texas.gov/taxes/property-tax/rates/']},
{path:'/article/texas-cultural-regions-explained',cadence:90,reviewFile:'src/data/fixtures/texas-cultural-regions-explained.ts',markers:['Texas cultural regions at a glance','Compare three places without treating their cultures as boundaries','Caddo Nation'],sources:[
'https://thc.texas.gov/preserve/tourism-and-economic-development/texas-heritage-trails','https://atlas.thc.texas.gov/Details/5255005534','https://www.nps.gov/articles/000/san-antonio-missions-on-el-camino-real-de-los-tejas.htm','https://www.thetexasfreedomcoloniesproject.com/atlas','https://www.tshaonline.org/handbook/entries/poles','https://www.nps.gov/articles/000/early-caddo-history.htm','https://www.nps.gov/elte/learn/historyculture/caddo-nation-introduction.htm','https://www.tsl.texas.gov/treasures/earlystate/slavery-01.html','https://thc.texas.gov/blog/finding-fayette-county','https://www.tshaonline.org/handbook/entries/czechs','https://thc.texas.gov/blog/discover-asia-houston','https://www.nps.gov/articles/000/what-happened-to-the-bison.htm']}
];
const clean=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ');
const due=(date,days,now=Date.now())=>!Number.isFinite(Date.parse(date))||now-Date.parse(date)>=days*86400000||Date.parse(date)>now;
const reviewDate=p=>{const s=readFileSync(p.reviewFile,'utf8');return p.cadence===30?s.match(/publications and statewide reporting reference rechecked <time dateTime="(\d{4}-\d{2}-\d{2})"/)?.[1]:s.match(/updatedAt: "(\d{4}-\d{2}-\d{2})"/)?.[1]};
const adoptedYears=s=>[...new Set([...s.matchAll(/(?:20\d{2})[-_\s]*(?:KNOX[-_\s]*)?(?:ADOPTED[-_\s]*)?TAX[-_\s]*RATE/gi)].map(m=>Number(m[0].slice(0,4))))].sort((a,b)=>b-a);
function pageProblems(p,html){const s=clean(html);return [...p.markers.filter(m=>!s.includes(m)).map(m=>'missing visible marker: '+m),...(!s.includes(origin+p.path)||!/<link\b[^>]*rel=["']canonical["']/i.test(s)?['canonical missing']:[]),...(/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(s)?['noindex']:[])];}
if(process.argv.includes('--self-test')){
assert.equal(pages.length,2);assert.equal(pages.flatMap(p=>p.sources).length,17);
assert.deepEqual(adoptedYears('2026 capitalization rate 2025-KNOX-TAX-RATE.pdf 2024-KNOX-TAX-RATE.pdf'),[2025,2024]);
assert(due('2026-12-14',30,Date.parse('2027-01-13')));
assert(!due('2026-12-14',90,Date.parse('2027-01-13')));
assert(pageProblems(pages[0],'<script>0.59693</script>').length>0);
for(const p of pages)assert(reviewDate(p),'Missing actual review date '+p.path);
console.log('Two-page source monitor self-test PASS');process.exit(0);
}
const report={checkedAt:new Date().toISOString(),pages:[],alerts:[]};
let prior={};try{prior=JSON.parse(readFileSync('.artifacts/previous-knox-cultural-source-review.json','utf8'))}catch{}
const priorHashes=new Map((prior.pages||[]).flatMap(p=>p.sources||[]).filter(s=>s.status===200&&s.sha256).map(s=>[s.url,s.sha256]));
async function probe(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'TexasDefined-OfficialSourceReview/1.0',accept:'text/html,application/pdf,*/*;q=0.5'}});
 if(!res.ok)throw Error('HTTP '+res.status);
 const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length<100||bytes.length>20000000)throw Error('Unexpected response size');
 const pdf=url.endsWith('.pdf');if(pdf&&!bytes.subarray(0,5).equals(Buffer.from('%PDF-')))throw Error('Not PDF');
 const html=pdf?'':bytes.toString('utf8');
 const normalized=pdf?bytes:clean(html).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 return {url,status:res.status,finalUrl:res.url,sha256:createHash('sha256').update(normalized).digest('hex'),html,bytes:bytes.length};
}
for(const p of pages){
 const row={path:p.path,reviewDate:reviewDate(p),cadence:p.cadence,sources:[],checks:[]};report.pages.push(row);
 const alert=(url,reason)=>report.alerts.push({page:p.path,url,reason});
 if(due(row.reviewDate,p.cadence))alert(p.sources[0],'Substantive editorial review due; verify original value, consequential claims, usefulness, citations and dates before updating.');
 for(let i=0;i<p.sources.length;i+=3)await Promise.all(p.sources.slice(i,i+3).map(async url=>{
 try{const {html,...result}=await probe(url);row.sources.push(result);
 if(priorHashes.has(url)&&priorHashes.get(url)!==result.sha256)alert(url,'Source fingerprint changed; inspect actual claim-level differences, not automatic factual change.');
 if(url==='https://knoxcad.com/publications/'){const years=adoptedYears(html);row.checks.push({adoptedYears:years});if(!years.includes(2025)||years.some(y=>y>2025))alert(url,'Adopted-rate publication listing changed or could not confirm historical sheet; distinguish capitalization rates and adopted tax rates.');}
 }catch(e){row.sources.push({url,error:e.message});alert(url,'Source unavailable or unverifiable; investigate before changing content.');}
 }));
 for(const base of [origin,'https://texasdefined-site.freddy-coppola.workers.dev'])try{const {html,...r}=await probe(base+p.path);const problems=pageProblems(p,html);row.checks.push({...r,problems});for(const reason of problems)alert(p.sources[0],base+': '+reason)}catch(e){alert(p.sources[0],base+' page unavailable: '+e.message)}
}
mkdirSync('.artifacts',{recursive:true});writeFileSync('.artifacts/knox-cultural-source-review.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));if(report.alerts.length)process.exitCode=1;
