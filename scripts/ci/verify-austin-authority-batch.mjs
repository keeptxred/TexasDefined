import assert from "node:assert/strict";
import { collectAustinSourceEvidence,persistAustinSourceEvidence } from "./austin-source-watch.mjs";
import { readFileSync } from "node:fs";
const read=p=>readFileSync(p,"utf8");
const records=JSON.parse(read("src/data/owner-reviewed-austin-authorities.ts").split("export const ownerReviewedAustinDestinations: Destination[] = ")[1].trim().replace(/;$/,""));
const slugs=["congress-avenue-bridge-bats","texas-governors-mansion","historic-driskill-hotel"];
assert.deepEqual(records.map(r=>r.slug),slugs);
const routeSource=read("src/routes/destination.$slug.tsx");
assert.match(routeSource,/destination\.slug === "congress-avenue-bridge-bats" \? \[\s*\{ question: "Where can I watch the bats\?", answer: "At the Ann W\. Richards Congress Avenue Bridge over Lady Bird Lake in downtown Austin/,
 "bat quick facts must identify the actual downtown viewing location instead of saying the bats are near Austin");
const ledger=JSON.parse(read("ops/editorial/discovery-duplicate-review-ledger.json"));
for(const r of records){
 const path="/destination/"+r.slug,review=ledger.reviews.find(x=>x.canonicalPath===path);
 assert.equal(review?.decision,"new-canonical",path);
 assert.ok(r.body.length>=9&&r.body.join(" ").split(/\s+/).length>=800,path+" body");
 assert.ok(r.visitorFaqs.length>=8&&r.authorityGuide.itineraries.length===3&&r.authorityGuide.sources.length>=10,path+" visitor depth");
 assert.ok(r.gallery.length===1&&r.hero.alt&&r.gallery[0].image.alt,path+" photographs");
 assert.equal(r.county,"Travis");assert.equal(r.nearestTown,"Austin");
 assert.ok(r.visitorFaqs.every(f=>f.sourceUrl.startsWith("https://")),path+" FAQ sources");
 assert.ok(read("src/data/image-rights.ts").includes(decodeURIComponent(r.hero.src.split("/file/")[1].split("?")[0])),path+" hero rights");
 const loaderRightsPattern=read("src/routes/destination.$slug.tsx").match(/const imageRights = (\/[^\n]+\/)\.test\(destination\.hero\.src\)/);
 assert.ok(loaderRightsPattern&&new RegExp(loaderRightsPattern[1].slice(1,-1)).test(r.hero.src),path+" loader must actually resolve verified hero rights");
 assert.ok(read("src/lib/reviewed-attraction-gallery-rights.ts").includes(r.gallery[0].sourceUrl),path+" gallery rights");
 for(const file of ["src/data/city-authority-profiles.ts","src/data/county-visitor-places.ts","src/lib/reviewed-attraction-canonical-redirect.ts","src/lib/hashed-asset-document-cache-policy.ts","scripts/ci/purge-cloudflare-cache.mjs"]) assert.ok(read(file).includes(path),file+" "+path);
 assert.ok(read("src/components/explore/MetroProximityHubPage.tsx").includes('slug: "'+r.slug+'"'),"metro backlink "+path);
 assert.ok(read("src/data/destination-editorial-links.ts").includes('"'+r.slug+'"'),"editorial links "+path);
}
for(const file of ["src/data/destination-query-runtime.ts","src/routes/sitemap-explore[.]xml.ts"]) assert.ok(read(file).includes("ownerReviewedAustinDestinations"),file);
const mount=JSON.parse(read("src/data/mount-bonnell-authority.ts").split("export const mountBonnellAuthority: Destination = ")[1].trim().replace(/;$/,""));
for(const r of [mount,...records]){
 assert.ok(r.body.length>=12&&r.visitorFaqs.length>=8,r.slug+" original visitor research");
 assert.ok(Object.keys(r.bodyReferences||{}).length>=4,r.slug+" contextual citations");
 for(const [idx,refs] of Object.entries(r.bodyReferences)){
  assert.ok(r.body[Number(idx)]&&refs.length,r.slug+" paragraph reference");
  for(const ref of refs) assert.ok(ref.label&&(ref.href.startsWith("/")||r.authorityGuide.sources.some(s=>s.url===ref.href)),r.slug+" verified source registration "+ref.href);
 }
}
assert.ok(read("src/routes/destination.$slug.tsx").includes("data-reviewed-editorial-byline")&&read("src/routes/destination.$slug.tsx").includes("data-reviewed-paragraph-references"),"visible editorial methodology and contextual citations");

// These are change-detection witnesses for volatile claims already published,
// not proof that every fact on a source page is correct. Review failures
// manually; never automatically advance sourceCheckedAt or sitemap lastmod.
const visitorWitnesses={
 "congress-avenue-bridge-bats":[/south-bank lawn/i,/north shoreline/i,/\$22–\$39/,/three-hour minimum/i],
 "texas-governors-mansion":[/20 (?:people|participants)/i,/wheelchair accessible/i,/512-305-8524/,/no visitor restrooms/i,/baby carriers/i,/ASL/i],
 "historic-driskill-hotel":[/1970/,/604 Brazos Street/i,/512-439-1234/,/accessible public entrance/i,/valet/i]
};
for(const r of records){
 for(const witness of visitorWitnesses[r.slug])assert.match(JSON.stringify(r),witness,r.slug+" missing visitor answer");
 const urls=r.authorityGuide.sources.map(s=>s.url);
 assert.equal(new Set(urls).size,urls.length,r.slug+" unique sources");
 assert.ok(r.visitorFaqs.every(f=>urls.includes(f.sourceUrl)),r.slug+" FAQ source registered");
}
const volatileSources = [
 {slug:"congress-avenue-bridge-bats",url:"https://austinbatrefuge.org/congress-avenue-bridge/",patterns:[/free/i,/parking/i,/south bank/i]},
 {slug:"texas-governors-mansion",url:"https://tspb.texas.gov/prop/tgm/tgm-tour/tgm-tour.html",patterns:[/free guided tours/i,/one week in advance/i,/no walk-up tours/i,/30 minutes/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/faqs",patterns:[/guided history tour/i,/destination fee/i,/cash-free/i]},
 {slug:"congress-avenue-bridge-bats",url:"https://austinbatrefuge.org/congress-avenue-bridge/",patterns:[/\$22\s*[-–—]\s*\$39/i,/3\s*hours/i,/minimum/i]},
 {slug:"congress-avenue-bridge-bats",url:"https://austinbatrefuge.org/choose-your-view/",patterns:[/north shoreline/i,/south shoreline/i,/mid-July/i]},
 {slug:"congress-avenue-bridge-bats",url:"https://thetrailconservancy.org/visit/maps-parking/",patterns:[/restrooms/i,/parking/i,/map/i]},
 {slug:"texas-governors-mansion",url:"https://tspb.texas.gov/prop/tgm/tgm-tour/tgm-guidelines.html",patterns:[/20[- ]person maximum/i,/no restrooms on site/i,/wheelchair accessible/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/hotel-info",patterns:[/32\s*in/i,/clear width/i,/accessible transportation with advance notice/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/policies",patterns:[/\$30/i,/destination fee/i,/valet parking/i,/Brazos Street entrance/i]}
];
for(const item of volatileSources){
 assert.ok(records.some(r=>r.slug===item.slug && r.authorityGuide.sources.some(source=>source.url===item.url)),"Volatile source must belong to its canonical guide: "+item.slug);
 assert.ok(item.patterns.length>=3,"Missing visitor-claim witnesses");
}
if(process.env.VERIFY_LIVE==="1"){
 const origin="https://texasdefined.com";
 async function get(url){const res=await fetch(url,{headers:{"user-agent":"TexasDefined-AuthorityReview/1.0","cache-control":"no-cache"},signal:AbortSignal.timeout(25000)});assert.equal(res.status,200,url);return res.text();}
 const report=await collectAustinSourceEvidence(records,volatileSources);
 await persistAustinSourceEvidence("artifacts/austin-source-watch/report.json",report);
 const sitemap=await get(origin+"/sitemap-explore.xml");
 for(const r of records){
  const url=origin+"/destination/"+r.slug;const html=await get(url);
  assert.ok(html.includes(r.name.replace("'","&#x27;"))||html.includes(r.name)||html.includes(r.name.replace("'","&#39;")),url+" title");
  assert.equal(sitemap.split("<loc>"+url+"</loc>").length-1,1,url+" sitemap");
  const age=(Date.now()-Date.parse(r.sourceCheckedAt))/86400000;assert.ok(age<=92,"Quarterly editorial review due: "+url);
 }
 assert.equal(report.unresolved.length,0,"Source watch requires editorial follow-up; review every outcome in report.json");
}
console.log("Three owner-approved Austin guides passed static duplicate, editorial, image and route contract"+(process.env.VERIFY_LIVE==="1"?" plus live source reachability and sitemap checks":""));
