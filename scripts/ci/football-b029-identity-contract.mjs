import assert from 'node:assert/strict';
export function readBatch029Identities(source, slugs) {
 const rows=new Map();
 for(const slug of slugs){
  const pattern=new RegExp("^\\s*\\{ slug: '"+slug+"', mascot: '([^']+)', sourceUrl: '([^']+)', sourceLabel: '([^']+)', verifiedAt: '(\\d{4}-\\d{2}-\\d{2})' \\},\\s*$",'gm');
  const m=[...source.matchAll(pattern)];
  assert.equal(m.length,1,'require exactly one verified mascot identity with official URL, source label and date: '+slug);
  const [,mascot,url,label,date]=m[0];
  assert.ok(mascot.trim()===mascot&&mascot.length>1&&/Official school|Official district/i.test(label)&&Number.isFinite(Date.parse(date)),slug);
  const u=new URL(url);
  assert.ok(u.protocol==='https:'&&!u.username&&!u.password,slug);
  rows.set(slug,mascot);
 }
 return rows;
}
