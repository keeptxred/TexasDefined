import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {findPagePaths,findOfficialSourceUrls,findIssuePages,issuePageSourcePairs,evidencePathFor,priorEditorialRewrites,pendingSourceIssueIds,pendingSourceLocks,sourcePairLocked,sourceReviewEligible,scheduledWorkflowInventory,rotateCandidates,loadIssues,reviewCooldownActive,sourceText,officialExcerpt}
  from './sitewide-rewrite-target.mjs';

test('all scheduled GitHub refresh workflows are discovered rather than hardcoded to three guides',()=>{
  const files=scheduledWorkflowInventory();
  assert.ok(files.length >= 25, 'missing sitewide scheduled coverage');
  for (const f of ['destination-visitor-fact-freshness.yml','event-authority-source-refresh.yml',
    'refresh-five-authority-groups.yml','top-attraction-source-health.yml'])
    assert.ok(files.includes(f),f+' must remain discoverable');
});
test('public existing page routes are selected, not external paths or private URIs',()=>{
  const body='See https://texasdefined.com/destination/mission-san-jose-san-antonio and '+
    'https://texasdefined.com/fishing/lakes for this specific visitor-fact change.';
  assert.deepEqual(findPagePaths(body),['/destination/mission-san-jose-san-antonio','/fishing/lakes']);
});
test('sources require HTTPS public host and reject service infrastructure',()=>{
  const body='https://www.nps.gov/saan/planyourvisit/sanjose.htm '+
    'https://texasdefined.com/destination/a '+
    'https://github.com/owner/repo/issues/1 '+
    'http://example.org/fail https://127.0.0.1/abc';
  assert.deepEqual(findOfficialSourceUrls(body),['https://www.nps.gov/saan/planyourvisit/sanjose.htm']);
});
test('only real open source-review issues with page and official sources are eligible',()=>{
  const issue={state:'open',title:'[Events] official source freshness',
    body:'https://texasdefined.com/event/texas-jazz-festival official source https://www.visitcorpuschristi.com/texas-jazz-festival/',
    labels:[]};
  assert.equal(sourceReviewEligible(issue),true);
  assert.equal(sourceReviewEligible({...issue,labels:[{name:'autonomous-rewrite-in-progress'}]}),true);
  assert.equal(sourceReviewEligible({...issue,state:'closed'}),false);
  assert.equal(sourceReviewEligible({...issue,title:'Worker asset incident'}),false);
  assert.equal(sourceReviewEligible({...issue,body:'Official source HTTP 200 but no canonical page'}),false);
});

test('heritage source-change issue without a canonical path maps to curated destination identity',()=>{
  const issue={title:'Destination visitor facts source refresh needed',state:'open',labels:[],
    body:'SOURCE_CHANGED https://www.nps.gov/saan/planyourvisit/sanjose.htm'};
  assert.deepEqual(findIssuePages(issue.body),['/destination/mission-san-jose-san-antonio']);
  assert.equal(sourceReviewEligible(issue),true);
});
test('the reviewed attraction operator list also resolves source-only tickets',()=>{
  assert.ok(findIssuePages('SOURCE_UNAVAILABLE https://www.fortworth.com/things-to-do/attractions/fort-worth-water-gardens/')
    .includes('/destination/fort-worth-water-gardens'));
});

