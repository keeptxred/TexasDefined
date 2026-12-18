import { readFileSync } from "node:fs";
import { createPublicKey, verify } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ORIGIN = "https://texasdefined.com";
const LEDGER = new URL("../../docs/fishing/read-fish-guide-2-acceptance-898721ec.json", import.meta.url);
const strictPath = /^\/(?:fishing|article|county)\/[a-z0-9/-]+$/;
const aliases = row => row.alias || [];
const decode = s => s.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const attribute = (tag, name) => {
  const m = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i").exec(tag);
  return m ? decode(m[2]) : null;
};
const topicNavLabels = new Set([
  "Alan Henry Reservoir guide sections",
  "Alan Henry Reservoir related authority guides",
  "More Texas Defined guides related to Garza County",
]);
const linksIn = html => [...html.matchAll(/<a\b[^>]*>/gi)].map(m => attribute(m[0],"href")).filter(Boolean);
function extract(html) {
  const clean = html.replace(/<!--[^]*?-->|<(script|style|template)\b[^>]*>[^]*?<\/\1>/gi, "");
  const tags = [...clean.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(m => m[0]);
  const main = clean.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1] ?? "";
  const navigation = [];
  const narrative = main.replace(/<footer\b[^>]*>[^]*?<\/footer>/gi,"")
    .replace(/(<nav\b[^>]*>)([^]*?)<\/nav>/gi, (_,tag,body) => {
      if (topicNavLabels.has(attribute(tag,"aria-label"))) navigation.push(...linksIn(body));
      return "";
    });
  return {
    canonical: tags.filter(t => attribute(t, "rel") === "canonical").map(t => attribute(t, "href")),
    robots: tags.filter(t => attribute(t, "name")?.toLowerCase() === "robots").map(t => attribute(t, "content")),
    crawlerRobots: tags.filter(t => /^(?:googlebot|bingbot)$/.test(attribute(t,"name")?.toLowerCase() ?? "")).map(t => attribute(t,"content")),
    hasMainHeading: /<h1\b/i.test(main),
    h1: [...clean.matchAll(/<h1\b[^>]*>([^]*?)<\/h1>/gi)].map(m => decode(m[1].replace(/<[^>]*>/g,"").trim())),
    contextual: linksIn(narrative), navigation,
    ids: new Set([...main.matchAll(/<[a-z][^>]*>/gi)].map(m => attribute(m[0],"id")).filter(Boolean)),
  };
}
const deploymentEnvironment = "texasdefined-verified-worker";
const directOrigin = "https://texasdefined-site.freddy-coppola.workers.dev";
const repository = "keeptxred/TexasDefined";
const validUuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const positiveId = value => Number.isSafeInteger(Number(value)) && Number(value)>0 && /^[1-9][0-9]*$/.test(String(value));

