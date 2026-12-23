import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const p='docs/football-authority/preparation/BATCH003-NCES-CITATION-SUPPLEMENT-8277.json';
const e=JSON.parse(fs.readFileSync(p,'utf8'));
const individual=(url,id)=>{
 const u=new URL(url);
 return u.protocol==='https:'&&u.hostname==='nces.ed.gov'&&u.pathname.toLowerCase()==='/ccd/schoolsearch/school_detail.asp'&&u.searchParams.size===1&&u.searchParams.get('ID')===id&&!u.hash;
};
test('two exact individual NCES campuses, never a search-list page or Ballinger',()=>{
 assert.deepEqual(e.records.map(r=>[r.slug,r.campus.NCESSCH,r.campus.CNTY,r.countyRoute]),[['amherst','480816000188','48279','/county/lamb'],['andrews','480828000194','48003','/county/andrews']]);
 for(const r of e.records){
  assert.ok(individual(r.individualCitation,r.campus.NCESSCH));
  assert.equal(new URL(r.facilityEvidence).searchParams.get('where'),"NCESSCH='"+r.campus.NCESSCH+"'");
  for(const u of [r.priorCitation,r.individualCitation.replace(r.campus.NCESSCH,'480930000389'),r.individualCitation+'&SchoolPageNum=14',r.individualCitation.replace('school_detail','school_list')]) assert.ok(!individual(u,r.campus.NCESSCH),u);
 }
});
test('archival evidence remains immutable and rows still carry their original references',(ctx)=>{
 if(process.env.VERIFY_PINNED_NCES_BASE!=='1'){ctx.skip('Run against the pinned source checkout for exact blob comparison');return;}
 for(const [path,want] of Object.entries(e.archivalPointers)){const b=fs.readFileSync('pinned-source/'+path);assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),want);}
 const reg=JSON.parse(fs.readFileSync('pinned-source/docs/football-authority/REGISTRY.json','utf8'));
 for(const r of e.records){const row=reg.schoolRecords.find(x=>x.slug===r.slug);assert.equal(row.status,'VERIFIED');assert.equal(row.batch,3);assert.equal(row.campusCountySource,r.priorCitation);assert.ok(row.inboundLinks.includes(r.countyRoute));}
});