test('umbrella issue event rows always link each page to its matching official source',()=>{
  const body=[
    '- `/event/a-christmas-affair` — source: https://www.jlaustin.org/a-christmas-affair/; check: 2026-11-07',
    '- `/event/dallas-zoo-lights` — source: https://www.dallaszoo.com/event/lights/; check: 2026-11-07',
    '- `/event/a-christmas-affair` — source: https://www.jlaustin.org/a-christmas-affair/',
  ].join('\n');
  const rows=issuePageSourcePairs(body);
  assert.deepEqual(rows.map(x=>[x.page,x.sourceUrl]),[
    ['/event/a-christmas-affair','https://www.jlaustin.org/a-christmas-affair/'],
    ['/event/dallas-zoo-lights','https://www.dallaszoo.com/event/lights/'],
  ]);
  assert.equal(sourceReviewEligible({state:'open',title:'event source freshness',body,labels:[]}),true);
});
test('one curated heritage official-source issue yields exactly its own canonical page',()=>{
  const rows=issuePageSourcePairs('SOURCE_CHANGED https://www.nps.gov/saan/planyourvisit/sanjose.htm');
  assert.deepEqual(rows.map(x=>[x.page,x.sourceUrl]),[
    ['/destination/mission-san-jose-san-antonio','https://www.nps.gov/saan/planyourvisit/sanjose.htm']]);
});
test('evidence paths distinguish multiple pages under a single issue',()=>{
  assert.equal(evidencePathFor(7233,'/event/a-christmas-affair'),
    'ops/editorial/auto-rewrite-evidence/issue-7233--event--a-christmas-affair.json');
  assert.notEqual(evidencePathFor(7233,'/event/a-christmas-affair'),
    evidencePathFor(7233,'/event/dallas-zoo-lights'));
  assert.throws(()=>evidencePathFor(7233,'../../.github/workflows/bypass.yml'));
});
test('legacy and page-specific evidence avoid rewriting same first event repeatedly',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'td-backlog-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'ops/editorial/auto-rewrite-evidence');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'issue-7233.json'),JSON.stringify({
    issue:7233,page:'/event/a-christmas-affair',facts:[{sourceUrl:'https://www.jlaustin.org/'}]}));
  fs.writeFileSync(path.join(dir,'issue-7233--event--dallas-zoo-lights.json'),JSON.stringify({
    issue:7233,page:'/event/dallas-zoo-lights',facts:[{sourceUrl:'https://www.dallaszoo.com/'}]}));
  const reviewed=priorEditorialRewrites(root);
  assert.ok(reviewed.has('7233\t/event/a-christmas-affair'));
  assert.ok(reviewed.has('7233\t/event/dallas-zoo-lights'));
  assert.ok(!reviewed.has('7233\t/event/texas-renaissance-festival'));
});

test('open validated content PR blocks a duplicate issue draft but never closes the editorial backlog',()=>{
  const existing={title:'Source-verified editorial refresh for issue #7233',state:'open',
    head:{ref:'automation/sitewide-editorial-44761731798'}};
  const selected=pendingSourceIssueIds([existing,
    {...existing,state:'closed'},
    {...existing,title:'Another unrelated PR',head:{ref:'main'}},
  ]);
  assert.deepEqual([...selected],[7233]);
  assert.ok(!selected.has(7000));
});
test('attacker-like PR title without trusted bot branch does not suppress issue source monitoring',()=>{
  assert.deepEqual([...pendingSourceIssueIds([
    {title:'Source-verified editorial refresh for issue #7233',state:'open',head:{ref:'untrusted/branch'}},
    {title:'Source-verified editorial refresh for issue #7233',state:'open',head:{ref:'automation/sitewide-editorial-fake'}},
  ])],[]);
});

test('scheduled successive runs rotate all source-page candidates including no-op first result',()=>{
  const pending = [{page:'/destination/a'},{page:'/destination/b'},
    {page:'/destination/c'},{page:'/destination/d'}];
  assert.deepEqual(rotateCandidates(pending,1).map(x=>x.page),[
    '/destination/a','/destination/b','/destination/c','/destination/d']);
  assert.deepEqual(rotateCandidates(pending,2).map(x=>x.page),[
    '/destination/b','/destination/c','/destination/d','/destination/a']);
  assert.deepEqual(rotateCandidates(pending,3).map(x=>x.page),[
    '/destination/c','/destination/d','/destination/a','/destination/b']);
  assert.deepEqual(rotateCandidates(pending,4).map(x=>x.page),[
    '/destination/d','/destination/a','/destination/b','/destination/c']);
  assert.deepEqual(rotateCandidates(pending,5),pending);
  assert.deepEqual(rotateCandidates([],1),[]);
  assert.throws(()=>rotateCandidates(pending,0),/run number/);
});

