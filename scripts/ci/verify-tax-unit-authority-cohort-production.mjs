import { readFileSync } from 'node:fs';
const { records, reviewedOn } = JSON.parse(readFileSync('src/data/property/tax-unit-authority-cohort.json','utf8'));
const origins=['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
const timestamp=Date.now();
const jobs=records.flatMap(entry=>origins.map(origin=>({entry,origin})));
const failures=[];
function text(html) { return html.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/\s+/g,' '); }
async function verify({entry,origin}) {
  const path='/property-tax/taxing-unit/'+entry.slug;
  const current=entry.rows.at(-1);
  try {
    const response=await fetch(origin+path+'?verify-tax-authority='+timestamp,{cache:'no-store',signal:AbortSignal.timeout(20000)});
    if (!response.ok || !/text\/html/i.test(response.headers.get('content-type')||'')) throw Error('HTTP '+response.status);
    const html=await response.text();
    const section=html.match(/<section\b[^>]*id="local-tax-authority"[^>]*>[\s\S]*?<\/section>/)?.[0]||'';
    const canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*>/)?.[0]||'';
    const readable=text(section);
    const checks=[
      [section.length>1000,'missing crawler-visible authority section'],
      [canonical.includes(origins[0]+path),'canonical mismatch'],
      [!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html),'unexpected noindex'],
      [readable.includes(entry.identifier),'wrong local identifier'],
      [readable.includes(current.totalRate.toFixed(6)),'missing adopted total'],
      [readable.includes(String(current.year)),'missing tax year'],
      [readable.includes(reviewedOn),'missing review date'],
      [section.includes(entry.sources[current.source].url.replaceAll('&','&amp;')),'missing primary source'],
      [readable.includes('Local record identifier') && readable.includes('statewide history'),'missing state/local source separation'],
      [html.includes('Latest Comptroller workbook year'),'missing statewide record'],
      [readable.includes('property tax rate?'),'missing direct-answer heading'],
    ];
    if (current.year===2025) checks.push([readable.includes('an adopted 2026 rate has not been confirmed'),'missing prior-year-only caveat']);
    if (entry.slug==='galveston-county-fwsd-6-tiki') checks.push([readable.includes('0.085476') && readable.includes('unresolved'),'missing Tiki source conflict']);
    for (const row of entry.rows) {
      const rowHtml=section.match(new RegExp('<tr[^>]*>\\s*<th[^>]*>'+row.year+'<\\/th>[\\s\\S]*?<\\/tr>'))?.[0]||'';
      checks.push([text(rowHtml).includes(row.totalRate.toFixed(6)),'missing visible local source-qualified row '+row.year]);
    }
    const bad=checks.filter(([ok])=>!ok).map(([,why])=>why);
    if(bad.length) throw Error(bad.join('; '));
    console.log('PASS',entry.slug,origin);
  } catch(err) { failures.push(entry.slug+' '+origin+': '+err.message); }
}
for(let i=0;i<jobs.length;i+=4) await Promise.all(jobs.slice(i,i+4).map(verify));
console.log(`Production canonical + Worker checks: ${jobs.length-failures.length}/${jobs.length} passed.`);
for (const failure of failures) console.error('FAIL',failure);
if(failures.length) process.exitCode=1;
