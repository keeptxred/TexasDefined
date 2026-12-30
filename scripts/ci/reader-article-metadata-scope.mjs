export const ARTICLE_PROOF_FILE='scripts/ci/reader-article-metadata-scope.mjs';
export const ARTICLE_PROOF_REGISTRATION=Object.freeze([ARTICLE_PROOF_FILE,'scripts/ci/reader-seo-release-scope.mjs','scripts/ci/verify-reader-seo-production.mjs','scripts/ci/update-scan-policy.test.mjs']);
export const BATTLESHIP_DIAGNOSTIC_FILE='scripts/ci/battleship-hydration-diagnostic.mjs';
export const BATTLESHIP_DIAGNOSTIC_REGISTRATION=Object.freeze([ARTICLE_PROOF_FILE,BATTLESHIP_DIAGNOSTIC_FILE,'scripts/ci/verify-reader-seo-production.mjs','scripts/ci/update-scan-policy.test.mjs']);
export const BATTLESHIP_CUMULATIVE_REGISTRATION=Object.freeze([...ARTICLE_PROOF_REGISTRATION,BATTLESHIP_DIAGNOSTIC_FILE]);
export const ANGI_HYDRATION_REPAIR_FILES=Object.freeze(["src/routes/article.$slug.tsx","public/angi-home-services.js","scripts/ci/angi-article-hydration.test.mjs","scripts/data/validate-angi-affiliate.mjs"]);
export const ANGI_CUMULATIVE_REGISTRATION=Object.freeze([...BATTLESHIP_CUMULATIVE_REGISTRATION,...ANGI_HYDRATION_REPAIR_FILES]);
export const BATTLESHIP_RELATED_REPAIR_FILES=Object.freeze(["src/data/fixtures/battleship-texas-bb-35-history-restoration.ts","scripts/data/validate-military-history-expansion.mjs"]);
export const BATTLESHIP_RELATED_CUMULATIVE_REGISTRATION=Object.freeze([...ANGI_CUMULATIVE_REGISTRATION,...BATTLESHIP_RELATED_REPAIR_FILES]);
export const ARTICLE_META=Object.freeze({
  "/article/best-native-plants-texas-yard": {
    "title": "The Best Native Plants for a Texas Yard | Texas Defined",
    "description": "Choose Texas native flowers, grasses, shrubs and trees suited to your region’s soils, heat and wildlife. Explore native planting and habitat choices."
  },
  "/article/kolache-or-klobasnek-texas-story": {
    "title": "Kolache or Klobasnek? The Texas Story Behind Both | Texas Defined",
    "description": "Fruit-filled kolaches and sausage-filled klobasneks share Czech roots but are different pastries. Learn how Texas traditions blurred the two names."
  },
  "/article/texas-hill-country-what-makes-it": {
    "title": "What Makes the Texas Hill Country the Hill Country? | Texas Defined",
    "description": "Explore what defines the Texas Hill Country: limestone, spring-fed rivers, live oaks, ranch roads, small towns and its distinctive mix of cultures."
  },
  "/article/texas-home-maintenance-calendar": {
    "title": "The Texas Home Maintenance Calendar: What to Do Each Season",
    "description": "Plan seasonal Texas home maintenance around freezes, extreme heat, hail, drought and tropical rain to catch small problems before severe weather."
  },
  "/article/battleship-texas-bb-35-history-restoration": {
    "title": "Battleship Texas (BB-35): History & Restoration | Texas Defined",
    "description": "Follow Battleship Texas BB-35 from World War I and World War II service through preservation, dry-dock work, restoration and its Texas legacy."
  },
  "/article/texas-flag-etiquette-display-guide": {
    "title": "Texas Flag Etiquette: How to Display the Lone Star Flag Correctly",
    "description": "Follow the Texas Flag Code for Lone Star flag position, vertical display, half-staff, U.S. flag placement, state pledge, folding and retirement."
  },
  "/article/texas-ranch-to-market-roads-explained": {
    "title": "What Does RM Mean on Texas Roads? Ranch-to-Market Roads",
    "description": "RM means Ranch-to-Market Road in Texas. Learn how RM roads differ from FM roads, where they are used and how TxDOT designates them."
  },
  "/article/texas-septic-systems-homeowner-guide": {
    "title": "Texas Septic System Design & OSSF Guide | Texas Defined",
    "description": "Texas septic system design: OSSF site evaluation, permits, conventional and aerobic systems, drainfields, approved plans and homeowner maintenance."
  },
  "/article/uss-lexington-cv16-history-visitor-guide": {
    "title": "USS Lexington CV-16: Blue Ghost, WWII & Museum | Texas Defined",
    "description": "Explore USS Lexington CV-16’s Pacific service, Blue Ghost story and Corpus Christi museum, with original photos, hours and admission guidance."
  },
  "/article/uss-texas-1895-original-battleship": {
    "title": "Original USS Texas (1895): Santiago, San Marcos & Photos",
    "description": "Explore the first USS Texas, its Spanish–American War service at Santiago de Cuba, later San Marcos identity and original archival photographs."
  },
  "/article/texas-school-districts-explained": {
    "title": "What Does ISD Stand For in Texas? School District Guide",
    "description": "ISD stands for Independent School District in Texas. See why city limits and ZIP codes do not control school boundaries—and how to find your ISD by address."
  },
  "/article/why-texas-has-254-counties": {
    "title": "Why Does Texas Have 254 Counties? History & County Seats",
    "description": "Texas has more counties than any other state. See how distance, settlement, county seats and 19th-century travel created the 254-county map."
  }
});
export const ARTICLE_SOURCE=Object.freeze({
  "/article/best-native-plants-texas-yard": {
    "owner": "src/data/fixtures/texas-native-plants-yard.ts",
    "sourceUrls": [
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/the-blackland-prairies/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/edwards-plateau/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/south-texas-brush-country/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/gulf-coast-prairies-and-marshes/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscapes-plant-guidance-by-ecoregion/the-trans-pecos/",
      "https://www.npsot.org/resources/native-plants/native-plants-database/",
      "https://www.txdot.gov/about/campaigns-outreach/bluebonnets-wildflowers/planting-bluebonnets.html",
      "https://stories.tamu.edu/news/2024/09/04/when-to-plant-wildflower-seeds-for-stunning-spring-blooms/",
      "https://tpwd.texas.gov/wildlife/wildlife-diversity/wildscapes/wildscape-certification/",
      "https://www.poison.org/articles/mescal-bean-toxicity-212"
    ],
    "published": "2026-08-06"
  },
  "/article/kolache-or-klobasnek-texas-story": {
    "owner": "src/data/fixtures/kolache-or-klobasnek.ts",
    "sourceUrls": [
      "https://texashistory.unt.edu/ark%3A/67531/metadc271468/m2/1/high_res_d/9781574414837.pdf#page=64",
      "https://www.southernfoodways.org/oral-history/the-keepers-of-kolaches-the-evolutions-of-texas-czech-baking/",
      "https://www.southernfoodways.org/interview/teresa-james/",
      "https://www.southernfoodways.org/interview/lydia-faust/",
      "https://capitol.texas.gov/tlodocs/89R/billtext/html/HR00193F.htm",
      "https://www.czechstop.net/menu/"
    ],
    "published": "2026-08-07"
  },
  "/article/texas-hill-country-what-makes-it": {
    "owner": "src/data/fixtures/texas-hill-country-what-makes-it.ts",
    "sourceUrls": [
      "https://tpwd.texas.gov/landwater/water/environconcerns/regions/hillcountry.phtml",
      "https://tpwd.texas.gov/state-parks/enchanted-rock/nature",
      "https://www.twdb.texas.gov/groundwater/aquifer/majors/edwards-bfz.asp",
      "https://www.twdb.texas.gov/groundwater/aquifer/majors/edwards-trinity-plateau.asp",
      "https://www.fbgtx.org/208/History",
      "https://www.weather.gov/safety/flood-turn-around-dont-drown"
    ],
    "published": "2026-08-07"
  },
  "/article/texas-home-maintenance-calendar": {
    "owner": "src/data/fixtures/texas-home-maintenance-calendar.ts",
    "sourceUrls": [
      "https://www.weather.gov/safety/lightning-tips",
      "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/",
      "https://www.energy.gov/sites/prod/files/HomeCooling101-final.pdf#page=1",
      "https://www.tdi.texas.gov/consumer/storms/home-damaged-faq.html",
      "https://www.weather.gov/safety/cold"
    ],
    "published": "2026-08-07"
  }
});
export const ADSENSE_ARTICLE_PROOF=Object.freeze({
  "/article/beginners-guide-ordering-texas-barbecue": {
    "owner": "src/data/fixtures/ordering-texas-barbecue.ts",
    "heading": "Read the unit before doing the math",
    "sourceUrls": [
      "https://franklinbbq.com/menu",
      "https://www.kreuzmarket.com/menu"
    ],
    "published": "2026-08-07",
    "desktop": true
  },
  "/article/rodeo-101-guide-events-rules-traditions": {
    "owner": "src/data/fixtures/rodeo-101.ts",
    "heading": "Watch the scoreboard, not just the clock",
    "sourceUrls": [
      "https://www.rodeohouston.com/rodeohouston/rodeo-101/",
      "https://texasprorodeocircuit.com/"
    ],
    "published": "2026-08-07",
    "desktop": true
  },
  "/article/texas-towns-german-czech-mexican-roots": {
    "owner": "src/data/fixtures/texas-town-cultural-roots.ts",
    "heading": "Three practical ways to read the evidence on the ground",
    "sourceUrls": [
      "https://thc.texas.gov/blog/finding-fayette-county",
      "https://www.tsl.texas.gov/lobbyexhibits/struggles-tejano"
    ],
    "published": "2026-08-07",
    "desktop": false
  },
  "/article/prepare-texas-house-freeze": {
    "owner": "src/data/fixtures/prepare-texas-house-freeze.ts",
    "heading": "A freeze decision card for different homes",
    "sourceUrls": [
      "https://www.tdi.texas.gov/tips/winter-safety.html",
      "https://www.cpsc.gov/safety-education/safety-guides/carbon-monoxide/carbon-monoxide-fact-sheet",
      "https://www.weather.gov/safety/cold-during",
      "https://tdem.texas.gov/prepare",
      "https://www.weather.gov/safety/cold",
      "https://www.cdc.gov/carbon-monoxide/about/"
    ],
    "published": "2026-08-07",
    "desktop": true
  },
  "/article/texas-farm-to-market-roads-explained": {
    "owner": "src/data/fixtures/texas-farm-to-market-roads-explained.ts",
    "heading": "How to verify a route number before a trip",
    "sourceUrls": [
      "https://www.txdot.gov/about/newsroom/stories/2025/fm-vs-rm-and-other-uniquely-texan-highways.html",
      "https://drivetexas.org/",
      "https://www.txdot.gov/about/newsroom/stories/be-your-own-traffic-reporter.html",
      "https://ftp.txdot.gov/pub/txdot-info/tpp/2050/meeting-materials/round-02/rural-transportation.pdf",
      "https://www.txdot.gov/projects/planning/highway-designations/glossary.html",
      "https://www.txdot.gov/data-maps/roadway-inventory.html"
    ],
    "published": "2026-08-13",
    "desktop": true
  },
  "/article/texas-courthouses-town-square": {
    "owner": "src/data/fixtures/texas-courthouses-town-square.ts",
    "heading": "Compare two courthouse restorations, not just two facades",
    "sourceUrls": [
      "https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation/restored-historic-courthouses/fayette-county",
      "https://thc.texas.gov/preserve/preservation-programs/courthouse-preservation/restored-historic-courthouses/wharton-county"
    ],
    "published": "2026-08-13",
    "desktop": true
  },
  "/article/texas-national-cemeteries-guide": {
    "owner": "src/data/fixtures/texas-national-cemeteries-guide.ts",
    "heading": "Find one person's grave before you travel",
    "sourceUrls": [
      "https://cem.va.gov/nationwide-gravesite-locator/",
      "https://www.cem.va.gov/cems/nchp/dallasftworth.asp",
      "https://www.cem.va.gov/CEM/cems/nchp/houston.asp",
      "https://www.cem.va.gov/cems/nchp/FtSamHouston.asp"
    ],
    "published": "2026-08-21",
    "desktop": false
  },
  "/article/texas-frontier-forts-road-trip": {
    "owner": "src/data/fixtures/texas-frontier-forts-road-trip.ts",
    "heading": "Choose a fort by terrain and visitor needs",
    "sourceUrls": [
      "https://thc.texas.gov/state-historic-sites/fort-martin-scott/plan-your-visit-fort-martin-scott",
      "https://thc.texas.gov/historic-sites/fort-martin-scott",
      "https://thc.texas.gov/state-historic-sites/fort-lancaster/plan-your-visit-fort-lancaster"
    ],
    "published": "2026-08-19",
    "desktop": true
  },
  "/article/washington-on-the-brazos-weekend-guide": {
    "owner": "src/data/fixtures/washington-on-the-brazos-weekend-guide.ts",
    "heading": "Budget the day around the parts that close first",
    "sourceUrls": [
      "https://thc.texas.gov/washington-brazos-complex/explore-washington-brazos-complex",
      "https://thc.texas.gov/historic-sites/star-republic-museum"
    ],
    "published": "2026-08-19",
    "desktop": false
  },
  "/article/fredericksburg-history-weekend-guide": {
    "owner": "src/data/fixtures/fredericksburg-history-weekend-guide.ts",
    "heading": "For a Saturday–Sunday trip, put the fort first",
    "sourceUrls": [
      "https://www.pacificwarmuseum.org/visit/ticket-prices",
      "https://www.pacificwarmuseum.org/accessibility",
      "https://thc.texas.gov/historic-sites/fort-martin-scott",
      "https://thc.texas.gov/state-historic-sites/fort-martin-scott/plan-your-visit-fort-martin-scott"
    ],
    "published": "2026-08-19",
    "desktop": true
  },
  "/article/goliad-history-weekend-guide": {
    "owner": "src/data/fixtures/goliad-history-weekend-guide.ts",
    "heading": "Three properties, three different visitor decisions",
    "sourceUrls": [
      "https://thc.texas.gov/state-historic-sites/fannin-battleground/plan-your-visit-fannin-battleground",
      "https://thc.texas.gov/state-historic-sites/presidio-la-bahia/plan-your-visit-presidio-la-bahia",
      "https://tpwd.texas.gov/state-parks/goliad"
    ],
    "published": "2026-08-19",
    "desktop": false
  }
});
export const ADSENSE_ARTICLE_FOOTER=Object.freeze(["/privacy","/editorial-policy","/corrections-policy","/citation-guide"]);
export const ADSENSE_ARTICLE_REGISTRATION=Object.freeze([...ARTICLE_PROOF_REGISTRATION,...Object.values(ADSENSE_ARTICLE_PROOF).map(row=>row.owner),"ops/editorial/article-maintenance-td35-38.json","scripts/ci/build-article-maintenance-td35-38.mjs","scripts/ci/build-article-maintenance-td35-38.test.mjs",".github/workflows/article-maintenance-td35-38.yml"]);
// Exact cumulative predeploy scope when Frontier hydration repair follows the
// still-unverified AdSense registration. Its article owner is already registered.
export const ADSENSE_FRONTIER_CUMULATIVE_REGISTRATION=Object.freeze([...ADSENSE_ARTICLE_REGISTRATION,'scripts/data/validate-military-history-expansion.mjs']);
export function articleReaderScope(files){
  const registration=files.includes(ARTICLE_PROOF_FILE);
  if(files.includes(BATTLESHIP_DIAGNOSTIC_FILE)){
    const exact=expected=>files.length===expected.length&&new Set(files).size===files.length&&expected.every(p=>files.includes(p));
    if(exact(BATTLESHIP_RELATED_CUMULATIVE_REGISTRATION))return {registration:true,paths:Object.keys(ARTICLE_META)};
    if(exact(ANGI_CUMULATIVE_REGISTRATION))return {registration:true,paths:Object.keys(ARTICLE_META)};
    if(exact(BATTLESHIP_CUMULATIVE_REGISTRATION))return {registration:true,paths:Object.keys(ARTICLE_META)};
    if(exact(BATTLESHIP_DIAGNOSTIC_REGISTRATION))return {registration:true,paths:['/article/battleship-texas-bb-35-history-restoration']};
    throw Error('Battleship diagnostic registration requires exact cumulative five-path, exact cumulative nine-path Angi repair, exact cumulative eleven-path Battleship related-reading repair, or isolated four-path scope');
  }
  if(registration){
    const exact=expected=>files.length===expected.length&&new Set(files).size===files.length&&expected.every(p=>files.includes(p));
    if(exact(ADSENSE_ARTICLE_REGISTRATION)||exact(ADSENSE_FRONTIER_CUMULATIVE_REGISTRATION))return {registration:true,paths:Object.keys(ADSENSE_ARTICLE_PROOF)};
    if(files.length!==ARTICLE_PROOF_REGISTRATION.length||new Set(files).size!==files.length||ARTICLE_PROOF_REGISTRATION.some(p=>!files.includes(p)))throw Error('Exact article registration must be its isolated four-path scope');
    return {registration,paths:Object.keys(ARTICLE_META)};
  }
  // Avoid turning an unrelated shared article route edit into a broad 18-case replay.
  const paths=Object.keys(ARTICLE_SOURCE).filter(p=>files.includes(ARTICLE_SOURCE[p].owner));
  paths.push(...Object.keys(ADSENSE_ARTICLE_PROOF).filter(p=>files.includes(ADSENSE_ARTICLE_PROOF[p].owner)));
  if(files.includes(BATTLESHIP_RELATED_REPAIR_FILES[0]))paths.push('/article/battleship-texas-bb-35-history-restoration');
  return {registration,paths};
}
export function isArticleProof(p){return Object.hasOwn(ARTICLE_META,p)||Object.hasOwn(ADSENSE_ARTICLE_PROOF,p);}
export function articleProofSpecs(p){
  if(!isArticleProof(p))throw Error('Unregistered article proof');
  const apex='https://texasdefined.com',worker='https://texasdefined-site.freddy-coppola.workers.dev';
  const ads=ADSENSE_ARTICLE_PROOF[p];if(ads)return [...(ads.desktop?[{path:p,origin:apex,width:1366}]:[]),{path:p,origin:apex,width:390}];
  return [{path:p,origin:apex,width:1366},...(Object.hasOwn(ARTICLE_SOURCE,p)?[{path:p,origin:apex,width:390}]:[]),...(['/article/texas-septic-systems-homeowner-guide','/article/uss-lexington-cv16-history-visitor-guide'].includes(p)?[{path:p,origin:worker,width:390}]:[])];
}
export function validateArticleProof(path,d){
  const ads=ADSENSE_ARTICLE_PROOF[path];
  if(ads){
    // Content refresh, not metadata rewrite; require intact, coherent current metadata.
    const description=d.descriptions?.[0]?.[0];
    if(typeof d.title!=='string'||!d.title.trim()||typeof description!=='string'||!description.trim()||d.descriptions.length!==3||d.titles?.length!==2||d.descriptions.some(x=>x.length!==1||x[0]!==description)||d.titles.some(x=>x.length!==1||x[0]!==d.title)||d.main!==1||d.overflow||d.pageErrors.length)throw Error('AdSense article metadata/structure mismatch '+path);
    if(d.published!==ads.published||ads.sourceUrls.some(u=>!d.hrefs.includes(u))||!d.headings?.includes(ads.heading)||!ADSENSE_ARTICLE_FOOTER.every(u=>d.footerHrefs?.includes(u)))throw Error('AdSense article content/source/trust mismatch '+path);
    return;
  }
  const e=ARTICLE_META[path];if(!e)throw Error('Missing article scope');
  if(d.title!==e.title||d.descriptions.length!==3||d.titles.length!==2||d.descriptions.some(x=>x.length!==1||x[0]!==e.description)||d.titles.some(x=>x.length!==1||x[0]!==e.title)||d.main!==1||d.overflow||d.pageErrors.length)throw Error('Article metadata/structure mismatch '+path);
  const s=ARTICLE_SOURCE[path];if(s){if(d.published!==s.published||s.sourceUrls.some(u=>!d.hrefs.includes(u)))throw Error('Article source/date mismatch '+path);}
}
