import fs from "node:fs";

const errors = [];
const read = (path) => fs.readFileSync(path, "utf8");
const source = read("src/data/fishing/lake-authority-research-wave1.ts");
const slugs = read("src/data/fishing/slugs.ts");
const server = read("src/data/fishing/showcase-lakes-page-data.server.ts");
const ui = read("src/components/fishing/ShowcaseLakeGuide.tsx");
const sitemap = read("src/data/fishing/sitemap.ts");
const gate = read("src/data/fishing/showcase-section-index-readiness.ts");
const conroeServer = read("src/data/fishing/lake-conroe-page-data.server.ts");
const conroeSnapshot = read("src/data/fishing/lake-conroe-source-research.ts");
const conroeUi = read("src/components/fishing/LakeConroeGuide.tsx");

const match = source.match(/export const LAKE_AUTHORITY_RESEARCH_WAVE1: Record<string, LakeAuthorityResearch> = (\{[\s\S]*\});\s*$/);
if (!match) throw new Error("Fishing research dossier must use a machine-parseable, individually evidenced record.");
const dossiers = JSON.parse(match[1]);

const alan = dossiers["alan-henry-reservoir"]?.regulations ?? [];
const bass = alan.find((rule) => rule.sourceUrl === "https://tpwd.texas.gov/fishboat/fish/action/fishregs2.php?water=0006");
if (!bass || ![
  /Checked [A-Za-z]+ \d{1,2}, 20\d{2}:/,
  /five black bass total across species/,
  /Largemouth bass have no minimum length, but only two under 18 inches may be kept per day/,
  /Alabama, Guadalupe and spotted bass have no minimum length/,
  /Smallmouth bass, if present, have a 14-inch minimum/,
].every((witness) => witness.test(bass.text)) ||
    !alan.some((rule) => rule !== bass && /consumption advisory/i.test(rule.label))) {
  errors.push("Alan Henry requires a dated, official, combined bass-limit answer and distinct consumption advisory.");
}


function fromRegistry(name) {
  const block = slugs.match(new RegExp(name + "\\s*=\\s*\\[([^\\]]+)\\]", "s"))?.[1] ?? "";
  return [...block.matchAll(/"([a-z0-9-]+)"/g)].map((entry) => entry[1]);
}

const published = [
  ...fromRegistry("BASE_COMPLETE_FISHING_LAKE_SLUGS"),
  ...fromRegistry("WAVE2_COMPLETE_FISHING_LAKE_SLUGS"),
  ...fromRegistry("STATEWIDE_NETWORK_COMPLETE_FISHING_LAKE_SLUGS"),
];
if (published.length !== 72 || new Set(published).size !== 72) errors.push("Expected unique 72 complete-lake source records; reconcile registry before declaring coverage.");
const outstanding = published.filter((slug) => !dossiers[slug]);
const approvedDomains = /^(?:tpwd\.texas\.gov|www\.swf-wc\.usace\.army\.mil|www\.cityoflewisville\.com|lcraparks\.com|www\.nps\.gov|www\.recreation\.gov|www\.fws\.gov|sratx\.org|www\.traviscountytx\.gov|sunsetcovecorsicana\.com|midwaylandingrc\.com|fishermanscovelodge\.com|www\.cityoflogcabin\.com|pinegardensrvpark\.com|www\.trwd\.com|www\.heartoftexaslakeresorts\.com|www\.austintexas\.gov|www\.gbra\.org|thc\.texas\.gov|waspmuseum\.org|www\.dallasparks\.org|flightmuseum\.com|www\.fwnaturecenter\.org)$/i;
const words = (value) => String(value ?? "").trim().split(/\s+/).filter(Boolean).length;
const official = (value) => {
  try { const u = new URL(value); return u.protocol === "https:" && approvedDomains.test(u.hostname); }
  catch { return false; }
};
for (const [slug, d] of Object.entries(dossiers)) {
  if (!published.includes(slug)) errors.push(`${slug}: no matching published lake guide`);
  if (!/^20\d\d-\d\d-\d\d$/.test(d.reviewedAt)) errors.push(`${slug}: review date not independently attributed`);
  if (d.camping.length < 1 || d.regulations.length < 2 || d.nearby.length < 1) errors.push(`${slug}: researched camping, rules and attractions required`);
  for (const site of d.camping) {
    if (!official(site.href) || !site.name || words(site.summary) < 22) errors.push(`${slug}: campsite requires named operator source and explanatory detail`);
  }
  if (!d.regulations.some((rule) => rule.sourceUrl.startsWith("https://tpwd.texas.gov/"))) errors.push(`${slug}: at least one TPWD fisheries/harvest source is required`);
  for (const rule of d.regulations) {
    // Operators (USACE, NPS, city, water district) are primary sources for
    // ramp and park closures. TPWD remains primary for actual fish harvest law.
    const accessNotice = /(?:closure|closed|access|ramp|park|operator|drawdown)/i.test(rule.label);
    const tpwdLaw = rule.sourceUrl.startsWith("https://tpwd.texas.gov/");
    if (!official(rule.sourceUrl) || (!tpwdLaw && !accessNotice) || words(rule.text) < 20) errors.push(`${slug}: regulation or park advisory requires its specific competent agency source`);
  }
  for (const place of d.nearby) {
    if (!official(place.href) || !place.external || words(place.description) < 19) errors.push(`${slug}: named attraction needs grounded direct operator link and unique context`);
  }
  const allSources = new Set([...d.camping.map((x) => x.href), ...d.regulations.map((x) => x.sourceUrl), ...d.nearby.map((x) => x.href)]);
  if ([...allSources].some((x) => !d.sourceUrls.includes(x))) errors.push(`${slug}: dossier provenance incomplete`);
}

