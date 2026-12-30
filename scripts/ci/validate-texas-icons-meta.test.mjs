import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { readStaticIcons } from './build-texas-icons-maintenance.mjs';

const srcRoot = new URL('../../src/', import.meta.url).href;
const read = path => readFileSync(new URL(path, srcRoot), 'utf8');
const blob = s => createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
// Frozen original pre-repair route head and Cass map, from exact Git blob
// 93f99a280dcc48cdbe2c288bfd4e225027176ed6. The old input fixture is independent
// of the new route, so a metadata precedence or unrelated head regression fails.
const originalCass = "const cassMusicSeoTitles: Readonly<Record<string, string>> = {\n  \"don-henley\": \"Don Henley: Linden, Early Texas Bands & the Eagles\",\n  \"t-bone-walker\": \"T-Bone Walker: Linden Birthplace & Electric Blues Pioneer\",\n  \"scott-joplin\": \"Scott Joplin: Ragtime & Northeast Texas Beginnings\",\n};";
const originalHead = "({ loaderData }) => {\n    if (!loaderData) return {};\n    const canonicalPath = `/texas-icons/${loaderData.icon.slug}`;\n    const narrativeProfile = (loaderData.talentProfile ?? loaderData.researchProfile) as TexasIconNarrativeProfile | null;\n    const portrait = authorityPortraits[loaderData.icon.slug] ?? cassMusicPortraits[loaderData.icon.slug];\n    return {\n      meta: buildMeta(texasDefinedBrand, {\n        canonicalPath,\n        title: narrativeProfile?.authorityContext?.seoTitle ?? narrativeProfile?.seoTitle ?? cassMusicSeoTitles[loaderData.icon.slug] ?? `${loaderData.icon.name}: Texas Icon`,\n        description: narrativeProfile?.authorityContext?.description ?? (cassMusicSeoTitles[loaderData.icon.slug]\n          ? (narrativeProfile?.dek ?? loaderData.icon.summary)\n          : loaderData.icon.summary),\n        image: portrait?.src,\n        imageAlt: portrait?.alt,\n        imageWidth: portrait?.width,\n        imageHeight: portrait?.height,\n        // The local heritage links and licensed photo publication materially\n        // changed these three profiles on Nov 24. This is not a blanket\n        // rewrite of older biography source-review dates.\n        modifiedTime: narrativeProfile?.authorityContext?.reviewedAt ?? (cassMusicPortraits[loaderData.icon.slug] ? \"2026-11-24\" : undefined),\n        type: \"article\",\n      }),\n      links: [canonicalLink(texasDefinedBrand, canonicalPath)],\n    };\n  }";
const exactOriginalHeadBlob = '62d61668679746c42c9e6cbfc79e1f59013123d4';
const expectedOriginalRoute = '93f99a280dcc48cdbe2c288bfd4e225027176ed6';
const fields = ['description','og:description','twitter:description'];
const key = m => m.name ?? m.property;
const omitDescriptions = head => ({...head, meta:head.meta.filter(m=>!fields.includes(key(m)))});
const descriptionFor = (head,field) => {
  const values=head.meta.filter(m=>key(m)===field);
  assert.equal(values.length,1,field+' must appear exactly once');
  return values[0].content;
};
function single(source,re,what) {
  const matches=[...source.matchAll(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'))];
  assert.equal(matches.length,1,what+' must occur exactly once');
  return matches[0];
}
function routeHead(route) {
  const map=single(route,/const iconSearchDescriptions:[\s\S]*?\n};/,'Exact description map')[0];
  const cass=single(route,/const cassMusicSeoTitles:[\s\S]*?\n};/,'Exact Cass title map')[0];
  const head=single(route,/head: (\(\{ loaderData \}\) => \{[\s\S]*?\n  \}),\n  component: TexasIconProfilePage/,'Actual route head')[1];
  return {map,cass,head};
}
function bindHead(map,cass,head,brand,buildMeta,canonicalLink,authorityPortraits,cassMusicPortraits) {
  const body=stripTypeScriptTypes(map+'\n'+cass+'\nconst head = '+head+';', {mode:'strip'})+'\nreturn head;';
  let raw;
  const getOptions=(b,opt)=>{raw=opt;return buildMeta(b,opt)};
  const run=new Function('texasDefinedBrand','buildMeta','canonicalLink','authorityPortraits','cassMusicPortraits',body)(brand,getOptions,canonicalLink,authorityPortraits,cassMusicPortraits);
  return loaderData=>{raw=undefined;const result=run({loaderData});return {result,raw};};
}
async function staticHeadDependencies(ssr) {
  // Only actual repository source modules. Brand identity/SEO are real source
  // literals; the remaining brand object references browser-only navigation art.
  const brandText=read('brand/texasdefined.ts');
  const identitySeo=single(brandText,/(  identity: \{[\s\S]*?\n  \},\n  seo: \{[\s\S]*?\n  \},)\n  copy:/,'Actual brand identity and SEO')[1];
  const brand=new Function('return ({'+identitySeo+'})')();
  const seoUrl=new URL('lib/seo.ts?td-icon-meta='+(ssr?'ssr':'client'),srcRoot).href;
  const hook=registerHooks({resolve(specifier,context,next){
    if(context.parentURL?.startsWith(srcRoot)){
      if(specifier.startsWith('@/'))return next(new URL(specifier.slice(2)+(/\.(?:[cm]?[jt]s|json)$/i.test(specifier)?'':'.ts'),srcRoot).href,context);
      if(/^\.\.?\//.test(specifier)&&!/\.(?:[cm]?[jt]s|json)$/i.test(specifier)){
        const url=new URL(specifier+'.ts',context.parentURL);assert(url.href.startsWith(srcRoot));return next(url.href,context);
      }
    }
    if(specifier===seoUrl)return {url:seoUrl,shortCircuit:true};
    return next(specifier,context);
  },load(url,context,next){
    if(url!==seoUrl)return next(url,context);
    // Vite defines import.meta.env.SSR at build time. Give the unchanged
    // actual TypeScript module that exact flag in both realistic environments.
    return {format:'module',source:'import.meta.env = { SSR: '+ssr+' };\n'+stripTypeScriptTypes(read('lib/seo.ts')),shortCircuit:true};
  }});
  try{
    const [{buildMeta,canonicalLink},{cleanMetaDescription},{authorityPortraits},{cassMusicPortraits}]=await Promise.all([
      import(seoUrl),
      import(new URL('lib/seo-snippet-trim.ts',srcRoot).href),
      import(new URL('data/texas-icons-authority-portraits.ts',srcRoot).href),
      import(new URL('data/texas-icons-cass-photography.ts',srcRoot).href),
    ]);
    return {brand,buildMeta,canonicalLink,cleanMetaDescription,authorityPortraits,cassMusicPortraits};
  }finally{hook.deregister()}
}

