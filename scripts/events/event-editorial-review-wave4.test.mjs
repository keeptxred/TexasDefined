import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

function eventRecord(file, slug) {
  const body = fs.readFileSync(path.resolve(file), 'utf8');
  const start = body.indexOf('slug: "' + slug + '"');
  assert.ok(start >= 0, 'Missing event: ' + slug);
  let end = body.indexOf('\n  },', start);
  if (end < 0) end = body.length;
  return body.slice(start, end);
}
const record = (tranche, slug) => eventRecord(
  'src/data/major-event-expanded-authority-tranche' + tranche + '.server.ts', slug);

test('fourth editorial tranche records only genuine organizer rechecks', () => {
  const reviewed = [
    [13, 'austin-chronicle-hot-sauce-festival'],
    [17, 'galveston-juneteenth-celebrations'],
    [17, 'granbury-founders-day-jubilee'],
    [23, 'great-american-scrapbook-convention'],
    [18, 'larry-joe-taylor-texas-music-festival'],
    [12, 'luling-watermelon-thump'],
  ];
  for (const [tranche, slug] of reviewed)
    assert.match(record(tranche, slug), /sourceCheckedAt: "2026-11-15"/,
      'Editorial verification missing: ' + slug);
  for (const slug of ['bandera-round-up-cattle-drive', 'mckinney-oktoberfest',
    'terlingua-international-chili-championship'])
    assert.match(eventRecord('src/data/major-event-index.ts', slug),
      /sourceCheckedAt: "2026-11-15"/);
});
test('new verified future dates cannot be replaced with past year or inference', () => {
  const gasc = record(23, 'great-american-scrapbook-convention');
  assert.match(gasc, /city: "Arlington"/);
  assert.match(gasc, /startDate: "2027-06-11"/);
  assert.match(gasc, /endDate: "2027-06-12"/);
  assert.doesNotMatch(gasc, /venue: "Mesquite Convention Center"/);
  const mckinney = eventRecord('src/data/major-event-index.ts','mckinney-oktoberfest');
  assert.match(mckinney, /startDate: "2027-09-24"/);
  const chili = eventRecord('src/data/major-event-index.ts',
    'terlingua-international-chili-championship');
  assert.match(chili, /startDate: "2027-11-02"/);
  assert.match(chili, /endDate: "2027-11-06"/);
  assert.match(chili, /November 1 setup\/early gathering/);
  const june = record(17,'galveston-juneteenth-celebrations');
  assert.match(june, /June 1–30, 2027/);
});
test('historical-only festivals never advertise fabricated 2027 admission', () => {
  const granbury = record(17,'granbury-founders-day-jubilee');
  assert.match(granbury, /startDate: "2026-03-13"/);
  assert.doesNotMatch(granbury, /startDate: "2027-03-19"/);
  const luling = record(12,'luling-watermelon-thump');
  assert.match(luling, /startDate: "2026-06-25"/);
  assert.doesNotMatch(luling, /startDate: "2027-06-24"/);
  const rockport=record(20,'rockport-art-festival');
  assert.match(rockport,/sourceCheckedAt: "2026-12-31"/);
  assert.match(rockport,/startDate: "2027-07-03"/);
  assert.match(rockport,/endDate: "2027-07-04"/);
  assert.match(rockport,/59th annual festival/);
  assert.match(rockport,/1500 E\. Laurel/);
  assert.match(rockport,/Saturday 10 a\.m\.–6 p\.m\. and Sunday 10 a\.m\.–5 p\.m\./);
  assert.match(rockport,/2026 historical; await updated 2027 guidance/);
  assert.match(rockport,/do not confirm 2027 ticket prices, exhibitors or shuttle operation/);
  assert.doesNotMatch(rockport,/2027 art-fest calendar pending/);
  const schema=eventRecord('src/data/major-event-schema-enrichment-batch4.server.ts','rockport-art-festival');
  assert.match(schema,/verifiedAt: "2026-12-31"/);
  assert.match(schema,/official 2027 Art Festival dates and public hours/);
  assert.doesNotMatch(schema,/offers:|usdOffer/);
});