test('complete open source backlog discovery includes old issues beyond page 1 and old top-45 cap',async()=>{
  const issue = number => ({number,state:'open',title:'Official source refresh needed',
    body:'https://texasdefined.com/event/a-christmas-affair https://www.jlaustin.org/a-christmas-affair/',
    updated_at:'2026-11-20T00:00:00Z'});
  const first=Array.from({length:100},(_,i)=>issue(1000+i));
  first[0]={...first[0],pull_request:{url:'https://api.github.com/repos/owner/repo/pulls/1'}};
  const second=[issue(2000),issue(2001)];
  const calls=[];
  const fetcher=async url=>{
    const page=Number(new URL(url).searchParams.get('page'));
    calls.push(page);
    return {ok:true,json:async()=>page===1?first:second};
  };
  const found=await loadIssues(fetcher,{Authorization:'Bearer fixture'});
  assert.deepEqual(calls,[1,2]);
  assert.equal(found.length,101);
  assert.ok(found.some(v=>v.number===2001),'older issue beyond first 100 not lost');
  assert.ok(!found.some(v=>v.number===1000),'pull requests are not eligible issues');
  assert.ok(found.every(sourceReviewEligible));
});
test('incomplete GitHub issue list fails closed instead of claiming complete sitewide coverage',async()=>{
  let pages=0;
  const endless=async()=>{pages++;return {ok:true,json:async()=>
    Array.from({length:100},(_,i)=>({number:pages*100+i,updated_at:'2026-11-20'}))};};
  await assert.rejects(loadIssues(endless,{Authorization:'Bearer fixture'}),/refuse truncated sitewide source refresh/);
  assert.equal(pages,25);
});

const synchronousEditorialMerge = 'result="$(gh api --method PUT "repos/$REPO/pulls/$pr/merge" -f sha="$validated_sha" -f merge_method=merge)"';
function assertProtectedEditorialMerge(finisher) {
  const merge=finisher.indexOf(synchronousEditorialMerge);
  const resultGate=finisher.indexOf('jq -e \'.merged==true and (.sha|test("^[0-9a-f]{40}$"))\' <<<"$result" >/dev/null');
  const mergeSha=finisher.indexOf('merge_sha="$(jq -er .sha <<<"$result")"');
  const prRead=finisher.indexOf('pr_state="$(gh api "repos/$REPO/pulls/$pr")"');
  const receipt=finisher.indexOf('jq -e --arg head "$validated_sha" --arg merge "$merge_sha" \'.merged==true and .head.sha==$head and .merge_commit_sha==$merge\' <<<"$pr_state" >/dev/null');
  const ancestry=finisher.indexOf('git merge-base --is-ancestor "$validated_sha" origin/main || {');
  const currentMain=finisher.indexOf('if [[ "$(git rev-parse origin/main)" != "$merge_sha" || "$(git ls-remote --exit-code origin refs/heads/main | cut -f1)" != "$merge_sha" ]]; then');
  const deploy=finisher.indexOf('gh workflow run deploy-production.yml --ref main --repo "$REPO"');
  assert.ok(merge>=0,'protected synchronous merge must match the exact validated head');
  assert.ok(resultGate>merge && mergeSha>resultGate,'must fail unless merge succeeds with a full SHA before recording the receipt');
  assert.ok(prRead>mergeSha && receipt>prRead,'must independently re-read exact merged PR head and merge SHA');
  assert.ok(ancestry>receipt && currentMain>ancestry,'must prove validated source in current main and refuse a moved main');
  assert.match(finisher.slice(currentMain,deploy),/No competing dispatch[\s\S]*?exit 0[\s\S]*?fi/,'must stop before dispatch if main advanced');
  assert.ok(deploy>currentMain,'deploy dispatch must run ONLY after exact confirmed protected merge');
  assert.ok(!/gh\s+pr\s+merge[^\n]*--auto/.test(finisher),'no persistent queued merge');
}
test('automated source-backed PR merge requests real protected production deployment',()=>{
  const finisher=fs.readFileSync(new URL('../../.github/workflows/finish-sitewide-source-backed-rewrite.yml',import.meta.url),'utf8');
  assertProtectedEditorialMerge(finisher);
  for (const [needle,replacement] of [
    ['-f sha="$validated_sha"','-f sha="$unverified_sha"'],
    ['.merged==true and (.sha|test("^[0-9a-f]{40}$"))','.merged==false'],
    ['and .head.sha==$head and .merge_commit_sha==$merge','and .head.sha==$head'],
    ['git merge-base --is-ancestor "$validated_sha" origin/main || {','echo "skip ancestry"'],
    ['if [[ "$(git rev-parse origin/main)" != "$merge_sha"','if [[ "$(git rev-parse origin/main)" == "$merge_sha"'],
    ['No competing dispatch." >> "$GITHUB_STEP_SUMMARY"\n            exit 0','No competing dispatch." >> "$GITHUB_STEP_SUMMARY"\n            echo continue'],
  ]) {
    assert.ok(finisher.includes(needle),'negative control must mutate the real workflow');
    assert.throws(()=>assertProtectedEditorialMerge(finisher.replace(needle,replacement)));
  }
});


