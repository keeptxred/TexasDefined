#!/usr/bin/env node
// Bounded public-source change discovery. Never publishes events or copies images.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { allowedByRobots, extractEventLeads } from './audit-chamber-event-sources.mjs';
import {readBryanEvergreenSignal} from './refresh-bryan-evergreen.mjs';

const origin = 'https://www.destinationbryan.com';
const agent = 'TexasDefined-Events-Research/1.0 (+https://texasdefined.com/about)';
export const paths = [
  '/media-room/', '/media-room/press-releases/', '/media-room/press-releases/?page=2',
  '/events/', '/events/annual/', '/firstfriday/activities/', '/history/',
  '/eat-drink/tacos/', '/events/annual/lighted-parade/',
  '/events/annual/holiday-stroll-in-historic-downtown-bryan/',
  '/things-to-do/',
];
const hash = value => createHash('sha256').update(value).digest('hex');
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/&amp;/gi,'&').replace(/&(?:nbsp|#160);/gi,' ').replace(/\s+/g,' ').trim();
function ownUrl(value, base = origin) {
  const u = new URL(value, base);
  if (u.origin !== origin || u.username || u.password) throw new Error('Non-approved publisher origin');
  u.hash = '';
  return u;
}
export function summarize(html, url) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const clean = main.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|noscript|svg|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const links = new Map();
  for (const m of clean.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u;
    try { u = ownUrl(m[1], url); } catch { continue; }
    if (!/^\/(?:media\/press-releases\/|events\/|blog\/|things-to-do\/|eat-drink\/|history\/|firstfriday\/)/i.test(u.pathname)) continue;
    // Do not persist arbitrary tracking queries or identifiers.
    u.search = '';
    if (/\.(?:pdf|png|jpe?g|webp|zip)$/i.test(u.pathname)) continue;
    const title = text(m[2]).slice(0,150);
    if (title.length >= 4 && !links.has(u.href)) links.set(u.href, title);
    if (links.size >= 150) break;
  }
  const leads = extractEventLeads(html,url).filter(x => {
    try { ownUrl(x.sourceUrl); return true; } catch { return false; }
  }).map(x => {
    const u=ownUrl(x.sourceUrl); u.search='';
    return {title:x.title,sourceUrl:u.href,dateShownByDiscoverySource:x.dateShownByDiscoverySource,organizerVerified:false,publishable:false};
  });
  // Hash text, never retain source prose. Event evidence is discovery-only.
  const entries = [...links].map(([sourceUrl,title])=>({sourceUrl,title})).sort((a,b)=>a.sourceUrl.localeCompare(b.sourceUrl));
  const sourceText = text(clean);
  let evergreenHistory = null;
  if(new URL(url).pathname==='/history/') {
    try { evergreenHistory = readBryanEvergreenSignal(sourceText,url); }
    catch { /* Keep broader discovery working; the active adapter fails closed. */ }
  }
  return { fingerprint:hash(sourceText + JSON.stringify(entries) + JSON.stringify(leads)), links:entries, leads, ...(evergreenHistory?{evergreenHistory}:{}) };
}
async function boundedText(response, max=2_000_000) {
  const reader=response.body?.getReader();
  if (!reader) throw new Error('Missing response body');
  const decoder=new TextDecoder(); let bytes=0, result='';
  try {
    while (true) {
      const {done,value}=await reader.read(); if(done) break;
      bytes += value.byteLength;
      if(bytes>max) throw new Error('Response exceeded size limit');
      result += decoder.decode(value,{stream:true});
    }
    return result + decoder.decode();
  } finally { await reader.cancel().catch(()=>{}); reader.releaseLock(); }
}
export async function audit({fetchImpl=fetch, previous={pages:[]}, pause=()=>new Promise(r=>setTimeout(r,1200)), now=new Date().toISOString()}={}) {
  const prior=new Map((previous.pages??[]).map(p=>[p.path,p]));
  const options={headers:{'user-agent':agent,accept:'text/html,text/plain,application/xhtml+xml'},redirect:'manual',signal:undefined};
  const get=u=>fetchImpl(u,{...options,signal:AbortSignal.timeout(18000)});
  let robots;
  try {
    const response=await get(origin+'/robots.txt');
    if(response.status===404 || response.status===410) robots='';
    else if(response.ok) robots=await boundedText(response,300_000);
    else throw new Error('robots HTTP '+response.status);
  } catch(e) {
    return {checkedAt:now, pages:paths.map(path=>({...prior.get(path),path,state:'robots-unavailable',error:String(e.message)})),changes:[],unavailable:paths.length};
  }
  const pages=[],changes=[];
  for(const path of paths) {
    const old=prior.get(path);
    try {
      let u=ownUrl(path), response;
      for(let n=0;n<4;n++) {
        if(!allowedByRobots(robots,u.pathname+u.search)) throw new Error('robots-disallowed');
        await pause();
        response=await get(u.href);
        if(![301,302,303,307,308].includes(response.status)) break;
        if(n===3 || !response.headers.get('location')) throw new Error('redirect-limit-or-missing-location');
        u=ownUrl(response.headers.get('location'),u.href);
      }
      if(!response.ok) throw new Error('HTTP '+response.status);
      if(!/text\/html|application\/xhtml\+xml/i.test(response.headers.get('content-type')??'')) throw new Error('Not an HTML source');
      const snapshot=summarize(await boundedText(response),u.href);
      pages.push({path,state:'ok',checkedAt:now,sourceUrl:u.href,...snapshot});
      if(!old?.fingerprint) changes.push({path,kind:'baseline',added:snapshot.links.length,links:[]});
      else if(old.fingerprint!==snapshot.fingerprint) {
        const before=new Map((old.links??[]).map(x=>[x.sourceUrl,x.title]));
        const after=new Map(snapshot.links.map(x=>[x.sourceUrl,x.title]));
        changes.push({path,kind:'changed',links:snapshot.links.filter(x=>before.get(x.sourceUrl)!==x.title),noLongerListed:[...before.keys()].filter(x=>!after.has(x)),leadDates:snapshot.leads});
      }
    } catch(e) {
      // Keep the last successful baseline. Missing/blocked pages are NOT cancellations.
      pages.push({...old,path,state:'unavailable',error:String(e.message).slice(0,200)});
    }
  }
  return {checkedAt:now,pages,changes,unavailable:pages.filter(p=>p.state!=='ok').length};
}
async function main() {
  const output='.artifacts/destination-bryan-watch.json';
  let previous={pages:[]};
  try { previous=JSON.parse(await readFile('.artifacts/previous/destination-bryan-watch.json','utf8')); }
  catch(e) { if(e.code!=='ENOENT') throw e; }
  const report=await audit({previous});
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log('Destination Bryan: '+report.pages.length+' monitored pages, '+report.changes.length+' baseline/change observations, '+report.unavailable+' access issues. All leads require editorial verification.');
  if(report.unavailable===report.pages.length) process.exitCode=1;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await main();