test('McKinney 2027 Event schema never reuses the 2026 free-admission offer', () => {
  const current = eventRecord('src/data/major-event-index.ts', 'mckinney-oktoberfest');
  const evidence = eventRecord('src/data/major-event-schema-enrichment-batch2.server.ts', 'mckinney-oktoberfest');
  const live = fs.readFileSync('scripts/ci/verify-event-structured-data-production.mjs', 'utf8');
  assert.match(current, /startDate: "2027-09-24"/);
  assert.match(current, /endDate: "2027-09-26"/);
  assert.match(current, /current public admissions and special-event times are not yet confirmed/);
  assert.match(evidence, /downtownmckinney\.com\/events\/event-opportunities/);
  assert.match(evidence, /verifiedAt: "2026-11-15"/);
  assert.doesNotMatch(evidence, /offers:|usdOffer|2026-09-25|Holiday-Activities-and-Camps/);
  assert.match(live, /async function verifyConfirmedMcKinney2027Leaf/);
  assert.match(live, /const startDate = '2027-09-24'/);
  assert.match(live, /const endDate = '2027-09-26'/);
  assert.match(live, /asArray\(event\.offers\)\.length === 0/);
  assert.match(live, /McKinney Main Street confirms September 24–26, 2027/);
  assert.match(live, /Latest confirmed occurrence has ended/);
});

test('2027 San Antonio Marathon and Poteet dates do not promote historical logistics, performers or offers', () => {
  const marathon = record(19,'san-antonio-marathon');
  assert.match(marathon,/startDate: "2027-12-03"/);assert.match(marathon,/endDate: "2027-12-05"/);
  assert.match(marathon,/sourceCheckedAt: "2026-12-31"/);
  assert.match(marathon,/Friday December 3 at 8 p\.m\./);assert.match(marathon,/Sunday December 5 at 7:15 a\.m\./);
  assert.match(marathon,/Friday 5K bibs must be collected by 7 p\.m\./);
  assert.match(marathon,/Sunday race-day pickup is not available/);
  assert.match(marathon,/current course maps and detailed start\/finish intersections reflect the 2026 edition/);
  assert.match(marathon,/2027 route, aid-station and street closure details remain pending/);
  assert.match(marathon,/move from RunSignup to haku/);
  assert.match(marathon,/November 1, 2027/);
  assert.doesNotMatch(marathon,/2026-12-04|2026-12-06|South Alamo and East Durango|18 water stations|gear check opens at 5:30/);
  const poteet=record(21,'poteet-strawberry-festival');
  assert.match(poteet,/startDate: "2027-04-09"/);assert.match(poteet,/endDate: "2027-04-11"/);
  assert.match(poteet,/sourceCheckedAt: "2026-12-31"/);
  assert.match(poteet,/80th annual festival for April 9–11, 2027/);
  assert.match(poteet,/2026 schedule and VIP ticket listings describe a completed festival/);
  assert.match(poteet,/not verified 2027 details/);
  assert.doesNotMatch(poteet,/startDate: "2026-04-10"|site has not yet published the 2027 dates/);
  const marathonSchema=eventRecord('src/data/major-event-schema-enrichment-batch4.server.ts','san-antonio-marathon');
  const poteetSchema=eventRecord('src/data/major-event-schema-enrichment-batch4.server.ts','poteet-strawberry-festival');
  for(const row of [marathonSchema,poteetSchema]){
    assert.match(row,/verifiedAt: "2026-12-31"/);
    assert.doesNotMatch(row,/offers:|performers:|usdOffer|official 2026|2026 schedule|VIP/);
  }
  assert.match(poteetSchema,/official 80th annual 2027 dates/);
  assert.match(marathonSchema,/official 2027 schedule media center/);
  assert.doesNotMatch(poteetSchema,/Kevin Fowler|Tracy Byrd|Braxton Keith|Secretto/);
  assert.match(record(17,'granbury-founders-day-jubilee'),/startDate: "2026-03-13"/);
});
