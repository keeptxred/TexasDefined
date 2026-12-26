// This fence coordinates the existing sitewide editorial bot with ordinary
// release acceptance. It is a read-only snapshot, not an atomic cross-workflow lock.
const active=new Set(['queued','pending','requested','waiting','in_progress']);
export const DEPLOY=337997987;
export const POSTFLIGHTS=Object.freeze([457003868,451248254,408761686,417523756,391946450,396487595,429583837]); // Bryan, Urban, shop, GSC, B007/B008 regression, score backlog
const fullSha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const positive=v=>Number.isSafeInteger(v)&&v>0;
const malformed=r=>{throw Error('Invalid editorial postflight readback: '+r);};
const time=v=>typeof v==='string'?Date.parse(v):NaN;
export function editorialPostflightFence({sha,now,deployRuns,postflights,heldReaderWorkflowId}){
  if(!positive(heldReaderWorkflowId)||heldReaderWorkflowId===DEPLOY||POSTFLIGHTS.includes(heldReaderWorkflowId))malformed('exact distinct held reader workflow ID');
  const required=[...POSTFLIGHTS,heldReaderWorkflowId];
  if(!fullSha(sha)||!Number.isFinite(now)||!postflights||Object.keys(postflights).length!==required.length||
    required.some(id=>!Object.hasOwn(postflights,id)))malformed('required release and eight exact workflow lists');
  function rows(list,wid){
    if(!Array.isArray(list)||list.length>30)malformed('workflow list '+wid);
    const seen=new Set();
    return list.map(r=>{
      if(!r||r.workflow_id!==wid||!positive(r.id)||seen.has(r.id)||!positive(r.run_attempt)||
        r.head_branch!=='main'||!fullSha(r.head_sha)||typeof r.event!=='string'||
        (!active.has(r.status)&&r.status!=='completed')||
        (r.status==='completed'&&(typeof r.conclusion!=='string'||!r.conclusion)))malformed('workflow record '+wid);
      seen.add(r.id);
      const created=time(r.created_at),updated=time(r.updated_at);
      if(!(created<=updated&&updated<=now))malformed('workflow timestamps '+wid);
      return {...r,created,updated};
    });
  }
  const deploy=rows(deployRuns,DEPLOY);
  const post=required.map(id=>[id,rows(postflights[id],id)]);
  if(deploy.some(r=>active.has(r.status)&&(r.head_sha===sha||now-r.updated<=45*60_000)))return 'defer: ordinary main deployment is active';
  const exact=deploy.filter(r=>r.head_sha===sha&&['push','workflow_dispatch'].includes(r.event))
    .sort((a,b)=>b.updated-a.updated||b.id-a.id);
  if(!exact.length||exact[0].status!=='completed'||exact[0].conclusion!=='success')return 'defer: no successful latest exact main ordinary release';
  // A workflow_run head SHA may identify the *default branch at scheduling*,
  // not the actual triggering deployment. Do not use it as proof of acceptance.
  // Any active main workflow_run of these eight known guards reserves the brief
  // live acceptance window, regardless of its advertised head SHA. Restrict
  // to runs created after the current ordinary began and refreshed within
  // 45 min; unrelated older historical jobs cannot reserve forever.
  for(const [id,runs] of post){
    if(runs.some(r=>r.event==='workflow_run'&&active.has(r.status)&&r.created>=exact[0].created&&now-r.updated<=45*60_000))return 'defer: known automatic postflight '+id+' is active';
    if(runs.length===30&&runs.every(r=>now-r.created<=8*60_000))return 'defer: ambiguous saturated postflight list '+id;
  }
  if(now-exact[0].updated<=8*60_000)return 'defer: exact ordinary release awaits automatic postflight visibility';
  // Completed genuine failures remain failures in their own jobs; this is
  // only a short merge coordination fence, not a success or bypass decision.
  return 'allow: exact main ordinary settled and eight active postflight lists clear';
}
