// Exact public agency handoffs; response signals never authorize editorial edits.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const QUEUE_TITLE = 'Property location handoffs — action queue';
export const PAGE = '/property';
export const SOURCE_ROWS = Object.freeze([
  { id: 'tea-boundaries', url: 'https://tea.texas.gov/families-and-students/school-district-locator/geographic-data', markers: ['approximations of actual school district boundaries','school attendance zones','please contact the school districts'] },
  { id: 'tea-schools', url: 'https://tea.texas.gov/families-and-students/finding-school-your-child/finding-school', markers: ['TXschools.gov School Finder','Texas School District Locator','District Directory (AskTED)'] },
  { id: 'txdot-projects', url: 'https://www.txdot.gov/projects/project-tracker.html', markers: ['County or state/federal legislative district','Project updates occur weekly','Data and schedules can change'] },
  { id: 'txdot-road-evidence', url: 'https://www.txdot.gov/about/newsroom/stories/be-your-own-traffic-reporter.html', markers: ['real-time road conditions','drivetexas.org','All conditions are verified by TxDOT'] },
  { id: 'drive-texas', url: 'https://drivetexas.org/', markers: ['DriveTexas','enable JavaScript'], shell: true },
  { id: 'txdot-transit', url: 'https://www.txdot.gov/discover/texas-transit-agencies.html', markers: ['Metropolitan Transit Authorities','Rural Transit Districts','Service Area/Provider','County'] },
]);
const CAP = 2_000_000;
export function visibleText(html) {
  return html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
    .replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
}
export function inspect(row, {status, type, html}) {
  const evidence = {id:row.id, url:row.url};
  if (status !== 200) return {...evidence,state:'unreachable',detail:'HTTP '+status};
  if (!/^text\/html\b|^application\/xhtml\+xml\b/i.test(type || '') || typeof html !== 'string')
    return {...evidence,state:'unreachable',detail:'unexpected-document'};
  const text = visibleText(html);
  if (/access denied|checking your browser|just a moment/.test(text.slice(0,300)))
    return {...evidence,state:'unreachable',detail:'challenge'};
  const missing = row.markers.map((m,i)=>text.includes(m.toLowerCase()) ? -1 : i).filter(i=>i>=0);
  if (missing.length) return {...evidence,state:'verify',detail:'contract markers missing: '+missing.join(',')};
  return {...evidence,state:row.shell?'shell-only':'unchanged',detail:row.shell?'application shell reachable; semantic facts rely on TxDOT authority article':'exact reviewed markers present; not a new editorial fact date'};
}
export async function probe(row, fetcher=fetch) {
  try {
    // No redirects or unregistered hosts are followed; a changed URL goes to research.
    const res=await fetcher(row.url,{redirect:'manual',headers:{Accept:'text/html,application/xhtml+xml'},signal:AbortSignal.timeout(12000)});
    const status=res.status, type=res.headers.get('content-type');
    if (status!==200) { await res.body?.cancel(); return inspect(row,{status,type}); }
    if (!res.body || Number(res.headers.get('content-length') || '0') > CAP) { await res.body?.cancel(); return {id:row.id,url:row.url,state:'unreachable',detail:'document-size-or-body'}; }
    const reader=res.body.getReader(), decoder=new TextDecoder();
    let size=0, html='';
    try {
      for (;;) {
        const {done,value}=await reader.read(); if(done)break;
        size+=value.byteLength;
        if(size>CAP) { await reader.cancel(); return {id:row.id,url:row.url,state:'unreachable',detail:'document-size-or-body'}; }
        html+=decoder.decode(value,{stream:true});
      }
      html+=decoder.decode();
    } finally { reader.releaseLock(); }
    return inspect(row,{status,type,html});
  } catch {
    return {id:row.id,url:row.url,state:'unreachable',detail:'transport-error'};
  }
}
export function queueLines(observations) {
  if (!Array.isArray(observations)||observations.length!==SOURCE_ROWS.length) throw Error('Incomplete exact location source inventory');
  return SOURCE_ROWS.flatMap(row=>{
    const matches=observations.filter(o=>o.id===row.id && o.url===row.url);
    if(matches.length!==1)throw Error('Missing or duplicate source identity');
    const o=matches[0];
    if(o.state==='unchanged'||o.state==='shell-only')return [];
    if(!['verify','unreachable'].includes(o.state)||
      !/^(?:HTTP [1-5]\d\d|unexpected-document|challenge|contract markers missing: [0-9,]+|document-size-or-body|transport-error)$/.test(o.detail))
      throw Error('Unexpected source result');
    return ['- '+PAGE+' | '+row.id+' | '+row.url+' | '+o.state+': '+o.detail];
  });
}
export function mergeQueue(previousBody, lines, runUrl) {
  if (!lines.length) return null;
  if (!/^https:\/\/github\.com\/keeptxred\/TexasDefined\/actions\/runs\/\d+$/i.test(runUrl)) throw Error('Unexpected run URL');
  const old=previousBody||'Exact location-handoff exceptions for /property. No paid or model-driven writer. A missing marker is a change signal, not a verified new fact. Research the precise agency source, correct the existing property panel or its official handoff in an isolated protected PR, validate and verify both production origins. Close only after correction/live recheck or independently verified no material issue; no restamp from a scheduled fetch. Retain all unresolved findings.';
  const unseen=lines.filter(line=>!old.split('\n').includes(line));
  const next=unseen.length?old+'\n\n### Observed in '+runUrl+'\n'+unseen.join('\n'):null;
  if(next&&next.length>15000)throw Error('Action queue full; resolve existing evidence before appending');
  return next;
}
async function main() {
  const output=process.argv[2]; if(!output)throw Error('output path required');
  const observations=await Promise.all(SOURCE_ROWS.map(row=>probe(row)));
  const lines=queueLines(observations);
  await writeFile(output, JSON.stringify({version:1,observations,lines},null,2)+'\n');
  console.log('Exact property handoffs: '+observations.length+'; action signals: '+lines.length+'; no content/date writes');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) await main();
