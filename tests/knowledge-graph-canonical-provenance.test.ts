import { describe, expect, it } from 'vitest';

import { canonicalEntityPath } from '../src/data/knowledge-graph/relationships';

describe('knowledge-graph canonical provenance', () => {
  it('does not infer destination ownership from Explore catalog provenance', () => {
    expect(canonicalEntityPath({
      kind: 'museum',
      slug: 'example-museum',
      sourceId: 'explore-shared-catalog',
    })).toBe('/museum/example-museum');

    expect(canonicalEntityPath({
      kind: 'state-park',
      slug: 'example-state-park',
      sourceId: 'explore-shared-catalog',
    })).toBe('/state-park/example-state-park');
  });

  it('does not broadly redirect curated entities just because their kind can also appear in Explore', () => {
    expect(canonicalEntityPath({
      kind: 'museum',
      slug: 'curated-museum',
      sourceId: 'official-destination-sites',
    })).toBe('/museum/curated-museum');

    expect(canonicalEntityPath({
      kind: 'state-park',
      slug: 'not-a-known-owner',
      sourceId: 'tpwd-parks',
    })).toBe('/state-park/not-a-known-owner');
  });

  it('keeps exact curated mirrors on destination routes without seed tags', () => {
    expect(canonicalEntityPath({ kind: 'lake', slug: 'caddo-lake' })).toBe('/destination/caddo-lake');
    expect(canonicalEntityPath({ kind: 'historic-site', slug: 'the-alamo' })).toBe('/destination/the-alamo');
  });

  it('keeps the Sam Houston museum on one canonical destination regardless of graph kind', () => {
    const slug = 'sam-houston-memorial-museum-republic-texas-presidential-library-huntsville';
    expect(canonicalEntityPath({ kind: 'museum', slug })).toBe(`/destination/${slug}`);
    expect(canonicalEntityPath({ kind: 'historic-site', slug })).toBe(`/destination/${slug}`);
  });
});


// Exact loader regression: fixture data exercises the unchanged graph merge and
// the actual icon resolver without network requests or a production DB.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

describe('Texas Icons sitemap identity-only projection', () => {
  it('preserves ownership and aliases while avoiding presentation-only fanout', async () => {
    const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const graphSource = read('src/data/knowledge-graph/index.ts');
    const iconsSource = read('src/data/texas-icons.server.ts');
    const route = read('src/routes/sitemap-texas-icons[.]xml.ts');
    const extract = (s: string, start: string, end: string) => {
      const a = s.indexOf(start), b = s.indexOf(end, a);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeGreaterThan(a);
      return stripTypeScriptTypes(s.slice(a, b).replace(/^export /, ''));
    };
    const loader = extract(graphSource, 'export async function loadTexasKnowledgeGraph(', '\nexport async function searchCompleteTexasKnowledgeGraph');
    const resolver = extract(iconsSource, 'function resolveTexasIcon(', '\nexport async function loadTexasIconsServer()');
    const mk = (id: string, kind: string, slug: string, aliases: string[] = []) => ({id, kind, slug, name: slug, aliases, relationships: [], tags: [], description: 'before'});
    const county = mk('county:fixture','county','fixture-county',['Historic County']);
    const stadium = mk('venue:fixture','sports-venue','fixture-venue',['Old Stadium']);
    const city = mk('city:fixture','city','fixture-city');
    const remote = {...stadium, aliases:['New Stadium']};
    const counts = {remote:0, county:0, sports:0};
    const bindings = {
      fetchExploreGraphEntities: async () => {counts.remote++; return [remote];},
      loadCityMetroAuthorityModule: async () => ({cityMetroAuthoritySeedEntities:()=>[city],enrichCityMetroAuthorityEntity:(e: any)=>({...e,aliases:[...e.aliases,'Metro alias']})}),
      loadWildlifeSpeciesModule: async () => ({TEXAS_WILDLIFE_SPECIES:[]}),
      loadPublicCavernsModule: async () => ({PUBLIC_CAVERN_ENTITIES:[]}),
      TEXAS_ENTITY_REGISTRY:[county,stadium],
      currentStaticEntity:(e: any)=>e, applyCurrentEntityCorrections:(e: any)=>e,
      getSportsVenueEditorialDescriptions:async()=>{counts.sports++;return {[stadium.id]:'sports prose'};},
      enrichCountyGeographyEntity:async(e: any)=>{counts.county++;return {...e,description:'county prose',coordinates:{latitude:1,longitude:2},tags:['county-series-complete']};},
      enrichLocalOfficeEntityFromSnapshot:(e: any)=>e,
    };
    const run = new Function(...Object.keys(bindings),loader+';return loadTexasKnowledgeGraph;')(...Object.values(bindings));
    const full = await run();
    expect(counts).toEqual({remote:1,county:1,sports:1});
    const thin = await run({},'identity-only');
    expect(counts).toEqual({remote:2,county:1,sports:1});
    const project = (rows: any[])=>rows.map(({id,kind,slug,name,aliases}: any)=>({id,kind,slug,name,aliases}));
    expect(project(thin)).toEqual(project(full));
    expect(full.find((e: any)=>e.id===county.id).description).toBe('county prose');
    expect(thin.find((e: any)=>e.id===county.id).description).toBe('before');
    expect(thin.find((e: any)=>e.id===stadium.id).aliases).toEqual(['Old Stadium','New Stadium']);
    expect(thin.find((e: any)=>e.id===city.id).aliases).toContain('Metro alias');
    const resolveBindings = {
      iconKeys:(entry: any)=>[entry.name],
      uniqueMatch:(lookup: Map<string,any[]>, keys: string[])=>{const values=new Set(keys.flatMap(k=>lookup.get(k)??[]));return values.size===1?[...values][0]:null;},
      canonicalEntityPath,
      isTexasTalentPublishable:(e: any)=>e.publishable,
      texasTalentFutureCanonicalPath:(slug: string)=>'/texas-talent/'+slug,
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
    const membership = (rows: any[])=>{
      const entitiesByKey = new Map<string,any[]>();
      for(const entry of rows) for(const key of [entry.name,entry.slug,...entry.aliases]) entitiesByKey.set(key,[...(entitiesByKey.get(key)??[]),entry]);
      const context={entitiesByKey,talentsByKey:new Map([['Talent',[{slug:'talent',publishable:true,dek:'Talent'}]]]),researchByKey:new Map([['Complete',[{slug:'complete',dek:'Complete'}]],['Historic County',[{slug:'county-alias',dek:'Research must not duplicate graph'}]]])};
      return entries.map(entry=>resolve(entry,context).resolved).map(({slug,href,indexableAtOwnRoute}:any)=>({slug,href,indexableAtOwnRoute}));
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
});
