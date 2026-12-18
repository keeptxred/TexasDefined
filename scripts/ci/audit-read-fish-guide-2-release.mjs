import { readFileSync } from "node:fs";
import { createPublicKey, verify } from "node:crypto";
import { pathToFileURL } from "node:url";

const ORIGIN = "https://texasdefined.com";
const LEDGER = new URL("../../docs/fishing/read-fish-guide-2-acceptance-898721ec.json", import.meta.url);
const strictPath = /^\/(?:fishing|article|county)\/[a-z0-9/-]+$/;
const aliases = row => row.alias || [];
const decode = s => s.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const attribute = (tag, name) => {
  const m = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i").exec(tag);
  return m ? decode(m[2]) : null;
};
function extract(html) {
  const clean = html.replace(/<!--[^]*?-->|<(script|style|template)\b[^>]*>[^]*?<\/\1>/gi, "");
  const tags = [...clean.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(m => m[0]);
  const main = clean.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1] ?? "";
  return {
    canonical: tags.filter(t => attribute(t, "rel") === "canonical").map(t => attribute(t, "href")),
    robots: tags.filter(t => attribute(t, "name")?.toLowerCase() === "robots").map(t => attribute(t, "content")),
    h1: [...clean.matchAll(/<h1\b[^>]*>([^]*?)<\/h1>/gi)].map(m => decode(m[1].replace(/<[^>]*>/g,"").trim())),
    contextual: [...main.matchAll(/<a\b[^>]*>/gi)].map(m => attribute(m[0],"href")).filter(Boolean),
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
      const indexable = doc.robots.length === 1 && /(?:^|[, ]+)index(?:$|[, ]+)/i.test(doc.robots[0] ?? "") && !/noindex/i.test(doc.robots[0] ?? "") && !/noindex/i.test(response.headers.get("x-robots-tag") ?? "");
      const basic = response.status===200 && doc.canonical.length===1 && doc.canonical[0]===ORIGIN+item.path && doc.h1.length===1 && Boolean(doc.h1[0]) && indexable;
      const contextual = new Set(doc.contextual.map(normalize));
      const outbound = Object.fromEntries(item.outbound.map(raw => [raw,contextual.has(normalize(raw)) ? "observed_in_main" : "not_observed_in_main"]));
      result.set(item.path,{path:item.path,http:response.status,worker,canonical:doc.canonical,robots:doc.robots,h1:doc.h1,outcome:basic?"pass":"fail",outbound,contextual,a11yBrowser:{status:"not_run"}});
    } catch (error) {
      stop = "request_or_response_error";
      result.set(item.path,{path:item.path,outcome:"guard_stopped",guard:stop,detail:String(error)});
    }
  }
  for (const r of pages) {
    const entry = result.get(r.path);
    entry.inbound = Object.fromEntries(r.inbound.map(from => {
      const context = result.get(from.split("#")[0])?.contextual;
      return [from, context ? (context.has(r.path) ? "observed_in_main" : "not_observed_in_main") : "source_not_checked"];
    }));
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
  return {identity,stopped:stop,coverage:"SSR technical checks only; contextual non-observations need review, not automatic editorial failures. No GSC data or grade.",rows:[...result.values()].map(({contextual,...r})=>r)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , receipt, key] = process.argv;
  if (!receipt || !key) throw Error("Usage: node audit-read-fish-guide-2-release.mjs SIGNED_RECEIPT.json TRUSTED_ED25519_PUBLIC_KEY.pem");
  const identity = signedIdentity(JSON.parse(readFileSync(receipt,"utf8")),readFileSync(key,"utf8"));
  const outcome = await audit({ledger:JSON.parse(readFileSync(LEDGER,"utf8")),identity});
  console.log(JSON.stringify(outcome,null,2));
  if (outcome.rows.some(r=>r.outcome!=="pass")) process.exitCode=1;
}
