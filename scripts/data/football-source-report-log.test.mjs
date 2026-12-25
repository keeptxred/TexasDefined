import assert from 'node:assert/strict';
import {encodeReport,decodeReport} from './football-source-report-log.mjs';
import {test} from 'node:test';
test('exact public report roundtrip and GitHub timestamp prefix',()=>{
 const bytes=Buffer.from(JSON.stringify({checkedSourceCount:25,sourceCount:611,startingIndex:600,nextSourceIndex:14,sourceChanges:[{slug:'fixture',url:'https://example.edu/',message:'Unicode é; malicious-looking ::warning:: line is only data'}],reviewDue:[],failures:[],unchanged:[],baselineInitialized:[],associationObservations:[{year:'2026/2027',activity:'14',tableCount:12,schoolCount:78}],policy:'not a score',padding:'#'.repeat(5000)},null,2)+'\n');
 const f=encodeReport(bytes);
 assert.ok(decodeReport(f).equals(bytes));
 assert.ok(decodeReport('unrelated\n'+f.trimEnd().split('\n').map(l=>'2026-12-24T12:53:00Z '+l).join('\r\n')+'\r\nmore log\n').equals(bytes));
 const lines=f.trimEnd().split('\n');
 for(const invalid of [
 lines.slice(0,-1).join('\n'),lines.filter((_,i)=>i!==2).join('\n'),[lines[0],lines[2],lines[1],...lines.slice(3)].join('\n'),lines.join('\n')+'\n'+lines.join('\n'),lines.map((s,i)=>i===1?s.replace(/ [A-Za-z0-9+/=]+$/,' ***'):s).join('\n'),lines.map((s,i)=>i===0?s.replace(/[a-f0-9]{64}$/,'0'.repeat(64)):s).join('\n'),lines.map((s,i)=>i===1?s.replace(/.$/,'A'):s).join('\n')])assert.throws(()=>decodeReport(invalid));
 assert.throws(()=>encodeReport(Buffer.from(JSON.stringify({checkedSourceCount:26}))));
 assert.throws(()=>encodeReport(Buffer.from(JSON.stringify({checkedSourceCount:25,pad:'x'.repeat(66000)}))));
});