test('curated official event .net/.tv and military source hosts are not silently excluded', () => {
  const urls = ['https://austinpowwow.net/', 'https://www.jbsa.mil/GreatTexasAirshow/',
    'https://texasstaterailroad.net/the-polar-express/', 'https://www.sabiff.tv/'];
  for (const url of urls) assert.deepEqual(findOfficialSourceUrls(url), [url]);
  assert.deepEqual(findOfficialSourceUrls('https://austinpowwow.net.untrusted.net/ https://random-unregistered.tv/'), []);
});


test('past rewrites become eligible again at the actual source review cadence, never permanently exempt', () => {
  const checked = Date.parse('2026-11-20T00:00:00Z');
  const daily = {context:'review cadence: 1 day(s)'};
  const weekly = {context:'review cadence: 7 day(s)'};
  assert.equal(reviewCooldownActive(daily, checked, checked + 86399999), true);
  assert.equal(reviewCooldownActive(daily, checked, checked + 86400000), false);
  assert.equal(reviewCooldownActive(weekly, checked, checked + 6 * 86400000), true);
  assert.equal(reviewCooldownActive(weekly, checked, checked + 7 * 86400000), false);
  assert.equal(reviewCooldownActive({}, NaN, checked), false);
  assert.equal(reviewCooldownActive({}, checked + 1000, checked), false);
});


test('pending protected edit locks only its exact page, not the entire umbrella issue',()=>{
  const p={number:7512,title:'Source-verified editorial refresh for issue #7233',state:'open',
    head:{ref:'automation/sitewide-editorial-44989525871'},
    files:[{filename:evidencePathFor(7233,'/event/galveston-island-shrimp-festival'),status:'added'},
      {filename:'src/data/major-event-expanded-authority-tranche57.server.ts',status:'modified'}]};
  const locks=pendingSourceLocks([p]);
  assert.ok(sourcePairLocked(locks,7233,'/event/galveston-island-shrimp-festival'));
  assert.ok(!sourcePairLocked(locks,7233,'/event/dallas-zoo-lights'));
  assert.ok(!sourcePairLocked(locks,7212,'/event/galveston-island-shrimp-festival'));
  const fallback=pendingSourceLocks([{...p,files:undefined}]);
  assert.ok(sourcePairLocked(fallback,7233,'/event/dallas-zoo-lights'));
  const legacy=pendingSourceLocks([{...p,files:[{filename:'ops/editorial/auto-rewrite-evidence/issue-7233.json',status:'modified'}]}]);
  assert.ok(sourcePairLocked(legacy,7233,'/event/dallas-zoo-lights'));
  const mixed=pendingSourceLocks([p,{...p,files:undefined}]);
  assert.ok(sourcePairLocked(mixed,7233,'/event/dallas-zoo-lights'));
  assert.equal(pendingSourceLocks([{...p,head:{ref:'untrusted/branch'}}]).size,0);
});


test('Alvin source alerts resolve to the affected canonical guides rather than an unrelated museum record',()=>{
  const source='https://frobergsfarm.com/';
  assert.deepEqual(issuePageSourcePairs('SOURCE_CHANGED '+source).map(x=>[x.page,x.sourceUrl]),[
    ['/city/alvin',source],['/county/brazoria',source]
  ]);
  const mural='https://alvinmuseum.org/tour-18_emigrants-at-nightfall-mural/';
  assert.deepEqual(issuePageSourcePairs('SOURCE_CHANGED '+mural).map(x=>x.page),['/city/alvin','/county/brazoria','/destination/alvin-historical-museum']);
});


