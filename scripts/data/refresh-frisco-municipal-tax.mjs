import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const SOURCE='https://www.friscotexas.gov/153/Property-Tax-Rate';
export const FILE='src/data/frisco-mckinney-city-authority-profiles.ts';
const clean=s=>String(s).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim();
const exactly=(rows,label)=>{assert.equal(rows.length,1,'Missing/ambiguous '+label);return rows[0]};
export function parseFriscoRates(html,source=SOURCE){
  assert.equal(source,SOURCE,'Exact source only');
  const text=clean(html);
  const year=Number(exactly([...text.matchAll(/City of Frisco Tax Rates \(For Fiscal Year (20\d{2})\)/g)],'current fiscal year')[1]);
  assert.ok(year>=2027&&year<=new Date().getUTCFullYear()+2,'Fiscal year plausibility');
  const notices=[...String(html).matchAll(/<a\b([^>]*?)>([\s\S]*?)<\/a>/gi)].map(m=>({attrs:m[1],text:clean(m[2])})).filter(m=>/NOTICE\s*-\s*Adoption of FY\d{2} Tax Rate \(PDF\)/i.test(m.text));
  const notice=exactly(notices,'adopted rate notice');
  assert.match(notice.attrs,/\bhref=["']\/DocumentCenter\/View\/\d+\/[^"']+["']/i,'Official adoption document link');
  assert.equal(Number(notice.text.match(/FY(\d{2})/i)[1]),year%100,'Adoption-year mismatch');
  const tables=[...String(html).matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map(m=>[...m[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(r=>[...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c=>clean(c[1]))));
  const rates=['Collin County','Denton County'].map(county=>{
    const table=exactly(tables.filter(rows=>rows.some(r=>r[0]===county)&&rows.some(r=>r[0]==='City of Frisco')),county+' county table');
    assert.deepEqual(table[0],['Taxing Entity','Tax Rate'],'Unrecognized column identity');
    const row=exactly(table.filter(r=>r[0]==='City of Frisco'),'municipal rate for '+county);
    assert.equal(row.length,2);assert.match(row[1],/^0\.\d{6}$/,'Exact six-decimal city rate');
    assert.ok(Number(row[1])>0&&Number(row[1])<1);
    return row[1];
  });
  assert.equal(rates[0],rates[1],'County municipal rates disagree');
  return {year,rate:rates[0]};
}
function scoped(content){
  const marker='export const mckinneyCityAuthorityProfile: CityAuthorityProfile = ';
  const i=content.indexOf(marker);assert.ok(i>0&&content.lastIndexOf(marker)===i,'Exact Frisco/McKinney boundary');
  return [content.slice(0,i),content.slice(i)];
}
const money=rate=>Math.round(500000*Number(rate)/100).toLocaleString('en-US');
export function planFriscoRateRefresh(content,observed){
  assert.ok(Number.isInteger(observed.year)&&observed.year>=2027&&observed.year<=new Date().getUTCFullYear()+2);
  assert.match(observed.rate,/^0\.\d{6}$/);assert.ok(Number(observed.rate)>0);
  const [frisco,other]=scoped(content);
  const faq=exactly([...frisco.matchAll(/The city’s adopted FY (20\d{2}) rate is \$(0\.\d{6}) per \$100 of taxable value\./g)],'current FAQ claim');
  const example=exactly([...frisco.matchAll(/Using the adopted FY (20\d{2}) municipal rate of \$(0\.\d{6}) per \$100 and a hypothetical \$500,000 taxable value gives about \$([\d,]+) in city tax, rounded to the nearest dollar\./g)],'worked example');
  assert.equal(faq[1],example[1]);assert.equal(faq[2],example[2]);assert.equal(example[3],money(faq[2]),'Existing worked example drift');
  assert.ok(observed.year>=Number(faq[1])&&observed.year<=Number(faq[1])+1,'Regressed or skipped year');
  if(observed.year===Number(faq[1])&&observed.rate===faq[2])return {content,changes:0};
  const next=frisco.replace(faq[0],`The city’s adopted FY ${observed.year} rate is $${observed.rate} per $100 of taxable value.`).replace(example[0],`Using the adopted FY ${observed.year} municipal rate of $${observed.rate} per $100 and a hypothetical $500,000 taxable value gives about $${money(observed.rate)} in city tax, rounded to the nearest dollar.`);
  assert.notEqual(next,frisco);return {content:next+other,changes:2};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const res=await fetch(SOURCE,{headers:{Accept:'text/html'},redirect:'error',signal:AbortSignal.timeout(25000)});
  assert.equal(res.status,200);assert.equal(res.url,SOURCE);assert.match(res.headers.get('content-type')??'',/^text\/html\b/i);
  const html=await res.text();assert.ok(html.length>1000&&html.length<2000000,'Source length bound');
  const next=parseFriscoRates(html);const plan=planFriscoRateRefresh(readFileSync(FILE,'utf8'),next);
  console.log(JSON.stringify({source:SOURCE,checkedAt:new Date().toISOString(),sha256:createHash('sha256').update(html).digest('hex'),year:next.year,rate:next.rate,changes:plan.changes}));
  if(plan.changes&&process.argv.includes('--apply-verified'))writeFileSync(FILE,plan.content,'utf8');
}
