import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {canonicalCountySlugs,parseOfficialCountyMap,validateCountyMap,renderCountyMap,MAP_PATH,DIRECTORY_URL} from './county-appraisal-directory.mjs';
const slugs=canonicalCountySlugs(await readFile('src/data/texas-places.ts','utf8'));
const raw=await readFile(MAP_PATH,'utf8');
assert.equal(renderCountyMap(validateCountyMap(JSON.parse(raw),slugs)),raw,'County map must be exact canonical data only');
if(process.argv.includes('--live')) {
 const response=await fetch(DIRECTORY_URL,{signal:AbortSignal.timeout(20000),redirect:'error',headers:{'User-Agent':'TexasDefined county property verifier/1.0'}});
 if(!response.ok)throw new Error('Official directory HTTP '+response.status);
 const exact=renderCountyMap(parseOfficialCountyMap(await response.text(),slugs));
 assert.equal(raw,exact,'Bot map does not match current official directory');
}
console.log('Exact 254 county official contact directory map validated');