test('trusted editorial finisher periodically retries the oldest stranded bot PR without drafting new content',()=>{
  const finisher=fs.readFileSync(new URL('../../.github/workflows/finish-sitewide-source-backed-rewrite.yml',import.meta.url),'utf8');
  assert.ok(finisher.includes("cron: '17 8 * * *'"));
  assert.ok(finisher.includes("github.event_name == 'schedule'"));
  assert.ok(finisher.includes('elif [[ "$EVENT_NAME" = push || "$EVENT_NAME" = schedule ]]; then'));
  assert.ok(finisher.includes('sort_by(.createdAt)'));
  assert.ok(finisher.includes('"$author" == \'github-actions[bot]\''));
  assert.ok(finisher.includes('--base=origin/main --live-sources'));
  assert.ok(finisher.includes(synchronousEditorialMerge),'retry uses exact validated head for synchronous protected merge');
  assertProtectedEditorialMerge(finisher);
  assert.match(finisher,/Editorial PR left open for the existing scheduled finisher:[\s\S]*?exit 0/,'active proof deferral preserves the retryable PR');
  assert.ok(!finisher.includes('openai/codex-action'));
});


test('exact football official source queue stays in its no-paid scheduled remediation lane',()=>{
  const body='https://texasdefined.com/texas-high-school-football-teams/pettus official first-party source https://www.pettusisd.org/221130_2';
  const issue={state:'open',title:'Football official sources: date-sensitive changes require verified editorial review',body};
  assert.ok(issuePageSourcePairs(body).length>0);
  assert.equal(sourceReviewEligible(issue),false);
  assert.equal(sourceReviewEligible({...issue,title:'Independent verified school source review'}),true);
});

test('waterpark authority #5065 stays exclusively in its no-paid source remediation lane',()=>{
  const issue={state:'open',title:'Independent source review',number:9999,body:'https://texasdefined.com/explore/water-parks/frisco-water-park official source https://www.friscotexas.gov/1254/Frisco-Water-Park'};
  // Use a recognized canonical page as a positive control so this tests the exclusion, not lack of a route parser.
  const control={...issue,body:'https://texasdefined.com/city/bryan official source https://www.destinationbryan.com/history/'};
  assert.equal(sourceReviewEligible(control),true);
  assert.equal(sourceReviewEligible({...control,number:5065}),false);
  assert.equal(sourceReviewEligible({...control,title:'Complete Texas statewide water-park authority census and publish verified individual guides'}),false);
  assert.equal(sourceReviewEligible({...control,title:'Independent water park source review'}),true);
});

test('existing all-guide remediation owner #4702 remains outside paid source writer',()=>{
 const control={state:'open',number:9999,title:'Independent source review',body:'https://texasdefined.com/city/bryan official source https://www.destinationbryan.com/history/'};
 assert.equal(sourceReviewEligible(control),true);
 assert.equal(sourceReviewEligible({...control,number:4702}),false);
 assert.equal(sourceReviewEligible({...control,title:'TexasDefined: complete all-guide authority remediation'}),false);
});

test('dedicated Bryan correction queues never enter the paid source writer',()=>{
  const issue={state:'open',title:'Official source freshness',number:9999,
    body:'https://texasdefined.com/city/bryan official source https://www.destinationbryan.com/history/'};
  assert.equal(sourceReviewEligible(issue),true, 'an unrelated explicitly eligible source-review ticket remains eligible');
  assert.equal(sourceReviewEligible({...issue,number:8207}),false, 'existing Bryan discovery issue stays excluded after a rename');
  assert.equal(sourceReviewEligible({...issue,title:'[Events] Destination Bryan daily source watch'}),false, 'recreated discovery queue is excluded');
  assert.equal(sourceReviewEligible({...issue,title:'[Events] Bryan date and venue exception queue'}),false, 'deterministic exception queue is excluded even with matched official sources');
  assert.equal(sourceReviewEligible({...issue,title:'[Events] Bryan museum source review'}),true, 'no broad Bryan or event exclusion');
});

