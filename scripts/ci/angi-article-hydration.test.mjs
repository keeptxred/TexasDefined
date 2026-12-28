import vm from 'node:vm';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const candidate=readFileSync(new URL('../../public/angi-home-services.js',import.meta.url),'utf8');
const articleSource=readFileSync(new URL('../../src/routes/article.$slug.tsx',import.meta.url),'utf8');
assert.match(articleSource,/const path = `\/article\/\$\{article\.slug\}`;[\s\S]*?dataset\.tdArticleHydratedPath = path;[\s\S]*?texasdefined:article-hydrated[\s\S]*?dataset\.tdArticleHydratedPath === path[\s\S]*?delete document\.documentElement\.dataset\.tdArticleHydratedPath;[\s\S]*?\}, \[article\.slug\]\);/);
let count=1;
function scenario(code,initialPath='/article/best-native-plants-texas-yard'){
 const marker={}, callbacks={},docCallbacks={},state={module:null,mutations:0,created:0,scheduled:null};
 const loc={pathname:initialPath};const article={querySelector:()=>null,appendChild(m){state.module=m;state.mutations++}};
 const doc={documentElement:{dataset:marker},getElementById:()=>state.module,querySelector:s=>s==='main article'?article:s==='main h1'?{textContent:'The Best Native Plants for a Texas Yard'}:null,createElement(){state.created++;return {dataset:{},setAttribute(){},querySelector(){return {addEventListener(){}}},remove(){state.module=null;state.mutations++}}},addEventListener(n,f){docCallbacks[n]=f}};
 const win={location:loc,clearTimeout(){state.scheduled=null},setTimeout(f){state.scheduled=f;return 1},addEventListener(n,f){callbacks[n]=f}};
 vm.runInNewContext(code,{window:win,document:doc,MutationObserver:class{constructor(f){this.f=f}observe(){}},URLSearchParams,CustomEvent:class{},URL,encodeURIComponent,decodeURIComponent});
 return {state,marker,loc,flush(){const f=state.scheduled;state.scheduled=null;f?.()},event(n){callbacks[n]?.()},dom(){docCallbacks.DOMContentLoaded?.()}};
}
let s=scenario(candidate);s.flush();assert.equal(s.state.mutations,0);assert.equal(s.state.created,0);count+=2;
s.marker.tdRootHydrated='1';s.dom();s.flush();assert.equal(s.state.mutations,0);count++;
s.marker.tdArticleHydratedPath='/article/texas-home-maintenance-calendar';s.event('texasdefined:article-hydrated');s.flush();assert.equal(s.state.mutations,0);count++;
s.marker.tdArticleHydratedPath='/article/best-native-plants-texas-yard';s.event('texasdefined:article-hydrated');s.flush();assert.equal(s.state.mutations,1);assert.equal(s.state.module.dataset.angiService,'landscaping');assert.match(s.state.module.innerHTML,/click-101876465-17344173/);assert.match(s.state.module.innerHTML,/sponsored nofollow noopener noreferrer/);count+=4;
s.event('popstate');s.flush();assert.equal(s.state.mutations,1);count++;
s.loc.pathname='/article/texas-home-maintenance-calendar';s.event('popstate');s.flush();assert.equal(s.state.mutations,1);assert.equal(s.state.module.dataset.angiService,'landscaping');count+=2;
s.marker.tdArticleHydratedPath=s.loc.pathname;s.event('texasdefined:article-hydrated');s.flush();assert.equal(s.state.mutations,3);assert.equal(s.state.module.dataset.angiService,'handyman');count+=2;
s=scenario(candidate,'/article/best-native-plants-texas-yard/');s.marker.tdArticleHydratedPath='/article/best-native-plants-texas-yard';s.flush();assert.equal(s.state.mutations,1);count++;
s=scenario(candidate,'/home-garden');s.flush();assert.equal(s.state.mutations,0);count++;console.log('PASS',count);
