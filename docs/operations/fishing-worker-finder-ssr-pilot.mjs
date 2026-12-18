// #8305 isolated render of the actual FishSpeciesDirectory component, not deployment.
// Run beside the deterministic loader-export pilot's first.json (same pinned tree and source cache).
// Exact application lockfile pins for this SSR path:
// npm install --ignore-scripts --no-save --no-package-lock esbuild@0.28.2 react@19.2.8 react-dom@19.2.8 clsx@2.1.1 tailwind-merge@3.6.0
// node fishing-worker-finder-ssr-pilot.mjs && node finder-output.mjs > finder.html
// The local main/H1 wrapper is a harness, not the production shell. Tests cover actual
// component markup, canonical guide targets and disclosure presence, not CSS, image
// recovery, keyboard interaction, hydration, or provider routing. The actual name
// section is a set of quick links, not a text filter. Browser wrapper exists locally,
// but /usr/lib/chromium/chromium is absent, so interaction is not certified.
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
  if(['node:assert/strict','node:fs','react','react/jsx-runtime','react-dom/server','clsx','tailwind-merge'].includes(a.path))return {path:a.path,external:true};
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
await esbuild.build({stdin:{contents:"import assert from 'node:assert/strict';\nimport {readFileSync} from 'node:fs';\nimport {renderToStaticMarkup} from 'react-dom/server';\nimport {FishSpeciesDirectory} from '@/components/fishing/FishSpeciesDirectory';\nconst snapshot=JSON.parse(readFileSync('first.json','utf8'));\nassert.equal(snapshot.sourceSha,'f6ba67b952bc02b09ba247117210cb745dd9f5b5');\nconst dedicated=snapshot.rows.find(row=>row.slug==='largemouth-bass');\nassert.equal(dedicated.loader,'dedicated');\nassert(dedicated.data.rankedLakes.length>0);\nconst body=renderToStaticMarkup(<main id=\"main\"><h1>Texas Fish Species</h1><FishSpeciesDirectory pageData={snapshot.directory}/></main>);\nassert.match(body,/Find your fish by name/);\nconst quick=[...body.matchAll(/<a data-species-quick-link=\"([^\"]+)\" href=\"([^\"]+)\"[^>]*>([^<]+)<\\/a>/g)];\nassert.equal(quick.length,28);\nassert.equal(new Set(quick.map(row=>row[1])).size,28);\nfor(const [,slug,href] of quick) assert.equal(href,'/fishing/species/'+slug);\nconst names=quick.map(row=>row[3]);\nassert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b)));\nassert.match(body,/<nav[^>]*aria-label=\"Jump to fish group\"/);\nfor(const group of snapshot.directory.groups){\n assert(body.includes('href=\"#family-'+group.id+'\"'));\n assert(body.includes('id=\"family-'+group.id+'\"'));\n}\nfor(const slug of ['bluegill','redear-sunfish']){\n const guide=snapshot.rows.find(row=>row.slug===slug);\n assert(guide.data.comparisonGuides.length>0);\n assert(body.includes('id=\"species-'+slug+'\"'));\n}\nassert.match(body,/<details[^>]*><summary[^>]*>Browse \\d+ documented lake/);\nassert(body.includes('https://tpwd.texas.gov/'));\nassert(!body.includes('__ASSET_UNRESOLVED__'));\nassert(!body.includes('<input'));\nconsole.log('<!doctype html>'+body);\n",sourcefile:'ssr-entry.tsx',loader:'tsx'},outfile:'finder-output.mjs',jsx:'automatic',bundle:true, define:{'import.meta.env.SSR':'true'},platform:'node',format:'esm',plugins:[resolver]});