test('official source excerpt prefers semantic event content over large global navigation',async()=>{
  const navigation='City Menu Departments Government Services '.repeat(250);
  const facts='Synthetic event title. '+('Synthetic factual paragraph for this extraction test only. '.repeat(8));
  const html='<html><head><title>Global chrome</title></head><header>'+navigation+'</header><nav>'+navigation+'</nav><main><article><header><h1>Synthetic event title.</h1></header><p>'+facts.slice('Synthetic event title. '.length)+'</p><aside>Meaningful content aside.</aside><nav>In-article relevant context.</nav></article></main><footer>'+navigation+'</footer></html>';
  assert.equal(sourceText(html),facts.trim()+' Meaningful content aside. In-article relevant context.');
  assert.equal(sourceText('<div role="main"><h1>Title</h1><p>Literal &amp; source.</p></div>'),'Title Literal & source.');
  assert.equal(sourceText('<header>Menu</header><article><header>Actual date heading.</header><p>Literal source.</p></article>'),'Actual date heading. Literal source.');
  assert.equal(sourceText('<nav>'+navigation+'</nav><div><h1>Title</h1><p>Literal fallback.</p></div>'),'Title Literal fallback.');
  for(const invalid of ['<nav>'+navigation+'</nav>','<div>'+navigation+'</div>','<main>Short.</main><footer>'+navigation+'</footer>','<main>One</main><main>Two</main>','<article>One</article><article>Two</article>','<div>'.repeat(257)+'text'])assert.ok(sourceText(invalid).length<250);
  assert.equal(sourceText('Literal official plain text &amp; evidence.','text/plain'),'Literal official plain text & evidence.');
  const calls=[];const fetcher=async(url,opts)=>{calls.push([url,opts.redirect]);return {status:200,headers:{get:k=>k==='content-type'?'text/html':null},text:async()=>html};};
  const evidence=await officialExcerpt('https://example.gov/source',fetcher);
  assert.equal(evidence.excerpt,sourceText(html));assert.deepEqual(calls,[['https://example.gov/source','manual']]);
  const onlyNav=await officialExcerpt('https://example.gov/source',async()=>({status:200,headers:{get:k=>k==='content-type'?'text/html':null},text:async()=>'<nav>'+navigation+'</nav>'}));
  assert.equal(onlyNav,null);
  const shortMain=await officialExcerpt('https://example.gov/source',async()=>({status:200,headers:{get:k=>k==='content-type'?'text/html':null},text:async()=>'<nav>'+navigation+'</nav><main>Short.</main>'}));
  assert.equal(shortMain,null);
});

test('sitewide paid draft has only the four documented natural windows and manual trigger',()=>{
  const workflow=fs.readFileSync(new URL('../../.github/workflows/sitewide-source-backed-rewrite.yml',import.meta.url),'utf8');
  const events=workflow.match(/^on:\n([\s\S]*?)^permissions:/m)?.[1];assert.ok(events);
  const uncommented=events.split('\n').filter(line=>line.trim()&&!line.trim().startsWith('#')).join('\n');
  assert.equal(uncommented,"  schedule:\n    - cron: '47 4,10,16,22 * * *'\n  workflow_dispatch:");
  assert.ok(!/^\s+(?:push|pull_request|workflow_run|repository_dispatch):/m.test(events));
  assert.ok(workflow.includes("if: needs.select.outputs.selected == 'true'"));
  assert.ok(workflow.includes('uses: openai/codex-action@v1'));
  assert.ok(workflow.includes('group: texasdefined-sitewide-source-backed-rewrite'));
  assert.ok(workflow.includes('cancel-in-progress: false'));
});


test('exact beach action queue remains no-paid while unrelated beach source work retains prior eligibility',()=>{
 const body='- /destination/north-packery-beach https://www.corpuschristitx.gov/department-directory/parks-and-recreation/beaches/gulf-beaches/';
 const issue={state:'open',title:'Texas beach source refresh: no-paid editorial action queue',body};
 assert.equal(sourceReviewEligible(issue),false);
 assert.equal(sourceReviewEligible({...issue,title:'Independent beach source review'}),true);
 assert.equal(sourceReviewEligible({...issue,title:'Texas practical and deadline source refresh: no-paid editorial action queue'}),false);
 assert.equal(sourceReviewEligible({...issue,title:'Independent practical source review'}),true);
});
