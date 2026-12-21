import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Scope against the signed ordinary release plan, never HEAD^: a release
// can include several merged commits since the previous production baseline.
const relevant = new Set([
  "src/data/major-event-expanded-authority-tranche25.server.ts",
  "src/data/major-event-expanded-authority-tranche52.server.ts",
  "src/data/major-event-schema-enrichment-batch6.server.ts",
  "src/data/major-event-schema-enrichment-batch27.server.ts",
  "src/data/major-event-schema-enrichment-batch32.server.ts",
  "src/routes/events.mardi-gras.lazy.tsx",
  "src/routes/event.$slug.tsx",
  "src/routes/event.$slug.lazy.tsx",
  "src/data/events/mardi-gras-new-festivals-2027.server.ts",
  "src/data/events/mardi-gras-companion-events-2027.server.ts",
  "scripts/events/check-mardi-gras-official-sources.mjs",
  "scripts/events/parse-mardi-gras-official-facts.mjs",
  "scripts/events/sync-mardi-gras-protected-2027.mjs",
  "src/data/events/mardi-gras-verified-source-updates.json",
  "src/data/events/mardi-gras-auto-published.server.ts",
  "src/data/major-event-page.server.ts",
  "scripts/ci/verify-authority-canonical-freshness.mjs",
  "scripts/ci/verify-mardi-gras-browser.mjs",
  ".github/workflows/mardi-gras-production-browser.yml",
  "scripts/ci/scope-mardi-gras-acceptance.mjs",
  "scripts/ci/scope-mardi-gras-acceptance.test.mjs"
]);
const sha = value => typeof value === "string" && /^[a-f0-9]{40}$/i.test(value);

export function shouldRunMardiGrasAcceptance(plan, deployedSha, eventName) {
  if (eventName !== "workflow_run") return true;
  if (!plan || !sha(deployedSha) || plan.head !== deployedSha || !sha(plan.baseline)
      || typeof plan.shared !== "boolean" || typeof plan.groups?.events !== "boolean"
      || !Array.isArray(plan.changedFiles) || !plan.changedFiles.length
      || !plan.changedFiles.every(path => typeof path === "string" && path.length > 0)) return true;
  return plan.shared || plan.groups.events || plan.changedFiles.some(path => relevant.has(path));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let plan;
  try { plan = JSON.parse(readFileSync(process.argv[2], "utf8")); }
  catch { /* Missing release evidence cannot authorize a skip. */ }
  const run = shouldRunMardiGrasAcceptance(plan, process.env.DEPLOYED_SHA, process.env.GITHUB_EVENT_NAME);
  appendFileSync(process.env.GITHUB_OUTPUT, "changed=" + (run ? "yes" : "no") + "\n");
  console.log(run ? "Mardi Gras release acceptance retained." : "Exact release plan confirms unrelated non-shared release; no Mardi Gras browser check.");
}
