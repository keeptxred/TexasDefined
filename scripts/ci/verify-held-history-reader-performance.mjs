import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const read = path => readFileSync(new URL("../../"+path, import.meta.url), "utf8");
const strip = source => stripTypeScriptTypes(source,{mode:"strip"});
const route=read("src/routes/article.$slug.tsx");
const graph=read("src/data/knowledge-graph/index.ts");
const rel=read("src/data/knowledge-graph/relationships.ts");
const colors=read("src/styles.css");
const part=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i+1); assert.ok(i>=0&&j>i,a);return s.slice(i,j); };
const articleHelpers = part(route,"function articleText(","\nfunction wordCount");
const { articleText,articleEntityAppearsInText,articleAutoLinkGraph,isHeldHistoryReader } = new Function(strip(articleHelpers)+"\nreturn {articleText,articleEntityAppearsInText,articleAutoLinkGraph,isHeldHistoryReader};")();
const applySource=part(graph,"function applyCountyGeography(","\nfunction applyCountyGovernment");
const apply=new Function("countyProfileDescription",strip(applySource)+"\nreturn applyCountyGeography")((name)=>name+" verified profile");
const countySource=part(graph,"  const countyEntries = graph.filter(","\n  const enrichedById");
assert.ok(countySource.includes("const countyEntries = graph.filter((entity) => entity.kind === 'county')"));
assert.ok(countySource.includes("Promise.all(countyEntries.map(enrichCountyGeographyEntity))"));
assert.ok(countySource.includes("countyEntries.filter(countyPresentationFilter).map(enrichCountyGeographyEntity)"));
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const selectCounties=new AsyncFunction("graph","countyPresentationFilter","presentation","enrichCountyGeographyEntity",strip(countySource)+"\nreturn enrichedCounties");
const selectedCounties = (records, predicate, presentation="full") => selectCounties(records,predicate,presentation,async e=>e);
const relSubset=part(rel,"const DESTINATION_MIRROR_SLUGS","\nexport function rankRelatedEntities")+part(rel,"export function canonicalEntityPath(","\nconst NON_SPECIFIC_OFFICIAL_URLS");
const canonicalEntityPath=new Function(strip(relSubset).replace("export function canonicalEntityPath","function canonicalEntityPath")+"\nreturn canonicalEntityPath")();
const moduleFor= async(path,extra)=>import("data:text/javascript;base64,"+Buffer.from(strip(read(path))+"\n"+extra).toString("base64"));
const bowie=await moduleFor("src/data/bowie-remote-editorial-correction.ts","export {edits,legacySources};");
const audie=await moduleFor("src/data/audie-murphy-remote-editorial-correction.ts","export {before,legacySources};");
const links=await moduleFor("src/data/remote-evergreen-internal-links.ts","");
const bslug="james-bowie-texas-alamo-life-legend",aslug="audie-murphy-texas-war-hero-actor";
const sourceBlocks = list=>[{type:"heading",text:"Sources and further reading"},{type:"list",items:list}];
const articles=[
  {slug:bslug,title:"James Bowie",dek:"Texas history",body:bowie.applyReviewedBowieRemoteCorrection(bslug,[...bowie.edits.map(([text])=>({type:"paragraph",text})),...sourceBlocks(bowie.legacySources)])},
  audie.applyReviewedAudieRemoteCorrection({slug:aslug,brandId:"texasdefined",title:"Audie Murphy",dek:"Texas history",readingMinutes:5,body:[{type:"paragraph",text:audie.before},...sourceBlocks(audie.legacySources)]}),
];
const entities=[
  ["county","hunt","Hunt County",["Hunt"]],["county","collin","Collin County",["Collin"]],
  ["county","bexar","Bexar County",["Béxar"]],["county","san-saba","San Saba County",["San Sabá"]],
  ["county","dallas","Dallas County",["Dallas"]],["county","el-paso","El Paso County",["El Paso"]],
  ["city","greenville","Greenville",[]],["city","san-antonio","San Antonio",[]],
  ["historic-site","the-alamo","The Alamo",["Alamo"]],["museum","audie-murphy-american-cotton-museum","Audie Murphy/American Cotton Museum",[]],
  ["county","punct","A+B County",["A+B City"]]
].map(([kind,slug,name,aliases])=>({kind,slug,name,aliases,id:kind+":"+slug,tags:[],coordinates:{latitude:0,longitude:0},relationships:[]}));
const full=(records)=>records.map(e=>e.kind==="county"?apply(e,{latitude:31,longitude:-98},true):e);
const baseline=(article,records)=>{
  const text=articleText(article);
  return records.filter(e=>[e.name,...e.aliases].some(raw=>{
    const label=raw.trim();if(label.length<4)return false;
    const escaped=label.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    return new RegExp(`(^|\\W)${escaped}(?=$|\\W)`,"i").test(text);
  }));
};
const projection=records=>records.map(e=>({id:e.id,href:canonicalEntityPath(e),name:e.name,kind:e.kind}));
for(const article of [...articles,{slug:bslug,title:"A+B City, Dallaswood",dek:"",body:[]}]){
  const text=articleText(article), selected=await selectedCounties(entities,e=>articleEntityAppearsInText(e,text));
  const selectedIds=new Set(selected.map(e=>e.id));
  const narrowed=entities.map(e=>selectedIds.has(e.id)?apply(e,{latitude:31,longitude:-98},true):e);
  const previous=baseline(article,full(entities)), next=articleAutoLinkGraph(article,narrowed);
  assert.deepEqual(next,previous,"matched body/link input parity "+article.slug);
  assert.deepEqual(projection(next),projection(previous),"schema/canonical identity parity");
  assert.ok(selected.length<(await selectedCounties(entities)).length);
  assert.ok(next.length>0);
}
assert.equal((await selectedCounties(entities)).length,7,"legacy full caller includes every county");
assert.equal((await selectedCounties(entities,()=>false)).length,0);
assert.equal((await selectedCounties(entities,()=>{throw Error("identity-only must not enrich");},"identity-only")).length,0);
assert.equal(articleEntityAppearsInText(entities[4],"Dallaswood"),false);
assert.equal(articleEntityAppearsInText(entities.at(-1),"A+B City"),true);
assert.ok(isHeldHistoryReader(bslug)&&isHeldHistoryReader(aslug)&&!isHeldHistoryReader("davy-crockett-texas-alamo-legend"));
assert.ok(route.includes('if (!isHeldHistoryReader(article.slug)) return loadTexasKnowledgeGraph();'));
assert.ok(route.includes('return loadTexasKnowledgeGraph({}, "full", (entity) => articleEntityAppearsInText(entity, text));'));
assert.ok(route.includes('const graph = articleAutoLinkGraph(article, completeGraph);'));
assert.ok(route.includes('getDestinationsBySlugs({ data: { slugs: article.relatedDestinations.slice(0, 8) } })'));
assert.ok(route.includes('related, destinations, graph, imageRights'));
assert.ok(route.includes('heldHistoryHeroEvidenceFor(article.slug, article.hero.src)?.rights'));
assert.ok(route.includes('fetchPriority="high"'));
const titlePanel=part(route,'{isHeldHistoryReader(article.slug) ? (','        ) : <>');
assert.ok(titlePanel.includes('data-held-history-opaque-title="true"'));
assert.ok(titlePanel.includes('bg-ink')&&titlePanel.includes('text-ink-foreground')&&!titlePanel.includes('opacity-')&&!titlePanel.includes('text-ink-foreground/'));
assert.equal((titlePanel.match(/<h1\b/g)||[]).length,1);
assert.ok(titlePanel.includes('{articleDisplayTitle}')&&titlePanel.includes('{article.dek}'));
const rgb=(L,C,h)=>{const x=C*Math.cos(h*Math.PI/180), y=C*Math.sin(h*Math.PI/180), l=(L+.3963377774*x+.2158037573*y)**3,m=(L-.1055613458*x-.0638541728*y)**3,s=(L-.0894841775*x-1.291485548*y)**3;
return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(0,Math.min(1,v)));};
const lum=a=>a[0]*.2126+a[1]*.7152+a[2]*.0722;
const color = (key)=>[...colors.matchAll(new RegExp("--"+key+": oklch\\(([^)]+)\\);","g"))].map(m=>m[1].split(/\s+/).map(Number));
const bg=color("ink"),fg=color("ink-foreground");assert.equal(bg.length,2);assert.equal(fg.length,2);
for(let i=0;i<2;i++)assert.ok((lum(rgb(...fg[i]))+.05)/(lum(rgb(...bg[i]))+.05)>7,"solid title contrast token ratio");
assert.ok(articles[0].body.some(b=>b.text==="Read the evidence: two letters, eleven days apart"));
assert.ok(articles[1].body.some(b=>b.text==="A North Texas research and museum trail"));
for(const [a,b] of [[bslug,"davy-crockett-texas-alamo-legend"],[bslug,"william-barret-travis-alamo-commander"],[bslug,"juan-seguin-tejano-texas-revolution"],[aslug,"chester-nimitz-texas-fleet-admiral"],[aslug,"chris-kyle-texas-navy-seal-life-legacy"]]){
  assert.ok(links.remoteEvergreenInternalLinks[a]?.some(l=>l.href==="/article/"+b),a+" outward "+b);
  assert.ok(links.remoteEvergreenInternalLinks[b]?.some(l=>l.href==="/article/"+a),b+" inward "+a);
}
console.log("Held reader local graph/links/schema parity against real correction fixtures, exact scoped graph filtering, opaque title contrast tokens passed. Synthetic fixture only; signed four-case live performance and accessibility still required.");
