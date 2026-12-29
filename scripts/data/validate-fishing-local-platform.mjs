import fs from "node:fs";

const failures = [];
const read = (file) => fs.readFileSync(file, "utf8");
const required = [
  "src/data/fishing/local-routing.ts",
  "src/data/fishing/access-directory-data.server.ts",
  "src/data/fishing/access-directory-data.functions.ts",
  "src/data/fishing/access-profile-data.server.ts",
  "src/data/fishing/access-profile-data.functions.ts",
  "src/data/fishing/services-directory-data.server.ts",
  "src/data/fishing/services-directory-data.functions.ts",
  "src/data/fishing/service-profile-data.server.ts",
  "src/data/fishing/service-profile-data.functions.ts",
  "src/data/fishing/local-sitemap.server.ts",
  "src/components/fishing/FishingAccessDirectory.tsx",
  "src/components/fishing/FishingAccessProfile.tsx",
  "src/components/fishing/FishingServicesDirectory.tsx",
  "src/components/fishing/FishingServiceProfile.tsx",
  "src/routes/fishing.access.tsx",
  "src/routes/fishing.access.$slug.tsx",
  "src/routes/fishing.services.tsx",
  "src/routes/fishing.services.$slug.tsx",
];
for (const file of required) if (!fs.existsSync(file)) failures.push(`Missing Batch 8 fishing-local file: ${file}`);
if (!failures.length) {
  const routing = read("src/data/fishing/local-routing.ts");
  const accessServer = read("src/data/fishing/access-directory-data.server.ts");
  const accessProfile = read("src/data/fishing/access-profile-data.server.ts");
  const servicesServer = read("src/data/fishing/services-directory-data.server.ts");
  const serviceProfile = read("src/data/fishing/service-profile-data.server.ts");
  const queries = read("src/data/fishing/queries.ts");
  const accessUi = read("src/components/fishing/FishingAccessDirectory.tsx");
  const accessProfileUi = read("src/components/fishing/FishingAccessProfile.tsx");
  const servicesUi = read("src/components/fishing/FishingServicesDirectory.tsx");
  const serviceProfileUi = read("src/components/fishing/FishingServiceProfile.tsx");
  const accessRoute = read("src/routes/fishing.access.tsx");
  const accessProfileRoute = read("src/routes/fishing.access.$slug.tsx");
  const servicesRoute = read("src/routes/fishing.services.tsx");
  const serviceProfileRoute = read("src/routes/fishing.services.$slug.tsx");
  const search = read("src/data/fishing/search.ts");
  const links = read("src/data/fishing/internal-links.ts");
  const sitemap = read("src/data/fishing/sitemap.ts");
  const localSitemap = read("src/data/fishing/local-sitemap.server.ts");
  const primarySitemap = read("src/routes/sitemap[.]xml.ts");
  const publicRoutes = read("src/lib/public-routes.ts");
  const hub = read("src/routes/fishing.tsx");
  const pkg = JSON.parse(read("package.json"));
  // Execute the exact hub copy selector under both states; validate the live
  // unconditional canonical Resource and the original conditional Conroe fallback.
  try {
    const hubUi=read("src/components/fishing/FishingHub.tsx");
    const start=hubUi.indexOf("function fishingAccessHubCopy(");
    const end=hubUi.indexOf("function Resource(",start);
    if(start<0||end<=start)throw new Error("hub access resource selector missing");
    const getCopy=new Function(hubUi.slice(start,end).replace("hasVerifiedAccess: boolean","hasVerifiedAccess")+"\nreturn fishingAccessHubCopy;")();
    const assert=(await import("node:assert/strict")).default;
    const canonicalLine=hubUi.split("\n").find(line=>line.trim().startsWith('<Resource href="/fishing/access" title="Fishing access"'));
    const fallbackLine=hubUi.split("\n").find(line=>line.trim().startsWith('{!resourceAvailability.access && <Resource href="/fishing/lakes/lake-conroe/access"'));
    assert.equal(canonicalLine?.trim(),'<Resource href="/fishing/access" title="Fishing access" copy={fishingAccessHubCopy(resourceAvailability.access)} />');
    assert.equal(fallbackLine?.trim(),'{!resourceAvailability.access && <Resource href="/fishing/lakes/lake-conroe/access" title="Lake Conroe access" copy="Explore the source-backed access guide for Lake Conroe." />}');
    // Both actual JSX resource expressions, evaluated against a local stub,
    // retain the canonical route independent of the availability flag.
    const resource=(href,title,copy)=>({href,title,copy});
    const evaluate=new Function("Resource","fishingAccessHubCopy","resourceAvailability",
      "return ["+canonicalLine.trim().replace(/^<Resource href="([^"]+)" title="([^"]+)" copy=\{([^}]+)\} \/>$/, 'Resource("$1","$2",$3)')+","+
      fallbackLine.trim().replace(/^\{(!resourceAvailability\.access) && <Resource href="([^"]+)" title="([^"]+)" copy="([^"]+)" \/>\}$/, '$1 && Resource("$2","$3","$4")')+"].filter(Boolean)");
    const available=evaluate(resource,getCopy,{access:true}),unavailable=evaluate(resource,getCopy,{access:false});
    assert.deepEqual(available.map(x=>x.href),["/fishing/access"]);
    assert.deepEqual(unavailable.map(x=>x.href),["/fishing/access","/fishing/lakes/lake-conroe/access"]);
    assert.equal(available[0].copy,"Explore documented ramps and marinas with official source links.");
    assert.match(unavailable[0].copy,/when available/);
    assert.match(unavailable[0].copy,/Confirm conditions with the site operator/);
    assert.equal(unavailable[1].copy,"Explore the source-backed access guide for Lake Conroe.");
    assert.ok(hubUi.includes('<a href={href}'));
    assert.ok(accessRoute.includes('items.length && hasMultiLakeCoverage ? undefined : "noindex, follow"'));
  }catch(error){failures.push("Fishing hub canonical access navigation regression: "+String(error));}
  if (!routing.includes('FISHING_ACCESS_DIRECTORY_PATH = "/fishing/access"') || !routing.includes('FISHING_SERVICES_DIRECTORY_PATH = "/fishing/services"') || !routing.includes("fishingAccessCanonicalPath") || !routing.includes("fishingServiceCanonicalPath")) failures.push("Canonical access/services routing contract incomplete.");
  for (const source of [accessServer, accessProfile, servicesServer, serviceProfile]) if (!source.includes("isFishingRecordVerified")) failures.push("A fishing-local public server loader is missing the verified/source-backed publication gate.");
  if (!accessServer.includes("entry.lakes.length === entry.point.lakeIds.length") || !accessProfile.includes("relatedLakes.length !== point.lakeIds.length")) failures.push("Access-to-lake relationship integrity gate missing.");
  if (!servicesServer.includes("entry.lakes.length === entry.service.lakeIds.length") || !serviceProfile.includes("relatedLakes.length !== service.lakeIds.length")) failures.push("Service-to-lake relationship integrity gate missing.");
  if (!serviceProfile.includes("if (tackle && business) return null")) failures.push("Cross-catalog fishing-service slug collision protection missing.");
  if ((queries.match(/filter\(isFishingRecordVerified\)/g) ?? []).length < 3) failures.push("All fishing-local public queries must enforce verification.");
  if (!accessUi.includes("does not create placeholder ramps") || !servicesUi.includes("does not invent businesses")) failures.push("Honest empty-state anti-fabrication copy missing.");
  for (const phrase of ["Fishing access", "No Access Listings Match These Filters"]) {
    if (!accessUi.includes(phrase)) failures.push(`Fishing access directory is missing visitor-facing label: ${phrase}.`);
  }
  for (const stale of ["Verification first", "Verified boat ramps", "No verified access listings match yet."]) {
    if (accessUi.includes(stale)) failures.push(`Fishing access directory still exposes verification-heavy public copy: ${stale}.`);
  }
  for (const phrase of ["Fishing services", "No Fishing Services Match These Filters", "source-backed facts"]) {
    if (!servicesUi.includes(phrase)) failures.push(`Fishing services directory is missing visitor-facing label: ${phrase}.`);
  }
  for (const stale of ["Verification first", "Verified tackle shops", "No verified local-service listings match yet."]) {
    if (servicesUi.includes(stale)) failures.push(`Fishing services directory still exposes verification-heavy public copy: ${stale}.`);
  }
  if (!accessProfileUi.includes("not live operational status") || !accessProfileUi.includes("Water level, ramp usability, fees, gates, hours and temporary closures can change")) failures.push("Changing access-condition disclosure missing.");
  if (!serviceProfileUi.includes("does not guess current hours, inventory, rates, availability or reviews")) failures.push("Changing business-fact disclosure missing.");
  for (const phrase of ["Texas fishing service", "Business details", "Specialties", "Sources & corrections", "Listing reviewed"]) {
    if (!serviceProfileUi.includes(phrase)) failures.push(`Fishing service profile is missing visitor-facing label: ${phrase}.`);
  }
  for (const stale of ["Verified business facts", "Verified specialties", "Available per verified source"]) {
    if (serviceProfileUi.includes(stale)) failures.push(`Fishing service profile still exposes internal verification jargon: ${stale}.`);
  }
  for (const field of ['name="lake"', 'name="kind"', 'name="city"', 'name="county"']) if (!accessUi.includes(field)) failures.push(`Access directory filter missing: ${field}`);
  for (const field of ['name="lake"', 'name="category"', 'name="city"', 'name="county"']) if (!servicesUi.includes(field)) failures.push(`Services directory filter missing: ${field}`);
  // Execute the exact directory loader with synthetic records. Full source
  // records must be verified and date-checked before the compact wire projection.
  try {
    const assert = (await import("node:assert/strict")).default;
    const strip = source => source.replace(/^import .*;\n/gm, "").replace("export async function", "async function")
      .replace(/export type FishingAccessDirectoryData.*;/, "").replace(" as const", "")
      .replace(" as (typeof SPONSORED_ACCESS_KINDS)[number]", "").replace(/ as string\[\]/g, "")
      .replace(/lake!/g, "lake").replace("checkedAt: string | undefined", "checkedAt").replace("checkedAt!", "checkedAt").replace(': NonNullable<(typeof access)[number]["lakes"][number]>', "");
    const lake = { id: "l", name: "Lake", slug: "lake", summary: "unused lake detail ".repeat(100) };
    const point = { id: "p", name: "Point", slug: "point", kind: "pier", city: "City", county: "County", description: "Source note", lakeIds: ["l"], sources: [{ url: "https://example.invalid/a", checkedAt: "2026-12-01" }, { url: "https://example.invalid/b" }], verifiedAt: "2026-12-01", verified: true, unused: "detail ".repeat(100) };
    const list = rows => ({ list: async () => rows });
    const platform = { accessPoints: list([point, {...point, id:"unverified", verified:false}, {...point,id:"orphan",lakeIds:["missing"]}]), lakes: list([lake]), advertisers: list([]), placements: list([]) };
    const run = new Function("fishingPlatform","fishingScope","FISHING_LOCAL_VERIFIED_AT","fishingAccessCanonicalPath","isFishingRecordVerified","latestFishingSourceReviewDate", strip(accessServer)+"\nreturn loadFishingAccessDirectoryDataServer();");
    const result = await run(platform,{}, "fallback", slug=>"/fishing/access/"+slug, p=>p.verified, (rows)=>{assert.deepEqual(rows,[point]); return rows[0].verifiedAt;});
    assert.deepEqual(result.access,[{href:"/fishing/access/point",point:{id:"p",kind:"pier",name:"Point",description:"Source note",city:"City",county:"County",lakeIds:["l"],sources:[{url:"https://example.invalid/a",checkedDay:"2026-12-01"}]},lakes:[{id:"l",name:"Lake",slug:"lake"}]}]);
    assert.deepEqual(result.filters,{lakes:[{id:"l",name:"Lake",slug:"lake"}],kinds:["pier"],cities:["City"],counties:["County"]});
    assert.equal(result.verifiedAt,"2026-12-01");
    for (const checkedAt of [undefined,"2026-02-30","9999-01-01","bad-date"]) {
      const changed = {...point,sources:[{url:"https://example.invalid/a",checkedAt}]};
      const bad = await run({...platform,accessPoints:list([changed])},{},"fallback",slug=>"/fishing/access/"+slug,p=>p.verified,()=>point.verifiedAt);
      assert.equal(bad.access[0].point.sources[0].checkedDay,undefined);
      assert.equal(bad.verifiedAt,"2026-12-01");
      assert.equal(bad.access[0].point.sources[0].url,"https://example.invalid/a");
    }
    assert.ok(JSON.stringify(result.access).length < JSON.stringify([{point,href:"/fishing/access/point",lakes:[lake]}]).length);
  } catch (error) { failures.push("Fishing access compact wire projection regression: " + String(error)); }
  if (!accessServer.includes("Sponsorship never changes access ordering") || !servicesServer.includes("Sponsorship never changes service ordering")) failures.push("Editorial independence ordering rule missing.");
  for (const source of [accessUi, servicesUi]) if (!source.includes("Sponsored placement") || !source.includes('rel="noopener sponsored"')) failures.push("Sponsored placement disclosure/link semantics missing.");
  if (!serviceProfileUi.includes("payment can never change") || !accessUi.includes("can never change access recommendations")) failures.push("Paid-placement editorial-independence disclosure missing.");
  if (!accessUi.includes('fishingFoundationAnchor("lake"') || !accessProfileUi.includes('fishingFoundationAnchor("lake"') || !servicesUi.includes('fishingFoundationAnchor("lake"') || !serviceProfileUi.includes('fishingFoundationAnchor("lake"')) failures.push("Lake cross-linking missing from fishing-local surfaces.");
  if (!accessRoute.includes('createFileRoute("/fishing/access")') || !accessProfileRoute.includes('createFileRoute("/fishing/access/$slug")') || !servicesRoute.includes('createFileRoute("/fishing/services")') || !serviceProfileRoute.includes('createFileRoute("/fishing/services/$slug")')) failures.push("Fishing-local route registration incomplete.");
  for (const source of [accessRoute, servicesRoute]) for (const schema of ['"@type": "CollectionPage"', '"@type": "ItemList"', '"@type": "BreadcrumbList"']) if (!source.includes(schema)) failures.push(`Directory schema missing: ${schema}`);
  if (!accessProfileRoute.includes('"@type": "Place"') || !serviceProfileRoute.includes('"@type": "LocalBusiness"') || !accessProfileRoute.includes('"@type": "WebPage"') || !serviceProfileRoute.includes('"@type": "WebPage"')) failures.push("Fishing-local profile schema incomplete.");
  if (!search.includes("FISHING_ACCESS_DIRECTORY_PATH") || !search.includes("FISHING_SERVICES_DIRECTORY_PATH") || !search.includes("fishingAccessCanonicalPath(point.slug)") || !search.includes("fishingServiceCanonicalPath")) failures.push("Global fishing-local search discovery incomplete.");
  if (!links.includes("fishingAccessCanonicalPath(point.slug)") || !links.includes("fishingServiceCanonicalPath")) failures.push("Canonical fishing-local internal-link discovery incomplete.");
  if (!sitemap.includes("FISHING_ACCESS_DIRECTORY_PATH") || !sitemap.includes("FISHING_SERVICES_DIRECTORY_PATH") || !localSitemap.includes("filter(isFishingRecordVerified)") || !primarySitemap.includes("loadFishingLocalSitemapEntriesServer")) failures.push("Fishing-local sitemap coverage/verification gate incomplete.");
  if (!publicRoutes.includes('"/fishing/access"') || !publicRoutes.includes('"/fishing/services"')) failures.push("Fishing-local public-route governance incomplete.");
  if (!hub.includes('to="/fishing/access"') || !hub.includes('to="/fishing/services"')) failures.push("Fishing hub discovery links for Batch 8 missing.");
  for (const source of [accessUi, accessProfileUi, servicesUi, serviceProfileUi, accessRoute, accessProfileRoute, servicesRoute, serviceProfileRoute]) if (source.includes('from "@/data/fishing/index"') || source.includes("fixtures")) failures.push("Fishing-local UI/route crosses the server data boundary.");
  if (!pkg.scripts?.["fishing:validate"]?.includes("validate-fishing-local-platform.mjs")) failures.push("Batch 8 validation is not wired into npm run fishing:validate.");
}
if (failures.length) { console.error("Fishing Batch 8 local platform validation failed:"); failures.forEach((failure) => console.error(`- ${failure}`)); process.exit(1); }
console.log("Fishing Batch 8 validation passed: verified access/services publication, anti-fabrication, changing-condition disclosures, lake integrity, sponsorship separation, canonical discovery, schema/sitemap coverage and public-route governance are protected.");
