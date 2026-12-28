import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseExistingCountySnapshot, preserveSourcedCountyLinks, isAmbiguousCountyWithdrawal, applyQuarantinedCountyRefresh, validateVerifiedCountyInventory} from './county-property-snapshot-codec.mjs';

import {canonicalCountySlugs,validateCountyMap,MAP_PATH} from './county-appraisal-directory.mjs';
const officialMap=validateCountyMap(JSON.parse(readFileSync(MAP_PATH,'utf8')),canonicalCountySlugs(readFileSync('src/data/texas-places.ts','utf8')));
const historicalCurated=["angelina","bee","bell","bexar","collingsworth","comal","denton","fisher","hays","hidalgo","leon","lubbock","sabine","smith","terrell","travis","washington"];
const historicalSupplement=["anderson","aransas","bandera","bastrop","baylor","bosque","brazoria","brewster","burnet","caldwell","cameron","camp","carson","cochran","coke","collin","comanche","coryell","culberson","dawson","deaf-smith","eastland","ellis","fayette","foard","fort-bend","franklin","garza","grayson","hardeman","hardin","harris","henderson","hill","hood","hopkins","hutchinson","jack","jim-hogg","johnson","kaufman","kimble","kleberg","lamb","lampasas","liberty","loving","lynn","matagorda","mcculloch","mcmullen","midland","milam","mills","mitchell","montgomery","moore","navarro","newton","nolan","nueces","ochiltree","oldham","panola","parker","polk","potter","rains","real","reeves","robertson","rockwall","rusk","san-augustine","san-patricio","schleicher","shackelford","stephens","stonewall","sutton","tarrant","taylor","throckmorton","tyler","uvalde","victoria","waller","wheeler","wise","young","zapata"];
const curated=readFileSync('src/data/property/county-property-enrichment.generated.ts','utf8');
const extra=readFileSync('src/data/property/county-property-supplement.server.ts','utf8');

test('the split official county directory decodes all historical contacts without a data-loss fallback',()=>{
  const first=parseExistingCountySnapshot(curated);
  const second=parseExistingCountySnapshot(extra,'COUNTY_PROPERTY_SUPPLEMENT');
  validateVerifiedCountyInventory(first,second,officialMap,historicalCurated,historicalSupplement);
  assert.deepEqual(Object.keys(first).sort(),historicalCurated.slice().sort());
  assert.equal(first.bell.links.propertySearchUrl,'https://esearch.bellcad.org/');
  assert.ok(second.anderson.sourceUrls.some(url=>url.endsWith('/anderson.php')));
});

test('malformed, empty or truncated source snapshots cannot silently wipe previously verified county evidence',()=>{
  assert.throws(()=>parseExistingCountySnapshot(''),/does not export/);
  assert.throws(()=>parseExistingCountySnapshot(curated.slice(0,-6)),/Truncated/);
  assert.match(curated, /lastVerifiedAt:\s*'20\d{2}-\d{2}-\d{2}'/, 'Fixture must contain a real record date, not only the TS type declaration');
  assert.throws(()=>parseExistingCountySnapshot(curated.replace(/lastVerifiedAt:\s*'20\d{2}-\d{2}-\d{2}'/, "badLastVerifiedAt: '2026-10-27'")),/Corrupt/);
  assert.throws(()=>parseExistingCountySnapshot(extra,'COUNTY_PROPERTY_ENRICHMENT'),/does not export/);
});

test('trailing TS commas and punctuation within an office name are preserved',()=>{
  const fixture=[
    'export const COUNTY_PROPERTY_ENRICHMENT = {',
    '  test: { sourceUrls: [\'https://state.gov/counties/test.php\',], lastVerifiedAt: \'2026-10-21\', note: \'City, tax office; O\\\'Brien\', },',
    '};',
  ].join('\n');
  const result=parseExistingCountySnapshot(fixture);
  assert.equal(result.test.note,"City, tax office; O'Brien");
  assert.equal(result.test.sourceUrls.length,1);
});


