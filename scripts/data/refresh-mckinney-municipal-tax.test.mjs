import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCollinRatePage,planMcKinneyRateRefresh,SOURCE,FILE} from './refresh-mckinney-municipal-tax.mjs';
const current={taxYear:2026,mckinney:'0.412284',frisco:'0.425517'};
const page=`                      2026 Tax Rates and Exemptions by Jurisdictions
                                                             OPTIONAL HOMESTEAD OVER AGE 65        DISABILITY
                             JURISDICTION         RATE        FREEZE  EXEMPTION  EXEMPTON          EXEMPTION
    County
  01      GCN       Collin County                 0.151414    Y/2004    5%/$5000 min      30,000        20,000
        Cities
  12      CFR       Frisco City                   0.425517    Y/2022   20%/$5000 min      80,000        80,000
  14      CMC       McKinney City                 0.412284                                90,000        90,000
    Schools
  69      SMC       McKinney ISD                  1.034700                    140,000     60,000        60,000
\f`;
const boundary='export const mckinneyCityAuthorityProfile: CityAuthorityProfile = ';
const fixture='export const friscoCityAuthorityProfile: CityAuthorityProfile = {};\\n'+boundary+'{"faq":"Collin County’s official tax year 2026 rate summary lists McKinney City at $0.412284 per $100 of taxable value.","example":"At the published tax year 2026 McKinney City rate of $0.412284 per $100, a hypothetical $500,000 taxable value yields about $2,061 in city tax."};';
test('recorded first page binds exact current tax year and city identifiers separately',()=>assert.deepEqual(parseCollinRatePage(page,SOURCE,2026),current));
test('exact first-page, year, city label/rate, county and section fail closed',()=>{
 const bad=[page.replace('2026 Tax Rates','2025 Tax Rates'),page.replace('2026 Tax Rates','2027 Tax Rates'),page.replace('14      CMC','14      SMC'),page.replace('14      CMC','15      CMC'),page.replace('McKinney City','McKinney ISD'),page.replace('0.412284','0.41228'),page.replace('0.412284','0.000000'),page.replace('0.412284','1.412284'),page.replace('Cities','Schools'),page.replace('RATE        FREEZE','RATIO        FREEZE'),page.replace('GCN','GXX'),page.replace('Collin County','Denton County'),page.replace('    Schools','    Schools\n 14 CMC McKinney City 0.412284'),page.replace('  14      CMC','    Schools\n  14      CMC'),page+'\fduplicate page',page.replace('  12      CFR','  12      GCN')];
 for(const t of bad)assert.throws(()=>parseCollinRatePage(t,SOURCE,2026));
 assert.throws(()=>parseCollinRatePage(page,'https://example.com/',2026));
});
test('same rate no-op; changed published tax year/rate only touches two city-specific slots',()=>{
 assert.deepEqual(planMcKinneyRateRefresh(fixture,current,2026),{content:fixture,changes:0});
 const next=planMcKinneyRateRefresh(fixture,{...current,taxYear:2027,mckinney:'0.420000'},2027);
 assert.equal(next.changes,2);
 assert.equal(next.content.replaceAll('tax year 2027','tax year 2026').replaceAll('0.420000','0.412284').replace('$2,100','$2,061'),fixture);
 assert.equal(next.content.split(boundary)[0],fixture.split(boundary)[0]);
});
test('regression, skipped/future year, malformed rate, stale source-copy or worked example cannot silently write',()=>{
 for(const v of [{...current,taxYear:2025},{...current,taxYear:2028},{...current,mckinney:'0.41228'},{...current,mckinney:'0.000000'}])assert.throws(()=>planMcKinneyRateRefresh(fixture,v,2028));
 assert.throws(()=>planMcKinneyRateRefresh(fixture.replace('$2,061','$2,999'),current,2026));
 assert.throws(()=>planMcKinneyRateRefresh(fixture.replace('McKinney City at $0.412284','McKinney City at $0.422284'),current,2026));
});
test('actual checked-in two slots agree without editing other source text',()=>{
 const actual=readFileSync(FILE,'utf8');
 const m=actual.match(/Collin County’s official tax year (20\d{2}) rate summary lists McKinney City at \$(0\.\d{6}) per \$100/);
 assert.ok(m);assert.deepEqual(planMcKinneyRateRefresh(actual,{taxYear:Number(m[1]),mckinney:m[2]},Number(m[1])),{content:actual,changes:0});
 assert.match(actual,/City adopted FY27 budget/);
 assert.match(actual,/Trinity Falls/);
});