test('actual all-220 icon route metadata: exact corrected cohort, original head/rights/date/canonical parity and real complete cleaner',async()=>{
  const inputs=[];
  // Optional callback reads the same static roster and final Talent overlays as
  // the no-paid source queue, never a DB-backed graph or server-function call.
  // An unexpected network attempt fails this static native check.
  const fetchBefore=globalThis.fetch;
  globalThis.fetch=async()=>{throw Error('Unexpected network request in static icon metadata validation')};
  try{
    const withoutPreview=await readStaticIcons();
    const {records,excluded}=await readStaticIcons(undefined,input=>inputs.push(input));
    assert.deepEqual({records,excluded},withoutPreview,'Optional head callback must not alter queue records or exclusions');
    assert.equal(records.length,220);
    assert.equal(excluded.length,24);
    assert.equal(inputs.length,220);
    assert.deepEqual(inputs.map(x=>'/texas-icons/'+x.icon.slug).sort(),records.map(x=>x.path).sort());
    assert.equal(inputs.filter(x=>x.talentProfile).length,36);
    assert.equal(inputs.filter(x=>x.researchProfile).length,184);
    for(const ssr of [true,false]) {
    const {brand,buildMeta,canonicalLink,cleanMetaDescription,authorityPortraits,cassMusicPortraits}=await staticHeadDependencies(ssr);
    const route=read('routes/texas-icons_.$slug.tsx');
    const {map,cass,head}=routeHead(route);
    assert.equal(blob(originalCass+'\n'+originalHead),exactOriginalHeadBlob);
    const fullMap=new Function(stripTypeScriptTypes(map)+';return iconSearchDescriptions;')();
    assert.equal(Object.keys(fullMap).length,177);
    assert.equal(new Set(Object.values(fullMap)).size,177);
    const original=bindHead('',originalCass,originalHead,brand,buildMeta,canonicalLink,authorityPortraits,cassMusicPortraits);
    const current=bindHead(map,cass,head,brand,buildMeta,canonicalLink,authorityPortraits,cassMusicPortraits);
    assert.deepEqual(current(null).result,{});
    const changed=[],unchanged=[],authority=[],allDescriptions=[];
    for(const input of inputs){
      const slug=input.icon.slug;
      const prev=original(input),next=current(input);
      const description=next.raw.description;
      assert.equal(cleanMetaDescription(description),description,slug+' raw input must be complete, not clipped');
      assert(description.length>=70&&description.length<=160,slug+' description length');
      for(const field of fields)assert.equal(descriptionFor(next.result,field),description,slug+' real '+field);
      assert.deepEqual(omitDescriptions(next.result),omitDescriptions(prev.result),slug+' non-description metadata, canonical, robots, date, portrait unchanged');
      assert.deepEqual({...prev.raw,description},next.raw,slug+' only raw description option may change');
      assert.equal(next.result.links[0].href,'https://texasdefined.com/texas-icons/'+slug);
      assert(next.result.meta.some(x=>x.name==='robots'&&x.content.startsWith('index, follow')),slug+' original own-route indexing policy');
      if(Object.hasOwn(fullMap,slug)){
        assert.equal(description,fullMap[slug]);
        // The factual source repair can itself eliminate an earlier clipped dek.
        // Prove the historic failure with its exact frozen pre-repair source,
        // while continuing full parity against today's corrected narrative.
        if(slug==='kamaru-usman'){
          const historicalInput={...input,icon:{...input.icon,summary:"Nigeria-born, Dallas-raised Kamaru Usman developed into an elite wrestler before becoming UFC welterweight champion; in July 2026 he remained active and won at middleweight."},researchProfile:{...input.researchProfile,dek:"Nigeria-born, Dallas-raised Kamaru Usman developed into an elite wrestler before becoming UFC welterweight champion; in July 2026 he remained active and won at middleweight."}};
          const historical=original(historicalInput);
          assert.notEqual(cleanMetaDescription(historical.raw.description),historical.raw.description,slug+' exact historic clipping');
          assert.equal(cleanMetaDescription(prev.raw.description),prev.raw.description,slug+' corrected factual dek is complete');
        }else assert.notEqual(cleanMetaDescription(prev.raw.description),prev.raw.description,slug+' actual prior clipping');
        assert.notEqual(descriptionFor(prev.result,'description'),description,slug+' rendered description repair');
        changed.push(slug);
      }else{
        assert.deepEqual(next.result,prev.result,slug+' complete prior head retained');
        unchanged.push(slug);
      }
      if(input.researchProfile?.authorityContext){
        authority.push(slug);
        assert.equal(description,input.researchProfile.authorityContext.description);
        assert.equal(next.raw.modifiedTime,input.researchProfile.authorityContext.reviewedAt);
        assert(!Object.hasOwn(fullMap,slug),slug+' authority precedence protected');
      }
      allDescriptions.push(description);
    }
    assert.deepEqual(changed.sort(),Object.keys(fullMap).sort());
    assert.equal(changed.length,177);
    assert.equal(unchanged.length,43);
    assert.equal(authority.length,25);
    assert.equal(new Set(allDescriptions).size,220);
    assert(inputs.some(x=>x.icon.slug==='matt-stone'&&x.researchProfile?.slug==='matt-stone'));
    assert(inputs.some(x=>x.icon.slug==='beyonce-knowles'&&x.talentProfile?.slug==='beyonce'));
    assert(inputs.some(x=>x.icon.slug==='selena-quintanilla'&&x.talentProfile?.slug==='selena'));
    // Exact original route bytes can be reproduced by removing just the map
    // and added precedence term. This is an audited repair, not a reader rewrite.
    const completeBlock=single(route,/\/\/ Complete source-backed search summaries[\s\S]*?\n};\n\n/,'Scoped metadata-only declaration')[0];
    const reverse=route.replace(completeBlock,'').replace('iconSearchDescriptions[loaderData.icon.slug] ?? ','');
    assert.equal(blob(reverse),expectedOriginalRoute,'Exact reversible original source; future unrelated route changes need explicit reconciliation');
    }
  }finally{globalThis.fetch=fetchBefore}
});
