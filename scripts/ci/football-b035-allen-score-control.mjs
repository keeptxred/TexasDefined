import assert from 'node:assert/strict';
/** Executed in the browser through evaluateAll; preserve the actual column boundaries. */
export function readAllenScoreCells(rows) {
 return rows.map(row=>({
   cells:Array.from(row.cells,cell=>(cell.textContent||'').trim()),
   date:row.cells[0]?.querySelector('time')?.getAttribute('datetime')??null
 }));
}
export function assertAllenPermianFinal(rows) {
 const matches=rows.filter(row=>row.cells[1]?.toLowerCase()==='odessa permian');
 assert.equal(matches.length,1,'Allen exactly one Permian fixture row');
 const [{cells,date}]=matches;
 assert.equal(date,'2026-11-27','Allen exact reviewed fixture date');
 assert.deepEqual(cells,['Nov 27, 2026','Odessa Permian','Neutral','W 59–21'],'Allen exact reviewed fixture display cells');
}
