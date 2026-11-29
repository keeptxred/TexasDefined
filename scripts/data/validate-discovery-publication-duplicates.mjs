import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const read = p => readFileSync(p, "utf8");
const ledger = JSON.parse(read("ops/editorial/discovery-duplicate-review-ledger.json"));
const supplier = JSON.parse(read("ops/editorial/viator-new-destination-approval-ledger.json"));
const pathPattern = /^\/(?:destination|article|event|experience|events|explore)\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const requiredChecks = ["repositoryCatalog","remoteCatalog","articleAndLodgingInventory","redirectHistory","productionRoutes","productionSitemaps","intentOverlap"];
const dateOk = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v+"T12:00:00Z")) && new Date(v+"T12:00:00Z").toISOString().slice(0,10)===v;
function evidenceOk(s) {
  try { const u = new URL(s); return u.protocol==="https:" && u.hostname==="github.com" && u.pathname.startsWith("/keeptxred/TexasDefined/") && (u.pathname.includes("/actions/runs/") || /^#issuecomment-\d+$/.test(u.hash)); } catch { return false; }
}
function cleared(row) {
  return Boolean(row && ["new-canonical","reuse-existing"].includes(row.decision) && dateOk(row.checkedAt) &&
    evidenceOk(row.evidenceUrl) && typeof row.reason==="string" && row.reason.trim().length>=40 &&
    requiredChecks.every(k => row.checks?.[k] === "reviewed") &&
    Array.isArray(row.aliases) && row.aliases.every(p=>pathPattern.test(p)&&p!==row.canonicalPath) &&
    Array.isArray(row.overlapResolutions) && row.overlapResolutions.every(r=>typeof r.existingPathOrDraft==="string"&&r.existingPathOrDraft.length>0&&["consolidate","distinct-intent","redirect","reuse-existing"].includes(r.action)&&typeof r.reason==="string"&&r.reason.trim().length>=20));
}
function validateLedger(l) {
  assert.equal(l.schema,1);
  assert.ok(Array.isArray(l.reviews) && Array.isArray(l.suppressedDrafts));
  const keys=new Set(), paths=new Set();
  for(const row of l.reviews) {
    assert.ok(typeof row.entityKey==="string" && row.entityKey && !keys.has(row.entityKey),"Duplicate entity review key");
    assert.ok(pathPattern.test(row.canonicalPath) && !paths.has(row.canonicalPath),"Duplicate or invalid canonical review path: "+row.canonicalPath);
    keys.add(row.entityKey);paths.add(row.canonicalPath);
    assert.ok(["hold","new-canonical","reuse-existing"].includes(row.decision),"Invalid duplicate decision");
    if(row.decision!=="hold") assert.ok(cleared(row),"Unresolved duplicate review: "+row.canonicalPath);
  }
  const aliasOwners=new Map();
  for(const row of l.reviews) if(cleared(row)) for(const alias of row.aliases){
    assert.ok(!paths.has(alias)&&!aliasOwners.has(alias),"Alias collision: "+alias);
    aliasOwners.set(alias,row.canonicalPath);
  }
}
function requireClear(path, rows=ledger.reviews) {
  const row=rows.find(r=>r.canonicalPath===path);
  assert.ok(cleared(row),"Publication blocked: no completed entity/intent duplicate review for "+path);
  return row;
}
validateLedger(ledger);
const baseline = new Set(ledger.existingReviewedAttractionSlugs);
assert.deepEqual([...baseline].sort(),["fort-worth-water-gardens","houston-botanic-garden","mount-bonnell","san-antonio-japanese-tea-garden"],"Do not grandfather future guides");
const reviewed = ["src/data/reviewed-attraction-authorities.ts","src/data/mount-bonnell-authority.ts",...readdirSync("src/data").filter(n=>/^owner-reviewed-.*-authorit(?:y|ies)\.ts$/.test(n)).map(n=>"src/data/"+n)];
const seen=new Set();
for(const file of reviewed) for(const m of read(file).matchAll(/^\s*"?slug"?\s*:\s*"([a-z0-9-]+)"/gm)){
  const slug=m[1];assert.ok(!seen.has(slug),"Duplicate reviewed attraction slug: "+slug);seen.add(slug);
  if(!baseline.has(slug)) assert.equal(requireClear("/destination/"+slug).decision,"new-canonical","Reuse decision cannot create a new record");
}
for(const slug of Object.keys(supplier.approvedNew||{})){
  assert.equal(requireClear("/destination/"+slug).decision,"new-canonical","New supplier guide must have a new-canonical duplicate decision");
}
for(const d of ledger.suppressedDrafts){
  assert.ok(pathPattern.test(d.canonicalPath)&&ledger.reviews.some(r=>r.canonicalPath===d.canonicalPath),"Suppressed draft must have a canonical review");
  const draft=read("ops/editorial/texas-themed-content-backlog/drafts/"+d.slug+".md");
  assert.match(draft,/^publish_approved: no$/m,"Overlapping draft cannot be independently approved");
  const files=readdirSync("ops/editorial/texas-themed-content-backlog").filter(n=>n.endsWith(".csv"));
  const rows=files.flatMap(n=>read("ops/editorial/texas-themed-content-backlog/"+n).split(/\r?\n/).filter(l=>l.startsWith(d.id+",")));
  assert.equal(rows.length,1,"Missing or duplicate suppressed backlog item");
  assert.match(rows[0],/,no$/,"Overlapping backlog item cannot publish independently");
}
if(process.argv.includes("--self-test")){
  const good={entityKey:"test",canonicalPath:"/destination/example",decision:"new-canonical",checkedAt:"2026-11-29",evidenceUrl:"https://github.com/keeptxred/TexasDefined/actions/runs/1",reason:"Reviewed entity and all competing intents before publication.",checks:Object.fromEntries(requiredChecks.map(k=>[k,"reviewed"])),aliases:["/destination/old-example"],overlapResolutions:[]};
  assert.equal(cleared(good),true);
  assert.equal(cleared({...good,decision:"hold"}),false);
  assert.equal(cleared({...good,checks:{...good.checks,remoteCatalog:"unavailable"}}),false);
  assert.throws(()=>requireClear("/destination/example",[]),/Publication blocked/);
  assert.throws(()=>validateLedger({schema:1,reviews:[good,{...good,entityKey:"other"}],suppressedDrafts:[]}),/Duplicate or invalid canonical/);
  assert.throws(()=>validateLedger({schema:1,reviews:[good,{...good,entityKey:"other",canonicalPath:"/destination/other"}],suppressedDrafts:[]}),/Alias collision/);
  assert.equal(cleared({...good,checkedAt:"2026-02-30"}),false);
}
console.log("Discovery publication duplicate review gate passed: "+ledger.reviews.length+" reviewed candidates; "+ledger.reviews.filter(cleared).length+" cleared; "+ledger.suppressedDrafts.length+" overlapping drafts held.");
