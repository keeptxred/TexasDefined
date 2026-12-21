import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../../'+path, import.meta.url),'utf8');
const profile = JSON.parse(read('src/data/bryan-city-authority-profile.ts').split(' = ')[1].trim().replace(/;$/, ''));
test('Bryan city authority is connected to the graph, directory and authored profile', () => {
  assert.match(read('src/data/city-authority-index.ts'), /name: 'Bryan', slug: 'bryan'/);
  assert.match(read('src/data/city-authority-profiles.ts'), /bryan: \{ \.\.\.bryanCityAuthorityProfile \}/);
  assert.match(read('src/data/city-metro-authority.ts'), /bryan: \{/);
  assert.equal(profile.population2020,83980);
  assert.equal(profile.jurisdiction.primaryCounty,'Brazos County');
  assert.match(profile.hero.credit,/CC BY-SA 3\.0/);
  assert.ok(profile.editorial.faqs.length >= 5);
  assert.ok(profile.districts.length >= 4);
  assert.ok(profile.featured.length >= 6);
  assert.ok(Object.values(profile.tripPlanning).every(items => items.length >= 2));
  assert.match(JSON.stringify(profile), /35 stops/);
  assert.match(JSON.stringify(profile), /18 stops/);
  assert.match(JSON.stringify(profile), /January 8, 2027/);
});
test('county and destination guides connect back to Bryan; no invented future parade dates', () => {
  const county = read('src/data/fixtures/brazos-county-bryan-college-station-aggieland-rivers.ts');
  assert.match(county, /href: "\/city\/bryan"/);
  assert.match(county, /Plan a Brazos County visit around three different centers/);
  const record = JSON.parse(read('src/data/events/bryan-first-friday-2027.server.ts').match(/records: TexasEventRecord\[\] = (\[[\s\S]*?\]);/)[1]);
  assert.equal(record.length,2);
  assert.equal(record[1].startDate,'2027-04-03');
  assert.equal(record[1].officialEventUrl,'https://downtownbryan.org/art-fair');
  assert.equal(record[0].startTime,'5:00 PM');
  assert.equal(record[0].startDate,'2027-01-08');
  assert.equal(record[0].countySlug,'brazos');
  assert.equal(record[0].status,'scheduled');
  assert.match(record[0].officialEventUrl,/eventeny\.com\/events\/january-first-friday/);
  assert.match(read('src/data/events/texas-event-records.server.ts'), /getVerifiedBryanFirstFridayEvents2027\(\)/);
});

test('Bryan current operator editions are distinct calendar records and the past holiday rows expire by Texas date', () => {
  const source=read('src/data/events/bryan-first-friday-2027.server.ts');
  const records=JSON.parse(source.match(/operatorRecords: TexasEventRecord\[\] = (\[[\s\S]*?\]);/)[1]);
  assert.equal(records.length,5);assert.equal(new Set(records.map(r=>r.id)).size,5);
  assert.deepEqual(records.map(r=>[r.startDate,r.startTime,r.endDate??null,r.endTime]),[['2026-12-31','7:00 PM','2027-01-01','12:30 AM'],['2027-01-10','1:00 PM',null,'2:30 PM'],['2027-01-15','4:30 PM',null,'6:30 PM'],['2027-01-17','1:00 PM',null,'2:30 PM'],['2027-01-10','3:00 PM',null,'6:00 PM']]);
  for(const event of records){assert.equal(event.countySlug,'brazos');assert.equal(event.status,'scheduled');assert.match(event.guidePath,/^\/events\?location=county%3Abrazos&start=/);assert.ok(!event.image&&!event.ticketing);}
  assert.match(records[0].officialEventUrl,/eventbrite\.com\/e\/tie-ing-up-the-year/);assert.match(records[1].officialEventUrl,/messinahof\.com\/events\/john-15-pruning-experience/);assert.match(records[4].officialEventUrl,/thekimbell\.com\/calendar-1\/hometown-sessions/);
  assert.match(read('src/data/events/texas-event-records.server.ts'),/getVerifiedBryanOperatorCalendarEvents\(\)/);
  const christmas=read('src/data/events/christmas-community-2026.server.ts');
  const magic=christmas.split('"slug": "bryan-2026-holiday-magic-sue-haswell"')[1].split('\n  },')[0];assert.match(magic,/"startDate": "2026-12-08"/);assert.match(magic,/www\.bryantx\.gov\/special-events\/holiday-magic/);assert.doesNotMatch(magic,/"startDate": "2026-12-03"/);
  assert.match(christmas,/\(occurrence.endDate \?\? occurrence.startDate\) >= today/);
});
