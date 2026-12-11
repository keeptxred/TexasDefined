// Editorial hints only. No supplier record is published or treated as authority.
const STOP = new Set(["the","of","and","at","in","texas","san","fort","el","de","park","museum","national","historic","state","district","city","center","avenue","street"]);
function normalize(value) {
  return String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/&/g," and ").replace(/\bmt\.?\s/g,"mount ").replace(/\bst\.?\s/g,"saint ")
    .replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}
const words = value => normalize(value).split(/\s+/).filter(Boolean);
const eligible = /^\/(?:destination|article|articles|explore|sports-venue|historic-site|guide|city|county|fishing|events)(?:\/|$)/;
export function sitemapHints(name, paths) {
  const base = String(name).replace(/\([^)]*\)/g,"").trim();
  const full = words(base);
  const significant = full.filter(w=>!STOP.has(w));
  if (!significant.length) return [];
  const result = [];
  for (const path of paths) {
    if (!eligible.test(path)) continue;
    const slug = path.split("/").filter(Boolean).at(-1);
    const target = words(slug);
    const set = new Set(target);
    const exact = full.join(" ")===target.join(" ");
    const literal = full.length>=2 && full.every(w=>set.has(w));
    const partial = significant.length>=2 && significant.every(w=>set.has(w));
    if (exact || literal || partial) result.push({path,rank:exact?0:literal?1:2});
  }
  return result.sort((a,b)=>a.rank-b.rank||a.path.localeCompare(b.path)).slice(0,12).map(x=>x.path);
}
export function summarize(report, prior) {
  function collect(r) {
    if (!Array.isArray(r?.markets) || !Array.isArray(r?.failures)) return null;
    const refs = new Map();
    const markets = new Set();
    let count=0;
    for (const m of r.markets) {
      if (typeof m.market!=="string" || markets.has(m.market) || !Array.isArray(m.candidates)) return null;
      markets.add(m.market);
      for (const c of m.candidates) {
        if (typeof c.providerId!=="string" || !c.providerId.trim()) return null;
        count++;
        const ref=refs.get(c.providerId)??{hints:false,markets:new Set()};
        ref.hints ||= Boolean(c.possibleExistingSlug || c.possibleExistingPaths?.length);
        ref.markets.add(m.market);
        refs.set(c.providerId,ref);
      }
    }
    return {refs,count,markets,complete:r.failures.length===0&&markets.size>0};
  }
  const current=collect(report);
  if (!current) throw Error("Invalid current candidate inventory");
  const previous=collect(prior);
  const comparable=Boolean(previous?.complete&&current.complete&&previous.markets.size===current.markets.size&&[...current.markets].every(x=>previous.markets.has(x)));
  const ids=[...current.refs.keys()];
  return {
    references:current.count,uniqueReferences:ids.length,repeatedReferences:current.count-ids.length,
    uniqueWithPossibleExistingCoverage:ids.filter(id=>current.refs.get(id).hints).length,
    comparison:comparable?"comparable-bounded-snapshots":"unavailable-or-incomplete",
    newlyObserved:comparable?ids.filter(id=>!previous.refs.has(id)).length:null,
    noLongerObserved:comparable?[...previous.refs.keys()].filter(id=>!current.refs.has(id)).length:null,
    previouslyObserved:comparable?ids.filter(id=>previous.refs.has(id)).length:null,
  };
}
export async function collectSitemapPaths(origin, request=fetch) {
  const site = new URL(origin).origin;
  const pending = [site+"/sitemap-index.xml",site+"/sitemap.xml"];
  const seen=new Set(), paths=new Set();
  let urlsets=0;
  const get=async url=>{
    const response=await request(url,{redirect:"error",signal:AbortSignal.timeout(12000),headers:{"Accept":"application/xml,text/plain,text/xml","User-Agent":"TexasDefined-Editorial-Attraction-Review/1.0"}});
    if(!response.ok) throw Error("HTTP failure");
    const body=await response.text();
    if(body.length>12000000) throw Error("Oversized response");
    return body;
  };
  try {
    const robots=await get(site+"/robots.txt");
    for(const match of robots.matchAll(/^sitemap:\s*(\S+)/gmi)) {
      const url=new URL(match[1]);
      // RSS is a separate discovery feed, not a canonical XML URL set.
      if(url.origin===site && !/^\/(?:rss|feed)(?:[./]|$)/i.test(url.pathname)) pending.push(url.href);
    }
    while(pending.length) {
      const url=pending.shift();
      if(seen.has(url)) continue;
      if(seen.size>=32) throw Error("Too many sitemap documents");
      seen.add(url);
      const xml=await get(url);
      const index=/<sitemapindex(?:\s|>)/i.test(xml);
      if(!index&&!/<urlset(?:\s|>)/i.test(xml)) throw Error("Invalid sitemap");
      const locs=[...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m=>m[1].trim().replace(/&amp;/g,"&"));
      if(index&&!locs.length) throw Error("Empty sitemap index");
      if(!index) urlsets++;
      for(const loc of locs) {
        const next=new URL(loc);
        if(next.origin!==site) throw Error("Unexpected sitemap origin");
        if(index) pending.push(next.href);
        else if(!next.search&&!next.hash) paths.add(next.pathname);
      }
    }
    if(paths.size<10||!urlsets) throw Error("Implausible inventory");
    return {status:"complete",documentCount:seen.size,uniquePathCount:paths.size,paths:[...paths]};
  } catch {
    return {status:"unavailable-or-incomplete",documentCount:seen.size,uniquePathCount:null,paths:[]};
  }
}
