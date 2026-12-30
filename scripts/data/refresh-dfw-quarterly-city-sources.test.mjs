import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FILE,SOURCES,parseSource,planRefresh,quarterlyProjection,observeOfficialSources} from './refresh-dfw-quarterly-city-sources.mjs';
const fixtures={"frisco-schools":"<h1>Resident Guide</h1><h2>Education</h2>Four school districts serve residents in Frisco: <a href='https://www.friscoisd.org'>Frisco Independent School District</a> <a href='https://www.lisd.net'>Lewisville Independent School District</a> <a href='https://www.littleelmisd.net'>Little Elm Independent School District</a> <a href='https://www.prosper-isd.net'>Prosper Independent School District</a> Frisco is also home to the Frisco Campus","frisco-transit":"<h1>Transit</h1>Rail District Boxcar DCTA GoZone On-Demand service Demand Response - Paratransit","frisco-parks":"<h1>Parks &amp; Trails</h1>water fountains at our parks are turned off on December 1 and they remain off until March.","frisco-downtown":"<h1>Downtown Rail District Redevelopment</h1>Construction is now complete 4th Street Plaza Parking Garage","frisco-gis":"<h1>GIS</h1>Map Portal","mckinney-transit":"<h1>Transit Services</h1>Collin County Transit (CCT) contracts with DART to provide a subsidized, on-demand share ride service. Riders must be over the age of 18 and meet eligibility in at least one of the following categories: Senior (65+) Individual with a disability Low income","mckinney-parks":"<h1>Parks &amp; Trails</h1>Park Hours : 5:30 a.m. and 11 p.m.* *Erwin Park Hours: 7 a.m. - 10 p.m. Snakes in City Parks","mckinney-walking":"<head><title>Walking Tours | McKinney, TX - Official Website</title></head><h2>Put on Your Walking Shoes and Step Back Into History</h2>Residential Historic Walking Tour Historic Building Walking Tour Downtown Historic Walking Tour","mckinney-preservation":"<h1>Historic Preservation Resources</h1>Certificate of Appropriateness Researching Historic Properties","mckinney-gis":"<h1>GIS Maps &amp; Data Sets</h1>","mckinney-services":"<h1>Public Works Contact Information</h1>Utility Billing Pay bill or start services for water, sewer, and trash"};
const observed=()=>Object.fromEntries(Object.entries(fixtures).map(([k,v])=>[k,parseSource(k,v)]));
function minimal(){
 const fr={
  editorial:{intro:['','For a household considering a move, distinguish the municipal boundary from an address marketed as Frisco. The city provides an address-research starting point; its two county tax jurisdictions, four school districts and varied electricity arrangements make one citywide estimate insufficient.'],faqs:[{}, {answer:'The city lists Frisco, Prosper, Little Elm and Lewisville ISDs. Confirm the address and campus assignment directly with the applicable district.'}]},
  systems:[{},{},{summary:'Frisco lists four school districts. A house near the city line does not automatically receive a particular campus assignment.'},{summary:'Test the same weekday window from the candidate address to your actual destination, using route options and tolls separately. Frisco describes transit and pilot services; check current service coverage instead of assuming DART rail or unlimited first-mile transit.'},{},{summary:'The city manages park and trail facilities with distinct hours and rules; seasonal drinking-water availability and closures can affect a long walk. Use the current park listing and bring water rather than relying on an old photograph.'}],
  untouched:'0.425517'
 };
 const mc={
  editorial:{faqs:[{},{},{},{},{answer:'The city participates in Collin County Transit, an on-demand shared service with eligibility requirements. Travel coverage, fares and wheelchair-accessible vehicles depend on program rules and availability.'}]},
  systems:[{},{},{},{summary:'Collin County Transit uses shared rides for eligible residents, not a general fixed-route rail promise. Test the actual trip to work, school and services by planned weekday/time and include tolls and parking in the budget.'},{summary:'Verify a district and assigned campus from the address and confirm utilities with the providers serving that particular location. A city mailing name cannot guarantee a school or utility company.',links:[{label:'Utility lookup',href:'/find-my-utilities'}]}],
  featured:[{summary:'City-produced routes distinguish commercial streets and residential history.'},{},{summary:'Check current information for park-specific facilities and access.'}],
  untouched:'0.412284'
 };
 return 'export const friscoCityAuthorityProfile: CityAuthorityProfile = '+JSON.stringify(fr,null,2)+';\n\nexport const mckinneyCityAuthorityProfile: CityAuthorityProfile = '+JSON.stringify(mc,null,2)+';\n';
}
function profiles(s){
 const a=s.split('export const friscoCityAuthorityProfile: CityAuthorityProfile = ');assert.equal(a.length,2);
 const b=a[1].split(';\n\nexport const mckinneyCityAuthorityProfile: CityAuthorityProfile = ');assert.equal(b.length,2);
 return {frisco:JSON.parse(b[0]),mckinney:JSON.parse(b[1].trim().replace(/;$/,''))};
}
function differences(a,b,p=''){
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return [p];
 return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>differences(a[k],b[k],p?p+'.'+k:k));
}
const allowed=new Set(['frisco.editorial.intro.1','frisco.editorial.faqs.1.answer','frisco.systems.2.summary','frisco.systems.3.summary','frisco.systems.5.summary','mckinney.editorial.faqs.4.answer','mckinney.systems.3.summary','mckinney.systems.4.summary','mckinney.systems.4.links.2','mckinney.systems.4.links.1','mckinney.featured.0.summary','mckinney.featured.2.summary']);
test('exact eleven original source contracts; no generic or arbitrary URL',()=>{
 const x=observed();assert.deepEqual(Object.keys(x),Object.keys(SOURCES));
 assert.deepEqual(x['frisco-schools'],{names:['Frisco','Lewisville','Little Elm','Prosper'],count:4});
 assert.deepEqual(x['frisco-parks'],{start:'December 1',end:'March'});
 assert.deepEqual(x['mckinney-transit'],{minimum:18,senior:65});
 assert.deepEqual(x['mckinney-parks'],{open:'5:30 a.m.',close:'11 p.m.',erwinOpen:'7 a.m.',erwinClose:'10 p.m.'});
 assert.throws(()=>parseSource('frisco-schools',fixtures['frisco-schools'],'https://example.com'));
});
test('unsupported, ambiguous and malformed source changes fail closed',()=>{
 const bad=[
  ['frisco-schools','Four school districts','Five school districts'],
  ['frisco-schools','Prosper Independent School District','Frisco Independent School District'],
  ['frisco-parks','December 1','February 31'],
  ['mckinney-transit','65+','12+'],
  ['mckinney-transit','Low income','All residents'],
  ['mckinney-parks','Erwin Park Hours','Unknown Park Hours'],
  ['mckinney-walking','Walking Tours | McKinney','Wrong Page | McKinney'],
  ['frisco-downtown','Construction is now complete','Construction is ongoing'],
  ['mckinney-services','start services for water, sewer, and trash','services may change']
 ];
 for(const [k,a,b] of bad)assert.throws(()=>parseSource(k,fixtures[k].replace(a,b)),k);
});
test('six current verified new reader facts, then byte-exact no-op, preserving taxes and unrelated slots',()=>{
 const source=minimal(),x=observed();const p=planRefresh(source,x);
 assert.deepEqual(p.changes,['frisco-fountain-season','mckinney-transit-eligibility','mckinney-park-hours','frisco-mobility-detail','mckinney-walking-detail','mckinney-utility-source']);
 assert.deepEqual(planRefresh(p.content,x),{content:p.content,changes:[]});
 assert.ok(p.content.includes('December 1 until March'));assert.ok(p.content.includes('over 18 and meet'));assert.ok(p.content.includes('5:30 a.m.–11 p.m.'));assert.ok(p.content.includes('https://www.mckinneytexas.org/3570/Public-Works'));
 assert.ok(differences(profiles(source),profiles(p.content)).every(k=>allowed.has(k)));assert.equal(profiles(p.content).frisco.untouched,'0.425517');assert.equal(profiles(p.content).mckinney.untouched,'0.412284');
});
test('four future explicit supported changes update only corresponding claims; source drift cannot write',()=>{
 const x=observed(),p=planRefresh(minimal(),x),next=structuredClone(x);
 next['frisco-schools']={names:['Frisco','Lewisville','Little Elm','Prosper','Example'],count:5};
 next['frisco-parks']={start:'November 15',end:'April'};
 next['mckinney-transit']={minimum:19,senior:67};
 next['mckinney-parks']={open:'6 a.m.',close:'10 p.m.',erwinOpen:'8 a.m.',erwinClose:'9 p.m.'};
 const u=planRefresh(p.content,next);assert.deepEqual(u.changes,['frisco-school-roster','frisco-fountain-season','mckinney-transit-eligibility','mckinney-park-hours']);assert.deepEqual(planRefresh(u.content,next),{content:u.content,changes:[]});
 assert.ok(u.content.includes('Frisco lists five school districts.'));assert.ok(u.content.includes('November 15 until April'));assert.ok(u.content.includes('over 19 and meet'));assert.ok(u.content.includes('6 a.m.–10 p.m.'));
 assert.ok(differences(profiles(p.content),profiles(u.content)).every(k=>allowed.has(k)));
 const partial=structuredClone(x);delete partial['mckinney-services'];assert.throws(()=>planRefresh(p.content,partial));
 const bad=structuredClone(next);bad['frisco-schools'].names[0]='<script>';assert.throws(()=>planRefresh(p.content,bad));
 assert.throws(()=>planRefresh(p.content.replace('over 18 and meet at least one','over 19 and meet at least one'),x));
 assert.throws(()=>planRefresh(p.content.replace('McKinney Public Works contacts','wrong source'),x));
});
test('actual checked-in exact typed profile remains valid and no unrelated source/rights slots are edited',()=>{
 const content=readFileSync(FILE,'utf8'),p=planRefresh(content,observed());const a=profiles(content),b=profiles(p.content);
 assert.ok(differences(a,b).every(k=>allowed.has(k)));
 assert.deepEqual(planRefresh(p.content,observed()),{content:p.content,changes:[]});
 for(const slug of ['frisco','mckinney']){assert.deepEqual(a[slug].supportingPhoto,b[slug].supportingPhoto);assert.equal(a[slug].population2020,b[slug].population2020);assert.equal(a[slug].updatedAt,b[slug].updatedAt);assert.deepEqual(a[slug].jurisdiction,b[slug].jurisdiction);}
});
test('quarterly source scope detects relevant changes but not weekly tax-only or annual ACS changes',()=>{
 const content=readFileSync(FILE,'utf8'),p=quarterlyProjection(content);
 const rate=content.replace(/0\.\d{6}/,m=>m==='0.499999'?'0.488888':'0.499999');assert.notEqual(rate,content);assert.deepEqual(quarterlyProjection(rate),p);
 const acs=content.replace(/median value of owner-occupied units \$[\d,]+/,m=>m.endsWith('$643,100')?'median value of owner-occupied units $644,100':'median value of owner-occupied units $643,100');assert.notEqual(acs,content);assert.deepEqual(quarterlyProjection(acs),p);
 const changed=content.replace(/from [A-Z][a-z]+ \d{1,2} until [A-Z][a-z]+\./,m=>m==='from November 15 until April.'?'from December 1 until March.':'from November 15 until April.');assert.notEqual(changed,content);assert.notDeepEqual(quarterlyProjection(changed),p);
});

 test('original read reports bounded stage and safe HTTP status for every distinct source, never partial planning',async()=>{
 const keys=Object.keys(SOURCES),calls=[];
 const response=(key,overrides={})=>({status:200,url:SOURCES[key],headers:{get:()=> 'text/html; charset=UTF-8'},text:async()=>fixtures[key]+' '.repeat(1500),...overrides});
 const good=await observeOfficialSources(async (url,options)=>{const key=keys.find(k=>SOURCES[k]===url);calls.push(key);assert.equal(options.redirect,'error');return response(key);});
 assert.deepEqual(calls,keys);assert.equal(good.receipts.length,11);assert.deepEqual(good.failures,[]);
 const bad=await observeOfficialSources(async url=>{const key=keys.find(k=>SOURCES[k]===url);if(key==='frisco-schools')throw new TypeError('private transient URL');
 if(key==='frisco-transit')return response(key,{status:403});
 if(key==='frisco-parks')return response(key,{url:'https://example.org/redirect'});
 if(key==='frisco-downtown')return response(key,{headers:{get:()=> 'application/json'}});
 if(key==='frisco-gis')return response(key,{text:async()=>{throw Error('secret');}});
 if(key==='mckinney-transit')return response(key,{text:async()=> 'too short'});
 if(key==='mckinney-parks')return response(key,{text:async()=> 'no source '+ ' '.repeat(2000)});
 return response(key);});
 assert.deepEqual(bad.failures.map(x=>[x.key,x.stage,x.status]),[['frisco-schools','transport',undefined],['frisco-transit','http-status',403],['frisco-parks','source-identity',undefined],['frisco-downtown','content-type',undefined],['frisco-gis','body-read',undefined],['mckinney-transit','body-size',undefined],['mckinney-parks','semantic-contract',undefined]]);
 assert.equal(bad.receipts.length,4);assert.throws(()=>planRefresh(minimal(),bad.observed));assert.doesNotMatch(JSON.stringify(bad.failures),/private transient URL|example\.org|secret/);
 });