test('preserve separately verified same-office tax search/payment links without overwriting new directory authority',()=>{
  const old = parseExistingCountySnapshot(curated).bell;
  // The generated snapshot legitimately advances its verified date. Keep the
  // positive unit test anchored to that source date, not yesterday's calendar.
  const sourceDay = old.lastVerifiedAt;
  const refreshed = {
    appraisalDistrict: {websiteUrl:'https://bellcad.org/'},
    taxOffice: {websiteUrl:'https://www.bellcountytx.com/'},
    links: {appraisalDistrictUrl:'https://bellcad.org/',taxOfficeUrl:'https://www.bellcountytx.com/'},
    sourceUrls: ['https://comptroller.texas.gov/taxes/property-tax/county-directory/bell.php'],
    lastVerifiedAt:sourceDay,
  };
  const merged = preserveSourcedCountyLinks(old,refreshed,sourceDay);
  assert.equal(merged.links.propertySearchUrl,old.links.propertySearchUrl);
  assert.equal(merged.links.paymentUrl,old.links.paymentUrl);
  assert.deepEqual(merged.appraisalDistrict,refreshed.appraisalDistrict);
  assert.deepEqual(merged.taxOffice,refreshed.taxOffice);
  assert.ok(merged.sourceUrls.includes(old.links.propertySearchUrl));
  assert.ok(merged.sourceUrls.includes(old.links.paymentUrl));
  assert.equal(merged.lastVerifiedAt,refreshed.lastVerifiedAt);
});

test('never resurrect payment URLs with old office hosts, missing sources or stale review dates',()=>{
  const old = parseExistingCountySnapshot(curated).bell;
  const sourceDay = old.lastVerifiedAt;
  const fresh = {
    appraisalDistrict:{websiteUrl:'https://new-cad.example.org/'},
    taxOffice:{websiteUrl:'https://new-tax.example.org/'},
    links:{appraisalDistrictUrl:'https://new-cad.example.org/',taxOfficeUrl:'https://new-tax.example.org/'},
    sourceUrls:['https://comptroller.texas.gov/taxes/property-tax/county-directory/bell.php'],
    lastVerifiedAt:sourceDay,
  };
  assert.equal(preserveSourcedCountyLinks(old,fresh,sourceDay),fresh);
  const sameHost = {...fresh,appraisalDistrict:{websiteUrl:'https://bellcad.org/'}};
  assert.equal(preserveSourcedCountyLinks({...old,sourceUrls:[]},sameHost,sourceDay),sameHost);
  assert.equal(preserveSourcedCountyLinks({...old,lastVerifiedAt:'2024-01-01'},sameHost,sourceDay),sameHost);
  const yesterday=new Date(Date.parse(sourceDay+'T00:00:00Z')-86400000).toISOString().slice(0,10);
  assert.equal(preserveSourcedCountyLinks(old,sameHost,yesterday),sameHost,
    'A source verified tomorrow must not be retained as if verified today');
  assert.equal(preserveSourcedCountyLinks({...old,links:{...old.links,paymentUrl:'http://bellcad.org/pay-property-taxes/'}},sameHost,sourceDay).links.paymentUrl,undefined);
});

test('the refreshed official directory wins for explicitly supplied new payment destinations',()=>{
  const prior = parseExistingCountySnapshot(curated).bell;
  const sourceDay = prior.lastVerifiedAt;
  const fresh = {
    appraisalDistrict:{websiteUrl:'https://bellcad.org/'},
    taxOffice:{websiteUrl:'https://www.bellcountytx.com/'},
    links:{paymentUrl:'https://bellcad.org/new-official-payment/',appraisalDistrictUrl:'https://bellcad.org/'},
    sourceUrls:['https://comptroller.texas.gov/taxes/property-tax/county-directory/bell.php'],
    lastVerifiedAt:sourceDay,
  };
  const actual = preserveSourcedCountyLinks(prior,fresh,sourceDay);
  assert.equal(actual.links.paymentUrl,fresh.links.paymentUrl);
  assert.equal(actual.links.propertySearchUrl,prior.links.propertySearchUrl);
  assert.ok(!actual.sourceUrls.includes(prior.links.paymentUrl),'Do not retain superseded payment URL in active source list');
});


