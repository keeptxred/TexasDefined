export function installBattleshipHydrationTrace(){
  // Diagnostic only: never patch DOM methods, block extra requests, delay
  // hydration, preventDefault, or hide a recoverable React page error.
  const events=[],milestones=[],errors=[],limit=120;
  const marker=()=>({root:document.documentElement?.dataset.tdRootHydrated==='1',article:document.documentElement?.dataset.tdBattleshipArticleHydrated==='1'});
  const record=(kind,detail={})=>{const entry={ms:Math.round(performance.now()*100)/100,kind,...marker(),...detail};events.push(entry);if(events.length>limit)events.shift();if(kind==='error'&&errors.length<8)errors.push(entry);if(kind!=='main-childlist'&&kind!=='error'&&milestones.length<24)milestones.push(entry);};
  const element=node=>node?.nodeType===1?node:null;
  const label=node=>{const e=element(node);return e?{tag:e.tagName,id:(e.id||'').slice(0,80),className:typeof e.className==='string'?e.className.slice(0,100):''}:{tag:node?.nodeName||'unknown'};};
  const observe=new MutationObserver(rows=>{
    for(const row of rows){
      const e=element(row.target),main=e?.closest?.('main');
      if(row.type==='attributes'){record('marker',{attribute:row.attributeName});continue;}
      if(!main||document.readyState==='loading')continue;
      const added=[...row.addedNodes].slice(0,4).map(label),removed=[...row.removedNodes].slice(0,4).map(label);
      if(added.length||removed.length)record('main-childlist',{target:label(row.target),added,removed});
    }
  });
  observe.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-td-root-hydrated','data-td-battleship-article-hydrated']});
  window.addEventListener('texasdefined:root-hydrated',()=>record('root-event'));
  window.addEventListener('texasdefined:battleship-article-hydrated',()=>record('article-event'));
  window.addEventListener('error',e=>{if(e.error)record('error',{message:String(e.message||'').slice(0,250),stack:String(e.error.stack||'').slice(0,1800)});});
  window.__tdBattleshipHydrationTrace={events,milestones,errors};
}
