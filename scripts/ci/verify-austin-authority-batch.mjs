import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=p=>readFileSync(p,"utf8");
const records=JSON.parse(read("src/data/owner-reviewed-austin-authorities.ts").split("export const ownerReviewedAustinDestinations: Destination[] = ")[1].trim().replace(/;$/,""));
const slugs=["congress-avenue-bridge-bats","texas-governors-mansion","historic-driskill-hotel"];
assert.deepEqual(records.map(r=>r.slug),slugs);
const ledger=JSON.parse(read("ops/editorial/discovery-duplicate-review-ledger.json"));
for(const r of records){
 const path="/destination/"+r.slug,review=ledger.reviews.find(x=>x.canonicalPath===path);
 assert.equal(review?.decision,"new-canonical",path);
 assert.ok(r.body.length>=9&&r.body.join(" ").split(/\s+/).length>=750,path+" body");
 assert.ok(r.visitorFaqs.length>=8&&r.authorityGuide.itineraries.length===3&&r.authorityGuide.sources.length>=8,path+" visitor depth");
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
// These are change-detection witnesses for volatile claims already published,
// not proof that every fact on a source page is correct. Review failures
// manually; never automatically advance sourceCheckedAt or sitemap lastmod.
const editorialWitnesses={
 "congress-avenue-bridge-bats": [/south-bank lawn/i,/north shoreline/i,/\$22–\$39/,/three-hour minimum/i,/boardwalk trailhead/i,/May through mid-July/i],
 "texas-governors-mansion": [/20 people/i,/wheelchair accessible/i,/512-305-8524/,/no visitor restrooms/i,/baby carriers/i,/ASL|American Sign Language/i],
 "historic-driskill-hotel": [/1970/,/604 Brazos Street/i,/512-439-1234/,/accessible public entry/i,/valet/i,/non-guest/i],
};
for(const r of records){
 for(const pattern of editorialWitnesses[r.slug]) assert.match(JSON.stringify(r),pattern,r.slug+" missing sourced visitor answer");
 assert.ok(new Set(r.authorityGuide.sources.map(x=>x.url)).size===r.authorityGuide.sources.length,r.slug+" duplicate source");
 assert.ok(read("src/routes/destination.$slug.tsx").includes('"'+r.slug+'":'),r.slug+" search title override");
}
const volatileSources = [
 {slug:"congress-avenue-bridge-bats",url:"https://austinbatrefuge.org/congress-avenue-bridge/",patterns:[/free/i,/parking/i,/south bank/i,/\$22\s*[-–—]\s*\$39/,/3 hours/i]},
 {slug:"congress-avenue-bridge-bats",url:"https://austinbatrefuge.org/choose-your-view/",patterns:[/north shoreline/i,/south shoreline/i,/mid-July/i]},
 {slug:"texas-governors-mansion",url:"https://tspb.texas.gov/prop/tgm/tgm-tour/tgm-tour.html",patterns:[/free guided tours/i,/one week in advance/i,/no walk-up tours/i,/30 minutes/i]},
 {slug:"texas-governors-mansion",url:"https://tspb.texas.gov/prop/tgm/tgm-tour/tgm-guidelines.html",patterns:[/20-person maximum/i,/wheelchair accessible/i,/no restrooms/i,/strollers/i,/baby carriers/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/faqs",patterns:[/guided history tour/i,/destination fee/i,/cash-free/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/hotel-info",patterns:[/Accessible Hotel Areas/i,/Public Entrance/i,/Public Restrooms/i,/Accessible Transportation with Advance Notice/i]},
 {slug:"historic-driskill-hotel",url:"https://www.hyatt.com/unbound-collection/en-US/aushd-the-driskill/policies",patterns:[/valet/i,/self-parking/i,/cash free|cash-free/i]}
];
const normalizeSource = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;|&amp;|&#x27;|&#39;/g," ").replace(/&ndash;|&#8211;/g,"–").replace(/&mdash;|&#8212;/g,"—").replace(/\s+/g," ");
for(const item of volatileSources){
 assert.ok(records.some(r=>r.slug===item.slug && r.authorityGuide.sources.some(source=>source.url===item.url)),"Volatile source must belong to its canonical guide: "+item.slug);
 assert.ok(item.patterns.length>=3,"Missing visitor-claim witnesses");
}
if(process.env.VERIFY_LIVE==="1"){
 const origin="https://texasdefined.com";
 async function get(url){const res=await fetch(url,{headers:{"user-agent":"TexasDefined-AuthorityReview/1.0","cache-control":"no-cache"},signal:AbortSignal.timeout(25000)});assert.equal(res.status,200,url);return res.text();}
 const sitemap=await get(origin+"/sitemap-explore.xml");
 // Verify the existing public facts against current operator content before the
 // quarterly due-date check; a missing witness calls for research, not restamping.
 for(const item of volatileSources){
  const visible=normalizeSource(await get(item.url));
  for(const witness of item.patterns) assert.match(visible,witness,"Source claim changed or unavailable: "+item.slug+" "+item.url);
 }
 for(const r of records){
  const url=origin+"/destination/"+r.slug;const html=await get(url);
  assert.ok(html.includes(r.name.replace("'","&#x27;"))||html.includes(r.name)||html.includes(r.name.replace("'","&#39;")),url+" title");
  assert.equal(sitemap.split("<loc>"+url+"</loc>").length-1,1,url+" sitemap");
  const age=(Date.now()-Date.parse(r.sourceCheckedAt))/86400000;assert.ok(age<=92,"Quarterly editorial review due: "+url);
  // Reachability is not a substantive fact refresh; keep the recorded date until a human checks claims.
  for(const source of r.authorityGuide.sources.filter(s=>!/(?:wikipedia|wikimedia)/i.test(s.url))) await get(source.url);
 }
}
console.log("Three owner-approved Austin guides passed static duplicate, editorial, image and route contract"+(process.env.VERIFY_LIVE==="1"?" plus live source reachability and sitemap checks":""));
