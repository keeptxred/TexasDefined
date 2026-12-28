export function installBattleshipHydrationTrace(){
  // Read-only diagnostic: mutation callback times are observation times, not
  // mutation times. Drain pending records at lifecycle/error boundaries.
  const events=[],milestones=[],errors=[],limit=120;
  const marker=()=>({root:document.documentElement?.dataset.tdRootHydrated==='1',article:document.documentElement?.dataset.tdBattleshipArticleHydrated==='1'});
  const record=(kind,detail={})=>{const entry={ms:Math.round(performance.now()*100)/100,kind,...marker(),...detail};events.push(entry);if(events.length>limit)events.shift();if(kind==='error'&&errors.length<8)errors.push(entry);if(['root-event','article-event','marker'].includes(kind)&&milestones.length<24)milestones.push(entry);};
  const element=node=>node?.nodeType===1?node:null;
  const label=node=>{const e=element(node);return e?{tag:e.tagName,id:(e.id||'').slice(0,80),className:typeof e.className==='string'?e.className.slice(0,100):''}:{tag:node?.nodeName||'unknown'};};
  const ancestry=node=>{const out=[];let e=element(node)||node?.parentElement;for(let i=0;e&&i<8;i++,e=e.parentElement)out.push({tag:e.tagName,id:(e.id||'').slice(0,80)});return out;};
  const snapshot=()=>{const main=document.getElementById?.('main')||document.querySelector?.('main');return {readyState:document.readyState,mainChildren:main?[...main.childNodes].slice(0,24).map(label):[]};};
  const processRows=(rows,observedAt)=>{
    for(const row of rows){
      const e=element(row.target)||row.target?.parentElement,main=e?.closest?.('main');
      if(row.type==='attributes'){
        if(row.target===document.documentElement&&/^data-td-(?:root|battleship-article|article)-hydrated/.test(row.attributeName)){record('marker',{attribute:row.attributeName,observedAt});continue;}
        if(main&&document.readyState!=='loading')record('main-attribute',{attribute:row.attributeName,target:label(row.target),ancestry:ancestry(row.target),observedAt});
        continue;
      }
      if(document.readyState==='loading')continue;
      if(row.type==='characterData'){
        if(main)record('main-characterdata',{target:label(row.target),ancestry:ancestry(row.target),observedAt});
        continue;
      }
      const shell=e?.tagName==='HEAD'||e?.tagName==='BODY';
      if(!main&&!shell)continue;
      const added=[...row.addedNodes].slice(0,4).map(label),removed=[...row.removedNodes].slice(0,4).map(label);
      if(added.length||removed.length)record(main?'main-childlist':'document-childlist',{target:label(row.target),ancestry:ancestry(row.target),added,removed,observedAt});
    }
  };
  const observe=new MutationObserver(rows=>processRows(rows,'callback'));
  observe.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-td-root-hydrated','data-td-battleship-article-hydrated','data-td-article-hydrated-path','id','class','style','src','href','hidden']});
  const drain=kind=>{if(typeof observe.takeRecords==='function')processRows(observe.takeRecords(),kind);};
  window.addEventListener('texasdefined:root-hydrated',()=>{drain('root-event');record('root-event',{snapshot:snapshot()});});
  window.addEventListener('texasdefined:battleship-article-hydrated',()=>{drain('article-event');record('article-event',{snapshot:snapshot()});});
  window.addEventListener('error',e=>{if(e.error){drain('error-event');record('error',{message:String(e.message||'').slice(0,250),stack:String(e.error.stack||'').slice(0,1800),snapshot:snapshot()});}});
  window.__tdBattleshipHydrationTrace={events,milestones,errors};
}
