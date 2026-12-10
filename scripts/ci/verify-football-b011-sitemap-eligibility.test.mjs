import test from 'node:test';
import assert from 'node:assert/strict';
import { verifySchoolSitemapCoverage } from './verify-football-b011-sitemap-eligibility.mjs';
import {currentStagedSchoolSlug,assertHistoricalEligibility} from './football-google-eligibility-policy.mjs';
const staged=currentStagedSchoolSlug();
const origin = 'https://texasdefined.com/texas-high-school-football-teams/';
const xml = (slugs) => '<urlset>' + slugs.map(s => '<url><loc>' + origin + s + '</loc></url>').join('') + '</urlset>';
const fetcher = (google, bing) => async (url) => ({status:200,text:async()=>xml(url.endsWith('/sitemap.xml')?google:bing)});
test('current staged team stays off Google and in Bing while protected Jarrell stays on Google', async () => {
  assert.deepEqual(await verifySchoolSitemapCoverage([staged,'jarrell'],fetcher(['jarrell'],[staged])),[]);
});
test('missing Bing discovery fails closed', async () => {
  assert.match((await verifySchoolSitemapCoverage([staged],fetcher([],[]))).join(' '),/absent from Bing-only sitemap/);
});
test('staged Google leakage fails closed', async () => {
  assert.match((await verifySchoolSitemapCoverage([staged],fetcher([staged],[staged]))).join(' '),/leaked into Google sitemap/);
});
test('protected school missing from primary fails closed', async () => {
  assert.match((await verifySchoolSitemapCoverage(['jarrell'],fetcher([],[]))).join(' '),/absent from Google sitemap/);
});

test('historical staging may expand only after actual production verification and cannot deindex a previously protected school',()=>{
 const reg={schoolRecords:[{slug:'staged',status:'VERIFIED',actualProductionVerified:true}]};
 assert.doesNotThrow(()=>assertHistoricalEligibility(reg,['protected','staged'],['staged'],['protected','staged']));
 assert.throws(()=>assertHistoricalEligibility(reg,['protected','staged'],['staged'],['staged']),/deindexed/);
 reg.schoolRecords[0].actualProductionVerified=false;
 assert.throws(()=>assertHistoricalEligibility(reg,['protected','staged'],['staged'],['protected','staged']),/before production certification/);
});
