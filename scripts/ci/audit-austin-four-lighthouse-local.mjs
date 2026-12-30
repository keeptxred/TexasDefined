#!/usr/bin/env node
// Independent, key-free Lighthouse lab audit, run with pinned Chrome tooling
// on GitHub Actions. Synthetic measurements are NOT Chrome user field data.
import { mkdir,readFile,writeFile,copyFile,mkdtemp,lstat,rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { PAGES,STRATEGIES,isSameCanonical } from "./austin-four-guide-roster.mjs";
const execFileAsync=promisify(execFile);
const ORIGIN="https://texasdefined.com";
const DIR=".artifacts/austin-four-lighthouse";
const CLI="/tmp/texasdefined-austin-four-lighthouse/node_modules/lighthouse/cli/index.js";
const LIGHTHOUSE_VERSION="13.6.0";

const MAX_EVENTS=350_000, MAX_TASKS=24, MAX_DETAIL=4, MAX_MS=180_000;
const boundedMs=n=>Number.isFinite(n)&&n>=0&&n<=MAX_MS?Math.round(n*10)/10:null;
const boundedInt=n=>Number.isSafeInteger(n)&&n>=0&&n<=10_000_000?n:null;
const SAME_ORIGIN="https://texasdefined.com";
const SAFE_SCRIPTS=new Set(["/expedia-travel.js","/stay-affiliate-options.js","/stay-nearby-context-images.js","/city-experience-affiliate.js","/texas-brand-locator.js"]);
function scriptIdentity(input){
  if(typeof input!=="string"||input.length>512)return {source:"unclassified"};
  let u;try{u=new URL(input);}catch{return {source:"unclassified"};}
  if(u.protocol!=="https:"||u.username||u.password)return {source:"unclassified"};
  if(u.origin===SAME_ORIGIN){
    if(u.pathname.startsWith("/cdn-cgi/challenge-platform/"))return {source:"cloudflare-challenge"};
    const main=/^\/assets\/(main-[A-Za-z0-9_-]{8})\.js$/.exec(u.pathname);
    if(main&&!u.search&&!u.hash)return {source:"first-party-main",asset:main[1]+".js"};
    if(SAFE_SCRIPTS.has(u.pathname)&&!u.search&&!u.hash)return {source:"first-party-script",asset:u.pathname.slice(1)};
    return {source:"first-party-other"};
  }
  if(u.origin==="https://static.cloudflareinsights.com"&&u.pathname.startsWith("/beacon.min.js"))return {source:"cloudflare-beacon"};
  return {source:"external-other"};
}
function measuredTiming(lhr,key){return boundedMs(lhr?.audits?.[key]?.numericValue);}
function paintTiming(lhr){
  const frames=lhr?.audits?.["screenshot-thumbnails"]?.details?.items;
  return {fcpMs:measuredTiming(lhr,"first-contentful-paint"),lcpMs:measuredTiming(lhr,"largest-contentful-paint"),
    speedIndexMs:measuredTiming(lhr,"speed-index"),
    filmstripMs:Array.isArray(frames)?frames.slice(0,24).map(f=>boundedMs(f?.timing)).filter(n=>n!==null):[]};
}
export function summarizeAustinTrace(trace,expectedUrl,lhr){
  const paint=paintTiming(lhr);
  const base={version:1,sourceMaps:"not-collected",attribution:"inclusive script event timing, not self CPU; nested events may overlap",paint};
  const events=Array.isArray(trace)?trace:trace?.traceEvents;
  if(!Array.isArray(events))return {...base,status:"trace-invalid"};
  if(events.length>MAX_EVENTS)return {...base,status:"trace-too-many-events"};
  // Identify the exact measured page navigation and renderer thread. Never infer from another frame.
  const candidates=events.filter(e=>e?.name==="navigationStart"&&e?.args?.data?.documentLoaderURL===expectedUrl
    &&(e.args.data.isLoadingMainFrame===true||e.args.data.isMainFrame===true||e.args.data.isOutermostMainFrame===true)
    &&Number.isFinite(e.ts)&&Number.isInteger(e.pid)&&Number.isInteger(e.tid));
  const keys=new Set(candidates.map(e=>e.pid+":"+e.tid+":"+e.ts));
  if(keys.size!==1)return {...base,status:"exact-main-navigation-unavailable"};
  const nav=candidates[0];
  if(!events.some(e=>e?.name==="thread_name"&&e.pid===nav.pid&&e.tid===nav.tid&&e.args?.name==="CrRendererMain"))
    return {...base,status:"renderer-thread-unverified"};
  const end=nav.ts+MAX_MS*1000;
  const validTime=e=>e&&e.pid===nav.pid&&e.tid===nav.tid&&e.ph==="X"&&Number.isFinite(e.ts)&&e.ts>=nav.ts&&e.ts<=end
    &&Number.isFinite(e.dur)&&e.dur>=0&&e.ts+e.dur<=end;
  const main=events.filter(validTime).sort((a,b)=>a.ts-b.ts||b.dur-a.dur);
  const tasks=main.filter(e=>e.name==="RunTask"&&e.dur>=50_000);
  // Output only top-level tasks; nested copies cannot be added together.
  const top=[];let lastEnd=-Infinity;
  for(const e of tasks){if(e.ts<lastEnd)continue;top.push(e);lastEnd=e.ts+e.dur;}
  const scripts=main.filter(e=>["EvaluateScript","FunctionCall","v8.evaluateModule","v8.compileModule","CompileScript"].includes(e.name));
  const selected=[...top].sort((a,b)=>b.dur-a.dur).slice(0,MAX_TASKS).sort((a,b)=>a.ts-b.ts);
  const rows=selected.map(task=>{
    const nested=scripts.filter(e=>e.ts>=task.ts&&e.ts+e.dur<=task.ts+task.dur);
    const details=nested.map(e=>{
      const d=e.args?.data||{},begin=e.args?.beginData||{};
      const id=scriptIdentity(d.url??begin.url);
      return {...id,kind:e.name,startMs:boundedMs((e.ts-nav.ts)/1000),durationMs:boundedMs(e.dur/1000),
        generatedLine:boundedInt(d.lineNumber??begin.startLine),generatedColumn:boundedInt(d.columnNumber??begin.startColumn)};
    }).filter(x=>x.durationMs!==null&&x.startMs!==null).sort((a,b)=>b.durationMs-a.durationMs);
    const classes=new Set(details.map(x=>x.source));
    return {startMs:boundedMs((task.ts-nav.ts)/1000),durationMs:boundedMs(task.dur/1000),originClass:classes.size===1?[...classes][0]:classes.size?"mixed":"unclassified",
      scriptEvents:details.slice(0,MAX_DETAIL),scriptEventsOmitted:Math.max(0,details.length-MAX_DETAIL)};
  });
  return {...base,status:"measured",longTaskCount:top.length,longTaskCountOmitted:top.length-rows.length,longTaskDurationMs:boundedMs(top.reduce((n,e)=>n+e.dur,0)/1000),tasks:rows};
}

import assert from "node:assert/strict";
export function selfTestAustinTrace(){
  const target=SAME_ORIGIN+"/destination/mount-bonnell", secret="private@example.test?token=SKIP_PRIVATE";
  const nav={name:"navigationStart",pid:1,tid:2,ts:1000000,args:{data:{documentLoaderURL:target,isLoadingMainFrame:true,frame:"private-frame-id"}}};
  const thread={name:"thread_name",pid:1,tid:2,args:{name:"CrRendererMain"}};
  const task=(ts=1100000,dur=100000)=>({name:"RunTask",ph:"X",pid:1,tid:2,ts,dur,args:{cookie:secret}});
  const call=(url,ts=1110000,dur=20000)=>({name:"FunctionCall",ph:"X",pid:1,tid:2,ts,dur,args:{data:{url,lineNumber:1,columnNumber:257,functionName:secret},headers:{Cookie:secret}}});
  const data={traceEvents:[thread,nav,task(),call(SAME_ORIGIN+"/assets/main-gmRAnuFj.js"),
    call(SAME_ORIGIN+"/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray="+secret,1140000),
    {...call("https://"+secret,1160000),pid:88},{name:"Screenshot",args:{snapshot:secret}}]};
  const lhr={audits:{"first-contentful-paint":{numericValue:500},"largest-contentful-paint":{numericValue:750},
    "speed-index":{numericValue:1000},"screenshot-thumbnails":{details:{items:[{timing:100,data:secret},{timing:200,data:secret}]}}}};
  const a=summarizeAustinTrace(data,target,lhr),encoded=JSON.stringify(a);
  assert.equal(a.status,"measured");assert.equal(a.longTaskCount,1);assert.equal(a.tasks[0].originClass,"mixed");
  assert.equal(a.tasks[0].scriptEvents.length,2);assert.equal(a.tasks[0].scriptEvents[0].asset,"main-gmRAnuFj.js");
  assert.equal(a.tasks[0].scriptEvents[0].generatedColumn,257);assert.deepEqual(a.paint.filmstripMs,[100,200]);
  assert.ok(!encoded.includes(secret)&&!encoded.includes("private-frame-id")&&!encoded.includes("https://")&&!encoded.includes("snapshot")&&!encoded.includes("Cookie"));
  const masked=summarizeAustinTrace([thread,nav,task(),call(SAME_ORIGIN+"/user/"+secret),call(SAME_ORIGIN+"/assets/main-gmRAnuFj.js?token="+secret,1140000)],target,lhr);
  assert.deepEqual(masked.tasks[0].scriptEvents.map(e=>e.source),["first-party-other","first-party-other"]);
  assert.ok(!JSON.stringify(masked).includes(secret)&&!JSON.stringify(masked).includes("main-gmRAnuFj.js"));
  assert.equal(summarizeAustinTrace([thread,nav,task()],target,lhr).tasks[0].originClass,"unclassified");
  assert.equal(summarizeAustinTrace([thread,nav,task()],target+"/wrong",lhr).status,"exact-main-navigation-unavailable");
  assert.equal(summarizeAustinTrace([nav,task()],target,lhr).status,"renderer-thread-unverified");
  assert.equal(summarizeAustinTrace([thread,nav,{...nav,ts:1000001},task()],target,lhr).status,"exact-main-navigation-unavailable");
  assert.equal(summarizeAustinTrace(null,target,lhr).status,"trace-invalid");
  assert.equal(summarizeAustinTrace(new Array(MAX_EVENTS+1).fill(null),target,lhr).status,"trace-too-many-events");
  const many=[thread,nav];for(let i=0;i<35;i++){const time=1100000+i*200000;many.push(task(time));for(let j=0;j<6;j++)many.push(call(SAME_ORIGIN+"/assets/main-gmRAnuFj.js",time+j*1000,1000));}
  const cap=summarizeAustinTrace(many,target,lhr);assert.equal(cap.longTaskCount,35);assert.equal(cap.tasks.length,MAX_TASKS);assert.equal(cap.longTaskCountOmitted,11);
  assert.equal(cap.tasks[0].scriptEvents.length,MAX_DETAIL);assert.equal(cap.tasks[0].scriptEventsOmitted,2);
  assert.equal(summarizeAustinTrace([thread,nav,task(1100000,100000),task(1110000,60000)],target,lhr).longTaskCount,1);
  assert.ok(JSON.stringify(cap).length<40000);
  assert.deepEqual(paintTiming({audits:{"screenshot-thumbnails":{details:{items:[{timing:-1,data:secret},{timing:Infinity},{timing:25}]}}}}).filmstripMs,[25]);
  console.log("AUSTIN_TRACE_SANITIZER_CONTRACT_PASS exact renderer, mixed attribution, privacy, bounds, missing/malformed distinction");
}

const MAX_TRACE_BYTES=64*1024*1024;
async function privateTraceSummary(privateDir,url,lhr){
  const fallback=status=>({version:1,status,sourceMaps:"not-collected",paint:paintTiming(lhr)});
  if(!privateDir)return fallback("private-temp-unavailable");
  const tracePath=join(privateDir,"report-0.trace.json");
  let info;try{info=await lstat(tracePath);}catch{return fallback("trace-missing");}
  if(!info.isFile()||info.size>MAX_TRACE_BYTES)return fallback("trace-not-regular-or-too-large");
  try{return summarizeAustinTrace(JSON.parse(await readFile(tracePath,"utf8")),url,lhr);}
  catch{return fallback("trace-read-failed");}
}


export function summarizeLhr(lhr,url,strategy) {
  const actual=lhr?.finalDisplayedUrl || lhr?.finalUrl || null;
  const scores={
    performance:lhr?.categories?.performance?.score??null,
    accessibility:lhr?.categories?.accessibility?.score??null,
    bestPractices:lhr?.categories?.["best-practices"]?.score??null,
    seo:lhr?.categories?.seo?.score??null,
  };
  const audits=lhr?.audits||{};
  const lab={
    lcpMs:audits["largest-contentful-paint"]?.numericValue??null,
    cls:audits["cumulative-layout-shift"]?.numericValue??null,
    totalBlockingTimeMs:audits["total-blocking-time"]?.numericValue??null,
    speedIndexMs:audits["speed-index"]?.numericValue??null,
  };
  const errors=[];
  if(!isSameCanonical(actual,url))errors.push("Lighthouse final URL differs from requested canonical");
  if(lhr?.runtimeError?.message)errors.push("Lighthouse runtime: "+lhr.runtimeError.message);
  if(scores.performance===null || scores.accessibility===null || scores.seo===null)
    errors.push("Lighthouse performance/accessibility/SEO category missing");
  const concerns=[];
  if(scores.performance!==null && scores.performance<.95)concerns.push("lab performance below 95 internal target");
  if(scores.accessibility!==null && scores.accessibility<.95)concerns.push("automated accessibility below 95; not a manual WCAG audit");
  if(scores.seo!==null && scores.seo<.95)concerns.push("technical SEO below 95 internal target");
  if(scores.bestPractices!==null && scores.bestPractices<.95)concerns.push("best practices below 95; inspect first-party and provider findings separately");
  if(lab.lcpMs!==null && lab.lcpMs>2500)concerns.push("lab LCP exceeds 2500 ms");
  if(lab.cls!==null && lab.cls>.25)concerns.push("lab CLS above 0.25");
  return {url,strategy,finalUrl:actual,lighthouseVersion:lhr?.lighthouseVersion||null,
    fetchTime:lhr?.fetchTime||null,scores,lab,errors,concerns,
    note:"Lighthouse local emulated device & network, not CrUX field p75"};
}
if(process.argv.includes("--self-test")) {
  if(PAGES.length!==4 || STRATEGIES.length!==2)throw Error("Four Austin guide x two device contract failed");
  const demo=summarizeLhr({finalUrl:ORIGIN+PAGES[0],
    categories:{performance:{score:.95},accessibility:{score:.98},"best-practices":{score:1},seo:{score:1}},
    audits:{"largest-contentful-paint":{numericValue:1200},"cumulative-layout-shift":{numericValue:0}}},ORIGIN+PAGES[0],"mobile");
  if(demo.errors.length || demo.concerns.length || demo.lab.lcpMs!==1200)
    throw Error("Local Lighthouse result interpretation failed");
  const mismatch=summarizeLhr({finalUrl:ORIGIN+PAGES[1],categories:{
    performance:{score:1},accessibility:{score:1}}},ORIGIN+PAGES[0],"mobile");
  if(!mismatch.errors.length)throw Error("Cross-URL Lighthouse false pass possible");
  selfTestAustinTrace();
  console.log("AUSTIN_FOUR_LOCAL_LIGHTHOUSE_CONTRACT_PASS 4x2 canonical and numeric metrics");
  process.exit(0);
}
await mkdir(DIR,{recursive:true});
const report={observedAt:new Date().toISOString(),engine:"Lighthouse "+LIGHTHOUSE_VERSION,
  provenance:"Chrome running on GitHub Actions shared runner; synthetic lab-only, not real-user Core Web Vitals or complete WCAG audit",
  cases:[],concerns:[],failures:[]};

const diagnosticCases=[];
for(const path of PAGES)for(const strategy of STRATEGIES) {
  const url=ORIGIN+path,slug=path.split("/").at(-1),filename=join(DIR,slug+"-"+strategy+".json");
  // Lighthouse v13.6 saves raw traces/devtools logs beside the CLI report.
  // The private directory is outside .artifacts, and only the existing LHR
  // and a numeric/allowlisted summary are copied to the upload directory.
  let privateDir;
  try {privateDir=await mkdtemp("/tmp/texasdefined-austin-trace-");} catch {/* original one-navigation report remains available */}
  const reportPath=privateDir?join(privateDir,"report.json"):filename;
  const args=[CLI,url,"--quiet","--output=json","--output-path="+reportPath,
    "--only-categories=performance,accessibility,best-practices,seo",
    "--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage"];
  if(privateDir)args.push("--save-assets");
  if(strategy==="desktop")args.push("--preset=desktop");
  let diagnostic={version:1,status:"measurement-failed",sourceMaps:"not-collected"};
  let reportCopied=false;
  try{
    await execFileAsync(process.execPath,args,{
      timeout:115000,maxBuffer:8*1024*1024,
      env:{...process.env,CHROME_PATH:process.env.CHROME_BIN||"/usr/bin/google-chrome"}
    });
    if(privateDir){await copyFile(reportPath,filename);reportCopied=true;}
    const lhr=JSON.parse(await readFile(filename,"utf8"));
    const result=summarizeLhr(lhr,url,strategy);
    report.cases.push(result);
    for(const e of result.errors)report.failures.push({url,strategy,reason:e});
    for(const c of result.concerns)report.concerns.push({url,strategy,reason:c});
    // Trace interpretation failure is separate from measurement and never
    // changes the existing score, concern or failure decision.
    if(!result.errors.length)diagnostic=await privateTraceSummary(privateDir,url,lhr);
  }catch(e){
    const detail=String(e?.stderr||e?.message||e).slice(0,500);
    report.cases.push({url,strategy,notMeasured:true,reason:detail});
    report.failures.push({url,strategy,reason:"Chrome Lighthouse run incomplete: "+detail});
  }finally{
    if(privateDir){
      // CLI may save the LHR before returning a runtime error, as previously.
      // Preserve it if present; never copy any raw trace/log file.
      if(!reportCopied){try{await copyFile(reportPath,filename);}catch{/* no report written */}}
      try{await rm(privateDir,{recursive:true,force:true});}
      catch{diagnostic.cleanup="private-cleanup-incomplete";}
    }
    diagnosticCases.push({slug,strategy,...diagnostic});
  }
}
// A diagnostic failure must not suppress the pre-existing index or native gate.
try{await writeFile(join(DIR,"trace-summary.json"),JSON.stringify({version:1,source:"existing-eight-Lighthouse-navigations",cases:diagnosticCases},null,2)+"\n");}
catch{console.warn("AUSTIN_TRACE_SUMMARY_WRITE_FAILED");}
report.conclusion=report.failures.length?"incomplete-lab-measurements":
  report.concerns.length?"measured-lab-issues":"measured-lab-no-severe-findings";
await writeFile(join(DIR,"index.json"),JSON.stringify(report,null,2)+"\n");
console.log("AUSTIN_FOUR_LOCAL_LIGHTHOUSE_RESULT "+JSON.stringify({
  cases:report.cases.length,measured:report.cases.filter(x=>x.scores).length,
  concerns:report.concerns,failures:report.failures,conclusion:report.conclusion
}));
if(process.env.GITHUB_STEP_SUMMARY) {
  const {appendFile}=await import("node:fs/promises");
  const m=report.cases.filter(x=>x.scores);
  await appendFile(process.env.GITHUB_STEP_SUMMARY,
    "### Free local Lighthouse, synthetic only\n"+
    "Measured "+m.length+"/8 mobile+desktop. Findings: "+report.concerns.length+
    ", incomplete runs: "+report.failures.length+
    ". Neither a good score nor a missing score certifies CrUX real-user field data.\n");
}
if(report.failures.length||report.concerns.length)process.exitCode=1;
