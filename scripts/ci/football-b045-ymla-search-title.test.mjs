import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';
import {getBatch045FootballEditorial} from '../../src/data/high-school-football/program-editorial-b045.ts';
import {B045_EXPECTED_TITLES,batch045ExpectedFromAuthored} from './football-b045-title-control.mjs';
test('YMLA source-backed search/social metadata owns exact canonical title, not stale technical override',()=>{
 const slug='san-antonio-young-mens-leadership',title=getBatch045FootballEditorial(slug).seo.title;
 assert.equal(title,'San Antonio YMLA Lions Football: Schedule & UIL Guide');assert.equal(batch045ExpectedFromAuthored(title),B045_EXPECTED_TITLES[slug]);
 const seo=readFileSync('src/lib/seo.ts','utf8');assert.ok(!seo.includes('["/texas-high-school-football-teams/'+slug+'",'));
 const validator=readFileSync('scripts/data/validate-phase7-technical-seo.mjs','utf8');assert.ok(validator.includes('compactOverrides.size !== 107 || compactOverrides.has'));
 const phase7=seo.slice(seo.indexOf('const TEXASDEFINED_TECHNICAL_SEO_OVERRIDES:'),seo.indexOf('const TEXASDEFINED_GSC_SSR_OVERRIDES:'));
 const rows=[...phase7.matchAll(/^\s*\[("(?:\\.|[^"\\])*"),\s*("(?:\\.|[^"\\])*")(?:,\s*("(?:\\.|[^"\\])*"))?\],\s*$/gm)];assert.equal(rows.length,107);
 assert.ok(!rows.some(row=>JSON.parse(row[1])==='/texas-high-school-football-teams/'+slug));
 // Unrelated prior technical recovery overrides stay intact.
 for(const path of ['allen','alto','anson'])assert.ok(seo.includes('["/texas-high-school-football-teams/'+path+'",'));
});
