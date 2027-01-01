import assert from 'node:assert/strict';
import test from 'node:test';
import {DRAFT_BRANCH,LOCAL_ORIGIN,COUNTY_PATH,draftAllowed,validateNetworkNamespace,requestDisposition,firstAndFinalValid,diagnosticEnvironment,childEnv,assertNoActiveEnvFiles,safeDiagnostic} from './diagnose-concho-local-unmount.mjs';
test('exact draft-only scope survives no main, push, ready or branch substitution',()=>{
 const env={GITHUB_EVENT_NAME:'pull_request',GITHUB_HEAD_REF:DRAFT_BRANCH},e={pull_request:{draft:true,head:{ref:DRAFT_BRANCH,repo:{full_name:'keeptxred/TexasDefined'}},base:{ref:'main',repo:{full_name:'keeptxred/TexasDefined'}}}};
 assert.equal(draftAllowed(env,e),true);
 for(const x of [{...env,GITHUB_EVENT_NAME:'push'},{...env,GITHUB_HEAD_REF:'another'}])assert.equal(draftAllowed(x,e),false);
 assert.equal(draftAllowed(env,{pull_request:{...e.pull_request,draft:false}}),false);
 assert.equal(draftAllowed(env,{pull_request:{...e.pull_request,base:{ref:'other'}}}),false);
 assert.equal(draftAllowed(env,{pull_request:{...e.pull_request,head:{ref:DRAFT_BRANCH,repo:{full_name:'other/TexasDefined'}}}}),false);
});
test('network namespace refuses any extra interface or default route before launching',()=>{
 const lo={ifname:'lo',flags:['LOOPBACK','UP']};
 validateNetworkNamespace([lo],[],[{dev:'lo',dst:'::1'}]);
 for(const [links,routes] of [[[lo,{ifname:'eth0'}],[]],[[lo],[{dev:'eth0',dst:'default'}]],[[{...lo,flags:['LOOPBACK']}],[]],[[lo],[{dev:'lo',dst:'default'}]]])assert.throws(()=>validateNetworkNamespace(links,routes));
});
test('one exact local GET document; no external, post, source or DB fetch; only fixture response is allowed',()=>{
 const d={url:LOCAL_ORIGIN+COUNTY_PATH,method:'GET',resourceType:'Document'};
 assert.equal(requestDisposition(d,false,1),'allow');assert.equal(requestDisposition(d,false,2),'block');
 assert.equal(requestDisposition({...d,url:LOCAL_ORIGIN+'/other'},false,1),'block');
 assert.equal(requestDisposition({...d,method:'POST'},false,1),'block');
 const api={url:LOCAL_ORIGIN+'/api/high-school-football?county=Concho+County&limit=500',method:'GET',resourceType:'Fetch'};
 assert.equal(requestDisposition(api,false,1),'block');assert.equal(requestDisposition(api,true,1),'fixture');
 assert.equal(requestDisposition({...api,url:'https://remote.example/api/high-school-football?county=Concho+County&limit=500'},true,1),'block');
 for(const x of [{...api,url:LOCAL_ORIGIN+'/api/database'},{...api,method:'POST'},{...api,url:LOCAL_ORIGIN+'/api/high-school-football?county=other&limit=500'}])assert.equal(requestDisposition(x,true,1),'block');
});
test('both full snapshots and no latched missing main are obligatory',()=>{
 const one={main:1,skip:1,rootHydrated:true,countyHydrated:true,h1:'Concho County',hasEden:true,hasOfficialSources:true};
 const good={first:one,final:one,trace:{armed:true,losses:[],first:{rootHydrated:true,routeHydrated:true,mainCount:1,skipTargetCount:1,hasMain:true},last:{rootHydrated:true,routeHydrated:true,mainCount:1,skipTargetCount:1,hasMain:true}},documents:1,unexpectedNavigations:[]};
 firstAndFinalValid(good);
 for(const x of [{...good,final:{...one,main:0}},{...good,first:{...one,skip:0}},{...good,trace:{...good.trace,losses:[{reason:'removed'}]}},{...good,documents:2},{...good,unexpectedNavigations:['x']}])assert.throws(()=>firstAndFinalValid(x));
});

test('secret variables, proxy, home and account credentials never reach isolated fixture or Chrome/Worker',()=>{
 const input={PATH:'/safe/bin',HOME:'/secret-home',GITHUB_EVENT_NAME:'pull_request',GITHUB_HEAD_REF:DRAFT_BRANCH,GITHUB_EVENT_PATH:'/public-event',GITHUB_SHA:'sha',GH_TOKEN:'secret',GITHUB_TOKEN:'secret',CLOUDFLARE_API_TOKEN:'secret',SUPABASE_SERVICE_ROLE_KEY:'secret',VITE_SUPABASE_URL:'secret',HTTPS_PROXY:'secret',HTTP_PROXY:'secret',ALL_PROXY:'secret',NPM_TOKEN:'secret',BASH_ENV:'/secret-script'};
 const outer=diagnosticEnvironment(input),child=childEnv('/synthetic-home',input);
 for(const key of ['GH_TOKEN','GITHUB_TOKEN','CLOUDFLARE_API_TOKEN','SUPABASE_SERVICE_ROLE_KEY','VITE_SUPABASE_URL','HTTPS_PROXY','HTTP_PROXY','ALL_PROXY','NPM_TOKEN','BASH_ENV']){assert.ok(!Object.hasOwn(outer,key));assert.ok(!Object.hasOwn(child,key));}
 assert.ok(!Object.hasOwn(outer,'HOME'));assert.equal(child.HOME,'/synthetic-home');assert.equal(child.TMPDIR,'/synthetic-home');assert.equal(child.PATH,'/safe/bin');
 assert.ok(!Object.hasOwn(child,'GITHUB_EVENT_PATH')&&!Object.hasOwn(child,'GITHUB_SHA'));
});

test('active Vite and Wrangler env files block a synthetic fixture; example file is inert',()=>{
 assertNoActiveEnvFiles(['package.json','.env.example']);
 for(const name of ['.env','.env.local','.env.production','.env.production.local','.dev.vars','.dev.vars.preview'])assert.throws(()=>assertNoActiveEnvFiles([name]),name);
});

test('diagnostic error stacks retain local path but redact query, authorization and credentials',()=>{
 const result=safeDiagnostic('Error https://user:pass@example.test/foo?token=SECRET#x Authorization:SECRET Bearer ABC api_key=VALUE /county/concho');
 for(const value of ['SECRET','ABC','VALUE','user:pass','token='])assert.ok(!result.includes(value),value);
 assert.ok(result.includes('https://example.test/foo')&&result.includes('/county/concho'));
});
