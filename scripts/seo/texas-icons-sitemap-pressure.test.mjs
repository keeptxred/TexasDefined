// Exact loader regression: fixture data exercises the unchanged graph merge and
// the actual icon resolver without network requests or a production DB.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalEntityPath } from '../../src/data/knowledge-graph/relationships.ts';
import { stripTypeScriptTypes } from 'node:module';

function expect(v) { return { toEqual: w=>assert.deepEqual(v,w), toBe: w=>assert.equal(v,w), toBeGreaterThanOrEqual: w=>assert.ok(v>=w), toBeGreaterThan: w=>assert.ok(v>w), toContain: w=>assert.ok(v.includes(w), 'Missing '+w) }; }

test('Texas Icons sitemap identity-only preserves ownership and aliases while avoiding presentation-only fanout', async () => {
    const read = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
    const graphSource = read('src/data/knowledge-graph/index.ts');
    const iconsSource = read('src/data/texas-icons.server.ts');
    const route = read('src/routes/sitemap-texas-icons[.]xml.ts');
    const extract = (s, start, end) => {
      const a = s.indexOf(start), b = s.indexOf(end, a);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeGreaterThan(a);
      return stripTypeScriptTypes(s.slice(a, b).replace(/^export /, ''));
    };
    const loader = extract(graphSource, 'export async function loadTexasKnowledgeGraph(', '\nexport async function searchCompleteTexasKnowledgeGraph');
    const resolver = extract(iconsSource, 'function resolveTexasIcon(', '\nexport async function loadTexasIconsServer()');
    const mk = (id, kind, slug, aliases = []) => ({id, kind, slug, name: slug, aliases, relationships: [], tags: [], description: 'before'});
    const county = mk('county:fixture','county','fixture-county',['Historic County']);
    const stadium = mk('venue:fixture','sports-venue','fixture-venue',['Old Stadium']);
    const city = mk('city:fixture','city','fixture-city');
    const remote = {...stadium, aliases:['New Stadium']};
    const counts = {remote:0, county:0, sports:0};
    const bindings = {
      fetchExploreGraphEntities: async () => {counts.remote++; return [remote];},
      loadCityMetroAuthorityModule: async () => ({cityMetroAuthoritySeedEntities:()=>[city],enrichCityMetroAuthorityEntity:(e)=>({...e,aliases:[...e.aliases,'Metro alias']})}),
      loadWildlifeSpeciesModule: async () => ({TEXAS_WILDLIFE_SPECIES:[]}),
      loadPublicCavernsModule: async () => ({PUBLIC_CAVERN_ENTITIES:[]}),
      TEXAS_ENTITY_REGISTRY:[county,stadium],
      currentStaticEntity:(e)=>e, applyCurrentEntityCorrections:(e)=>e,
      getSportsVenueEditorialDescriptions:async()=>{counts.sports++;return {[stadium.id]:'sports prose'};},
      enrichCountyGeographyEntity:async(e)=>{counts.county++;return {...e,description:'county prose',coordinates:{latitude:1,longitude:2},tags:['county-series-complete']};},
      enrichLocalOfficeEntityFromSnapshot:(e)=>e,
    };
    const run = new Function(...Object.keys(bindings),loader+';return loadTexasKnowledgeGraph;')(...Object.values(bindings));
    const full = await run();
    expect(counts).toEqual({remote:1,county:1,sports:1});
    const thin = await run({},'identity-only');
    expect(counts).toEqual({remote:2,county:1,sports:1});
    const project = (rows)=>rows.map(({id,kind,slug,name,aliases})=>({id,kind,slug,name,aliases}));
    expect(project(thin)).toEqual(project(full));
    expect(full.find((e)=>e.id===county.id).description).toBe('county prose');
    expect(thin.find((e)=>e.id===county.id).description).toBe('before');
    expect(thin.find((e)=>e.id===stadium.id).aliases).toEqual(['Old Stadium','New Stadium']);
    expect(thin.find((e)=>e.id===city.id).aliases).toContain('Metro alias');
    const resolveBindings = {
      iconKeys:(entry)=>[entry.name],
      uniqueMatch:(lookup, keys)=>{const values=new Set(keys.flatMap(k=>lookup.get(k)??[]));return values.size===1?[...values][0]:null;},
      canonicalEntityPath,
      isTexasTalentPublishable:(e)=>e.publishable,
      texasTalentFutureCanonicalPath:(slug)=>'/texas-talent/'+slug,
    };
    const resolve = new Function(...Object.keys(resolveBindings),resolver+';return resolveTexasIcon;')(...Object.values(resolveBindings));
    const entries = [
      {slug:'county-alias', name:'Historic County',subjectType:'place'},
      {slug:'venue-alias', name:'New Stadium',subjectType:'place'},
      {slug:'metro-alias', name:'Metro alias',subjectType:'place'},
      {slug:'complete', name:'Complete',subjectType:'person'},
      {slug:'starter', name:'Starter',subjectType:'person'},
      {slug:'canonical', name:'Canonical',subjectType:'place',canonicalPath:'/destination/canonical'},
      {slug:'talent', name:'Talent',subjectType:'person'},
    ];
    const membership = (rows)=>{
      const entitiesByKey = new Map();
      for(const entry of rows) for(const key of [entry.name,entry.slug,...entry.aliases]) entitiesByKey.set(key,[...(entitiesByKey.get(key)??[]),entry]);
      const context={entitiesByKey,talentsByKey:new Map([['Talent',[{slug:'talent',publishable:true,dek:'Talent'}]]]),researchByKey:new Map([['Complete',[{slug:'complete',dek:'Complete'}]],['Historic County',[{slug:'county-alias',dek:'Research must not duplicate graph'}]]])};
      return entries.map(entry=>resolve(entry,context).resolved).map(({slug,href,indexableAtOwnRoute})=>({slug,href,indexableAtOwnRoute}));
    };
    expect(membership(thin)).toEqual(membership(full));
    expect(membership(thin).filter(e=>e.indexableAtOwnRoute).map(e=>e.slug)).toEqual(['complete']);
    expect(membership(thin).find(e=>e.slug==='county-alias')?.href).toBe('/county/fixture-county');
    expect(membership(thin).find(e=>e.slug==='venue-alias')?.href).toBe('/sports-venue/fixture-venue');
    expect(route).toContain('await loadTexasIconsSitemapServer()');
    expect(route).toContain('applyTexasIconEditorialHoldSummary(applyTexasIconRosterCorrection(icon))');
    expect(route).toContain('icon.indexableAtOwnRoute && icon.href === `/texas-icons/${icon.slug}`');
    expect(iconsSource).toContain("return loadTexasIconsWithPresentation('full')");
    expect(iconsSource).toContain("return loadTexasIconsWithPresentation('identity-only')");
    expect(iconsSource).toContain('loadTexasKnowledgeGraph({}, presentation)');
    expect(iconsSource).toContain('const context = await buildResolutionContext();'); // ordinary detail still defaults full
});