export async function hostedIdentity(expected, read) {
  const { sourceSha, workerVersion, runId, runAttempt, deploymentId, acceptanceSource } = expected;
  if (!/^[a-f0-9]{40}$/.test(sourceSha) || !validUuid.test(workerVersion) ||
      ![runId,runAttempt,deploymentId].every(positiveId) || !/^[a-f0-9]{40}$/.test(acceptanceSource))
    throw Error("Exact expected source SHA, Worker UUID, run/attempt and deployment ID required");
  const run = String(runId), attempt = String(runAttempt);
  const query = new URLSearchParams({sha:sourceSha,task:"verified-worker-ledger",environment:deploymentEnvironment,per_page:"100"});
  const rows = await read("/deployments?" + query);
  if (!Array.isArray(rows) || rows.length >= 100) throw Error("Hosted ledger scope unavailable or not provably unique");
  const scoped = rows.map(row=>{
    let p = row.payload;
    if (typeof p === "string") p = JSON.parse(p);
    if (!p || typeof p !== "object") throw Error("Malformed hosted deployment payload");
    return [row,p];
  }).filter(([,p])=>String(p.source_run_id)===run && String(p.source_run_attempt)===attempt);
  if (scoped.length !== 1) throw Error("Hosted deployment is missing or duplicated");
  const [row,p] = scoped[0];
  if (row.id!==Number(deploymentId) || row.sha!==sourceSha || row.ref!==sourceSha ||
      row.task!=="verified-worker-ledger" || row.environment!==deploymentEnvironment ||
      p.commit_sha!==sourceSha || p.worker_version!==workerVersion || p.source_run_id!==run ||
      p.source_run_attempt!==attempt || !Number.isFinite(Date.parse(p.verified_at)))
    throw Error("Hosted deployment identity mismatch");
  const statuses = await read("/deployments/"+deploymentId+"/statuses?per_page=1");
  const state = Array.isArray(statuses) && statuses[0];
  if (!state || state.state!=="success" || state.environment!==deploymentEnvironment ||
      state.environment_url!==directOrigin || state.description!=="Complete TexasDefined production verification passed")
    throw Error("Hosted Worker ledger does not have the exact successful status");
  const protectedStatus = await read("/commits/"+sourceSha+"/status?per_page=100");
  const contexts = protectedStatus?.statuses?.filter(x=>x.context==="texasdefined-production");
  if (protectedStatus?.sha!==sourceSha || contexts?.length!==1 || contexts[0].state!=="success")
    throw Error("Exact source lacks texasdefined-production=success");
  const action = await read("/actions/runs/"+run+"/attempts/"+attempt);
  if (action?.id!==Number(run) || action?.run_attempt!==Number(attempt) || action?.head_sha!==sourceSha ||
      action?.status!=="completed" || action?.conclusion!=="success" ||
      String(action?.path).split("@")[0]!==".github/workflows/deploy-production.yml")
    throw Error("Exact hosted protected workflow attempt did not succeed");
  return {origin:ORIGIN,sourceSha,workerVersion,runId:run,runAttempt:attempt,deploymentId:Number(deploymentId),
    acceptanceSource,provenance:"hosted-verified-worker-ledger"};
}

function githubReader(token) {
  return async path => {
    const response = await fetch("https://api.github.com/repos/"+repository+path,{
      redirect:"error",signal:AbortSignal.timeout(10000),
      headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",
        "User-Agent":"TexasDefined-Fish-Acceptance",...(token?{Authorization:"Bearer "+token}:{})},
    });
    if (!response.ok) throw Error("Hosted GitHub metadata unavailable: HTTP "+response.status);
    return response.json();
  };
}

