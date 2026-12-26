import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const SOURCE='https://www.collincountytx.gov/docs/default-source/tax-assessor/documents/taxratesummary.pdf';
export const FILE='src/data/frisco-mckinney-city-authority-profiles.ts';
const exactly=(rows,label)=>{assert.equal(rows.length,1,'Missing/ambiguous '+label);return rows[0]};
const money=rate=>Math.round(500000*Number(rate)/100).toLocaleString('en-US');
const rateValid=rate=>typeof rate==='string'&&/^0\.\d{6}$/.test(rate)&&Number(rate)>0&&Number(rate)<1;
export function parseCollinRatePage(text,source=SOURCE,calendarYear=new Date().getUTCFullYear()){
  assert.equal(source,SOURCE,'Exact official county PDF only');
  assert.ok(typeof text==='string'&&text.length>100&&text.length<=128000,'First-page text bound');
  const pages=text.split('\f').filter(x=>x.trim());assert.equal(pages.length,1,'Exactly one extracted page required');
  const lines=pages[0].split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const head=exactly(lines.filter(x=>/^20\d{2} Tax Rates and Exemptions by Jurisdictions$/.test(x)),'tax-year heading');
  assert.equal(lines[0],head,'Tax-year heading must be first');
  const year=Number(head.slice(0,4));assert.ok(Number.isInteger(calendarYear)&&year>=2026&&year<=calendarYear,'Tax year plausibility');
  const tableHeader=exactly(lines.filter(x=>/^JURISDICTION\s+RATE\s+FREEZE\s+EXEMPTION\s+EXEMPTON\s+EXEMPTION$/.test(x)),'rate-column header');
  const county=exactly(lines.filter(x=>x==='County'),'county section');
  const cities=exactly(lines.filter(x=>x==='Cities'),'cities section');
  const schools=exactly(lines.filter(x=>x==='Schools'),'schools section');
  const ci=lines.indexOf(cities),si=lines.indexOf(schools);
  assert.ok(lines.indexOf(tableHeader)<lines.indexOf(county)&&lines.indexOf(county)<ci&&ci<si,'Section order');
  exactly(lines.slice(lines.indexOf(county)+1,ci).filter(x=>/^01\s+GCN\s+Collin County\s+0\.\d{6}(?:\s|$)/.test(x)),'county identifier');
  function row(code,id,name){
    const identity=new RegExp('^(?:'+code+'\\s|\\d+\\s+'+id+'\\s)');
    const match=exactly(lines.filter(x=>identity.test(x)),'entity '+id);
    assert.ok(lines.indexOf(match)>ci&&lines.indexOf(match)<si,'Entity outside Cities section');
    const r=match.match(new RegExp('^'+code+'\\s+'+id+'\\s+'+name+'\\s+(0\\.\\d{6})(?:\\s|$)'));
    assert.ok(r&&rateValid(r[1]),'Exact city rate/identity '+id);
    return r[1];
  }
  return {taxYear:year,mckinney:row('14','CMC','McKinney City'),frisco:row('12','CFR','Frisco City')};
}
export function planMcKinneyRateRefresh(content,observed,calendarYear=new Date().getUTCFullYear()){
  assert.ok(Number.isInteger(observed.taxYear)&&observed.taxYear>=2026&&observed.taxYear<=calendarYear&&rateValid(observed.mckinney));
  const marker='export const mckinneyCityAuthorityProfile: CityAuthorityProfile = ';
  const i=content.indexOf(marker);assert.ok(i>0&&content.lastIndexOf(marker)===i,'Exact Frisco/McKinney boundary');
  const frisco=content.slice(0,i),mckinney=content.slice(i);
  const faq=exactly([...mckinney.matchAll(/Collin County’s official tax year (20\d{2}) rate summary lists McKinney City at \$(0\.\d{6}) per \$100 of taxable value\./g)],'current county-published FAQ');
  const example=exactly([...mckinney.matchAll(/At the published tax year (20\d{2}) McKinney City rate of \$(0\.\d{6}) per \$100, a hypothetical \$500,000 taxable value yields about \$([\d,]+) in city tax\./g)],'current worked example');
  assert.equal(faq[1],example[1]);assert.equal(faq[2],example[2]);assert.equal(example[3],money(faq[2]),'Existing worked example drift');
  assert.ok(observed.taxYear>=Number(faq[1])&&observed.taxYear<=Number(faq[1])+1,'Regressed or skipped year');
  if(observed.taxYear===Number(faq[1])&&observed.mckinney===faq[2])return {content,changes:0};
  const next=mckinney.replace(faq[0],`Collin County’s official tax year ${observed.taxYear} rate summary lists McKinney City at $${observed.mckinney} per $100 of taxable value.`).replace(example[0],`At the published tax year ${observed.taxYear} McKinney City rate of $${observed.mckinney} per $100, a hypothetical $500,000 taxable value yields about $${money(observed.mckinney)} in city tax.`);
  assert.notEqual(next,mckinney);return {content:frisco+next,changes:2};
}
export async function inspectCollinPdf(fetcher=fetch,calendarYear=new Date().getUTCFullYear()){
  const r=await fetcher(SOURCE,{headers:{Accept:'application/pdf'},redirect:'error',signal:AbortSignal.timeout(25000)});
  assert.equal(r.status,200);assert.equal(r.url,SOURCE);assert.match(r.headers.get('content-type')??'',/^application\/pdf\b/i);
  const chunks=[];let size=0;
  for await(const chunk of r.body){size+=chunk.length;assert.ok(size<=10000000,'PDF size bound');chunks.push(Buffer.from(chunk))}
  const pdf=Buffer.concat(chunks);assert.ok(pdf.length>1000&&pdf.subarray(0,5).toString()==='%PDF-','PDF signature');
  const out=spawnSync('pdftotext',['-f','1','-l','1','-layout','-','-'],{input:pdf,timeout:12000,maxBuffer:128000});
  assert.ifError(out.error);assert.equal(out.status,0,'PDF text conversion failed');
  return {source:SOURCE,sha256:createHash('sha256').update(pdf).digest('hex'),bytes:pdf.length,...parseCollinRatePage(out.stdout.toString('utf8'),SOURCE,calendarYear)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const observed=await inspectCollinPdf();
  const plan=planMcKinneyRateRefresh(readFileSync(FILE,'utf8'),observed);
  console.log(JSON.stringify({...observed,checkedAt:new Date().toISOString(),changes:plan.changes}));
  if(plan.changes&&process.argv.includes('--apply-verified'))writeFileSync(FILE,plan.content,'utf8');
}
