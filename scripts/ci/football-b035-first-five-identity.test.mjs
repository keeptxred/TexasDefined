import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH035_SOURCE_ROSTER as roster,BATCH035_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch035-prepared-evidence.ts';
import {BATCH035_AUTHORITY_FIRST_FIVE as pages} from '../../src/data/high-school-football/batch035-authority-first-five.ts';
const {records}=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/preparation/BATCH035-FIRST-FIVE-IDENTITY-EVIDENCE.json',import.meta.url),'utf8'));
test('B035 first five of exact separate reservation have unique campus evidence, mascot sources and useful depth',()=>{
 const slugs=roster.slice(0,5).map(x=>x.slug);
 assert.deepEqual(records.map(x=>x.slug),slugs);assert.deepEqual(Object.keys(pages),slugs);
 assert.equal(new Set(county.slice(0,5).map(x=>x.nces)).size,5);
 assert.equal(new Set(records.map(x=>x.watch)).size,5);
 assert.deepEqual(records.map(x=>x.mascot),['Rangers','Rebels','Panthers','Jaguars','Eagles']);
 for(const x of records){const p=pages[x.slug];assert.ok(p.name.endsWith(x.mascot));assert.equal(x.watch,p.watch);assert.ok(p.sources.includes(x.identitySource));assert.ok(p.overview.join(' ').split(/\s+/).length>=225);}
});
