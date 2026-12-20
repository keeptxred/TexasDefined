import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, reviewDue, checkEntry, manifest } from './review-resident-service-sources.mjs';

test('exact ten routes and unique official source URLs', () => {
  assert.equal(new Set(manifest.flatMap(row => row.routes)).size, 10);
  assert.equal(new Set(manifest.map(row => row.url)).size, manifest.length);
  assert.ok(manifest.every(({url}) => ['www.dps.texas.gov','www.texas.gov','www.txdmv.gov','comptroller.texas.gov','www.txdot.gov','gis.puc.texas.gov','opuc.texas.gov','www.puc.texas.gov'].includes(new URL(url).hostname)));
});
test('notice changes, source failure and PDF mismatch rather than blindly updating review dates', async () => {
  const entry = {markers: [/coming soon/i], url:'https://www.dps.texas.gov', routes:['/texas-drivers-license']};
  assert.equal(classify(entry,{status:200,body:'<p>Coming <strong>soon</strong></p>',contentType:'text/html'}).result,'markers-present');
  assert.equal(classify(entry,{status:200,body:'<script>coming soon</script><p>Now available</p>',contentType:'text/html'}).result,'source-changed');
  assert.equal(classify(entry,{status:403,body:'Coming soon',contentType:'text/html'}).result,'unverified-http');
  assert.equal(classify({pdf:true},{status:200,body:'Login',contentType:'text/html'}).result,'source-changed');
  assert.equal(classify({pdf:true},{status:200,body:'%PDF-example',contentType:'application/pdf'}).result,'reachable-only');
  const bexar = manifest.find(row => row.url.includes('bexar-county-emission'));
  assert.equal(classify(bexar,{status:200,body:'<p>Nov 1<sup>st</sup>, 2026</p>',contentType:'text/html'}).result,'markers-present');
  assert.equal(classify({interactive:true},{status:200,body:'<html>' + 'x'.repeat(200) + '</html>',contentType:'text/html'}).result,'reachable-only');
  assert.equal((await checkEntry(entry, async () => {throw Error('network');})).result,'unverified-transport');
  assert.equal(reviewDue(new Date('2027-01-16T00:00:00Z')),false);
  assert.equal(reviewDue(new Date('2027-01-17T00:00:00Z')),true);
});

test('protect high-impact corrections, decision support and readable schema parity', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (file) => readFileSync(new URL('../../../' + file, import.meta.url),'utf8');
  const entryText = (name, file) => {
    const all = read(file);
    const start = all.indexOf('  "' + name + '": {');
    assert.ok(start >= 0);
    const end = all.indexOf('\n  "', start + 1);
    return all.slice(start, end < 0 ? all.length : end);
  };
  const common = 'src/data/priority-search-pages.ts';
  const services = 'src/data/priority-search-pages-public-services.ts';
  const checks = [
    ['track-texas-drivers-license', services, ['eight-digit','MMDDYYYY','mailing, not guaranteed doorstep delivery','dLStatus.aspx','Card status decisions']],
    ['texas-by-texas-txt', services, ['age 18 or older','DPS or TxDMV services until','Account creation and service eligibility are different','i-dont-have-texas-dl-or-id-can-i-still-create-txt-account']],
    ['texas-drivers-license', common, ['December 9, 2026','coming soon','TexasDLDirect','within 30 days']],
    ['texas-dmv', common, ['County tax office versus a TxDMV Regional Service Center','30 days','is not a buyer\'s title application']],
    ['texas-vehicle-registration', common, ['November 1, 2026','Form 130-U','registration-only option','Texas vehicle record tasks']],
    ['replace-texas-registration-receipt',services,['VTR-275','VTR-60','does not accept emailed','$2 duplicate receipt']],
    ['texas-toll-tags','src/data/priority-search-pages-public-services-current.ts',['one tag per vehicle','not to transfer','Texas toll tag choices by situation','HCTRA']],
  ];
  for (const [slug,file,markers] of checks) {
    const value = entryText(slug,file);
    for (const marker of markers) assert.ok(value.includes(marker), slug + ': ' + marker);
    assert.match(value,/updated: "December 17, 2026"/);
    assert.match(value,/"?table"?:/);
  }
  const renewal = read('src/components/editorial/VehicleRegistrationRenewalPage.tsx');
  const fees = read('src/components/editorial/VehicleRegistrationFeesTaxesPage.tsx');
  const utilities = read('src/components/relocation/RelocationServiceFinder.tsx');
  const schema = read('src/components/editorial/VehicleRegistrationAuthoritySchema.tsx');
  for (const marker of ['November 1, 2026','18 emissions counties','31 days','last four VIN characters','No renewal notice','scope="col"']) assert.ok(renewal.includes(marker),marker);
  for (const marker of ['$76.75','$274.00','$750','30 calendar days','2026 chart covers January 1 through December 31','scope="row"']) assert.ok(fees.includes(marker),marker);
  for (const marker of ['water and sewer only','retail electricity choice','general guide','powertochoose.org','gis.puc.texas.gov','does not submit your saved address','scope="col"']) assert.ok(utilities.includes(marker),marker);
  for (const source of [renewal,fees]) {
    const visible = [...source.matchAll(/question: '([^']+)',\s*answer: '([^']+)'/g)];
    assert.ok(visible.length >= 4);
    for (const [, question, answer] of visible) assert.ok(schema.includes("question: '" + question + "'") && schema.includes("answer: '" + answer + "'"),question);
  }
  assert.ok(schema.includes("dateModified: '2026-12-17'"));
});


test('table grid children shrink on narrow viewports without collapsing the table', async () => {
  const {readFileSync} = await import('node:fs');
  const checks = [
    ['src/components/editorial/VehicleRegistrationRenewalPage.tsx','Renewal troubleshooting','What to do when online renewal is blocked','style={{ minWidth: "34rem" }}'],
    ['src/components/editorial/VehicleRegistrationFeesTaxesPage.tsx','Common charges','What can appear on the bill','min-w-[780px]'],
    ['src/components/relocation/RelocationServiceFinder.tsx','Reviewed December 17, 2026','Choose the utility you need','style={{ minWidth: "34rem" }}'],
  ];
  for (const [file,eyebrow,heading,tableWidth] of checks) {
    const source = readFileSync(new URL('../../../' + file,import.meta.url),'utf8');
    const marker = source.indexOf(eyebrow);
    assert.ok(marker >= 0);
    const start = source.lastIndexOf('<section',marker);
    const end = source.indexOf('</section>',marker);
    const section = source.slice(start,end);
    assert.ok(section.includes(heading));
    assert.equal((section.match(/<div className="min-w-0(?:[ "])/g)||[]).length,2,file + ': both direct grid children shrink');
    assert.ok(section.includes('overflow-x-auto'),file + ': intentional inner scrolling retained');
    assert.ok(section.includes(tableWidth),file + ': readable table minimum retained');
  }
});