test('reachable official pages cannot silently remove recently verified counties on parser or security failures',()=>{
  const old=parseExistingCountySnapshot(curated);
  const prior=old.bell;
  const county={slug:'bell'};
  const parseFailed={county,fetched:true,enrichment:null,audit:{appraisalSourceUpdated:'2026-08-21',taxOfficeSourceUpdated:'2025-03-03',appraisalCurrent:true,taxOfficeCurrent:true}};
  assert.equal(isAmbiguousCountyWithdrawal(prior,parseFailed,'2026-10-27'),true);
  assert.equal(isAmbiguousCountyWithdrawal(prior,{...parseFailed,audit:{}},'2026-10-27'),true);
  assert.equal(isAmbiguousCountyWithdrawal(prior,{...parseFailed,fetched:false},'2026-10-27'),false);
  assert.equal(isAmbiguousCountyWithdrawal(prior,{...parseFailed,enrichment:prior},'2026-10-27'),false);
  assert.equal(isAmbiguousCountyWithdrawal(undefined,parseFailed,'2026-10-27'),false);
  const contradictoryStale={
    ...parseFailed,audit:{appraisalSourceUpdated:'2023-05-05',taxOfficeSourceUpdated:'2025-03-03',appraisalCurrent:false,taxOfficeCurrent:true}
  };
  assert.equal(isAmbiguousCountyWithdrawal(prior,contradictoryStale,'2026-10-27'),true,
    'A new contradictory stale date cannot delete a previously source-current office');
  const oldExpired={...prior,sourceUpdatedAt:{appraisalDistrict:'2023-01-01',taxOffice:'2023-01-01'}};
  assert.equal(isAmbiguousCountyWithdrawal(oldExpired,contradictoryStale,'2026-10-27'),false,
    'Only independently confirmed stale dates plus previously expired source evidence allow withdrawal');
  assert.equal(isAmbiguousCountyWithdrawal(oldExpired,{...parseFailed,audit:{}},'2026-10-27'),true,
    'A missing later source is not proof of an expired county office withdrawal');
});

test('quarantine failed reachable official pages without blocking independently verified county updates',()=> {
  const previous=parseExistingCountySnapshot(curated);
  const bell=previous.bell;
  const uncertain={county:{slug:'bell'},fetched:true,enrichment:null,
    audit:{appraisalSourceUpdated:'2026-08-21',taxOfficeSourceUpdated:'2025-03-03',appraisalCurrent:true,taxOfficeCurrent:true}};
  const newCounty={...bell,lastVerifiedAt:'2026-10-28',sourceUrls:[...bell.sourceUrls]};
  const verified={county:{slug:'fresh'},fetched:true,enrichment:newCounty};
  const confirmedStale={county:{slug:'denton'},fetched:true,enrichment:null,
    audit:{appraisalSourceUpdated:'2023-01-01',taxOfficeSourceUpdated:'2025-01-01',appraisalCurrent:false,taxOfficeCurrent:true}};
  const unreachable={county:{slug:'bexar'},fetched:false,enrichment:null};
  const results=[uncertain,verified,confirmedStale,unreachable];
  const retainedOldSource={...previous,denton:{...previous.denton,
    sourceUpdatedAt:{appraisalDistrict:'2023-01-01',taxOffice:'2023-01-01'}}};
  const quarantine=new Set(results.filter(row=>isAmbiguousCountyWithdrawal(retainedOldSource[row.county.slug],row,'2026-10-28')).map(row=>row.county.slug));
  assert.deepEqual([...quarantine],['bell']);
  const next=applyQuarantinedCountyRefresh(retainedOldSource,results,quarantine);
  assert.deepEqual(next.bell,bell,'Quarantined verified record unchanged, including verification timestamp');
  assert.equal(next.fresh.lastVerifiedAt,'2026-10-28','Independent fresh record advances');
  assert.equal(next.denton,undefined,'Affirmatively stale source can withdraw record');
  assert.deepEqual(next.bexar,previous.bexar,'Fetch failure cannot delete record');
  assert.equal(Object.keys(previous).length,17,'Previously sourced fixture remains intact');
});
test('every previously fresh verified source refuses a contradictory stale-page withdrawal',()=> {
  const old={...parseExistingCountySnapshot(curated),
    ...parseExistingCountySnapshot(extra,'COUNTY_PROPERTY_SUPPLEMENT')};
  const selected=['deaf-smith','fort-bend','jim-hogg','san-augustine','san-patricio'];
  for(const slug of selected){
    const prior=old[slug];
    assert.ok(prior?.sourceUpdatedAt?.appraisalDistrict && prior?.sourceUpdatedAt?.taxOffice,
      'County must have both prior official source update dates: '+slug);
    const falselyStale={county:{slug},fetched:true,enrichment:null,
      audit:{appraisalSourceUpdated:'2023-01-01',taxOfficeSourceUpdated:'2025-01-01',
        appraisalCurrent:false,taxOfficeCurrent:true}};
    const sourceDay=[prior.sourceUpdatedAt.appraisalDistrict,prior.sourceUpdatedAt.taxOffice].sort().at(-1);
    assert.equal(isAmbiguousCountyWithdrawal(prior,falselyStale,sourceDay),true,
      'Current Comptroller source-backed county must not disappear on contradictory date: '+slug);
  }
});

