import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {deriveBryanCalendarScope,verifyBryanCalendarWitness} from './bryan-qa-calendar-scope.mjs';

export function bryanArchiveReadiness(report, verifiedWorker, manual, committedSource, expectedRelease) {
  const pending=[];
  assert.match(verifiedWorker,/^[0-9a-f-]{36}$/i,'Require operator-pinned live Worker version');
  const guides=['/city/bryan','/county/brazos','/destination/downtown-bryan-historic-district'];
  const legacyWindows=[['2027-01-08','2027-01-08'],['2027-04-03','2027-04-03']].map(([start,end])=>'/events?location=county%3Abrazos&start='+start+'&end='+end+'#calendar');
  const signed=!!report.archiveProvenance;
  if(signed){
    assert.deepEqual(report.archiveProvenance,expectedRelease,'independent verified deployment identity mismatch');
    assert.equal(expectedRelease.worker,verifiedWorker);
    assert.equal(report.publicOrigin,'https://texasdefined.com','direct public Browser origin required');
    assert.deepEqual(report.closingWorker,{origin:report.publicOrigin,worker:verifiedWorker,status:200});
    assert.ok(typeof committedSource==='string'&&committedSource.length>0,'exact committed source required');
  }
  const dates=signed?deriveBryanCalendarScope(committedSource,report.centralDate,{expanded:true}):legacyWindows.map(path=>({path}));
  if(signed)assert.deepEqual(report.datedScope,dates,'report dates disagree with committed source');
  const cohort=guides.flatMap(path=>['desktop','mobile','ssr'].map(mode=>path+'|'+mode))
    .concat(dates.flatMap(({path})=>['desktop','mobile'].map(mode=>path+'|'+mode)));
  if(signed&&dates.length<6)pending.push({rule:'expanded-calendar-scope-not-yet-deployed'});
  if(!signed)pending.push({rule:'historical-or-diagnostic-not-authenticated-for-archive'});
  assert.deepEqual(report.rows.map(r=>r.path+'|'+r.mode).sort(),cohort.sort(),'exact responsive/SSR route census');
  assert.equal(new Set(report.rows.map(r=>r.path+'|'+r.mode)).size,cohort.length,'no duplicate route/viewport');
  assert.deepEqual(report.failures,[],'hard production gates must pass');
  const measured=new Map();
  for(const x of manual?.entries??[]) {
    const key=JSON.stringify([x.path,x.mode,x.target]);
    assert.ok(!measured.has(key),'duplicate manual measurement');
    assert.equal(x.worker,verifiedWorker,'manual evidence must match exact signed Worker');
    measured.set(key,x);
  }
  for(const row of report.rows){
    assert.equal(row.workerVersion,verifiedWorker,'cross-release browser artifact');
    if(signed){
      assert.ok(row.checks.authenticatedWorker===true&&Object.values(row.checks).every(Boolean));
      const event=dates.find(x=>x.path===row.path);
      if(event){
        assert.ok(row.checks.filteredCanonical&&row.checks.filteredNoIndexFollow&&row.checks.calendarSingleRegion);
        verifyBryanCalendarWitness(event.events,row.calendarMarkers);
      }
    }
    if(row.mode==='ssr')continue;
    assert.deepEqual(row.axe.violations,[],'automated accessibility finding');
    for(const rule of row.axe.incomplete){
      if(rule.id!=='color-contrast'){pending.push({path:row.path,mode:row.mode,rule:rule.id,targets:rule.targets});continue;}
      for(const target of rule.targets){
        const x=measured.get(JSON.stringify([row.path,row.mode,target]));
        // Text over variable photography requires worst-pixel ratio or a
        // demonstrated guarantee; a decorative exemption still requires proof.
        const valid=x?.evidence&&((x.result==='DECORATIVE'&&x.bothVisuallyAndSemanticallyRedundant===true)||
          (x.result==='MEASURED'&&Number.isFinite(x.minimumRatio)&&x.minimumRatio>=(x.isLargeText===true?3:4.5)&&x.usedWorstVisibleBackdrop===true));
        if(!valid)pending.push({path:row.path,mode:row.mode,rule:rule.id,target});
      }
    }
  }
  return {ready:pending.length===0,pending};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [reportPath,worker,manualPath,sourcePath,identityPath]=process.argv.slice(2);
  const report=JSON.parse(readFileSync(reportPath,'utf8'));
  const result=bryanArchiveReadiness(report,worker,manualPath&&manualPath!=='-'?JSON.parse(readFileSync(manualPath,'utf8')):null,sourcePath?readFileSync(sourcePath,'utf8'):undefined,identityPath?JSON.parse(readFileSync(identityPath,'utf8')):undefined);
  console.log(JSON.stringify(result,null,2));
  if(!result.ready)process.exitCode=1;
}
