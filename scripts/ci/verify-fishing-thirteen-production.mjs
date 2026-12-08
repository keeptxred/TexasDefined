/** Exact-page production SSR acceptance for the 13 fishing authority URLs. */
const root = (process.env.FISHING_13_ORIGIN ?? "https://texasdefined.com").replace(/\/$/, "");
const guides = {
  "soft-plastics": "Match the soft-plastic rig to cover",
  "crankbaits": "Choose crankbait depth by actual contact",
  "spinnerbaits": "Spinnerbait choices by water visibility",
  "topwater": "Surface lures by cover and strike behavior",
  "trolling": "Build a controlled trolling pass",
  "vertical-jigging": "Keep the lure in the fish's depth band",
  "jigs-and-minnows": "Present crappie baits at the right depth",
  "live-bait": "Put bait legality before rig choice",
  "cut-bait": "Choose cut-bait rigs by current and depth",
};
// Only dates tied to verified substantive published edits may appear in XML
// and page JSON-LD; never auto-stamp the date of a deploy or bot crawl.
const expectedTechniqueLastmod = new Map([
  ["/fishing/techniques", "2026-11-13"],
  ...["soft-plastics", "crankbaits", "spinnerbaits", "topwater", "trolling"].map((slug) => [`/fishing/techniques/${slug}`, "2026-11-13"]),
  ...["vertical-jigging", "jigs-and-minnows", "live-bait", "cut-bait"].map((slug) => [`/fishing/techniques/${slug}`, "2026-11-12"]),
]);
const entries = [
  ["/fishing/techniques", ["Texas Fishing Techniques","Year-round means a narrower season was not recorded","Match the Method to the Water","Which Fishing Method Fits Your Water?","Switch if:","Which fishing technique should I start with?","Where can I check fishing rules for a particular lake?","Five Texas Situations Where the Method Changes","Where These Comparisons Come From","weekly fishing reports are on hold","dated fishing reports"]],
  ...Object.entries(guides).map(([slug, heading]) => [`/fishing/techniques/${slug}`, [heading,"Browse all", ...(["soft-plastics","crankbaits","spinnerbaits","topwater","trolling"].includes(slug) ? ["What Texas Parks & Wildlife documents","How to use that information","Read the TPWD reservoir guide","editorial interpretation","Compare two actual Texas waters","Documented by TPWD:","Read TPWD lake tactics","What changes your first cast?","Browse dated fishing reports"] : [])]]),
  ["/fishing/regulations", ["Decide Which Rule Applies Before You Go","Bait Sourcing, Transport and Clean-Water Rules"]],
  ["/fishing/species", ["Which Texas fish did you catch?","Standalone guides"]],
  ["/fishing/species/largemouth-bass", ["Identify Your Bass Before Checking a Limit","Lake Abilene is excluded"]],
];
const getAttr = (tag, key) => {
  const found = tag.match(new RegExp(`\\b${key}\\s*=\\s*(['"])(.*?)\\1`, "i"));
  return found?.[2] ?? "";
};
const meta = (html,name) => [...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]).find(x=>getAttr(x,"name").toLowerCase()===name);
const decodeHtmlEntities = (value) => value
  .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (match, entity) => {
    const codepoint = entity[0].toLowerCase() === "x" ? Number.parseInt(entity.slice(1), 16) : Number.parseInt(entity, 10);
    return Number.isInteger(codepoint) && codepoint >= 0 && codepoint <= 0x10ffff ? String.fromCodePoint(codepoint) : match;
  })
  .replace(/&(nbsp|amp|quot|apos|lt|gt);/gi, (match, entity) => ({nbsp:" ",amp:"&",quot:'"',apos:"'",lt:"<",gt:">"}[entity.toLowerCase()] ?? match));