test('scheduled importer permanently invokes quarantined non-destructive reconciliation',()=> {
  const importer=readFileSync('scripts/data/sync-county-property-data.mjs','utf8');
  assert.match(importer,/const ambiguousSlugs = new Set\(ambiguousWithdrawals\.map\(/);
  assert.match(importer,/applyQuarantinedCountyRefresh\(merged, results, ambiguousSlugs\)/);
  assert.match(importer,/Prior records and their verification dates were preserved, not reverified/);
  assert.doesNotMatch(importer,/else if \(fetched\) delete merged\[county\.slug\]/);
});

test('protected finisher and inventory bind all retained and new records to the exact official 254-county map',()=>{
  const first=parseExistingCountySnapshot(curated), second=parseExistingCountySnapshot(extra,'COUNTY_PROPERTY_SUPPLEMENT');
  const current=validateVerifiedCountyInventory(first,second,officialMap,historicalCurated,historicalSupplement);
  assert.equal(Object.keys(current).length,Object.keys(first).length+Object.keys(second).length);
  assert.equal(officialMap['jim-wells'],'https://comptroller.texas.gov/taxes/property-tax/county-directory/jimwells.php');
  const finisher=readFileSync('.github/workflows/finish-county-property-refresh.yml','utf8');
  assert.match(finisher,/const officialSourceUrl = slug => officialMap\[slug\]/);
  assert.equal((finisher.match(/officialSourceUrl\(slug\)/g)??[]).length,2);
  assert.match(finisher,/validateCountyMap\(JSON\.parse\(readFileSync\(MAP_PATH/);
  const extraSlugs=Object.keys(officialMap).filter(slug=>!current[slug]).slice(0,4);
  assert.equal(extraSlugs.length,4);
  const added=Object.fromEntries(extraSlugs.map(slug=>[slug,{...second.anderson,sourceUrls:[officialMap[slug]]}]));
  assert.equal(Object.keys(validateVerifiedCountyInventory(first,{...second,...added},officialMap,historicalCurated,historicalSupplement)).length,Object.keys(current).length+4);
  const missing={...second};delete missing.anderson;
  assert.throws(()=>validateVerifiedCountyInventory(first,missing,officialMap,historicalCurated,historicalSupplement),/historical/);
  assert.throws(()=>validateVerifiedCountyInventory(first,{...second,bell:first.bell},officialMap,historicalCurated,historicalSupplement),/duplicate/);
  assert.throws(()=>validateVerifiedCountyInventory(first,{...second,[extraSlugs[0]]:{...added[extraSlugs[0]],sourceUrls:[officialMap.anderson]}},officialMap,historicalCurated,historicalSupplement),/provenance/);
  assert.throws(()=>validateVerifiedCountyInventory(first,{...second,'not-a-county':second.anderson},officialMap,historicalCurated,historicalSupplement),/provenance/);
});

test('county finisher does not abandon a fully validated bot PR for unrelated protected main commits',()=>{
  const finisher=readFileSync('.github/workflows/finish-county-property-refresh.yml','utf8');
  assert.ok(finisher.includes('validated_base_sha="$(git rev-parse origin/main)"'));
  assert.ok(finisher.includes('git merge-base --is-ancestor "$validated_base_sha" origin/main'));
  assert.ok(finisher.includes('git diff --name-only "$validated_base_sha" origin/main'));
  for(const mandatory of [
    'src/data/property/*', 'scripts/data/county-*',
    'scripts/data/sync-county-property-data.mjs',
    '.github/workflows/finish-county-property-refresh.yml',
    '.github/workflows/sync-county-property-data.yml',
    '.github/workflows/validate.yml', '.github/workflows/merge-gate.yml',
    'scripts/ci/*', 'package-lock.json',
  ]) assert.ok(finisher.includes(mandatory),'Missing main-drift safety boundary: '+mandatory);
  assert.ok(finisher.includes('scripts/ci/prepare-football-b010-*') &&
    finisher.includes('scripts/ci/verify-football-b009-*'),
    'Only B009/B010 helpers isolated from required validation may bypass county merge drift');
  assert.ok(!finisher.includes('scripts/ci/validate-football-*') &&
    !finisher.includes('scripts/ci/verify-football-*|'),
    'Football validators used in required CI must not be broadly excluded');
  assert.ok(finisher.includes('scripts/ci/*'),
    'Shared and unclassified CI helpers still invalidate the county merge');
  for (const runner of ['scripts/ci/run-premerge-validation.mjs', 'scripts/ci/run-validation-suite.mjs']) {
    const requiredSuite=readFileSync(runner,'utf8');
    for (const prefix of ['prepare-football-b010-', 'verify-football-b009-']) {
      assert.ok(!requiredSuite.includes(prefix),
        'Do not exempt helpers newly invoked by required protected CI: '+runner+' / '+prefix);
    }
  }
  assert.ok(finisher.includes('git diff --quiet "$validated_base_sha" origin/main -- src/data/property/'));
  assert.ok(finisher.includes('[[ "$(git rev-parse "origin/$branch")" == "$validated_sha" ]]'),
    'The exact validated PR head must be unchanged after GitHub Actions');
  assert.ok(finisher.includes('for attempt in 1 2 3; do'),
    'Main drift must use bounded retry rather than endless validation jobs');
  assert.ok(finisher.includes('validate_county_snapshot() {') &&
    finisher.includes('validate_county_snapshot'),
    'Every retry must recheck 108+ source-backed records without withdrawals');
  assert.ok(finisher.includes('needs_revalidation=true') &&
    finisher.includes('Shared CI changed during attempt $attempt'),
    'Shared CI changes require fresh exact-head protected validation');
  assert.ok(finisher.includes('src/data/property/*|scripts/data/county-*') &&
    finisher.includes('Main changed trusted county source/data after checks'),
    'Main changes in official source or county records must fail closed');
  assert.ok(finisher.includes('git push --force-with-lease="refs/heads/$branch:$validated_sha"'),
    'Data-only refresh must never overwrite a concurrent bot branch update');
  assert.ok(finisher.includes('gh pr merge "$url" --repo "$REPOSITORY" --disable-auto'),
    'Existing deferred auto-merge must be disabled');
  assert.match(finisher, /defer_if_ordinary_reserved\s*\n\s*gh pr merge "\$url" --repo "\$REPOSITORY" --merge --match-head-commit "\$validated_sha"\s*\n\s*\[\[ "\$\(gh api "repos\/\$REPOSITORY\/pulls\/\$number" --jq '\.merged'\)" == true \]\]/,
    'Recheck the ordinary reservation immediately before exact-head direct merge and prove merged state');
  assert.doesNotMatch(finisher, /^\s*gh pr merge[^\n]*\s--auto(?:\s|$)/m,
    'Generated county PRs must never queue auto-merge outside the fence');
  assert.ok(finisher.includes('node scripts/ci/handoff-county-protected-production.mjs --produce'),
    'Completed merge retains its immutable production handoff');
});
