import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {evergreenTargets,readBryanCommittedGuideDates} from '../events/refresh-bryan-evergreen.mjs';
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
  assert.equal(records.length,9);assert.equal(new Set(records.map(r=>r.id)).size,9);
  assert.deepEqual(records.map(r=>[r.startDate,r.startTime,r.endDate??null,r.endTime]),[['2026-12-31','7:00 PM','2027-01-01','12:30 AM'],['2027-01-10','1:00 PM',null,'2:30 PM'],['2027-01-15','4:30 PM',null,'6:30 PM'],['2027-01-17','1:00 PM',null,'2:30 PM'],['2027-01-10','3:00 PM',null,'6:00 PM'],['2026-12-22','8:00 PM',null,'10:00 PM'],['2026-12-29','8:00 PM',null,'10:00 PM'],['2027-01-05','8:00 PM',null,'10:00 PM'],['2027-01-12','8:00 PM',null,'10:00 PM']]);
  for(const event of records){assert.equal(event.countySlug,'brazos');assert.ok(['scheduled','cancelled'].includes(event.status));if(event.status==='cancelled')assert.match(event.summary,/organizer explicitly cancelled this dated occurrence/);assert.match(event.guidePath,/^\/events\?location=county%3Abrazos&start=/);assert.ok(!event.image&&!event.ticketing);}
  assert.match(records[0].officialEventUrl,/eventbrite\.com\/e\/tie-ing-up-the-year/);assert.match(records[1].officialEventUrl,/messinahof\.com\/events\/john-15-pruning-experience/);assert.match(records[4].officialEventUrl,/thekimbell\.com\/calendar-1\/hometown-sessions/);for(const owl of records.slice(5)){assert.equal(owl.slug,'bryan-owl-trivia');assert.match(owl.officialEventUrl,/destinationbryan\.com\/events\/trivia-night-at-the-owl-2/);}
  assert.match(read('src/data/events/texas-event-records.server.ts'),/getVerifiedBryanOperatorCalendarEvents\(\)/);
  const christmas=read('src/data/events/christmas-community-2026.server.ts');
  const magic=christmas.split('"slug": "bryan-2026-holiday-magic-sue-haswell"')[1].split('\n  },')[0];assert.match(magic,/"startDate": "2026-12-08"/);assert.match(magic,/www\.bryantx\.gov\/special-events\/holiday-magic/);assert.doesNotMatch(magic,/"startDate": "2026-12-03"/);
  assert.match(christmas,/\(occurrence.endDate \?\? occurrence.startDate\) >= today/);
});

test('Bryan chronology and county teaching record source disagreement remain precise', () => {
  const city = JSON.stringify(profile);
  const county = read('src/data/fixtures/brazos-county-bryan-college-station-aggieland-rivers.ts');
  assert.match(city, /1860 land sale/);
  assert.match(city, /county seat moved in 1866/);
  assert.match(city, /first train arrived in 1867/);
  assert.match(city, /incorporated in 1871/);
  assert.match(city, /150\.bryantx\.gov\/timeline-pre-1871/);
  assert.match(county, /\$3,200/);
  assert.doesNotMatch(county, /donated land connected with the townsite/);
  assert.match(county, /six students and six faculty/);
  assert.match(county, /Corps of Cadets history instead records forty students and six faculty/);
  assert.match(county, /do not establish the reason/);
  assert.match(county, /www\.tamu\.edu\/about\/history\.html/);
  assert.match(county, /corps\.tamu\.edu\/corps-of-cadets-history/);
  assert.match(county, /history\.brazoscountytx\.gov\/historic_marker\/brazos-county/);
  assert.match(county, /href: "\/destination\/downtown-bryan-historic-district"/);
  assert.ok(profile.featured.some(x => x.href === '/destination/downtown-bryan-historic-district'));
  assert.match(county, /href: "\/events\?location=county%3Abrazos#calendar"/);
});
test('Bryan downtown visitor advice links to both parking authorities and named federal listing', () => {
  const city = JSON.stringify(profile);
  const landmarks = read('src/data/thc-historic-landmarks-authority-batch01.ts');
  const bryan = landmarks.split('slug: "downtown-bryan-historic-district"')[1].split('\n  },')[0];
  const direct = /https:\/\/www\.bryantx\.gov\/downtownparking\//;
  const garage = /https:\/\/brazoscountytx\.gov\/parking\//;
  for (const content of [city,bryan]) {
    assert.match(content,direct); assert.match(content,garage);
    assert.match(content,/two-hour/); assert.match(content,/city-approved/);
    assert.match(content,/Roy Kelly/); assert.match(content,/23rd.*28th/);
  }
  assert.match(bryan,/MP100012600/);
  assert.match(bryan,/January 22, 2026/);
  assert.match(bryan,/www\.nps\.gov\/subjects\/nationalregister\/weekly-list-2026-01-23\.htm/);
  assert.match(bryan,/104 built resources/);assert.match(bryan,/91 contributing/);
  const desc = bryan.match(/summary: "([^"]+)"/)[1];
  assert.ok(desc.length >= 130 && desc.length <= 160);
  const route = read('src/routes/$kind.$slug.tsx');
  const snippets = [...route.matchAll(/if \(entity.kind === 'county' && entity.slug === 'brazos'\) return '([^']+)';/g)].map(x=>x[1]);
  assert.equal(snippets.length,2);
  assert.ok(snippets[1].length>=130&&snippets[1].length<=160);
  assert.match(snippets[0],/Bryan, College Station & Aggieland/);
});

