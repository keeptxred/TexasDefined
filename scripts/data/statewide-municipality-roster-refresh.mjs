import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const FILE='src/data/statewide-municipalities.bas27.json';
const SOURCE='https://tigerweb.geo.census.gov/tigerwebmain/Files/bas27/tigerweb_bas27_incplace_tx.html';
export function planMunicipalityRoster(existing,audit,receipt){
  assert.equal(audit.source,SOURCE);assert.equal(audit.sourceBoundaryDate,'2026-11-30');
  assert.equal(audit.summary.totalIncorporated,1230);assert.equal(audit.summary.activeLegalPlaces,1227);assert.equal(audit.summary.inactiveLegalPlaces,3);
  assert.ok(Number.isSafeInteger(receipt.run)&&receipt.run>0&&Number.isSafeInteger(receipt.id)&&receipt.id>0&&/^[a-f0-9]{64}$/.test(receipt.sha256));
  const rows=audit.places.map(p=>{
    assert.match(p.geoid,/^48\d{5}$/);assert.ok(typeof p.name==='string'&&p.name&&p.censusName.startsWith(p.name+' '));
    assert.ok(['A','I'].includes(p.funcstat)&&Number.isFinite(p.lat)&&p.lat>=25&&p.lat<=37&&Number.isFinite(p.lon)&&p.lon>=-107&&p.lon<=-93);
    return [p.geoid,p.name,p.censusName,p.funcstat,p.lat,p.lon];
  });
  assert.equal(rows.length,1230);assert.equal(new Set(rows.map(r=>r[0])).size,1230);
  assert.equal(rows.filter(r=>r[3]==='A').length,1227);assert.deepEqual(rows.filter(r=>r[3]==='I').map(r=>r[0]).sort(),['4832684','4850184','4850724']);
  // The audit pins a source edition; any changed municipal identity or status
  // must be actively investigated in a separate protected revision, not guessed.
  const oldById=new Map(existing.rows.map(r=>[r[0],r]));
  assert.equal(oldById.size,1230);
  for(const r of rows){const old=oldById.get(r[0]);assert.ok(old&&old[1]===r[1]&&old[2]===r[2]&&old[3]===r[3],'Legal identity/status changed; source investigation required');}
  if(JSON.stringify(rows)===JSON.stringify(existing.rows))return null;
  return {source:SOURCE,sourceBoundaryDate:audit.sourceBoundaryDate,edition:'Current/BAS27',nativeArtifact:receipt,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const audit=JSON.parse(readFileSync(process.argv[2],'utf8'));
  const receipt={id:Number(process.env.ARTIFACT_ID),run:Number(process.env.AUDIT_RUN_ID),sha256:String(process.env.ARTIFACT_SHA256)};
  const checked=Date.parse(audit.generatedAt);assert.ok(Number.isFinite(checked)&&Date.now()-checked>=0&&Date.now()-checked<24*3600000,'Stale audit snapshot');
  const old=JSON.parse(readFileSync(FILE,'utf8'));const next=planMunicipalityRoster(old,audit,receipt);
  if(next&&process.argv.includes('--apply-verified'))writeFileSync(FILE,JSON.stringify(next)+'\n','utf8');
  console.log(next?'Substantive official roster coordinate changes; protected correction prepared':'No material roster change; no timestamp churn');
}