export function signedIdentity(envelope, publicKey) {
  const { payload, signature } = envelope ?? {};
  if (typeof payload !== "string" || typeof signature !== "string") throw Error("Missing signed deployment payload");
  const key = createPublicKey(publicKey);
  if (key.asymmetricKeyType !== "ed25519" || !verify(null, Buffer.from(payload), key, Buffer.from(signature, "base64"))) throw Error("Invalid deployment signature");
  const d = JSON.parse(payload);
  if (d.origin !== ORIGIN || !/^[a-f0-9]{40}$/.test(d.sourceSha) ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(d.workerVersion) ||
      !/^[0-9]+$/.test(String(d.runId))) throw Error("Invalid deployment identity");
  return d;
}
function normalize(href) {
  try { const u = new URL(href, ORIGIN); return u.origin === ORIGIN ? u.pathname + u.hash : u.href; }
  catch { return ""; }
}
// Always sequential: one HTTP operation at a time, no retries, redirects or discovered fetches.
export async function audit({ ledger, identity, fetcher = fetch, hydrate }) {
  const pages = ledger.rows ?? [], legacy = aliases(ledger);
  const paths = [...pages, ...legacy].map(r => r.path);
  if (pages.length !== 38 || legacy.length !== 1 || new Set(paths).size !== 39 ||
      !paths.every(p => strictPath.test(p) && !p.includes("//"))) throw Error("Invalid fixed acceptance scope");
  if (identity.origin !== ORIGIN || identity.acceptanceSource !== ledger.exactSource) throw Error("Release is not attested for this acceptance ledger");
  const result = new Map(); let stop = null;
  for (const item of [...pages, ...legacy]) {
    if (stop) { result.set(item.path, { path: item.path, outcome: "not_run_after_guard", guard: stop }); continue; }
    try {
      const response = await fetcher(ORIGIN + item.path, { redirect:"manual", signal:AbortSignal.timeout(12000), headers:{ "Cache-Control":"no-cache, no-store" } });
      const worker = response.headers.get("x-texasdefined-worker-version");
      if (worker !== identity.workerVersion || response.status >= 500 || response.status === 429) {
        stop = worker !== identity.workerVersion ? "worker_identity_mismatch" : "site_unhealthy_" + response.status;
        result.set(item.path, { path:item.path, http:response.status, worker, outcome:"guard_stopped", guard:stop });
        await response.body?.cancel(); continue;
      }
      if (item.target) {
        const exact = response.headers.get("location");
        result.set(item.path, {path:item.path,http:response.status,location:exact,outcome:response.status===301 && exact && new URL(exact,ORIGIN).href===ORIGIN+item.target ? "pass" : "fail"});
        await response.body?.cancel(); continue;
      }
      const doc = extract(await response.text());
      const robotsHeader = response.headers.get("x-robots-tag") ?? "";
      const blocksIndex = value => /(?:^|[\s,:;])(?:noindex|none)(?=$|[\s,;])/i.test(value ?? "");
      const indexable = doc.robots.length === 1 && /(?:^|[, ]+)index(?:$|[, ]+)/i.test(doc.robots[0] ?? "") && ![...doc.robots,...doc.crawlerRobots,robotsHeader].some(blocksIndex);
      const contentType = response.headers.get("content-type") ?? "";
      const basic = response.status===200 && /^text\/html(?:;|$)/i.test(contentType) && doc.hasMainHeading && doc.canonical.length===1 && doc.canonical[0]===ORIGIN+item.path && doc.h1.length===1 && Boolean(doc.h1[0]) && indexable;
      const contextual = new Set(doc.contextual.map(normalize));
      const navigation = new Set(doc.navigation.map(normalize));
      result.set(item.path,{path:item.path,http:response.status,worker,contentType,canonical:doc.canonical,robots:doc.robots,crawlerRobots:doc.crawlerRobots,robotsHeader,h1:doc.h1,outcome:basic?"pass":"fail",contextual,navigation,ids:doc.ids,a11yBrowser:{status:"not_run"}});
    } catch (error) {
      stop = "request_or_response_error";
      result.set(item.path,{path:item.path,outcome:"guard_stopped",guard:stop,detail:String(error)});
    }
  }
  function classify(source, raw) {
    if (!source?.contextual) return "source_not_checked";
    const expected = normalize(raw);
    const internal = expected.startsWith("/");
    const [path, expectedId] = internal ? expected.split("#",2) : [expected];
    let unresolved = null;
    for (const [links, label] of [[source.contextual,"observed_in_main"],[source.navigation,"observed_in_topic_navigation"]]) {
      for (const link of links) {
        const [actualPath, id] = internal ? link.split("#",2) : [link];
        if (path !== actualPath || (expectedId && id !== expectedId)) continue;
        if (!id) return label;
        let decoded;
        try { decoded = decodeURIComponent(id); } catch { unresolved ||= "not_observed_fragment_missing"; continue; }
        const ids = result.get(path)?.ids;
        if (ids?.has(decoded)) return label;
        unresolved ||= ids ? "not_observed_fragment_missing" : "fragment_target_not_checked";
      }
    }
    return unresolved ?? "not_observed_in_main";
  }
  for (const r of pages) {
    const entry = result.get(r.path);
    if (entry.contextual) entry.outbound = Object.fromEntries(r.outbound.map(raw => [raw,classify(entry,raw)]));
    entry.inbound = Object.fromEntries(r.inbound.map(from => [from,classify(result.get(from.split("#")[0]),r.path)]));
  }
  // Optional adapter is called sequentially only for already verified paths. It must run
  // loopback, with third-party network blocked, and return check evidence, never a WCAG grade.
  for (const r of pages) {
    const entry = result.get(r.path);
    if (entry.outcome !== "pass") continue;
    if (!hydrate || stop) { entry.a11yBrowser={status:stop?"not_run_after_guard":"unavailable_no_browser_adapter"}; continue; }
    try { entry.a11yBrowser={status:"observed", evidence:await hydrate(r.path)}; }
    catch (error) { entry.a11yBrowser={status:"not_verified", detail:String(error)}; }
  }
  return {identity,stopped:stop,coverage:"SSR technical checks only; contextual non-observations need review, not automatic editorial failures. No GSC data or grade.",rows:[...result.values()].map(({contextual,navigation,ids,...r})=>r)};
}

