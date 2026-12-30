// Scheduled check within the existing weekly public sports-venue audit, not a score or availability feed.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
export const SOURCES = [
  {
    "label": "PGA Frisco official site",
    "url": "https://www.pgafrisco.com/",
    "markers": [
      "PGA Frisco",
      "Fields Ranch"
    ]
  },
  {
    "label": "Official golf operations and 2027 closures",
    "url": "https://www.pgafrisco.com/golf/",
    "markers": [
      "Fields Ranch East",
      "May 26",
      "May 27"
    ]
  },
  {
    "label": "Fields Ranch East and West course comparison",
    "url": "https://www.pgafrisco.com/golf/courses-programs/fields-ranch-east-west/",
    "markers": [
      "PGA Frisco",
      "Fields Ranch"
    ]
  },
  {
    "label": "Operator FAQ and accessibility policy",
    "url": "https://www.pgafrisco.com/faqs/",
    "markers": [
      "Fields Ranch East",
      "medical exemption"
    ]
  },
  {
    "label": "Official PGA Championship ticket information",
    "url": "https://www.pgachampionship.com/tickets-2027",
    "markers": [
      "2027",
      "Fields Ranch East"
    ]
  },
  {
    "label": "Official PGA Championship schedule",
    "url": "https://www.pgachampionship.com/schedule-of-events",
    "markers": [
      "2027",
      "Fields Ranch East"
    ]
  }
];
const BASE = Date.UTC(2026,11,28);
export function selectSources(date) {
  const week = Math.floor((date.getTime() - BASE) / (7 * 86400000));
  const slot = ((week % 2) + 2) % 2;
  return SOURCES.slice(slot * 3, slot * 3 + 3);
}
export function verifyText(row, html) {
  const plain=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&ndash;|&#8211;|–/g,'-').replace(/\s+/g,' ').toLowerCase();
  assert.ok(plain.trim().length >= 100, 'No substantive source text');
  for(const marker of row.markers) assert.ok(plain.includes(marker.toLowerCase()), row.url+' missing '+marker);
}
export async function check(row, fetcher=fetch) {
  const response = await fetcher(row.url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'TexasDefined public editorial source check'}});
  assert.equal(response.status,200,row.url+' source status');
  assert.equal(response.url,row.url,row.url+' source identity');
  assert.match(response.headers.get('content-type') || '', /text\/html/i);
  const reader=response.body?.getReader(); assert.ok(reader,'Missing source stream');
  let size=0;const decoder=new TextDecoder();let html='';
  try { while(true){const {done,value}=await reader.read();if(done) break;size+=value.byteLength;assert.ok(size<=1600000,'Source response exceeds cap');html+=decoder.decode(value,{stream:true});} html+=decoder.decode(); } finally {await reader.cancel().catch(()=>{});}
  verifyText(row,html);
}
export function selfTest() {
  assert.equal(SOURCES.length,6);assert.equal(new Set(SOURCES.map(x=>x.url)).size,6);
  const actual=[];for(let i=0;i<2;i++){const rows=selectSources(new Date(BASE+i*7*86400000));assert.equal(rows.length,3);actual.push(...rows);for(const row of rows){verifyText(row,'<p>'+row.markers.join(' ')+' '+ 'x'.repeat(100)+'</p>');assert.throws(()=>verifyText(row,'<script>'+row.markers.join(' ')+'</script>'+'x'.repeat(150)));}}
  assert.deepEqual(actual,SOURCES);assert.deepEqual(selectSources(new Date(BASE+14*86400000)),SOURCES.slice(0,3));
  assert.deepEqual(selectSources(new Date(BASE-7*86400000)),SOURCES.slice(3,6));
  assert.deepEqual(selectSources(new Date(BASE+6*86400000)),SOURCES.slice(0,3));
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]){
  selfTest();if(!process.argv.includes('--self-test')){const selected=selectSources(new Date());const results=await Promise.allSettled(selected.map(row=>check(row)));for(const [i,result] of results.entries()){console.log(selected[i].url,result.status,result.status==='rejected'?result.reason.message:'');}if(results.some(r=>r.status==='rejected'))process.exitCode=1;}
}
