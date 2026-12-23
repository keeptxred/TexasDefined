import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { applyReviewedSeguinRemoteCorrection } from "../../src/data/seguin-remote-editorial-correction.ts";
import { ensureRemoteEvergreenSourceFallback } from "../../src/data/remote-evergreen-source-fallbacks.ts";

const publicOrigin = "https://texasdefined.com";
const directOrigin = "https://texasdefined-site.freddy-coppola.workers.dev";
const origins = [publicOrigin, directOrigin];
const widths = [320, 390, 1440];
const countyPath = "/county/guadalupe";
const bioPath = "/article/juan-seguin-tejano-texas-revolution";
const pages = [
  {
    path: countyPath,
    title: "Guadalupe County, Texas: Seguin History & Landmarks | Texas Defined",
    description: "Explore Guadalupe County through Seguin’s Walnut Springs origins, the Klein Opera House, the Magnolia Hotel, and the communities of Cibolo and Schertz.",
    h1: "Guadalupe County",
    link: bioPath,
    linkText: "Juan Seguín and the Texas Revolution",
    context: "Read about the Tejano leader for whom Walnut Springs was renamed in 1839.",
    mainRegion: "section[aria-labelledby='county-feature-heading']",
    sources: [
      "https://colfa.utsa.edu/_documents/car/asr-000/asr-30.pdf#page=5",
      "https://www.tshaonline.org/handbook/entries/seguin-tx",
      "https://atlas.thc.texas.gov/NR/pdfs/100002268/100002268.pdf#page=16",
      "https://www.seguinartleague.com/about",
      "https://www.tshaonline.org/handbook/entries/magnolia-hotel-seguin",
      "https://visitseguin.com/directory/magnolia-hotel-bed-breakfast/",
      "https://www.seguintexas.gov/facilities/facility/details/walnutspringspark-35",
    ],
    sourceRegion: "section[aria-labelledby='county-references-heading']",
    facts: ["August 12, 1838","February 25, 1839","John Coffee","104 S. Austin Street","May 19, 2022","203 S. Crockett Street","two-room log house","Hays married there in 1847","do not assume the historic upstairs is open","not general walk-in access"],
    exclusions: [/16 months/i,/first (moving|motion) picture/i,/90.foot/i,/Alamo bell/i,/brewery/i,/Rangers[’'] birthplace/i],
    imageAlt: "Guadalupe County Courthouse in Seguin, Texas",
  },
  {
    path: bioPath,
    title: "Juan Seguín: Tejano Revolutionary Leader & Texas Exile",
    description: "Juan Seguín fought at San Jacinto, served the Republic of Texas and led San Antonio as mayor before anti-Tejano hostility forced him into exile.",
    h1: "Juan Seguín: The Tejano Leader Who Fought for Texas and Was Later Driven From Home",
    link: countyPath,
    linkText: "Visit Seguin in Guadalupe County",
    context: "Trace Walnut Springs, the town’s renaming for Seguín, and downtown landmarks in today’s county seat.",
    mainRegion: "main",
    sources: ["https://www.tshaonline.org/handbook/entries/seguin-juan-nepomuceno","https://www.tsl.texas.gov/treasures/giants","https://www.tsl.texas.gov/treasures/giants/seguin/seguin-01","https://www.thealamo.org/sculptures"],
    sourceRegion: "section[aria-labelledby='authority-sources-heading']",
    facts: ["San Jacinto","Republic","mayor","exile","left the besieged Alamo on a courier mission","September 1842 invasion of Texas","which Seguín said he did under duress","later fought U.S. forces during the Mexican War"],
    exclusions: [/helped evacuate the Alamo/i,/There he was compelled to serve in the Mexican military/i],
    imageAlt: "Historic portrait of Juan Seguín in military uniform",
  },
];
const artifacts = process.env.SEGUIN_ARTIFACT_DIR || "artifacts/seguin-postdeploy";
const timeout = 25000;
const shaPattern = /^[a-f0-9]{40}$/;
const intPattern = /^[1-9]\d*$/;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
const canonical = target => publicOrigin + target.path;
const pairKey = (origin, path) => (origin === publicOrigin ? "public:" : "worker:") + path;
const wantCases = [...origins.flatMap(o=>pages.flatMap(p=>widths.map(w=>pairKey(o,p.path)+":"+w)))];
const binding = "Complete TexasDefined production verification passed";

function parsePayload(d) { return typeof d.payload === "string" ? JSON.parse(d.payload) : d.payload; }
function verifyLedger(deploymentRows, status, run, expected) {
  assert.ok(shaPattern.test(expected.sha));
  assert.ok(intPattern.test(expected.run));
  assert.ok(intPattern.test(expected.attempt));
  assert.equal(run.name, "Deploy TexasDefined production");
  assert.equal(run.path?.split("@")[0], ".github/workflows/deploy-production.yml");
  assert.equal(run.head_branch, "main");
  assert.equal(run.head_sha, expected.sha);
  assert.equal(String(run.id), expected.run);
  assert.equal(String(run.run_attempt), expected.attempt);
  assert.equal(run.status, "completed");
  assert.equal(run.conclusion, "success");
  assert.ok(Array.isArray(deploymentRows) && deploymentRows.length < 100);
  const matches = deploymentRows.filter(d => {
    const payload = parsePayload(d);
    return String(payload?.source_run_id) === expected.run && String(payload?.source_run_attempt) === expected.attempt;
  });
  assert.equal(matches.length, 1, "missing or ambiguous signed deployment row");
  const d = matches[0], payload = parsePayload(d);
  assert.equal(d.environment, "texasdefined-verified-worker");
  assert.equal(d.task, "verified-worker-ledger");
  assert.equal(d.ref, expected.sha); assert.equal(d.sha, expected.sha);
  assert.equal(payload.commit_sha, expected.sha);
  assert.ok(uuid.test(payload.worker_version), "bad Worker id");
  assert.ok(Number.isSafeInteger(d.id) && d.id > 0);
  assert.ok(Number.isFinite(Date.parse(payload.verified_at)));
  assert.equal(status.state, "success"); assert.equal(status.environment, "texasdefined-verified-worker");
  assert.equal(status.description, binding); assert.equal(status.environment_url, directOrigin);
  return {worker:payload.worker_version, ledger:String(d.id), ...expected};
}

function verifyManualPin(expected, release, currentMainSha, env) {
  assert.equal(env.GITHUB_REF, "refs/heads/main");
  assert.equal(env.GITHUB_SHA, expected.sha, "manual source must match workflow main SHA");
  assert.equal(currentMainSha, expected.sha, "manual source no longer current main");
  assert.ok(uuid.test(env.SEGUIN_EXPECTED_WORKER ?? ""), "manual Worker pin required");
  assert.ok(intPattern.test(env.SEGUIN_EXPECTED_LEDGER ?? ""), "manual ledger pin required");
  assert.equal(release.worker, env.SEGUIN_EXPECTED_WORKER, "manual Worker pin mismatch");
  assert.equal(release.ledger, env.SEGUIN_EXPECTED_LEDGER, "manual ledger pin mismatch");
}

async function pinRelease() {
  const repo = process.env.GITHUB_REPOSITORY;
  assert.equal(repo, "keeptxred/TexasDefined");
  const expected = {sha:process.env.SEGUIN_DEPLOY_SHA,run:process.env.SEGUIN_DEPLOY_RUN,attempt:process.env.SEGUIN_DEPLOY_ATTEMPT};
  assert.ok(shaPattern.test(expected.sha));
  assert.ok(intPattern.test(expected.run));
  assert.ok(intPattern.test(expected.attempt));
  const token = process.env.GH_TOKEN;
  assert.ok(token, "missing Github read token");
  async function gh(endpoint) {
    const resp = await fetch("https://api.github.com/repos/" + repo + endpoint, {
      headers: {Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},
      signal:AbortSignal.timeout(15000),
    });
    assert.ok(resp.ok, "GitHub release read failed (" + resp.status + ")");
    return resp.json();
  }
  const q = new URLSearchParams({environment:"texasdefined-verified-worker",task:"verified-worker-ledger",sha:expected.sha,per_page:"100"});
  const [run, rows] = await Promise.all([gh("/actions/runs/"+expected.run),gh("/deployments?"+q)]);
  const matches = rows.filter(d => {
    const p=parsePayload(d);
    return String(p?.source_run_id)===expected.run && String(p?.source_run_attempt)===expected.attempt;
  });
  assert.equal(matches.length,1);
  assert.ok(Number.isSafeInteger(matches[0].id)&&matches[0].id>0);
  const statuses = await gh("/deployments/"+matches[0].id+"/statuses?per_page=1");
  assert.equal(statuses.length,1);
  const release = verifyLedger(rows,statuses[0],run,expected);
  if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") {
    const mainRef = await gh("/git/ref/heads/main");
    verifyManualPin(expected, release, mainRef.object?.sha, process.env);
  }
  return release;
}

function validateMeta(info, target) {
  assert.equal(clean(info.title), target.title, target.path + " title clipped or unexpected");
  assert.ok(info.title.length <= 68);
  assert.equal(clean(info.description), target.description, target.path + " description clipped or unexpected");
  assert.ok(info.description.length <= 160);
  assert.deepEqual(info.canonicals,[canonical(target)]);
  assert.equal(info.h1, target.h1);
  for(const policy of [info.robots,info.googlebot]) {
    assert.match(policy,/(?:^|,\s*)index(?:,|$)/i);
    assert.match(policy,/(?:^|,\s*)follow(?:,|$)/i);
    assert.doesNotMatch(policy,/\b(?:noindex|none|nofollow)\b/i);
  }
}
function verifyWorker(headers, release) {
  assert.equal(headers["x-texasdefined-worker-version"], release.worker, "wrong, missing or superseded Worker");
  assert.doesNotMatch(headers["x-robots-tag"] ?? "", /\b(?:noindex|none|nofollow)\b/i);
}
function verifyRawDocument(html, target) {
  assert.ok(html.length > 1000);
  assert.ok(html.includes('href="'+canonical(target)+'"'), "raw canonical absent");
  assert.ok(html.includes('href="'+target.link+'"'), "raw contextual reverse URL missing");
  for (const source of target.sources) assert.ok(html.includes('href="'+source+'"'), "raw source missing: "+source);
}
function validateCompleteness(report) {
  assert.equal(report.rawOpening.length,4);
  assert.equal(report.rawClosing.length,4);
  assert.equal(new Set(report.rawOpening.map(x=>x.key)).size,4);
  assert.deepEqual(report.rawClosing, report.rawOpening);
  assert.deepEqual(report.cases.map(x=>x.key).sort(), [...wantCases].sort());
  assert.equal(new Set(report.cases.map(x=>x.screenshot)).size,wantCases.length);
  assert.equal(report.failures.length,0);
  assert.ok(report.cases.every(x=>x.worker===report.release.worker && x.screenshot && x.coverage.complete));
}

async function runProduction() {
  await mkdir(artifacts,{recursive:true});
  const report={ release:null,rawOpening:[],rawClosing:[],cases:[],failures:[] };
  const save=()=>writeFile(resolve(artifacts,"report.json"),JSON.stringify(report,null,2)+"\n");
  let browser;
  try {
    report.release=await pinRelease();
    const rawCheck=async(label) => {
      const keys=[];
      for(const origin of origins) for(const target of pages) {
        const url = origin+target.path+"?td_seguin_proof="+encodeURIComponent(report.release.run+"-"+label+"-"+Date.now());
        const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(timeout),headers:{"Cache-Control":"no-cache","Pragma":"no-cache"}});
        assert.equal(r.status,200);
        verifyWorker(Object.fromEntries(r.headers),report.release);
        verifyRawDocument(await r.text(),target);
        keys.push({key:pairKey(origin,target.path),worker:report.release.worker,status:r.status});
      }
      return keys;
    };
    report.rawOpening=await rawCheck("opening");
    const prefix=process.env.SEGUIN_BROWSER_PACKAGE_DIR || "/tmp/texasdefined-seguin-qa";
    const require=createRequire(import.meta.url);
    const { chromium }=require(prefix+"/node_modules/playwright-core");
    const axe=require(prefix+"/node_modules/axe-core");
    assert.ok(process.env.CHROME_BIN, "runner Chrome binary missing");
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
    for(const origin of origins) for(const target of pages) for(const width of widths) {
      const key=pairKey(origin,target.path)+":"+width;
      let context;
      try {
        context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce",extraHTTPHeaders:{"Cache-Control":"no-cache","Pragma":"no-cache"}});
        const page=await context.newPage();
        const uncaught=[];
        page.on("pageerror",err=>uncaught.push(err.message));
        const url=origin+target.path+"?td_seguin_proof="+encodeURIComponent(report.release.run+"-"+width+"-"+Date.now());
        const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout});
        assert.equal(response?.status(),200);
        assert.equal(new URL(page.url()).origin,origin);
        assert.equal(new URL(page.url()).pathname,target.path);
        verifyWorker(await response.allHeaders(),report.release);
        assert.equal(await page.locator("main").count(),1);
        const main=page.locator("main");
        assert.equal(await main.locator("h1").count(),1);
        const info={
          h1:clean(await main.locator("h1").innerText()),title:await page.title(),
          description:await page.locator('meta[name="description"]').getAttribute("content"),
          canonicals:await page.locator('link[rel="canonical"]').evaluateAll(xs=>xs.map(a=>a.getAttribute("href"))),
          robots:await page.locator('meta[name="robots"]').getAttribute("content"),
          googlebot:await page.locator('meta[name="googlebot"]').getAttribute("content"),
        };
        validateMeta(info,target);
        const article=page.locator(target.mainRegion);
        const text=clean(await article.innerText());
        for (const fact of target.facts) assert.ok(text.includes(fact), "missing visible fact: "+fact);
        for (const excluded of target.exclusions) assert.doesNotMatch(text,excluded);
        const sources = [];
        if(target.sources.length) {
          const refs=page.locator(target.sourceRegion);
          assert.equal(await refs.count(),1);
          for (const source of target.sources) {
            const l=refs.locator('a[href="'+source+'"]');
            assert.equal(await l.count(),1);
            assert.ok(clean(await l.textContent()),source);
            sources.push(source);
          }
        }
        const l=main.getByRole("link",{name:new RegExp("^"+target.linkText)});
        assert.equal(await l.count(),1);
        assert.equal(await l.getAttribute("href"),target.link);
        assert.ok(clean(await l.textContent()).includes(target.context));
        await l.focus();
        assert.ok(await l.evaluate(a=>document.activeElement===a&&a.tabIndex>=0), "reciprocal link cannot be keyboard-focused");
        const hero=main.getByAltText(target.imageAlt,{exact:true});
        assert.equal(await hero.count(),1);
        await hero.scrollIntoViewIfNeeded();
        await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>0),target.imageAlt,{timeout:12000});
        if (target.path===bioPath) {
          const contrastPaint=await page.evaluate(()=>{
            const region=document.querySelector('[data-seguin-hero="true"]');
            const overlay=region&&[...region.children].find(node=>node instanceof HTMLElement&&node.style.backgroundImage);
            if(!overlay)return false;
            const expected="linear-gradient(to top, var(--ink), color-mix(in srgb, var(--ink) 70%, transparent), color-mix(in srgb, var(--ink) 65%, transparent))";
            const temporary=document.createElement("div");
            temporary.style.backgroundImage=expected;
            region.append(temporary);
            try {
              const actual=getComputedStyle(overlay).backgroundImage;
              const wanted=getComputedStyle(temporary).backgroundImage;
              return wanted!=="none"&&actual===wanted;
            } finally { temporary.remove(); }
          });
          assert.ok(contrastPaint,"reviewed hero inline contrast gradient did not resolve (CSS or CSP)");
        }
        const sizing=await page.evaluate(()=>({width:window.innerWidth,page:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
        assert.equal(sizing.width,width);
        assert.ok(Math.max(sizing.page,sizing.body) <= width+1, "horizontal overflow: "+JSON.stringify(sizing));
        await page.addScriptTag({content:axe.source});
        const accessibility=await page.evaluate(async()=> {
          const audit=await window.axe.run({include:["main"]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
          return {violations:audit.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(z=>z.target)})), incomplete:audit.incomplete.map(x=>x.id),
            incompleteNodes:audit.incomplete.map(rule=>({id:rule.id,nodes:rule.nodes.map(node=>{
              // Reporting only: a paint-dependent hero text target is never
              // suppressed or declared passing. Unmatched/shadow targets stay unresolved.
              let element=null;
              if(node.target.length===1 && typeof node.target[0]==="string") {
                try { element=document.querySelector(node.target[0]); } catch {}
              }
              const hero=element?.closest('[data-seguin-hero="true"]');
              const hasText=Boolean(element?.textContent?.trim());
              const decorative=Boolean(element?.closest('[aria-hidden="true"]') && !hasText);
              const heroText=Boolean(rule.id==="color-contrast" && hero && (element?.matches("h1,p.eyebrow") || element?.classList.contains("text-ink-foreground/86")) && hasText && !decorative);
              return {target:node.target,summary:node.failureSummary??null,classification:decorative?"decorative-hidden-no-text":heroText?"seguin-image-overlay-text-manual-review":"unresolved"};
            })})),applied:audit.passes.length+audit.violations.length};
        });
        assert.ok(accessibility.applied>0, "axe ran no applicable rules");
        assert.deepEqual(accessibility.violations,[],JSON.stringify(accessibility.violations));
        assert.deepEqual(uncaught,[]);
        const filename=(origin===publicOrigin?"public":"worker")+"-"+(target.path===countyPath?"county":"biography")+"-"+width+".png";
        await l.scrollIntoViewIfNeeded();
        await page.screenshot({path:resolve(artifacts,filename),animations:"disabled"});
        report.cases.push({key,worker:report.release.worker,screenshot:filename,width,info,sizing,accessibility,
          coverage:{complete:true,rawContextHref:target.link,sourceHrefs:sources,visibleClaims:target.facts.length,excludedClaimPatterns:target.exclusions.length}});
      } catch(error) {
        report.failures.push({key,message:error.message});
      } finally {
        if(context) await context.close();
        await save();
      }
    }
    // Manual recovery is valid only while the exact signed main identity remains current.
    if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") assert.deepEqual(await pinRelease(), report.release);
    report.rawClosing=await rawCheck("closing");
    validateCompleteness(report);
  } catch(error) {
    report.failures.push({phase:"release-or-acceptance",message:error.message});
    process.exitCode=1;
  } finally {
    if(browser) await browser.close();
    await save();
  }
  console.log(JSON.stringify({ release:report.release,passed:report.cases.length,expected:wantCases.length,failures:report.failures },null,2));
}
function selfTest() {
  // Mathematical worst-case bound; not a rendered contrast claim. The image
  // is 60% opaque and the reviewed hero's ink overlay never drops below 65%.
  // A white image pixel is the worst background; test all 8 RGB corners at
  // both image opacity bounds and all three existing foreground alpha values.
  const heroSource=readFileSync(new URL("../../src/routes/article.$slug.tsx",import.meta.url),"utf8");
  const styleSource=readFileSync(new URL("../../src/styles.css",import.meta.url),"utf8");
  assert.ok(heroSource.includes('data-seguin-hero={article.slug === "juan-seguin-tejano-texas-revolution" ? "true" : undefined}'));
  // Keep the existing compiled utility unchanged and scope the paint-only
  // override to the reviewed biography. Avoid introducing another utility
  // (including in this test's source) into the protected client CSS budget.
  assert.ok(heroSource.includes('<div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/25"\n        style={article.slug === "juan-seguin-tejano-texas-revolution"'));
  assert.ok(heroSource.includes('? { backgroundImage: "linear-gradient(to top, var(--ink), color-mix(in srgb, var(--ink) 70%, transparent), color-mix(in srgb, var(--ink) 65%, transparent))" }\n          : undefined} />'));
  assert.ok(!heroSource.includes(["to","ink/65"].join("-")),"no new generated gradient utility");
  assert.ok(heroSource.includes("object-cover opacity-60"));
  assert.ok(heroSource.includes("text-ink-foreground/80"));
  assert.ok(heroSource.includes("text-ink-foreground/86"));
  const rgb=(L,C,h)=>{
    const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180);
    const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
    return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(0,Math.min(1,v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)));
  };
  const mix=(a,b,p)=>a.map((x,i)=>p*x+(1-p)*b[i]);
  const lum=c=>{const a=c.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];};
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  for(const [inkToken,fgToken,inkValues,fgValues] of [
    ["--ink: oklch(0.232 0.026 52)","--ink-foreground: oklch(0.96 0.012 85)",[.232,.026,52],[.96,.012,85]],
    ["--ink: oklch(0.14 0.016 52)","--ink-foreground: oklch(0.95 0.012 85)",[.14,.016,52],[.95,.012,85]],
  ]) {
    assert.ok(styleSource.includes(inkToken)&&styleSource.includes(fgToken),"recheck changed palette");
    const ink=rgb(...inkValues), fg=rgb(...fgValues);
    for(const r of [0,1]) for(const g of [0,1]) for(const b of [0,1])
      for(const imageOpacity of [0,.6]) for(const overlay of [.65,.70,1]) for(const textOpacity of [.80,.86,1]) {
        const bg=mix(ink,mix([r,g,b],ink,imageOpacity),overlay);
        assert.ok(ratio(mix(fg,bg,textOpacity),bg)>=4.5,"Seguín minimum contrast bound");
      }
    const oldBg=mix(ink,mix([1,1,1],ink,.60),.25);
    assert.ok(ratio(mix(fg,oldBg,.80),oldBg)<4.5,"old minimum is not a safe worst-case bound");
  }

  const ex={sha:"a".repeat(40),run:"1",attempt:"2"};
  const run={name:"Deploy TexasDefined production",path:".github/workflows/deploy-production.yml",head_branch:"main",head_sha:ex.sha,id:1,run_attempt:2,status:"completed",conclusion:"success"};
  const d={id:5,sha:ex.sha,ref:ex.sha,task:"verified-worker-ledger",environment:"texasdefined-verified-worker",payload:{source_run_id:"1",source_run_attempt:"2",commit_sha:ex.sha,worker_version:"88a19f7c-076c-4e0b-943a-9a7170b8596e",verified_at:"2026-12-20T17:52:00Z"}};
  const status={state:"success",environment:"texasdefined-verified-worker",description:binding,environment_url:directOrigin};
  const rel=verifyLedger([d],status,run,ex);
  assert.equal(rel.ledger,"5");
  const manualEnv = {GITHUB_REF:"refs/heads/main",GITHUB_SHA:ex.sha,SEGUIN_EXPECTED_WORKER:rel.worker,SEGUIN_EXPECTED_LEDGER:rel.ledger};
  verifyManualPin(ex,rel,ex.sha,manualEnv);
  for (const bad of [
    {...manualEnv,GITHUB_REF:"refs/heads/other"},
    {...manualEnv,GITHUB_SHA:"b".repeat(40)},
    {...manualEnv,SEGUIN_EXPECTED_WORKER:""},
    {...manualEnv,SEGUIN_EXPECTED_LEDGER:""},
    {...manualEnv,SEGUIN_EXPECTED_WORKER:"88a19f7c-076c-4e0b-943a-9a7170b8596f"},
    {...manualEnv,SEGUIN_EXPECTED_LEDGER:"6"},
  ]) assert.throws(()=>verifyManualPin(ex,rel,ex.sha,bad));
  assert.throws(()=>verifyManualPin(ex,rel,"b".repeat(40),manualEnv));
  for(const bad of [{...run,head_sha:"b".repeat(40)},{...run,run_attempt:1},{...run,conclusion:"failure"},{...run,path:".github/workflows/other.yml"}]) assert.throws(()=>verifyLedger([d],status,bad,ex));
  assert.throws(()=>verifyLedger([d,d],status,run,ex));
  assert.throws(()=>verifyLedger([d],{...status,state:"failure"},run,ex));
  assert.throws(()=>verifyWorker({"x-texasdefined-worker-version":"a"},rel));
  assert.throws(()=>verifyWorker({"x-texasdefined-worker-version":rel.worker,"x-robots-tag":"noindex"},rel));
  for(const target of pages) {
    const good={title:target.title,description:target.description,canonicals:[canonical(target)],h1:target.h1,robots:"index, follow",googlebot:"index, follow"};
    validateMeta(good,target);
    assert.throws(()=>validateMeta({...good,description:target.description.slice(0,-12)},target));
    assert.throws(()=>validateMeta({...good,canonicals:[directOrigin+target.path]},target));
    const raw="x".repeat(1000)+[canonical(target),target.link,...target.sources].map(s=>'<a href="'+s+'">link</a>').join("");
    verifyRawDocument(raw,target);
    assert.throws(()=>verifyRawDocument(raw.replace('href="'+target.link+'"','href="/wrong"'),target));
    if(target.sources.length) assert.throws(()=>verifyRawDocument(raw.replace('href="'+target.sources[0]+'"','href="/unverified"'),target));
  }
  const o=origins.flatMap(origin=>pages.map(p=>({key:pairKey(origin,p.path),status:200,worker:rel.worker})));
  const report={release:rel,rawOpening:o,rawClosing:o,cases:wantCases.map((key,i)=>({key,worker:rel.worker,screenshot:i+".png",coverage:{complete:true}})),failures:[]};
  validateCompleteness(report);
  assert.throws(()=>validateCompleteness({...report,cases:report.cases.slice(1)}));
  assert.throws(()=>validateCompleteness({...report,rawClosing:o.slice(1)}));
  const articleSlug="juan-seguin-tejano-texas-revolution";
  const oldA="He helped evacuate the Alamo, carried messages through Mexican lines and later fought at San Jacinto.";
  const oldB="There he was compelled to serve in the Mexican military, placing him in the bitter position of fighting against the political community he had previously defended.";
  const listed=["Handbook of Texas — Juan Nepomuceno Seguín: https://www.tshaonline.org/handbook/entries/seguin-juan-nepomuceno",
    "Texas State Library and Archives Commission — Giants of Texas History: https://www.tsl.texas.gov/treasures/giants"];
  const fixture=[{type:"paragraph",text:"Prelude. "+oldA+" Next."},{type:"heading",text:"Exile"},{type:"paragraph",text:oldB+" Later return."},{type:"heading",text:"Sources and further reading"},{type:"list",items:listed}];
  const corrected=applyReviewedSeguinRemoteCorrection(articleSlug,fixture);
  assert.equal(corrected.length,3);
  assert.equal(corrected[0].text,"Prelude. He left the besieged Alamo on a courier mission and later fought at San Jacinto. Next.");
  assert.match(corrected[2].text,/September 1842 invasion of Texas, which Seguín said he did under duress[.] His company later fought U[.]S[.] forces during the Mexican War[.] Later return[.]/);
  assert.equal(fixture[0].text,"Prelude. "+oldA+" Next.");
  assert.deepEqual(applyReviewedSeguinRemoteCorrection(articleSlug,corrected),corrected);
  assert.equal(applyReviewedSeguinRemoteCorrection("another-history-article",fixture),fixture);
  const duplicate=[{type:"paragraph",text:oldA+" "+oldA},...fixture.slice(1)];
  assert.equal(applyReviewedSeguinRemoteCorrection(articleSlug,duplicate)[0].text,duplicate[0].text);
  const near=[{type:"paragraph",text:oldA.replace("helped","assisted")},...fixture.slice(1)];
  assert.equal(applyReviewedSeguinRemoteCorrection(articleSlug,near)[0].text,near[0].text);
  for (const tail of [
    [{type:"heading",text:"Different heading"},{type:"list",items:listed}],
    [{type:"heading",text:"Sources and further reading"},{type:"list",items:[...listed,"Extra source"]}],
    [{type:"heading",text:"Sources and further reading"},{type:"list",items:[listed[0],listed[1].replace("/giants","/other")]}],
    [{type:"heading",text:"Sources and further reading"},{type:"list",items:listed},{type:"paragraph",text:"Extra body"}],
  ]) {
    const changed=[...fixture.slice(0,3),...tail];
    assert.deepEqual(applyReviewedSeguinRemoteCorrection(articleSlug,changed).slice(3),tail);
  }
  // Test the canonical convergence function, including bypassing the remote mapper.
  const legacyArticle = {slug:articleSlug,body:fixture};
  const delivered = ensureRemoteEvergreenSourceFallback(legacyArticle);
  assert.deepEqual(delivered.body,corrected);
  assert.equal(delivered.sourceUrl,"https://www.tshaonline.org/handbook/entries/seguin-juan-nepomuceno");
  assert.equal(delivered.body.some(b=>b.type==="heading"&&b.text==="Sources and further reading"),false);
  const mappedArticle = {slug:articleSlug,body:corrected,sourceName:delivered.sourceName,sourceUrl:delivered.sourceUrl};
  assert.equal(ensureRemoteEvergreenSourceFallback(mappedArticle),mappedArticle);
  const extraArticle = {slug:articleSlug,body:[...fixture.slice(0,-1),{type:"list",items:[...listed,"Extra source"]}]};
  assert.deepEqual(ensureRemoteEvergreenSourceFallback(extraArticle).body.slice(-2),extraArticle.body.slice(-2));
  const otherArticle = {slug:"sam-houston-texas-life-legacy",body:fixture.slice(0,3)};
  const otherDelivered = ensureRemoteEvergreenSourceFallback(otherArticle);
  assert.equal(otherDelivered.body.at(-2).text,"Sources and further reading");
  assert.equal(otherDelivered.body[0].text,otherArticle.body[0].text);
  const blueBell = {slug:"blue-bell-ice-cream-brenham-texas-history",body:fixture.slice(0,3)};
  assert.equal(ensureRemoteEvergreenSourceFallback(blueBell).body,blueBell.body);
  console.log("Seguin postflight offline controls pass: exact signed provenance, stale Worker, wrong canonical, clipped metadata, lost source/reciprocal href, and incomplete matrix all guarded.");
}
if(process.argv.includes("--self-test")) selfTest();
else await runProduction();
