import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';
import {getBatch045FootballEditorial} from '../../src/data/high-school-football/program-editorial-b045.ts';
import {B045_EXPECTED_TITLES,batch045ExpectedFromAuthored} from './football-b045-title-control.mjs';
test('YMLA source-backed search/social metadata owns exact canonical title, not stale technical override',()=>{
 const slug='san-antonio-young-mens-leadership',title=getBatch045FootballEditorial(slug).seo.title;
 assert.equal(title,'San Antonio YMLA Lions Football: Schedule & UIL Guide');assert.equal(batch045ExpectedFromAuthored(title),B045_EXPECTED_TITLES[slug]);
 const seo=readFileSync('src/lib/seo.ts','utf8');assert.ok(!seo.includes('["/texas-high-school-football-teams/'+slug+'",'));
 // Unrelated prior technical recovery overrides stay intact.
 for(const path of ['allen','alto','anson'])assert.ok(seo.includes('["/texas-high-school-football-teams/'+path+'",'));
});
