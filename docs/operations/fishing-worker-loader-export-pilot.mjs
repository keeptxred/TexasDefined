// #8305 offline deterministic loader contract; not deployable or a route attachment.
// Run in a temporary empty directory with Node 24 and esbuild@0.25.12 installed locally.
// Save the exact public tree first:
// curl -fsS 'https://api.github.com/repos/keeptxred/TexasDefined/git/trees/f6ba67b952bc02b09ba247117210cb745dd9f5b5?recursive=1' > tree.json
// node fishing-worker-loader-export-pilot.mjs && node build-output.mjs > reference.json
// node build-output.mjs > repeat.json && cmp reference.json repeat.json
// Fixture/SSR data only. No finder hydration, rendering, asset serving or real Cloudflare route tested.
// Brand assets can be stubbed only if their markers never appear in the output.
// Stale fixture dates must not be promoted to fresh independent evidence.
//
import * as esbuild from 'esbuild';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {posix} from 'node:path';
const sourceSha='f6ba67b952bc02b09ba247117210cb745dd9f5b5';
const fetch=promisify(execFile);
const files=new Set(JSON.parse(await readFile('tree.json','utf8')).tree.map(r=>r.path));
let active=0, queue=[];
async function throttled(task){
 if(active>=6) await new Promise(r=>queue.push(r)); ++active;
 try{return await task()}finally{--active; queue.shift()?.()}
}
async function load(path){
 const dst='source/'+path;
 try{return await readFile(dst,'utf8')}catch{}
 return throttled(async()=>{
 const {stdout}=await fetch('curl',['-fsSL','--max-time','30','--retry','2','https://raw.githubusercontent.com/keeptxred/TexasDefined/'+sourceSha+'/'+encodeURI(path)],{maxBuffer:8000000});
 await mkdir(posix.dirname(dst),{recursive:true});await writeFile(dst,stdout);return stdout;
 });
}
const resolver={name:'exact-public-fixtures',setup(b){
 b.onResolve({filter:/.*/},a=>{
  if(a.importer==='export.ts'&&a.path==='node:assert/strict')return {path:a.path,external:true};
  const p=a.path.startsWith('@/')?'src/'+a.path.slice(2):a.path.startsWith('.')?posix.join(posix.dirname(a.importer),a.path):null;
  if(!p)throw new Error('Nonfixture external import: '+a.path);
  const asset=p.split('?')[0];
  if (files.has(asset)&&/^src\/assets\/.+\.(jpg|jpeg|png|webp|svg)$/.test(asset))return {path:asset,namespace:'unused-brand-assets'};
  const hit=['','.ts','.tsx','.json','/index.ts','/index.tsx'].map(s=>p+s).find(f=>files.has(f)&&/\.(ts|tsx|json)$/.test(f));
  if(!hit) throw new Error('Unknown fixture import: '+p);
  return {path:hit,namespace:'public-fixtures'};
 });
 b.onLoad({filter:/.*/,namespace:'unused-brand-assets'}, a=>({contents:JSON.stringify('__ASSET_UNRESOLVED__'+a.path),loader:'json'}));
 b.onLoad({filter:/.*/,namespace:'public-fixtures'},async a=>({contents:await load(a.path),loader:posix.extname(a.path).slice(1)}));
}};
await esbuild.build({stdin:{contents:"import assert from 'node:assert/strict';\nimport {loadFishSpeciesDirectoryDataServer} from '@/data/fishing/species-directory-data.server';\nimport {loadFishingSpeciesProfileServer} from '@/data/fishing/species-guide-data.server';\nimport {loadLargemouthBassPageDataServer} from '@/data/fishing/largemouth-bass-page-data.server';\nconst directory=await loadFishSpeciesDirectoryDataServer();\nconst root='/fishing/species';\nconst origin='https://texasdefined.com';\nconst all=directory.groups.flatMap(g=>g.species);\nconst slugs=all.filter(s=>s.completeGuide).map(s=>s.slug);\nassert.equal(slugs.length,28);\nassert.equal(new Set(slugs).size,28);\nconst rows=await Promise.all(slugs.map(async slug=>{\n  const data=slug==='largemouth-bass'\n    ? await loadLargemouthBassPageDataServer()\n    : await loadFishingSpeciesProfileServer(slug);\n  assert(data && data.species.slug===slug);\n  const path=root+'/'+slug;\n  assert.equal(data.head.links.find(x=>x.rel==='canonical')?.href,origin+path);\n  return {slug,path,loader:slug==='largemouth-bass'?'dedicated':'generic',data};\n}));\nconst bySlug=Object.fromEntries(rows.map(row=>[row.slug,row.data]));\nfor(const [slug,other] of [['bluegill','redear-sunfish'],['redear-sunfish','bluegill']]) {\n const p=bySlug[slug];\n assert(p.sources.length && p.verifiedAt);\n assert.equal(p.lakes.length,0,'No source-backed lake association in this exact baseline');\n assert(JSON.stringify(p.comparisonGuides).includes(root+'/'+other));\n}\nassert.deepEqual(bySlug['spotted-bass'].lakes.map(r=>r.lake.slug),['eagle-mountain-lake','lake-cypress-springs','lake-tyler']);\nassert(!JSON.stringify(bySlug['spotted-bass'].techniqueApplications).includes('alan-henry-reservoir'));\nconst dedicated=bySlug['largemouth-bass'];\nconst generic=await loadFishingSpeciesProfileServer('largemouth-bass');\nassert(dedicated.rankedLakes.length>0 && dedicated.recommendedTechniques.length>0 && generic && !('rankedLakes' in generic));\n// Cloudflare terminal wildcard selects the URL including its query string; the\n// Worker must then enforce the exact pathname set (local model, no zone claim).\nconst providerCandidate=(href:string)=>\n /^https:\\/\\/texasdefined\\.com\\/fishing\\/species/.test(href);\nconst accepted=new Set([root,...rows.map(row=>row.path)]);\nconst owner=(href:string)=>providerCandidate(href)&&accepted.has(new URL(href).pathname);\nassert(owner(origin+root+'?q=bluegill'));\nassert(owner(origin+root+'/bluegill?from=%2Fcounty%2Fgarza'));\nassert(providerCandidate(origin+root+'-old')&&!owner(origin+root+'-old'));\nassert(!owner(origin+root+'/bluegill/'));\nassert(!owner(origin+root+'/bluegill%2F'));\nassert(!owner(origin+root+'/not-a-guide'));\nassert(!owner('https://www.texasdefined.com'+root));\nconst snapshot=JSON.stringify({format:'fish-worker-loader-pilot/v1',sourceSha:'f6ba67b952bc02b09ba247117210cb745dd9f5b5',directory,rows});\nassert(!snapshot.includes('__ASSET_UNRESOLVED__'),'A brand asset placeholder escaped into the public loader payload');\nconsole.log(snapshot);\n",sourcefile:'export.ts',loader:'ts'},outfile:'build-output.mjs',bundle:true, define:{'import.meta.env.SSR':'true'},platform:'node',format:'esm',plugins:[resolver]});
