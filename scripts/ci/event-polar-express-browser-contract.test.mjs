import test from 'node:test';
import assert from 'node:assert/strict';
import { expectedPalestineSeason, assertPalestineBrowserSeason, PALESTINE_RAILROAD_URL } from './event-polar-express-browser-contract.mjs';

const manifest={year:2026,status:'verified',endDate:'2026-12-28',sourceUrl:PALESTINE_RAILROAD_URL};
const base={essential:true,hasDebug:false,railroadSource:true,officialRailroad:true,bookingSource:true,pendingPanel:false,pendingNotice:false,pendingSource:false,schedule2026:true,schedule2027:false};
const pending={...base,officialRailroad:false,bookingSource:false,pendingPanel:true,pendingNotice:true,pendingSource:true,schedule2026:false};
const verified2027={...base,schedule2026:false,schedule2027:true};

test('Texas-local end day and verified-next manifest, not the reader, select the season',()=>{
  assert.equal(expectedPalestineSeason(manifest,new Date('2026-12-29T05:59:59Z')),'active2026');
  assert.equal(expectedPalestineSeason(manifest,new Date('2026-12-29T06:00:00Z')),'pending');
  assert.equal(expectedPalestineSeason({...manifest,year:2027,endDate:'2027-12-28'},new Date('2026-12-30T00:00:00Z')),'verified2027');
  for(const change of [{sourceUrl:'https://example.org'},{status:'unknown'},{year:2028},{endDate:'2026-12-27'}]){
    assert.throws(()=>expectedPalestineSeason({...manifest,...change},new Date('2026-12-30T00:00:00Z')));
  }
});
test('all three exact reader modes pass only their appropriate booking and schedule state',()=>{
  assert.doesNotThrow(()=>assertPalestineBrowserSeason(base,'active2026'));
  assert.doesNotThrow(()=>assertPalestineBrowserSeason(pending,'pending'));
  assert.doesNotThrow(()=>assertPalestineBrowserSeason(verified2027,'verified2027'));
  for(const season of ['active2026','verified2027']){
    const fixture=season==='active2026'?base:verified2027;
    for(const change of [{officialRailroad:false},{bookingSource:false},{essential:false},{railroadSource:false},{hasDebug:true},{pendingPanel:true},{pendingNotice:true},{schedule2026:season!=='active2026'},{schedule2027:season!=='verified2027'}]){
      assert.throws(()=>assertPalestineBrowserSeason({...fixture,...change},season));
    }
  }
  for(const change of [{essential:false},{hasDebug:true},{railroadSource:false},{pendingPanel:false},{pendingNotice:false},{pendingSource:false},{officialRailroad:true},{schedule2026:true},{schedule2027:true}]){
    assert.throws(()=>assertPalestineBrowserSeason({...pending,...change},'pending'));
  }
  assert.throws(()=>assertPalestineBrowserSeason(pending,'active2026'));
  assert.throws(()=>assertPalestineBrowserSeason(base,'pending'));
  assert.throws(()=>assertPalestineBrowserSeason(pending,'verified2027'));
  assert.throws(()=>assertPalestineBrowserSeason(base,'unknown'));
});