test('Brazos actual county-series metadata and historic photograph license remain transparent', () => {
  const county = read('src/data/fixtures/brazos-county-bryan-college-station-aggieland-rivers.ts');
  const route = read('src/routes/$kind.$slug.tsx');
  assert.match(route,/countySeriesArticle\?\.dek\) description = countySeriesArticle\.dek/);
  assert.match(route,/canonicalLink\(texasDefinedBrand, canonicalPath\)/);
  const dek = county.match(/dek: "([^"]+)"/)[1];
  assert.ok(dek.length >= 130 && dek.length <= 160);
  assert.match(dek,/Bryan’s railroad history, College Station and Texas A&M/);
  assert.match(county,/Larry D\. Moore · Wikimedia Commons · CC BY 4\.0 · February 27, 2014 · Displayed cropped/);
  assert.match(county,/commons\.wikimedia\.org\/wiki\/File:Brazos_county_texas_courthouse_2014\.jpg/);
  assert.match(county,/creativecommons\.org\/licenses\/by\/4\.0\//);
});
test('Bryan district dated substantive edit has explicit paragraph links; historical default intact', () => {
  const source = read('src/data/thc-historic-landmarks-authority-batch01.ts');
  assert.match(source,/sourceCheckedAt: "2026-10-12"/);
  const bryan = source.split('...(site.slug === "downtown-bryan-historic-district" ? {')[1];
  assert.match(bryan,/sourceCheckedAt: "2026-12-16"/);
  const dates=readBryanCommittedGuideDates(Object.fromEntries(Object.keys(evergreenTargets).map(path=>[path,read(path)])));
  assert.match(bryan,new RegExp('updatedAt: "'+dates['/destination/downtown-bryan-historic-district']+'"'));
  assert.equal(profile.updatedAt,dates['/city/bryan']);
  assert.doesNotMatch(read('src/data/bryan-city-authority-profile.ts'),/A \d+-minute walk fits/);
  assert.match(bryan,/bodyHeadings: \{/);
  assert.match(bryan,/bodyReferences: \{/);
  assert.match(bryan,/href: "\/city\/bryan"/);
  assert.match(bryan,/href: "\/county\/brazos"/);
  assert.match(bryan,/href: "\/events\?location=county%3Abrazos#calendar"/);
  const route = read('src/routes/destination.$slug.tsx');
  assert.match(route,/Boolean\(destination\.bodyReferences\)/);
  assert.match(route,/dateTime=\{destination\.updatedAt\}/);
});

test('Bryan text-first related cards preserve links and do not advertise failed thumbnail bytes', () => {
  const body=read('src/data/related-destination-hero.ts').split('export function omitBryanRelatedThumbnail')[1].replace('owner: string, src: string): boolean','owner, src)');
  const omit=Function('return function omitBryanRelatedThumbnail'+body)();
  const owner='downtown-bryan-historic-district';
  const commons='https://commons.wikimedia.org/wiki/Special:Redirect/file/';
  for (const filename of ['Brazos valley museum of natural history.jpg','Port_Isabel_Texas_Lighthouse.jpg']) {
    const remote=commons+encodeURIComponent(filename)+'?width=1600';
    assert.equal(omit(owner,remote),true);
    assert.equal(omit(owner,'/media/remote?'+new URLSearchParams({url:remote})),true);
    assert.equal(omit('another-destination',remote),false);
  }
  assert.equal(omit(owner,commons+'Downtown%20Bryan.JPG'),false);
  assert.equal(omit(owner,commons.replace('wikimedia.org','example.org')+'Port_Isabel_Texas_Lighthouse.jpg'),false);
  assert.match(read('src/components/editorial/DestinationRelationships.tsx'),/omitPhoto=\{omitBryanRelatedThumbnail\(destination.slug, item.hero.src\)\}/);
  assert.match(read('src/routes/destination.$slug.tsx'),/omitBryanRelatedThumbnail\(destination.slug, item.hero.src\) \? null/);
});
