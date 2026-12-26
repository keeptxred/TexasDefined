#!/usr/bin/env node
/**
 * Statewide incorporated-place coverage audit against the U.S. Census Bureau
 * Current/BAS27 listing (state of the boundaries as of 2026-11-30).
 *
 * Run: node scripts/data/audit-statewide-texas-towns.mjs --output=statewide-town-gaps.json
 *
 * A missing municipality is a RESEARCH QUEUE ENTRY, not permission to publish a
 * generic city stub. Unincorporated towns and census-designated places must be
 * reconciled in a separate evidence-backed inventory.
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
export const sourceUrl = "https://tigerweb.geo.census.gov/tigerwebmain/Files/bas27/tigerweb_bas27_incplace_tx.html";
export const expectedRoster = { total:1230, active:1227, inactiveGeoids:["4832684","4850184","4850724"] };
const read = (p) => readFileSync(p, "utf8");
const slugify = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const decode = (s) => s.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
  .replace(/&nbsp;/gi, " ").replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
  .replace(/<[^>]*>/g, "").trim();

export function censusPlaces(html,expected=expectedRoster) {
  const title=decode(String(html).slice(0,16000)).replace(/\s+/g," ");
  assert.match(title,/State of Texas Incorporated Places\s*-\s*Current\/BAS27\s*-\s*Data as of November 30, 2026/i,"Unexpected source edition");
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((row) => [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => decode(cell[1])));
  const matches=rows.map((cells,i)=>cells.includes("BASENAME")&&cells.includes("GEOID")?i:-1).filter(i=>i>=0);
  assert.equal(matches.length,1,"Census incorporated-place header ambiguous or missing");
  const header=rows[matches[0]],required=["MTFCC","GEOID","STATE","PLACE","BASENAME","NAME","FUNCSTAT","CENTLAT","CENTLON"];
  assert.ok(required.every(x=>header.filter(y=>y===x).length===1),"Missing or duplicate Census identity columns");
  const at=(cells,column)=>cells[header.indexOf(column)];
  const byGeoid=new Map();
  for(const cells of rows.slice(matches[0]+1)){
    if(!cells.length||cells.every(x=>!x))continue;
    assert.equal(cells.length,header.length,"Truncated or shifted incorporated-place row");
    const geoid=at(cells,"GEOID"),state=at(cells,"STATE"),place=at(cells,"PLACE");
    assert.match(geoid,/^48\d{5}$/);assert.equal(state,"48");assert.match(place,/^\d{5}$/);assert.equal(geoid,state+place);
    assert.equal(at(cells,"MTFCC"),"G4110","Not an incorporated-place Census feature");
    assert.ok(!byGeoid.has(geoid),"Duplicate incorporated-place GEOID "+geoid);
    const name=at(cells,"BASENAME"),censusName=at(cells,"NAME"),funcstat=at(cells,"FUNCSTAT");
    assert.ok(name&&censusName&&censusName.startsWith(name+" "),"Missing or inconsistent legal place name");
    assert.ok(["A","I"].includes(funcstat),"Unknown functional status "+funcstat);
    const lat=Number(at(cells,"CENTLAT")),lon=Number(at(cells,"CENTLON"));
    assert.ok(Number.isFinite(lat)&&lat>=25&&lat<=37&&Number.isFinite(lon)&&lon>=-107&&lon<=-93,"Invalid Texas place centroid");
    byGeoid.set(geoid,{geoid,name,slug:slugify(name),censusName,funcstat,lat,lon});
  }
  const places=[...byGeoid.values()].sort((a,b)=>a.name.localeCompare(b.name));
  assert.equal(places.length,expected.total,"Exact source edition roster size changed");
  assert.equal(places.filter(p=>p.funcstat==="A").length,expected.active,"Active legal-place count changed");
  assert.deepEqual(places.filter(p=>p.funcstat==="I").map(p=>p.geoid).sort(),[...expected.inactiveGeoids].sort(),"Inactive legal-place IDs changed");
  return places;
}
export function classifyPlaces(places,{towns,cities,authorities}){
  const seen=new Map();
  for(const place of places)seen.set(place.slug,(seen.get(place.slug)??0)+1);
  return places.map(place=>({
    ...place,
    status:place.funcstat==="I"?"inactive-legal-place-research-separately"
      : seen.get(place.slug)>1?"slug-identity-needs-review"
      : towns.has(place.slug)?"researched-town-guide"
      : authorities.has(place.slug)?"major-city-authority"
      : cities.has(place.slug)?"city-reference-needs-depth-review"
      : "no-dedicated-authority-guide",
    identityEvidence:"Census GEOID plus directory name match only; verify canonical, county, coverage and live acceptance independently",
  }));
}

function researchedTownSlugs() {
  const result = new Set();
  const waves = readdirSync("src/data")
    .filter((filename) => /^small-town-destinations-wave\d+\.ts$/.test(filename))
    .map((filename) => "src/data/" + filename);
  for (const path of [...waves, "src/data/small-town-authority-wave16.ts"]) {
    for (const match of read(path).matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)) result.add(match[1]);
  }
  return result;
}
function knownCitySlugs() {
  const cities = read("src/data/texas-places.ts");
  const start = cities.indexOf("export const TEXAS_CITIES");
  const end = cities.indexOf("].map(", start);
  const rows = cities.slice(start, end);
  return new Set([...rows.matchAll(/\['([^']+)','[^']+','[^']+'\]/g)].map((match) => slugify(match[1])));
}
function majorCityAuthorities() {
  const index = read("src/data/city-authority-index.ts");
  return new Set([...index.matchAll(/\bslug:\s*'([a-z-]+)'/g)].map((m) => m[1]));
}
async function main() {
  const response = await fetch(sourceUrl, { headers: { Accept: "text/html" }, redirect: "error", signal: AbortSignal.timeout(25000) });
  if (!response.ok || response.url!==sourceUrl) throw new Error("Census exact roster unavailable or redirected: HTTP " + response.status);
  const places = censusPlaces(await response.text());
  const towns = researchedTownSlugs();
  const cities = knownCitySlugs();
  const authorities = majorCityAuthorities();
  const rows = classifyPlaces(places,{towns,cities,authorities});
  const totals = Object.fromEntries([...new Set(rows.map((r) => r.status))].map((status) => [
    status, rows.filter((r) => r.status === status).length,
  ]));
  const output = {
    generatedAt: new Date().toISOString(), source: sourceUrl, sourceBoundaryDate: "2026-11-30",
    note: "Name-match inventory only; not technical or editorial certification. Active legal places and inactive legal places with separate research are distinguished. Unincorporated communities and CDPs require separate authoritative inventory.",
    summary: { totalIncorporated: places.length, activeLegalPlaces: places.filter(p=>p.funcstat==="A").length, inactiveLegalPlaces: places.filter(p=>p.funcstat==="I").length, ...totals },
    places: rows,
  };
  const outputArg = process.argv.find((a) => a.startsWith("--output="));
  if (outputArg) {
    const dest = outputArg.split("=").slice(1).join("=");
    if (!dest) throw new Error("Missing --output path");
    writeFileSync(dest, JSON.stringify(output, null, 2) + "\n");
  }
  console.log(JSON.stringify(output.summary, null, 2));
  console.log("Research required, not publishable stubs. First missing incorporated places:");
  console.log(rows.filter((row) => row.status === "no-dedicated-authority-guide").slice(0, 25)
    .map((row) => row.name + " (" + row.geoid + ")").join(", "));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
