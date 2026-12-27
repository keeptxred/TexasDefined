/**
 * Wait for a protected deploy that includes this fishing-access change.
 * A prior deploy can be superseded before release. Accept SUCCESS on current
 * main or its successful protected ancestor after proving source ancestry.
 * Real Chrome checks the ordinary public URL after this gate.
 */
import { compareIncludesSource, protectedProductionState, shouldScanProtectedAncestor } from "./fishing-access-deployment-source.mjs";
import { resolveFishingWorkerReceipt } from "./fishing-worker-witness.mjs";
import { appendFileSync } from "node:fs";

const sha = process.env.PRODUCTION_COMMIT_SHA || process.env.GITHUB_SHA;
const repository = process.env.GITHUB_REPOSITORY;
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!/^[a-f0-9]{40}$/i.test(sha || "") || !/^[^/]+\/[^/]+$/.test(repository || "") || !token) {
  console.error("Missing source SHA, repository or authenticated Actions token.");
  process.exit(2);
}
const origin = "https://api.github.com/repos/" + repository;
const headers = {
  Authorization: "Bearer " + token,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};
async function github(path) {
  const response = await fetch(origin + path, { headers, signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error("GitHub " + path + " HTTP " + response.status + ": " + (await response.text()).slice(0, 300));
  return response.json();
}
let last = "missing";
let previousMain = "";
let ancestry = false;
let lastAncestorScan = 0;
// A busy main can advance through protected merges while its latest deployment
// is still queued. An already-successful protected ancestor that includes the
// source is eligible for the downstream *release-pinned* Chrome checks. Those
// checks must still prove the live Worker/source identity and fail closed.
async function findSuccessfulProtectedAncestor(main, source) {
  const commits = await github("/commits?sha=" + main + "&per_page=100");
  for (const commit of commits) {
    const candidate = commit.sha;
    if (candidate === source || compareIncludesSource(await github("/compare/" + source + "..." + candidate))) {
      const commitStatus = await github("/commits/" + candidate + "/status");
      const state = protectedProductionState(commitStatus);
      if (state === "success") return {candidate,commitStatus};
    } else {
      // First commit older than the source: no older ancestor can include it.
      break;
    }
  }
  return null;
}
async function bindRelease(main,candidate,commitStatus,expectedCall=null){
  const receipt=await resolveFishingWorkerReceipt(repository,candidate,commitStatus,github,expectedCall);
  if(expectedCall&&(receipt.sourceSha!==expectedCall.sha||receipt.deployRun!==expectedCall.run||receipt.deployAttempt!==expectedCall.attempt))throw new Error("Reused fishing caller does not match exact signed ordinary identity.");
  const confirmedMain=(await github("/branches/main")).commit?.sha;
  if(confirmedMain!==main)throw new Error("Main changed during exact Worker receipt binding; refuse stale browser evidence.");
  if(!process.env.GITHUB_ENV)throw new Error("Missing runner environment for signed fishing receipt.");
  const witness={requestedSourceSha:sha,acceptanceMainSha:main,...receipt};
  appendFileSync(process.env.GITHUB_ENV,"FISHING_WORKER_RECEIPT="+JSON.stringify(witness)+"\n");
  console.log("Exact fishing Worker witness "+JSON.stringify(witness));
}
// An ordinary workflow call starts only after its deploy job succeeds. Do not
// compete with the deployment or wait for a newer source in this mode.
const calledSource=process.env.FISHING_PROTECTED_CALL_SHA;
if(process.env.GITHUB_EVENT_NAME==='push'&&!calledSource)throw new Error("Missing exact reusable ordinary fishing caller source.");
if(calledSource){
  const run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
  if(repository!=="keeptxred/TexasDefined"||calledSource!==sha||calledSource!==process.env.GITHUB_SHA||process.env.GITHUB_REF!=="refs/heads/main"||!["push","workflow_dispatch"].includes(process.env.GITHUB_EVENT_NAME)||!(/^[1-9][0-9]*$/.test(run||""))||!(/^[1-9][0-9]*$/.test(attempt||"")))throw new Error("Invalid reusable ordinary fishing caller identity.");
  const current=(await github("/branches/main")).commit?.sha;
  if(current!==calledSource)throw new Error("Main superseded this exact ordinary fishing caller; no stale browser check.");
  const status=await github("/commits/"+calledSource+"/status");
  if(protectedProductionState(status)!=="success")throw new Error("Ordinary caller has no successful protected production status.");
  await bindRelease(current,calledSource,status,{sha:calledSource,run,attempt});
  console.log("Exact signed ordinary fishing caller accepted: "+calledSource);
  process.exit(0);
}
const maxAttempts = 144; // 24 minutes of bounded serial deployment queue time.
for (let attempt = 1; attempt <= maxAttempts; attempt++) {
  const main = (await github("/branches/main")).commit?.sha;
  if (!/^[a-f0-9]{40}$/i.test(main || "")) throw new Error("Could not resolve protected main SHA");
  if (main !== previousMain) {
    ancestry = main === sha || compareIncludesSource(await github("/compare/" + sha + "..." + main));
    if (!ancestry) {
      console.error("Main " + main + " is not a descendant of fishing source " + sha + "; refusing verification.");
      process.exit(1);
    }
    previousMain = main;
  }
  const commitStatus = await github("/commits/" + main + "/status");
  const state = protectedProductionState(commitStatus);
  last = main + ":" + state;
  console.log("Fishing access protected production " + attempt + "/" + maxAttempts + ": source=" + sha + " main=" + last);
  if (state === "success") {
    await bindRelease(main,main,commitStatus);
    console.log("Protected production descendant accepted: source=" + sha + ", deployed=" + main);
    process.exit(0);
  } else if (state === "pending" || state === "missing") {
    // Do not strand a source-specific browser gate behind unrelated newer
    // merges. Require an actual successful protected descendant, never a
    // pending/failed status; downstream Chrome independently pins live release.
    const scanAncestor = shouldScanProtectedAncestor(attempt, lastAncestorScan, maxAttempts);
    const deployed = scanAncestor ? await findSuccessfulProtectedAncestor(main, sha) : null;
    if (scanAncestor) lastAncestorScan = attempt;
    if (deployed) {
      await bindRelease(main,deployed.candidate,deployed.commitStatus);
      console.log("Protected successful deployed ancestor accepted for release-pinned Chrome: source=" + sha + ", protected=" + deployed.candidate + ", main=" + main);
      process.exit(0);
    }
  } else if (state === "failure" || state === "error") {
    console.error("The current main " + main + " failed protected production; do not mask deployment failure.");
    process.exit(1);
  }
  if (attempt < maxAttempts) await new Promise(resolve => setTimeout(resolve, 10000));
}
console.error("No successful protected descendant deployment after " + maxAttempts + " attempts: " + last);
process.exit(1);
