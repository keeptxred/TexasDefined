import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const paths=["/texas-title-insurance-calculator","/texas-acreage-converter","/texas-seller-net-proceeds-calculator","/texas-home-renovation-roi-calculator","/texas-rental-property-calculator","/texas-brrrr-calculator","/texas-investor-property-screener","/texas-investor-market-finder"];
const read=p=>readFileSync(p,'utf8');
test('exact eight new canonical routes, one discoverable occurrence in each of four governed source surfaces',()=>{
 const files=['src/lib/public-routes.ts','src/routes/decide.financial-tools.tsx','src/routes/property.tsx','src/data/search-documents-runtime.ts'];
 for(const path of paths){for(const file of files)assert.equal(read(file).split(path).length-1,1,file+' '+path);
 const eager=read('src/routes'+path+'.tsx'),lazy=read('src/routes'+path+'.lazy.tsx');
 assert.ok(eager.includes('canonicalPath:')&&eager.includes(path)&&eager.includes('buildCalculatorHead'));
 assert.ok(lazy.includes('createLazyFileRoute')&&lazy.includes(path));
 assert.ok(read('src/routeTree.gen.ts').includes(path));}
 assert.ok(read(files[0]).includes('"/texas-city-property-tax-rates"'));
 assert.ok(read(files[2]).includes('City Tax Rate Comparison'));
 assert.ok(read('src/routes/texas-investor-market-finder.lazy.tsx').includes('to="/browse/cities"'));
});
test('shared historic ACS records join by full identity only; statewide county distributions share exact same housing estimates',()=>{
 const m=JSON.parse(read('src/data/texas-investor-market.snapshot.json')),n=JSON.parse(read('src/data/acs-2024-neutral-aggregates.json')),b=JSON.parse(read('src/data/acs-county-home-value-bands.snapshot.json'));
 assert.equal(m.year,b.year);assert.equal(m.year,2024);
 assert.deepEqual(Object.keys(n.rows).sort(),m.rows.filter(r=>r[1]!=='state').map(r=>r[0]).sort());
 const c=new Map(m.rows.filter(r=>r[1]==='county').map(r=>[r[0].slice(-5),r]));
 assert.equal(c.size,254); assert.equal(b.rows.length,254);
 for(const r of b.rows){assert.equal(r[1],c.get(r[0])[2].replace(', Texas',''));assert.equal(r[4],c.get(r[0])[3]);assert.equal(r[5],c.get(r[0])[5]);}
});

test('statewide property directory descriptions retain full source wording within the SEO budget',()=>{
 const expected=[
  ['src/routes/learn.appraisal-districts.tsx',"Find official appraisal-district contacts for all 254 Texas counties. Check property records, appraisal notices, exemptions and protest deadlines."],
  ['src/routes/browse.cities.tsx',"Browse Texas cities and towns by county and region. Search 1,230 legal municipalities and compare historical Census housing and household data."],
 ];
 for(const [file,description] of expected){
  const source=read(file).match(/const description\s*=\s*(['"])(.*?)\1;/s)?.[2];
  assert.equal(source,description,file+' description must be a complete source-backed sentence');
  assert.ok(description.length<=160&&description.endsWith('.'),file+' exceeds canonical meta budget');
 }
});
