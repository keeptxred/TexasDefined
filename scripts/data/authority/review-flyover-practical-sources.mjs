#!/usr/bin/env node
// Source-specific no-paid editor queue; no DB, production page requests, or writes to public facts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
export const TITLE='Texas practical and deadline source refresh: no-paid editorial action queue';
export const REVIEWED_AT='2026-12-31';
export const ROWS=[
  {
    "key": "txdmv-id",
    "page": "/texas-vehicle-registration-renewal",
    "files": [
      "src/components/editorial/VehicleRegistrationRenewalPage.tsx"
    ],
    "fact": "Jan1 identity requirement, exceptions and renewal channels; verify actual effective guidance",
    "sources": [
      [
        "https://www.txdmv.gov/tax-assessor-collectors/photo-id-requirements",
        [
          "photo identification",
          "January 1"
        ]
      ],
      [
        "https://www.txdmv.gov/motorists/register-your-vehicle",
        [
          "registration",
          "renew"
        ]
      ]
    ],
    "milestones": [
      "2027-01-01"
    ],
    "nearDays": 2,
    "week": false,
    "copy": [
      "January 1, 2027"
    ]
  },
  {
    "key": "dps-virtual",
    "page": "/texas-drivers-license",
    "files": [
      "src/routes/texas-drivers-license.tsx"
    ],
    "fact": "Jan10 launch, qualifying virtual renewal/replacements and eligibility; confirm operation, not announcement only",
    "sources": [
      [
        "https://www.dps.texas.gov/news/dps-launches-virtual-driver-license-appointments",
        [
          "January 10",
          "virtual"
        ]
      ],
      [
        "https://www.dps.texas.gov/section/driver-license/oavi",
        [
          "virtual",
          "driver license"
        ]
      ],
      [
        "https://www.dps.texas.gov/section/driver-license/faq/online-application-and-virtual-issuance-customer-faqs",
        [
          "virtual",
          "renew"
        ]
      ]
    ],
    "milestones": [
      "2027-01-10"
    ],
    "nearDays": 2,
    "week": false,
    "copy": [
      "January 10, 2027"
    ]
  },
  {
    "key": "eden-wellness",
    "page": "/county/concho",
    "files": [
      "src/data/fixtures/concho-county-paint-rock-eden-pictographs-ranching-west-central-texas.ts"
    ],
    "fact": "Verify Jan4 patient-only program opening and enrollment, fee, exam and actual hours; distinguish clinic, therapy and fitness service",
    "sources": [
      [
        "https://conchocounty.hospital/services/wellness-center/",
        [
          "jan. 4, 2027",
          "district patients",
          "free physical",
          "869-9250"
        ]
      ],
      [
        "https://conchocounty.hospital/hospitals-wellness-center-widens-availability/",
        [
          "dec. 21, 2026",
          "established clinic patients",
          "the second phase"
        ]
      ]
    ],
    "milestones": [
      "2027-01-04"
    ],
    "nearDays": 2,
    "week": true,
    "requireBaseline": true,
    "copy": [
      "January 4, 2027",
      "district patients",
      "869-9250",
      "actual opening still needs confirmation"
    ]
  },
  {
    "key": "san-antonio-senior-planet",
    "page": "/article/moving-to-san-antonio-guide",
    "files": [
      "src/data/fixtures/relocation-evergreen-depth-2.ts"
    ],
    "fact": "Review local free Senior Planet class access and calendar separately from municipal senior-center residency, age and services",
    "sources": [
      [
        "https://seniorplanet.org/locations/san-antonio",
        [
          "free in-person classes",
          "888-713-3495",
          "local partner organizations"
        ]
      ],
      [
        "https://seniorplanet.org/locations/san-antonio/in-person-classes",
        [
          "san antonio, tx classes",
          "888-713-3495"
        ]
      ],
      [
        "https://www.sa.gov/Directory/Departments/DHS/Senior-Services/Senior-Centers/About",
        [
          "resident of bexar county",
          "60 years and older",
          "210-207-7172"
        ]
      ]
    ],
    "milestones": [],
    "nearDays": 0,
    "week": true,
    "requireBaseline": true,
    "copy": [
      "Senior Planet from AARP",
      "888-713-3495",
      "Bexar County residency and age 60",
      "210-207-7172"
    ]
  }
];
const LEGACY_KEYS=['dps-virtual','txdmv-id'];
const MAX_INVENTORY_URLS=10, MAX_URLS=5, MAX_BYTES=2_000_000, TIMEOUT=12000, CONCURRENCY=4;
const day=s=>Date.parse(s+'T00:00:00Z')/86400000;
const stamp=()=>new Date().toISOString().slice(0,10);
const normalize=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[^]*?-->/g,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&#(?:39|x27);|&apos;/gi,"'").replace(/&rsquo;|&#8217;/gi,"'").replace(/\s+/g,' ').trim().toLowerCase();
const digest=s=>createHash('sha256').update(s).digest('hex');
function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(day(s))&&new Date(day(s)*86400000).toISOString().slice(0,10)===s;}
function tuesday(s){return new Date(day(s)*86400000).getUTCDay()===2;}
export function validateInventory(rows=ROWS){
 assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 assert.equal(new Set(rows.map(r=>r.page)).size,rows.length);
 assert.ok(new Set(rows.flatMap(r=>r.sources.map(s=>s[0]))).size<=MAX_INVENTORY_URLS);
 for(const r of rows){
  assert.match(r.page,/^\/[a-z0-9/-]+$/);
  assert.ok(r.files.length&&r.files.every(f=>/^src\/(?:data|routes|components)\/[A-Za-z0-9._/-]+$/.test(f)&&!f.includes('..')));
  assert.ok(r.copy.length&&r.fact.length&&r.sources.length);
  assert.ok(r.milestones.every(validDate)&&(!r.continuous||r.continuous.every(validDate)));
  assert.ok(!r.reviewedThrough||validDate(r.reviewedThrough));
  for(const [url,hash] of Object.entries(r.acceptedFingerprints??{})){assert.ok(r.sources.some(x=>x[0]===url));assert.match(hash,/^[0-9a-f]{64}$/);}
  for(const [url,markers] of r.sources){const u=new URL(url);assert.equal(u.protocol,'https:');assert.ok(!u.username&&!u.password&&u.hostname!=='texasdefined.com');assert.ok(markers.length&&markers.every(s=>typeof s==='string'&&s.length>=3));}
 }
 return true;
}
export function due(r,date){
 assert.ok(validDate(date));
 if(r.week&&tuesday(date))return true;
 // Urgent DMV/DPS already remain in the original Tuesday source owner.
 if(!r.week&&tuesday(date))return false;
 return r.milestones.some(m=>Math.abs(day(m)-day(date))<=r.nearDays)||Boolean(r.continuous&&date>=r.continuous[0]&&date<=r.continuous[1]);
}
export function nextDue(r,date){
 for(let n=0;n<=370;n++){const d=new Date((day(date)+n)*86400000).toISOString().slice(0,10);if(due(r,d))return d;}
 return r.week?null:'weekly original resident-service owner';
}
export function pendingMilestones(r,date){return r.milestones.filter(m=>m<=date&&(!r.reviewedThrough||r.reviewedThrough<m));}
export function assessSource(row,url,markers,text,prior=null){
 const clean=normalize(text);const current=digest(clean);
 const missing=markers.filter(m=>!clean.includes(m.toLowerCase()));
 const accepted=row.acceptedFingerprints?.[url]??prior?.accepted??null;
 const concerns=[];
 if(missing.length)concerns.push('source fact anchor changed: '+missing.join('; '));
 if(accepted&&current!==accepted)concerns.push('source fingerprint changed; protected fact review required');
 // Existing reviewed source + matching markers establishes a change baseline only.
 // A fingerprint never proves current substantive facts or restamps public copy.
 return {fingerprint:current,accepted:accepted??(missing.length?null:current),concerns,baselineOnly:!accepted};
}
async function readBounded(res){
 if(Number(res.headers.get('content-length')??0)>MAX_BYTES)throw Error('source exceeds byte cap');
 if(!res.body)throw Error('source response has no body');
 const reader=res.body.getReader();let total=0;const chunks=[];
 try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES){await reader.cancel();throw Error('source exceeds byte cap');}chunks.push(value);}}finally{reader.releaseLock();}
 const raw=Buffer.concat(chunks).toString('utf8');const main=/<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(raw)?.[1]??raw.replace(/<(?:header|footer|nav)\b[^>]*>[\s\S]*?<\/(?:header|footer|nav)>/gi,' ');
 if(normalize(main).length<100)throw Error('insufficient visible official source text');
 return main;
}
export async function probe(url,fetchFn=fetch){
 try{
  const res=await fetchFn(url,{method:'GET',redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(TIMEOUT),headers:{'user-agent':'TexasDefined official source review (editorial)',accept:'text/html,application/xhtml+xml'}});
  if(res.status!==200||res.headers.get('cf-mitigated')?.toLowerCase()==='challenge')throw Error('HTTP '+res.status+' or challenge; review actual operator, no redirect follow');
  return {ok:true,status:200,text:await readBounded(res)};
 }catch(e){return {ok:false,status:null,error:String(e).slice(0,250)};}
}
export function queueReport(report,runUrl){
 assert.equal(report.rows.length,ROWS.length);
 const lines=['Exact source changes and due editorial reviews. **No paid selector, no DB, no automatic fact restamping.**','Latest run: '+runUrl,'Source reads '+report.attempted+' / '+report.expected+'; weekly and exact near-date windows. A reachable page is not proof of a new rule, event or benefit.','Use protected source-backed corrections; update explicit reviewedThrough or accepted fingerprint only after independently verifying changed facts and exact live page.'];
 for(const r of report.rows){
  if(!r.concerns.length&&!r.sources.some(s=>s.concerns.length))continue;
  lines.push('','https://texasdefined.com'+r.page+' — '+r.fact+'; owner: '+r.files.join(', ')+'; next due: '+r.nextDue);
  for(const c of r.concerns)lines.push('- '+c);
  for(const s of r.sources)if(s.concerns.length)lines.push('- https://texasdefined.com'+r.page+' | '+s.url+' | '+s.concerns.join('; ')+' | observed '+(s.observedAt??'none')+' | fingerprint '+(s.fingerprint??'none'));
  if(r.concerns.length&&!r.sources.some(s=>s.concerns.length))for(const s of r.sources)lines.push('- https://texasdefined.com'+r.page+' | '+s.url+' | confirm exact deadline/content before protected repair');
 }
 return lines.join('\n')+'\n';
}
export async function runReview({date=stamp(),previous=null,fetchFn=fetch,readFn=f=>fs.readFile(f,'utf8')}={}){
 validateInventory();assert.ok(validDate(date));
 assert.ok(ROWS.every(r=>!r.reviewedThrough||r.reviewedThrough<=date),'Future source review forbidden');
 if(previous)assert.ok(previous.version===1&&Array.isArray(previous.rows),'Prior exact inventory artifact required');
 const priorByKey=new Map((previous?.rows??[]).map(r=>[r.key,r]));
 if(previous){
  const priorKeys=[...priorByKey.keys()].sort(), currentKeys=ROWS.map(x=>x.key).sort();
  assert.equal(priorByKey.size,previous.rows.length,'Prior exact inventory contains duplicate keys');
  assert.ok(JSON.stringify(priorKeys)===JSON.stringify(currentKeys)||JSON.stringify(priorKeys)===JSON.stringify(LEGACY_KEYS),'Prior exact inventory artifact required');
  for(const old of previous.rows){
   const current=ROWS.find(r=>r.key===old.key);
   assert.equal(old.page,current.page,'Prior canonical owner mismatch');
   assert.deepEqual(old.files,current.files,'Prior canonical source file mismatch');
   assert.deepEqual(old.sources.map(s=>s.url).sort(),current.sources.map(s=>s[0]).sort(),'Prior exact source URL mismatch');
  }
 }
 const selected=ROWS.filter(r=>due(r,date));
 const urls=[...new Set(selected.flatMap(r=>r.sources.map(s=>s[0])))];
 assert.ok(urls.length<=MAX_URLS);
 const fetched=new Map();
 for(let i=0;i<urls.length;i+=CONCURRENCY)await Promise.all(urls.slice(i,i+CONCURRENCY).map(async u=>fetched.set(u,await probe(u,fetchFn))));
 const output=[];
 for(const r of ROWS){
  const prev=priorByKey.get(r.key);
  const sources=[];
  const concerns=pendingMilestones(r,date).map(d=>'Date-sensitive fact must be independently rechecked after '+d+'; do not infer launch/deadline extension.');
  for(const file of r.files){try{const text=await readFn(file);for(const marker of r.copy)if(!text.toLowerCase().includes(marker.toLowerCase()))concerns.push('Correction not present in source file '+file+': '+marker);}catch{concerns.push('Canonical owner file unavailable: '+file);}}
  for(const [url,markers] of r.sources){
   const old=prev?.sources.find(s=>s.url===url);
   if(!fetched.has(url)||!due(r,date)){
    sources.push(old??{url,observedAt:null,fingerprint:null,accepted:null,concerns:r.requireBaseline?['initial scheduled exact source check pending']:[]});continue;
   }
   const observed=fetched.get(url);
   if(!observed.ok){sources.push({...old,url,observedAt:date,concerns:['official source unavailable: '+observed.error,...(old?.concerns??[]).filter(x=>x.startsWith('source fingerprint changed')||x.startsWith('source fact anchor changed'))]});continue;}
   const outcome=assessSource(r,url,markers,observed.text,old);
   sources.push({url,observedAt:date,http:observed.status,...outcome});
  }
  output.push({key:r.key,page:r.page,fact:r.fact,files:r.files,nextDue:nextDue(r,new Date((day(date)+1)*86400000).toISOString().slice(0,10)),concerns,sources});
 }
 return {version:1,date,previousLoaded:Boolean(previous),expected:urls.length,attempted:fetched.size,rows:output,limitations:'Source observations only; no claims of current eligibility, launch, policy or dates without evidence-backed protected review.'};
}
async function main(){
 const args=Object.fromEntries(process.argv.slice(2).map(a=>a.split(/=(.*)/s).slice(0,2)));
 const previous=args['--baseline']?JSON.parse(await fs.readFile(args['--baseline'],'utf8')):null;
 const report=await runReview({previous});
 await fs.mkdir('.artifacts',{recursive:true});
 await fs.writeFile('.artifacts/flyover-practical-source-review.json',JSON.stringify(report,null,2));
 await fs.writeFile('.artifacts/flyover-practical-source-actions.md',queueReport(report,process.env.GITHUB_SERVER_URL+'/'+process.env.GITHUB_REPOSITORY+'/actions/runs/'+process.env.GITHUB_RUN_ID));
 console.log(JSON.stringify({date:report.date,expected:report.expected,attempted:report.attempted,open:report.rows.filter(r=>r.concerns.length||r.sources.some(s=>s.concerns.length)).length}));
 if(report.rows.some(r=>r.concerns.length||r.sources.some(s=>s.concerns.length)))process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
