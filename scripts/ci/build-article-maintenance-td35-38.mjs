import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const TITLE='Article maintenance TD35–38 — no-paid operations queue';
export const MARKER='<!-- td-article-maintenance-owner: td35-38-v1 -->';
export const EXPECTED=["/article/battleship-texas-bb-35-history-restoration","/article/best-native-plants-texas-yard","/article/big-bend-in-winter","/article/big-dogs-texas-sized-problems","/article/bluebonnet-season-field-guide","/article/brazoria-plantations-slavery-emancipation-history","/article/buffalo-soldiers-texas-frontier-guide","/article/butterfield-overland-national-historic-trail","/article/camping-in-texas-with-your-dog","/article/chip-and-joanna-gaines-magnolia-waco","/article/el-camino-real-de-los-tejas-national-historic-trail","/article/el-camino-real-de-tierra-adentro-national-historic-trail","/article/fredericksburg-history-weekend-guide","/article/friday-night-and-the-texas-town","/article/goliad-history-weekend-guide","/article/hiking-texas-trails-with-your-dog","/article/hill-country-two-lane-loop","/article/history-of-the-texas-flag","/article/hogg-family-heritage-trail-texas","/article/hogg-family-texas-legacy","/article/hogg-foundation-mental-health-texas-history","/article/horses-on-the-beach-corpus-christi","/article/ima-hogg-texas-legacy","/article/indigenous-texas-history-native-nations","/article/kolache-or-klobasnek-texas-story","/article/live-2026-06-29-the-history-behind-the-texas-stock-tank-name-bxkvg7","/article/military-family-moving-to-texas","/article/mum-queen-spring-texas-homecoming-mums","/article/newmans-castle-bellville-texas","/article/palo-duro-lighthouse-walk","/article/phenix-knives-bellville","/article/point-bolivar-lighthouse-history","/article/prepare-texas-house-freeze","/article/presidential-texas-historic-homes","/article/rio-grande-wild-and-scenic-river","/article/river-oaks-hogg-brothers-houston-planning-history","/article/sallie-hogg-texas-legacy","/article/san-antonio-military-aviation-history","/article/six-flags-over-texas-meaning","/article/small-dogs-big-texas-attitude","/article/spanish-texas-military-battle-medina","/article/taking-your-dog-to-the-texas-coast","/article/texas-aquifers-springs-explained","/article/texas-backup-power-generator-guide","/article/texas-before-united-states-how-texas-began","/article/texas-borderlands-historic-sites-guide","/article/texas-cattle-ranching-history-guide","/article/texas-cold-war-military-history","/article/texas-courthouses-town-square","/article/texas-dance-hall-survival","/article/texas-dog-friendly-patios-law","/article/texas-dog-heat-safety","/article/texas-dog-lake-river-safety","/article/texas-farm-to-market-roads-explained","/article/texas-flag-etiquette-display-guide","/article/texas-foundation-care-clay-soil-drought","/article/texas-frontier-forts-road-trip","/article/texas-hill-country-what-makes-it","/article/texas-historic-memorial-highways-explained","/article/texas-home-maintenance-calendar","/article/texas-homeowner-field-manual","/article/texas-hurricane-preparation-homeowners-renters","/article/texas-loops-spurs-explained","/article/texas-main-street-downtowns-guide","/article/texas-medal-of-honor-heroes","/article/texas-military-history-timeline","/article/texas-military-museums-historic-sites-guide","/article/texas-national-cemeteries-guide","/article/texas-national-guard-history","/article/texas-native-garden-that-survives-august","/article/texas-park-recreational-roads-explained","/article/texas-pool-owner-guide","/article/texas-prairies-grasslands-guide","/article/texas-railroads-town-growth-explained","/article/texas-ranch-to-market-roads-explained","/article/texas-recent-wars-military-history","/article/texas-revolution-historic-sites-road-trip","/article/texas-road-trip-rules","/article/texas-roofs-hail-wind-heat","/article/texas-school-districts-explained","/article/texas-septic-systems-homeowner-guide","/article/texas-settlement-patterns-explained","/article/texas-spanish-american-war-guide","/article/texas-trees-around-home-guide","/article/texas-trees-guide","/article/texas-us-mexican-war-palo-alto-guide","/article/texas-wildflowers-guide","/article/texas-wildlife-guide","/article/texas-world-war-i-history-guide","/article/texas-world-war-ii-bases-pow-camps","/article/texas-world-war-ii-historic-sites-guide","/article/the-unofficial-job-description-of-a-texas-porch-dog","/article/uss-lexington-cv16-history-visitor-guide","/article/uss-texas-1895-original-battleship","/article/washington-on-the-brazos-weekend-guide","/article/why-texas-has-254-counties","/article/will-hogg-texas-legacy","/article/beginners-guide-ordering-texas-barbecue","/article/rodeo-101-guide-events-rules-traditions","/article/texas-towns-german-czech-mexican-roots"];
const DAY=86400000;
const EDITORIAL_ONLY=new Set(['/article/big-dogs-texas-sized-problems','/article/small-dogs-big-texas-attitude','/article/the-unofficial-job-description-of-a-texas-porch-dog']);
const KIND=new Set(['institutional-official','first-party-operator-or-institution','primary-historical-document-translation','context-or-secondary-not-automatic-authority']);
function day(value){
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('Invalid exact review date');
  return Date.parse(value);
}
function equal(a,b,label){if(a.length!==b.length||new Set(a).size!==a.length||[...a].sort().join('\n')!==[...b].sort().join('\n'))throw Error('Exact coverage mismatch: '+label);}
export function validateInventory(inv,read){
  if(inv.schemaVersion!==1||!Array.isArray(inv.rows))throw Error('Invalid article inventory');
  equal(inv.rows.map(r=>r.path),EXPECTED,'100 article identities');
  const files=new Set(),owners=[];
  for(const r of inv.rows){
    if(!r.path.startsWith('/article/')||!Array.isArray(r.sourceFiles)||!r.sourceFiles.length||!Array.isArray(r.references))throw Error('Invalid article identity');
    const slug=r.path.slice(9),urls=[];
    for(const f of r.sourceFiles){
      if(!/^src\/data\/fixtures\/[a-z0-9-]+\.ts$/.test(f.path)||!/^[0-9a-f]{40}$/.test(f.blobAtMapping))throw Error('Invalid static fixture identity');
      files.add(f.path);
      const src=read(f.path);
      if(typeof src!=='string'||!src.includes(slug))throw Error('Missing pinned article slug: '+slug);
      for(const url of [...f.explicitSourceUrls,...f.referenceUrls]){
        if(!/^https:\/\/[^\s"'<>]+$/.test(url)||!src.includes(url))throw Error('Missing pinned source occurrence: '+slug+' '+url);
        urls.push(url);
      }
    }
    equal(r.references.map(x=>x.url),[...new Set(urls)],'citation edges '+slug);
    for(const x of r.references)if(!KIND.has(x.kind))throw Error('Unrecognized source role');
    const hasPrimary=r.references.some(x=>x.kind!=='context-or-secondary-not-automatic-authority');
    if(r.existingOwner){
      owners.push(r.path);
      if(r.existingOwner!=='texas-flag-quarterly.yml'||r.reviewCadenceDays!==null||r.action!=='retain-existing-owner'||r.lastIndependentExactClaimReview!==null)throw Error('Existing owner altered');
      continue;
    }
    if(![30,90].includes(r.reviewCadenceDays)||r.action!==(hasPrimary?'verify-exact-claims-and-source-depth':'source-depth-or-editorial-claim-audit'))throw Error('Article source-depth role/cadence changed');
    if(r.lastIndependentExactClaimReview!==null){
      const e=r.lastIndependentExactClaimReview;day(e.checkedAt);
      if(!hasPrimary&&!EDITORIAL_ONLY.has(r.path))throw Error('Source-depth gap cannot be marked reviewed');
      if(!/^ops\/editorial\/article-maintenance-evidence\/[a-z0-9-]+\.json$/.test(e.receiptPath)||e.receiptPath.split('/').at(-1)!==slug+'.json')throw Error('Missing exact factual receipt path');
      const receipt=JSON.parse(read(e.receiptPath));
      if(receipt.path!==r.path||receipt.checkedAt!==e.checkedAt||!Array.isArray(receipt.claims)||!receipt.claims.length||receipt.kind!==(hasPrimary?'primary-claim-comparison':'editorial-claim-audit'))throw Error('Unproven factual review receipt');
      for(const c of receipt.claims){
        if(typeof c.claim!=='string'||!c.claim.trim()||!['verified-current','corrected-and-signed','no-material-factual-claim'].includes(c.disposition))throw Error('Incomplete factual claim disposition');
        if(hasPrimary&&c.disposition==='no-material-factual-claim'||!hasPrimary&&c.disposition!=='no-material-factual-claim')throw Error('Incorrect claim disposition');
      }
      if((hasPrimary&&receipt.claims.some(c=>!r.references.some(x=>x.url===c.sourceUrl&&x.kind!=='context-or-secondary-not-automatic-authority')))||(!hasPrimary&&receipt.claims.some(c=>c.sourceUrl!==null)))throw Error('Unpinned claimed primary evidence');
      if(hasPrimary)equal([...new Set(receipt.claims.map(c=>c.sourceUrl))],r.references.filter(x=>x.kind!=='context-or-secondary-not-automatic-authority').map(x=>x.url),'complete primary-source receipt coverage');
      // This only checks shape/provenance. Human review must verify each comparison and approve protected changes.
    }
  }
  equal(owners,['/article/history-of-the-texas-flag','/article/texas-flag-etiquette-display-guide'],'two retained source owners');
  if(files.size!==86)throw Error('Static source file coverage changed; reconcile inventory first');
  if(inv.rows.filter(r=>r.reviewCadenceDays===30).length!==50||inv.rows.filter(r=>r.reviewCadenceDays===90).length!==48)throw Error('Cohort capacity changed');
  return inv;
}
export function plan(inv,asOf){
  const now=day(asOf),week=Math.floor((now-Date.UTC(1970,0,5))/(DAY*7));
  const rows=[];
  for(const cadence of [30,90]){
    const slots=cadence===30?3:6,lead=cadence===30?7:42;
    const group=inv.rows.filter(r=>r.reviewCadenceDays===cadence).sort((a,b)=>a.path.localeCompare(b.path));
    group.forEach((r,i)=>{
      const checked=r.lastIndependentExactClaimReview?.checkedAt??null;
      const age=checked===null?null:(now-day(checked))/DAY;
      if(age!==null&&age<0)throw Error('Future factual review claim');
      const due=age===null||age>=lead,cohort=i%slots;
      rows.push({...r,checked,ageDays:age,due,cohort,selected:due&&cohort===((week%slots+slots)%slots)});
    });
  }
  const retained=inv.rows.filter(r=>r.existingOwner);
  const selected=rows.filter(r=>r.selected);
  if(rows.length!==98||selected.length>25)throw Error('Bounded exact queue capacity changed');
  return {title:TITLE,marker:MARKER,asOf,sourceRequests:0,paidRequests:0,dbRequests:0,retained,rows,selected:selected.map(r=>r.path)};
}
export function formatIssue(result,run){
  const lines=[MARKER,'# Article maintenance TD35–42','',`As of ${result.asOf}: ${result.selected.length} selected assignments, ${result.rows.filter(r=>r.due).length} due or unknown across all 98 tracked articles. Two separately governed flag articles are retained under their exact weekly/quarterly source owner.`,'','No-paid operations: compare each pinned source with specific reader claims; resolve missing primary evidence, write material factual improvements, regrade authority, AEO, SEO, reciprocal links and Google-policy readiness, and obtain signed post-deploy verification. Keep unresolved claims open. A successful HTTP response, metadata edit or schedule run is not a factual review. Preserve original publication dates, index state and source dates. Do not claim a grade or indexation change based on this queue.','',`Selected this week: ${result.selected.join(', ')||'none'}`,'','All tracked article assignments and provenance (unresolved work remains visible):'];
  for(const r of result.rows)lines.push(`- ${r.path} | ${r.reviewCadenceDays}d | ${r.checked??'UNKNOWN'} | ${r.due?'DUE':'not yet due'} | ${r.action} | ${r.references.filter(x=>x.kind!=='context-or-secondary-not-automatic-authority').map(x=>x.url).join(' ; ')||'No exact primary URL pinned; source-depth or editorial claim audit required'}`);
  lines.push('', 'Full exact cited-source mapping, contexts, source file pins and cohort selections are in the Actions artifact: '+run);
  const body=lines.join('\n')+'\n';
  if(body.length>40000)throw Error('Issue body cap');return body;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const inv=validateInventory(JSON.parse(readFileSync('ops/editorial/article-maintenance-td35-38.json','utf8')),p=>readFileSync(p,'utf8'));
  const result=plan(inv,new Date().toISOString().slice(0,10));
  mkdirSync('.artifacts',{recursive:true});
  writeFileSync('.artifacts/article-maintenance-td35-38.json',JSON.stringify(result,null,2)+'\n');
  writeFileSync('.artifacts/article-maintenance-td35-38.md',formatIssue(result,process.env.GITHUB_SERVER_URL+'/'+process.env.GITHUB_REPOSITORY+'/actions/runs/'+process.env.GITHUB_RUN_ID));
}