const htmlText = (html) => decodeHtmlEntities(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/\s+/g," ");
if(htmlText("<h2>Keep the lure in the fish&#x27;s depth band</h2>").trim() !== "Keep the lure in the fish's depth band") throw new Error("SSR text decoding regression");
const failures = [];
const reports = [];
let cursor=0;
async function worker() {
  while(cursor<entries.length) {
    const [path, phrases] = entries[cursor++];
    const issues=[];
    try {
      const res=await fetch(root+path,{headers:{"user-agent":"TexasDefinedFishingAuthorityProductionVerifier/1.0 (+https://texasdefined.com/about)","accept":"text/html"},signal:AbortSignal.timeout(19000)});
      const body=await res.text();
      const visible=htmlText(body);
      if(res.status!==200)issues.push("HTTP_"+res.status);
      if(!/<title[\s>]/i.test(body))issues.push("no_title");
      if(!/<h1[\s>]/i.test(body))issues.push("no_ssr_h1");
      if(path==="/fishing/techniques/trolling" && !visible.includes("How to Troll for Fish in Texas"))issues.push("unnatural_trolling_h1");
      const canonTag=[...body.matchAll(/<link\b[^>]*>/gi)].map(x=>x[0]).find(tag=>getAttr(tag,"rel").toLowerCase().split(/\s+/).includes("canonical"));
      const actual=getAttr(canonTag??"","href").replace(/\/$/,"");
      if(actual!==root+path)issues.push("bad_canonical:"+actual);
      const robots=getAttr(meta(body,"robots")??"","content");
      if(/\bnoindex\b/i.test(robots)||/\bnoindex\b/i.test(res.headers.get("x-robots-tag")??""))issues.push("unexpected_noindex");
      if(!/application\/ld\+json/i.test(body))issues.push("no_jsonld");
      const editDate = expectedTechniqueLastmod.get(path);
      if (editDate && !body.includes(`"dateModified":"${editDate}"`)) {
        issues.push("missing_or_inaccurate_jsonld_dateModified:" + editDate);
      }
      for(const phrase of phrases) if(!visible.includes(phrase))issues.push("missing_visible_content:"+phrase);
      const stripped=visible.replace(/\s+/g," ").trim();
      if(stripped.split(" ").length<190)issues.push("very_thin_ssr_content");
      reports.push({path,status:res.status,canonical:actual,robots,contentWords:stripped.split(" ").length,issues});
    }catch(e){issues.push("fetch_failed:"+e.message);reports.push({path,issues});}
    failures.push(...issues.map(issue=>`${path}: ${issue}`));
  }
}
await Promise.all([worker(),worker(),worker()]);
reports.sort((a,b)=>a.path.localeCompare(b.path));

// One tightly scoped sitemap request, not a sitewide crawl. Check the ten
// public method URLs and dates against material-edit provenance.
const sitemapChecks = [];
try {
  const response = await fetch(root + "/sitemap.xml", {
    headers: { accept: "application/xml,text/xml", "cache-control": "no-cache" },
    signal: AbortSignal.timeout(30000),
  });
  if (response.status !== 200) throw new Error("sitemap HTTP " + response.status);
  const xml = await response.text();
  if (!/<urlset(?:\s|>)/i.test(xml)) throw new Error("unexpected sitemap XML root");
  const entriesByPath = new Map();
  for (const match of xml.matchAll(/<url(?:\s[^>]*)?>([\s\S]*?)<\/url>/gi)) {
    const loc = match[1].match(/<loc>\s*([^<]+)\s*<\/loc>/i)?.[1]?.trim();
    if (!loc) continue;
    let path = "";
    try { path = new URL(loc).pathname; } catch { continue; }
    if (!expectedTechniqueLastmod.has(path)) continue;
    const lastmod = match[1].match(/<lastmod>\s*([^<]+)\s*<\/lastmod>/i)?.[1]?.trim() || "";
    entriesByPath.set(path, [...(entriesByPath.get(path) || []), lastmod]);
  }
  for (const [path, expected] of expectedTechniqueLastmod) {
    const observed = entriesByPath.get(path) || [];
    const failure = observed.length !== 1 || observed[0] !== expected;
    sitemapChecks.push({ path, expected, observed, pass: !failure });
    if (failure) failures.push(path + ": inaccurate_or_missing_sitemap_lastmod");
  }
} catch (error) {
  failures.push("technique-sitemap: " + String(error.message || error));
}
console.log(JSON.stringify({origin:root,checked:reports.length,sitemapChecked:sitemapChecks.length,failures:failures.length,sitemapChecks,reports},null,2));
if(reports.length!==13||sitemapChecks.length!==10||failures.length)process.exitCode=1;