for (const token of ["LAKE_AUTHORITY_RESEARCH_WAVE1", "camping: researched.camping", "regulations: researched.regulations", "nearby: [...baseLake.nearby, ...researched.nearby]", "sectionResearch:"]) if (!server.includes(token)) errors.push(`Server fails to publish independent research: ${token}`);
for (const token of ["row.sourceUrl", "pageData.sectionResearch?.reviewedAt", "pageData.sectionResearch.reviewedAt"]) if (!ui.includes(token)) errors.push(`Fishing UI fails to show individual research: ${token}`);
for (const token of ["LAKE_AUTHORITY_RESEARCH_WAVE1", "section === \"regulations\"", "section === \"camping\"", "section === \"nearby\""]) if (!sitemap.includes(token)) errors.push(`Sitemap missing truthful article-section lastmod: ${token}`);
if (!gate.includes('lake.sectionResearch?.reviewedAt')) errors.push("Regulations lack researched-source index eligibility.");
for (const marker of ["LAKE_CONROE_RESEARCH", "regulations: research.regulations.map", "camping: research.camping.map", "nearby: [...lakeConroeNearby, ...research.nearby]"]) if (!conroeServer.includes(marker)) errors.push(`Dedicated Lake Conroe loader fails to publish researched sections: ${marker}`);
for (const marker of ["pageData.sectionResearch.reviewedAt", "row.sourceUrl", "item.href"]) if (!conroeUi.includes(marker)) errors.push(`Lake Conroe page missing direct official source attribution: ${marker}`);
if (!dossiers["lake-conroe"]) errors.push("Dedicated Lake Conroe research dossier missing.");
const conroeExtracted = conroeSnapshot.match(/export const LAKE_CONROE_RESEARCH: LakeAuthorityResearch = (\{[\s\S]*\});\s*$/);
if (!conroeExtracted) errors.push("Conroe cold-SSR snapshot must retain a directly parseable source dossier.");
else {
  try {
    const compact = JSON.parse(conroeExtracted[1]);
    if (JSON.stringify(compact) !== JSON.stringify(dossiers["lake-conroe"])) errors.push("Lake Conroe cold-SSR source snapshot drifts from canonical 72-lake evidence: update together before publishing.");
  } catch (error) { errors.push("Conroe cold-SSR research snapshot invalid: " + String(error)); }
}
if (conroeServer.includes("lake-authority-research-wave1")) errors.push("Lake Conroe SSR must not import the statewide 290 KB dossier module.");

// Annual Outdoor Annual / fish-harvest research guard. On August 15 each year,
// require an actual dated source review before the September regulation rollover.
// The source dossier and rules remain unchanged until verified; monitor flags
// staleness instead of automatically rewriting law or restamping reviewedAt.
const now = new Date();
const year = now.getUTCFullYear();
const preseasonReached = Date.UTC(year, now.getUTCMonth(), now.getUTCDate()) >= Date.UTC(year, 7, 15);
const applicableReviewYear = preseasonReached ? year : year - 1;
const latestReviewFloor = applicableReviewYear + "-08-01";
for (const [slug, dossier] of Object.entries(dossiers)) {
  if (dossier.reviewedAt < latestReviewFloor) errors.push(slug + ": fishing-rule research predates current preseason review window " + latestReviewFloor + "; verify current TPWD rules before dating claims.");
  for (const rule of dossier.regulations) {
    for (const match of String(rule.text).matchAll(/\b(20\d{2})\s*[–-]\s*(?:20)?(\d{2})\b/g)) {
      const claimedYear = Number(match[1]);
      if (claimedYear < applicableReviewYear) errors.push(slug + ": published regulation still cites an older " + match[0] + " season; independently verify and update the claim.");
    }
  }
}

console.log(`Fishing independent-source review: ${Object.keys(dossiers).length} researched / ${published.length} lake dossiers; ${outstanding.length} remain for operator research.`);
if (outstanding.length) console.log("Outstanding: " + outstanding.join(", "));
if (errors.length) {
  errors.forEach((error) => console.error("FAIL: " + error));
  process.exit(1);
}
console.log("PASS: every published research claim is source-attributed, URL-specific and independently tracked.");
