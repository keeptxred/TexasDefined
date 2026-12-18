import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hostedIdentity} from './audit-read-fish-guide-2-release.mjs';

const O='https://texasdefined.com', D='2026-12-18';
const paths=['largemouth-bass','smallmouth-bass','spotted-bass','hybrid-striped-bass','alligator-gar','spotted-gar','common-carp'].map(s=>'/fishing/species/'+s);
const conroe='/fishing/lakes/lake-conroe/camping';
const attr=(tag,k)=>tag.match(new RegExp(String.raw`(?:^|\s)${k}=["']([^"']*)["']`, 'i'))?.[1];
const flat=v=>v&&typeof v==='object'?[v,...Object.values(v).flatMap(flat)]:[];
const cagle=['check the official listing for your dates','confirm the current reservation process with the Forest Service','Stubblefield offers first-come primitive camping','day-use access point, not a campground'];

function page(h,robot,path){
  const tags=re=>[...h.matchAll(re)].map(m=>m[0]);
  assert.deepEqual(tags(/<link\b[^>]*>/gi).filter(t=>attr(t,'rel')==='canonical').map(t=>attr(t,'href')),[O+path],path);
  assert.doesNotMatch([robot,...tags(/<meta\b[^>]*>/gi).filter(t=>/^(robots|googlebot|bingbot)$/i.test(attr(t,'name')??'')).map(t=>attr(t,'content')??'')].join(','),/\b(noindex|none)\b/i,path);
  const main=h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??'';
  assert.match(main,/<h1\b/i,path);
  if(path===conroe){for(const s of cagle)assert(main.includes(s),s);return;}
  const nodes=[...h.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m=>flat(JSON.parse(m[1])));
  const wp=nodes.filter(v=>[v['@type']].flat().includes('WebPage')&&(v.url===O+path||v['@id']===O+path));
  assert(wp.length&&wp.every(v=>v.dateModified===D),path+' WebPage dates '+JSON.stringify(wp.map(v=>v.dateModified)));
}
function sitemap(xml,targets=paths){for(const path of targets){
  const rows=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map(m=>m[1]).filter(v=>v.includes('<loc>'+O+path+'</loc>'));
  assert.equal(rows.length,1,path);
  const observed=rows[0].match(/<lastmod>([^<]+)<\/lastmod>/i)?.[1];
  assert.equal(observed,D,path+' sitemap lastmod '+(observed?'returned '+observed:'absent'));
}}
function check(r,worker,path,type){
  assert.equal(r.status,200,path);
  assert.equal(r.headers.get('x-texasdefined-worker-version'),worker,path);
  assert.match(r.headers.get('content-type')??'',type,path);
}
if(process.argv[2]==='--self-test'){
  const s=paths[0], html=p=>'<link href="'+O+p+'" rel="canonical"><meta name="robots" content="index,follow"><main><h1>A guide</h1>'+cagle.join('. ')+'</main>';
  const h=html(s)+'<script type="application/ld+json">{"@graph":[{"@id":"'+O+s+'","@type":"WebPage","description":"\\u003cProtected","dateModified":"'+D+'"}]}</script>';
  page(h,'',s);page(html(conroe),'',conroe);assert.throws(()=>page(h,'noindex',s));
  assert.throws(()=>page(h.replace(D,'2026-11-27'),'',s));
  assert.throws(()=>page(html(conroe).replace(cagle[1],''),'',conroe));
  const xml='<urlset><url><loc>'+O+s+'</loc><lastmod>'+D+'</lastmod></url></urlset>';
  sitemap(xml,[s]);assert.throws(()=>sitemap(xml.replace(D,'2026-11-27'),[s]));
  check(new Response(xml,{headers:{'content-type':'application/xml','x-texasdefined-worker-version':'new'}}),'new','/sitemap.xml',/xml/i);
  assert.throws(()=>check(new Response(xml,{headers:{'content-type':'application/xml','x-texasdefined-worker-version':'old'}}),'new','/sitemap.xml',/xml/i));
  console.log('Synthetic Cagle, escaped structured data, per-guide date, robots and XML Worker tests passed.');
} else {
  const receipt=JSON.parse(readFileSync(process.argv[2],'utf8'));
  const identity=await hostedIdentity(receipt,async path=>{
    const r=await fetch('https://api.github.com/repos/keeptxred/TexasDefined'+path,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/vnd.github+json'}});
    assert.equal(r.status,200,path);return r.json();
  });
  async function get(path,type){
    const r=await fetch(O+path,{redirect:'manual',signal:AbortSignal.timeout(25000),headers:{'Cache-Control':'no-cache, no-store'}});
    console.log('HTTP',path,JSON.stringify(Object.fromEntries(['x-texasdefined-worker-version','cf-cache-status','age','cache-control','content-type'].map(k=>[k,r.headers.get(k)]))));
    check(r,identity.workerVersion,path,type);return r;
  }
  for(const p of [...paths,conroe]){
    const r=await get(p,/text\/html/i);page(await r.text(),r.headers.get('x-robots-tag')??'',p);console.log('PASS',p);
  }
  const r=await get('/sitemap.xml',/xml/i);
  sitemap(await r.text());
  console.log('PASS 8 exact live pages, 7 matching sitemap dates, native identity',identity);
}