export async function loopbackBrowser({ chromium, base, allowedPaths, executablePath }) {
  const u = new URL(base);
  if (u.protocol !== "http:" || u.hostname !== "127.0.0.1" || !u.port || u.username || u.password || u.pathname !== "/" || u.search || u.hash)
    throw Error("Browser evidence requires a local IPv4 loopback preview");
  const origin = u.origin, allowed = new Set(allowedPaths);
  const browser = await chromium.launch({headless:true,executablePath});
  return {
    close:()=>browser.close(),
    async hydrate(path) {
      if (!allowed.has(path)) throw Error("Unlisted browser path");
      const ctx = await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
      let assetCount = 0;
      try {
        await ctx.route("**/*", route => {
          const req = route.request(), url = new URL(req.url());
          if (req.method() !== "GET" || url.origin !== origin) return route.abort();
          if (req.resourceType() === "document") return url.pathname === path && !url.search ? route.continue() : route.abort();
          if (++assetCount > 80 || !/^\/assets\//.test(url.pathname) || !["script","stylesheet","font"].includes(req.resourceType())) return route.abort();
          return route.continue();
        });
        const page = await ctx.newPage(), errors = [];
        page.on("pageerror", error => errors.push(String(error)));
        const response = await page.goto(origin+path,{waitUntil:"load",timeout:12000});
        const heading = page.locator("main h1");
        if (response?.status()!==200 || await heading.count()!==1 || !await heading.isVisible()) throw Error("Local browser landmark/heading failed");
        await page.keyboard.press("Tab");
        return {scope:"loopback compiled preview; images and data/third-party requests blocked; not a WCAG conformance check or proof of hydration",viewport:390,
          heading:await heading.innerText(),keyboardFocus:await page.evaluate(()=>document.activeElement?.tagName ?? null),
          horizontalOverflow:await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),pageErrors:errors};
      } finally { await ctx.close(); }
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , receipt] = process.argv;
  if (!receipt) throw Error("Usage: node audit-read-fish-guide-2-release.mjs EXPECTED_HOSTED_IDENTITY.json");
  const expected = JSON.parse(readFileSync(receipt,"utf8"));
  const identity = await hostedIdentity(expected,githubReader(process.env.GITHUB_TOKEN));
  const ledger = JSON.parse(readFileSync(LEDGER,"utf8"));
  let browser;
  try {
    if (process.env.FISH_ACCEPTANCE_LOOPBACK && process.env.PLAYWRIGHT_CORE_PATH) {
      const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH);
      browser = await loopbackBrowser({chromium,base:process.env.FISH_ACCEPTANCE_LOOPBACK,allowedPaths:ledger.rows.map(r=>r.path),executablePath:process.env.CHROME_BIN});
    }
  } catch (error) { console.error("Optional local browser unavailable:",String(error)); }
  let outcome;
  try { outcome = await audit({ledger,identity,hydrate:browser?.hydrate}); }
  finally { await browser?.close(); }
  console.log(JSON.stringify(outcome,null,2));
  if (outcome.rows.some(r=>r.outcome!=="pass")) process.exitCode=1;
}
