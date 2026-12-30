import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ORIGIN='https://texasdefined.com';
const freshness=fs.readFileSync('src/data/hunting/freshness.ts','utf8');
const season=JSON.parse(fs.readFileSync('src/data/hunting/species-season-calendar.json','utf8'));
const last=/lastVerifiedLabel:\s*"([^"]+)"/.exec(freshness)?.[1];
const editorial=/editorialUpdatedLabel:\s*"([^"]+)"/.exec(freshness)?.[1];
if(!last||!editorial)throw Error('Hunting official or editorial review date missing');
export const TARGETS=[
  {pathname:'/hunting',needles:['Hunting Texas: licenses, public land','Four decisions before choosing a hunting spot','Texas hunting season planner','Species or game category','Official calendar checked','Muzzleloader definition','Source review '+last,'Editorial hub updated '+editorial]},
  {pathname:'/hunting/public-hunting',needles:['Where Can You Hunt on Public Land in Texas?','Texas Parks and Wildlife']},
  {pathname:'/hunting/annual-public-hunting-permit',needles:['Texas Annual Public Hunting Permit (APH) Guide','Current official sources']},
  {pathname:'/hunting/drawn-hunts',needles:['Texas Drawn Hunts Guide','Current official sources']},
  {pathname:'/hunting/texas-deer-hunting',needles:['Texas White-Tailed Deer Hunting Guide','Texas white-tailed deer hunting dates']},
  {pathname:'/hunting/mule-deer',needles:['Texas Mule Deer Hunting Guide','TPWD '+season.seasonYear+' season dates','Panhandle','Trans-Pecos']},
];
export const visible=(html)=>String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
// Read only real HTML anchors; framework serialization cannot satisfy the link contract.
const permitChoices = new Map([
  ['/hunting/public-hunting', 'Compare Texas public-hunting access programs'],
  ['/hunting/annual-public-hunting-permit', 'Texas Annual Public Hunting Permit guide'],
  ['/hunting/drawn-hunts', 'Texas drawn-hunt applications and eligibility'],
]);
const htmlWithoutSerialization = html => String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ');
const taggedAnchorParts = html => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
const attr = (tag, name) => new RegExp('(?:^|\\s)' + name + '=["\']([^"\']*)["\']','i').exec(tag)?.[1];
export function verifyPermitNavigation(html, pathname, variant){
  const body=htmlWithoutSerialization(html);
  const fail=msg=>{throw Error(pathname+' '+variant+' permit navigation: '+msg);};
  const checkAnchor=(anchor,path,label)=>{
    if(attr(anchor[1],'href')!==path || visible(anchor[2])!==label || /(?:^|\s)nofollow(?:\s|$)/i.test(attr(anchor[1],'rel')||''))fail('wrong crawlable href, label or rel: '+path);
  };
  if(pathname==='/hunting'){
    const found=taggedAnchorParts(body).filter(a=>attr(a[1],'data-hunting-aph-context')==='true');
    if(found.length!==1)fail('expected one contextual APH link beside the official source');
    checkAnchor(found[0],'/hunting/annual-public-hunting-permit',permitChoices.get('/hunting/annual-public-hunting-permit'));
  }
  if(permitChoices.has(pathname)){
    const found=[...body.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)].filter(p=>attr(p[1],'data-hunting-permit-choices')==='true');
    if(found.length!==1)fail('expected one permit-choice group');
    const anchors=taggedAnchorParts(found[0][2]);
    const expected=[...permitChoices].filter(([path])=>path!==pathname);
    if(anchors.length!==expected.length)fail('expected exactly two other permit guides');
    expected.forEach(([path,label],i)=>checkAnchor(anchors[i],path,label));
  }
}
export function verifyPermitNavigationSelfTest(){
  const link=(path,label,extra='')=>'<a href="'+path+'" '+extra+'>'+label+'</a>';
  const group=links=>'<p data-hunting-permit-choices="true">'+links.join('')+'</p>';
  const rejects=(fn)=>{let failed=false;try{fn();}catch(e){failed=true;}if(!failed)throw Error('Permit-navigation negative fixture unexpectedly passed');};
  const aph='/hunting/annual-public-hunting-permit';
  const hub=link(aph,permitChoices.get(aph),'data-hunting-aph-context="true"');
  verifyPermitNavigation(hub,'/hunting','self-test');
  for(const bad of ['',hub+hub,hub.replace(aph,'/hunting/public-hunting'),hub.replace('Texas Annual Public Hunting Permit guide','Read more'),hub.replace('href=', 'data-href='),hub.replace('href=', 'rel="nofollow" href='),'<script>'+hub+'</script>','<!--'+hub+'-->'])rejects(()=>verifyPermitNavigation(bad,'/hunting','self-test'));
  for(const [path,label] of permitChoices){
    const others=[...permitChoices].filter(([p])=>p!==path).map(([p,l])=>link(p,l));
    verifyPermitNavigation(group(others),path,'self-test');
    for(const bad of [group([...others,link(path,label)]),group([others[0],others[0]]),group(others.slice(0,1)),group(others.map(a=>a.replace('href=', 'data-href='))),'<script>'+group(others)+'</script>',group(others)+group(others)])rejects(()=>verifyPermitNavigation(bad,path,'self-test'));
  }
}
export function verifyHtml(html,target,variant){
  if(html.length<4000||!/<html[\s>]/i.test(html))throw Error(target.pathname+' '+variant+' incomplete HTML');
  const text=visible(html);
  const missing=target.needles.filter(n=>!text.includes(n));
  if(missing.length)throw Error(target.pathname+' '+variant+' stale or missing: '+missing.join('; '));
  if(target.pathname==='/hunting' && (!/<select\b[^>]*\bid=["']hunting-species-select["']/.test(html) || !/<option\b[^>]*\bvalue=["']species:Snipe["']/.test(html))) throw Error(target.pathname+' '+variant+' missing distinct season selector or Snipe option');
  if(!html.includes(ORIGIN+target.pathname))throw Error(target.pathname+' '+variant+' canonical path missing');
  verifyPermitNavigation(html,target.pathname,variant);
  return text;
}
async function fetchPage(pathname,bust=false){
  const u=ORIGIN+pathname+(bust?'?__td_hunting_freshness='+encodeURIComponent(process.env.GITHUB_RUN_ID||String(Date.now())):'');
  const r=await fetch(u,{headers:{'cache-control':'no-cache','pragma':'no-cache','user-agent':'TexasDefined-Hunting-Bounded-Live-Audit/1.0'},redirect:'follow',signal:AbortSignal.timeout(25000)});
  if(!r.ok||new URL(r.url).hostname!=='texasdefined.com'||!(r.headers.get('content-type')||'').includes('text/html'))throw Error('Hunting live URL unavailable '+pathname+' HTTP '+r.status);
  return r.text();
}
export async function main(){
  for(const item of TARGETS){
    const [plain,fresh]=await Promise.all([fetchPage(item.pathname),fetchPage(item.pathname,true)]);
    verifyHtml(plain,item,'canonical');
    verifyHtml(fresh,item,'cache-bypass');
    console.log('HUNTING LIVE PASS '+item.pathname+' canonical and cache-bypass');
  }
  console.log('Hunting bounded production freshness verified on six paths; no broad crawl.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(e=>{console.error(e.message);process.exitCode=1});
}
