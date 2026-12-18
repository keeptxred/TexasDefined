import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requireCorroboratedName} from './check-buda-sculpture-name.mjs';
const p='<h1>Come See Bea&#363;ty</h1><p>Wiener dog at Buda City Park</p>';
const d='<p>Meet Bea&#x16b;ty, Buda&rsquo;s larger-than-life wiener dog sculpture at Buda City Park.</p>';
test('exact official name independently corroborated across both pages',()=>assert.equal(requireCorroboratedName(p,d),'Beaūty'));
test('fails closed on source loss, stale status, unconfirmed spelling or unrelated mention',()=>{
 for(const pair of [[p,''],['voting polls are now closed; name reveal',d],['<script>'+p+'</script>',d],[p,d.replace('&#x16b;','u')],[p,'Beaūty is here. Other wiener dog sculpture at Buda City Park.'],[p,d.replace('City Park','a local shop')]])assert.throws(()=>requireCorroboratedName(...pair),/#7316/);
});
