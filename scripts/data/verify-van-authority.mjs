import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const parse = (path, symbol) => JSON.parse(read(path).split(symbol + ': ')[1].replace(/^\w+\s*=\s*/, '').trim().replace(/;$/, ''));
const city = parse('src/data/van-city-authority-profile.ts','vanCityAuthorityProfile');
const museum = parse('src/data/van-area-oil-museum-authority.ts','vanAreaOilMuseumAuthority');
const slug = 'van-area-oil-and-historical-museum';
const plain = html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;|&#160;|&#x0*a0;/gi,' ').replace(/\s+/g,' ');
assert.match(plain('26 &nbsp;miles northwest of Tyler'), /26\s+miles/i);
assert.match(plain('Monday&#160;&amp;&#xA0;Wednesday'), /Monday\s*&\s*Wednesday/i);

const decodeContact = value=>value.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const cp=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return cp>=0&&cp<=0x10ffff?String.fromCodePoint(cp):'';}).replace(/&commat;/gi,'@').replace(/&amp;/gi,'&');
const validateSecretaryContact = html=>{
  const safe=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ');
  const t=decodeContact(plain(safe));
  assert.match(t,/Sereca Huff-Huggins\s+City Secretary\s+Email Sereca Huff-Huggins(?:\s*\(\s*shuggins@vantx\.gov\s*\))?\s+Phone:\s*903-963-7216\b/i,'Missing exact named City Secretary, role, contact label or office phone');
  const addressVisible=/Email Sereca Huff-Huggins\s*\(\s*shuggins@vantx\.gov\s*\)/i.test(t);
  const exactLink=[...safe.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].some(([,attrs,label])=>{
    if(!/^Email Sereca Huff-Huggins$/i.test(decodeContact(plain(label)).trim()))return false;
    const href=attrs.match(/(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/i);
    if(!href)return false;
    let value=decodeContact(href[1]??href[2]??href[3]);
    try{value=decodeURIComponent(value);}catch{return false;}
    return /^mailto:shuggins@vantx\.gov(?:\?[^#]*)?$/i.test(value);
  });
  assert.ok(addressVisible||exactLink,'Exact City Secretary email not visible or available through the named public mailto link');
};
const contactFixture = '<h3>Sereca Huff-Huggins</h3><p>City Secretary</p><a href="mailto:shuggins@vantx.gov">Email Sereca Huff-Huggins</a><p>Phone: 903-963-7216</p>';
validateSecretaryContact(contactFixture);
validateSecretaryContact(contactFixture.replace('shuggins@vantx.gov','shuggins&#64;vantx.gov'));
validateSecretaryContact(contactFixture.replace('shuggins@vantx.gov','shuggins%40vantx.gov'));
validateSecretaryContact(contactFixture.replace(/<a.*?>(.*?)<\/a>/,'$1 (shuggins@vantx.gov)'));
for(const bad of [
 contactFixture.replace('shuggins@vantx.gov','other@vantx.gov'),
 contactFixture.replace('shuggins@vantx.gov','shuggins@vantx.gov.evil.test'),
 contactFixture.replace('903-963-7216','903-963-7215'),
 contactFixture.replace('City Secretary','City Manager'),
 contactFixture.replace('Sereca Huff-Huggins','Different Person'),
 contactFixture.replace('mailto:shuggins@vantx.gov','https://example.test/shuggins@vantx.gov'),
 contactFixture.replace('mailto:shuggins@vantx.gov','mailto:other@vantx.gov')+'<script>shuggins@vantx.gov</script>',
 contactFixture.replace('mailto:shuggins@vantx.gov','mailto:other@vantx.gov')+'<a href="mailto:shuggins@vantx.gov">Unrelated person</a>'
]) assert.throws(()=>validateSecretaryContact(bad));

const paths = ['/city/van','/destination/van-area-oil-and-historical-museum','/county/van-zandt'];
const includes = (path, value) => assert.ok(read(path).includes(value), path + ' missing ' + value);
assert.equal(city.population2020, 2664);
assert.equal(city.populationEstimate.value, 2993);
assert.ok(city.systems.some(x=>x.links.some(l=>l.href.includes('SUB-IP-EST2025-POP-48.xlsx'))));
assert.ok(city.featured.some(x=>x.href === paths[1]));
assert.ok(city.featured.some(x=>x.href === paths[2]));
assert.equal(museum.slug, slug);
assert.ok(museum.body.length >= 9 && museum.body.join(' ').split(/\s+/).length >= 600);
assert.ok(museum.visitorFaqs.length >= 8);
assert.ok(museum.bodyReferences[8].some(x=>x.href === paths[0]));
assert.ok(museum.bodyReferences[8].some(x=>x.href === paths[2]));
assert.match(museum.entryNote,/directory lists Saturday only/i);
assert.match(museum.hero.alt,/not Van museum/);
assert.equal(museum.hero.src, '/images/van-zandt-turner-oilfield-context.webp');
const illustration = JSON.parse(read('src/data/van-museum-editorial-illustration.ts').split('= ')[1].trim().replace(/ as const;$/, ''));
assert.equal(illustration.src, '/images/van-area-oil-museum-editorial-illustration.webp');
assert.match(illustration.alt, /^AI-generated illustration.*not a photograph of the museum/);
assert.match(illustration.caption, /not a photograph, a verified view of the current museum, or a wayfinding image/);
assert.equal(illustration.width,1200); assert.equal(illustration.height,800);
assert.equal(illustration.referenceUrl,'https://aoghs.org/texas-petroleum-museums/');
assert.equal(illustration.operatorUrl,'https://www.vantx.gov/2314/Van-Area-Oil-and-Historical-Museum');
assert.ok(!museum.gallery?.some(x=>x.image.src===illustration.src));
assert.notEqual(museum.hero.src,illustration.src);
const illustrationBytes=readFileSync('public'+illustration.src);
assert.equal(illustrationBytes.toString('ascii',8,12),'WEBP');
assert.ok(illustrationBytes.length<250000);
assert.ok(illustrationBytes.includes(Buffer.from('trainedAlgorithmicMedia')));
includes('src/routes/destination.$slug.tsx','data-van-museum-editorial-illustration="true"');
includes('src/routes/destination.$slug.tsx','AI-generated illustration — not an actual museum photograph');

const archivedCongress = 'https://www.govinfo.gov/content/pkg/GPO-CRECB-1932-pt10-v75/pdf/GPO-CRECB-1932-pt10-v75-3.pdf#page=20';
const archivedCanton1949 = 'https://texashistory.unt.edu/ark:/67531/metapth1585578/m1/1/';
const assertHistoricalProvenance = dossier=>{
  for (const source of [archivedCongress, archivedCanton1949]) {
    assert.equal(dossier.bodyReferences[3].filter(x=>x.href===source).length,1,'Missing or duplicate historic reader source '+source);
    assert.equal(dossier.authorityGuide.sources.filter(x=>x.url===source).length,1,'Missing or duplicate historical editorial reference '+source);
  }
  assert.match(dossier.body[3],/1931 output increased despite unitization and voluntary production limits/);
  assert.match(dossier.body[3],/Handbook identifies it as the earliest completely unitized petroleum field in Texas and the midcontinent/);
  assert.match(dossier.body[3],/automated source review could not retrieve the Handbook field entry or the 1949 newspaper/);
  assert.match(dossier.authorityGuide.sources.find(x=>x.url===archivedCongress).scope,/does not establish first completely unitized field/);
  assert.match(dossier.authorityGuide.sources.find(x=>x.url===archivedCanton1949).scope,/No fresh full-content or priority claim verification/);
};
assertHistoricalProvenance(museum);
assert.ok(museum.bodyReferences[4].some(x=>x.href.includes('THC_Quarterly_HPD_Jan2024')));
assert.ok(museum.bodyReferences[5].some(x=>x.href==='/destination/east-texas-oil-museum-kilgore'));
includes('src/data/city-authority-index.ts', "slug: 'van'");
includes('src/data/city-authority-profiles.ts', 'van: { ...vanCityAuthorityProfile }');
includes('src/data/texas-places.ts', "['Van','Van Zandt','East Texas']");
includes('src/data/destination-query-runtime.ts', 'vanAreaOilMuseumAuthority');
includes('src/data/destination-preserved-catalog.ts', 'vanAreaOilMuseumAuthority');
includes('src/data/destination-sitemap-detail-parity.server.ts', slug);
includes('src/components/content/VanZandtCountySpotlight.tsx', paths[0]);
includes('src/components/content/VanZandtCountySpotlight.tsx', paths[1]);
includes('src/routes/destination.$slug.tsx', slug);
const manifest = JSON.parse(read('public/museum-verification-manifest.json')).museums.find(x => x.path === paths[1]);
assert.equal(manifest.faqCount, 11);
assert.equal(manifest.cadenceDays, 30);
assert.ok(manifest.sources.some(x => x.sourceUrl.includes('aoghs.org')));
const newspaperSources = ['metapth286090/m1/1/', 'metapth1568009/m1/17/', 'metapth1667221/m1/3/', 'metapth1515463/m1/1/'];
assert.match(museum.body.at(-1), /not evidence that the newspaper pages are exhibited/);
for (const id of newspaperSources) {
  assert.ok(museum.bodyReferences[museum.body.length-1].some(x => x.href.endsWith(id)), 'Missing inline archival reference '+id);
  assert.ok(museum.authorityGuide.sources.some(x => x.url.endsWith(id)), 'Missing archive research source '+id);
}
includes('src/data/museum-authority-network.ts', '"'+slug+'": {');
includes('src/data/museum-visitor-faqs.ts', '"'+slug+'": [');
includes('src/data/museum-authority-slugs.ts', slug);
includes('docs/museum-official-site-benchmarks.json', '"'+slug+'"');
const sitemap = read('src/routes/sitemap[.]xml.ts');
const cityCountyLastmod = sitemap.match(/const VAN_CITY_COUNTY_LASTMOD = "(\d{4}-\d{2}-\d{2})";/)?.[1];
assert.ok(cityCountyLastmod, 'Van substantive editorial sitemap date');
for (const path of [paths[0], paths[2]]) assert.ok(sitemap.includes('"'+path+'": VAN_CITY_COUNTY_LASTMOD'));
assert.ok(sitemap.includes('cacheUrl.searchParams.set("van-city-museum-authority", VAN_CITY_COUNTY_LASTMOD)'));
console.log('PASS repository Van city and museum source, identity and reciprocity checks.');
if (!process.argv.includes('--live')) process.exit(0);

const origin = (process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const report = { reviewedAt: new Date().toISOString(), failures: [], observations: [], sourceAccess: [] };
const fetchText = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000), headers: {'user-agent':'TexasDefinedSourceMonitor/1.0 (+https://texasdefined.com/)'} });
  assert.equal(response.status,200, url+' HTTP '+response.status);
  return await response.text();
};
const verify = async (label, checks) => {try { await checks(); report.observations.push(label); } catch(e) { report.failures.push(label+': '+e.message); }};
await Promise.all([
  verify('City visitor sources',async()=>{const t=plain(await fetchText('https://www.vantx.gov/')); assert.match(t,/72 miles/i); assert.match(t,/26\s+miles/i);}),
  verify('Museum primary hours and contact',async()=>{const t=plain(await fetchText('https://www.vantx.gov/2314/Van-Area-Oil-and-Historical-Museum')); assert.match(t,/903-216-1765/); assert.match(t,/Monday\s*&\s*Wednesday/i); assert.match(t,/190 Redwood/i);}),
  verify('Museum directory hours',async()=>{const t=plain(await fetchText('https://www.vantx.gov/directory.aspx?did=36')); assert.match(t,/Saturday/i); assert.match(t,/903-216-1765/);}),
  verify('Railway marker source',async()=>{const t=plain(await fetchText('https://www.vantx.gov/m/newsflash/home/detail/88')); assert.match(t,/July 1930/i); assert.match(t,/200 VZCR 1501/i);}),
  verify('Van field research (TSHA historical attribution)',async()=>{const url='https://www.tshaonline.org/handbook/entries/van-field';let t;try{t=plain(await fetchText(url));report.sourceAccess.push({url,status:'reachable'});}catch(error){report.sourceAccess.push({url,status:'unavailable',detail:error.message});throw error;}assert.match(t,/first completely unitized field/i);}),
  verify('Van field independent state archive corroboration',async()=>{const t=plain(await fetchText('https://www.tsl.texas.gov/exhibits/railroad/oil/page4.html'));assert.match(t,/voluntary unitization plan at Van Field/i);assert.match(t,/share expenses and profits in proportion/i);assert.match(t,/pressure in the underground reservoir of oil was preserved/i);}),
  verify('Van field contemporary newspaper historical corroboration',async()=>{const url='https://texashistory.unt.edu/ark:/67531/metapth1585578/m1/1/';let t;try{t=plain(await fetchText(url));if(/Validating your request|Please do not refresh this page/i.test(t))throw new Error('UNT access challenge returned instead of historical newspaper content; no retry or bypass');report.sourceAccess.push({url,status:'reachable'});}catch(error){report.sourceAccess.push({url,status:'unavailable',detail:error.message});throw error;}assert.match(t,/first[\s,]{1,12}unitized major oil field/i);assert.match(t,/two decades of orderly development/i);assert.match(t,/Jarman No\. 1/i);}),
  verify('Van parks current visitor rules',async()=>{const t=plain(await fetchText('https://vantexas.org/m/faq?cat=67'));assert.match(t,/parks are open dawn to dusk/i);assert.match(t,/No swimming allowed in the lake\. You are allowed to kayak/i);assert.match(t,/Memorial Day Weekend.*last weekend in September/i);assert.match(t,/CLOSED on Mondays for maintenance/i);}),
  verify('Van City Secretary public contact',async()=>{validateSecretaryContact(await fetchText('https://vantexas.org/2251/City-Secretarys-Office'));}),
  verify('Van Zandt County latest posted burn order and restoration notice',async()=>{const t=plain(await fetchText('https://www.vanzandtcounty.org/'));assert.match(t,/Burn Ban\s*[-–]\s*12\/30\/2026/i,'Current county source changed: independently verify new or removed order, not automatic rescission');assert.match(t,/Courthouse Restoration and Courthouse Annex/i);assert.ok(Date.now()<Date.parse('2027-03-30T05:00:00Z'),'90-day order review due: verify current county order; do not infer expiration or extension');}),
  ...paths.map((path,i)=>verify(path+' canonical, indexability and editorial links',async()=>{
    const html=await fetchText(origin+path);
    assert.ok(html.includes(origin+path),'canonical URL absent');
    assert.match(html,/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
    assert.ok(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html),'noindex');
    assert.equal((html.match(/<h1\b/gi)||[]).length,1,'exactly one H1');
    const t=plain(html);
    if(i===0){assert.match(t,/Piney Woods/i);assert.match(t,/2,664/);assert.ok(html.includes(paths[1]));}
    if(i===1){for(const anchor of ["Visitor information update:","On December 31, 2026, the City Secretary confirmed the museum’s public hours","Monday and Wednesday 1–4 p.m.; Saturday 10 a.m.–2 p.m.","190 Redwood Street, Van, TX 75790","The reply did not confirm holiday hours, admission, parking, accessibility or the current entrance.","shuggins@vantx.gov","903-963-7216","903-216-1765"])assert.ok(t.includes(anchor),'Missing live confirmed visitor information '+anchor);assert.ok(html.includes('https://vantexas.org/2251/City-Secretarys-Office'),'Missing official city contact link');assert.match(t,/Jarman/i);assert.match(t,/903-216-1765/);assert.match(t,/warehouse/i);assert.match(t,/miniature pump/i);assert.match(t,/Four newspapers in the Portal to Texas History/i);assert.match(t,/AI-generated illustration — not an actual museum photograph/i);assert.ok(html.includes(illustration.src));assert.ok(html.includes(illustration.operatorUrl));assert.ok(html.includes(illustration.referenceUrl));assert.ok(![...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].some(m=>m[1].includes(illustration.src)),'Synthetic illustration must not enter documentary JSON-LD');for(const id of newspaperSources)assert.ok(html.includes(id),'Missing live archival reference '+id);assert.ok(html.includes(paths[0]));assert.ok(html.includes(paths[2]));}
    if(i===2){assert.ok(html.includes(paths[0]));assert.ok(html.includes(paths[1]));}
  })),
  verify('Historic sites inbound link',async()=>{const html=await fetchText(origin+'/explore/historic-sites');assert.ok(html.includes('href="'+paths[1]+'"'));}),
  ...['/destination/canton','/destination/wills-point-depot-museum'].map(path=>verify(path+' reciprocal Van link',async()=>{const html=await fetchText(origin+path);assert.ok(html.includes('href="'+paths[0]+'"')); assert.ok(html.includes('href="'+paths[1]+'"'));})),
  verify('primary sitemap city and county substantive lastmod',async()=>{const xml=await fetchText(origin+'/sitemap.xml'); for(const path of [paths[0],paths[2]])assert.ok(xml.includes('<loc>'+origin+path+'</loc><lastmod>'+cityCountyLastmod+'</lastmod>'),'missing exact editorial date '+path);}),
  verify('Explore sitemap museum',async()=>{assert.ok((await fetchText(origin+'/sitemap-explore.xml')).includes('<loc>'+origin+paths[1]+'</loc>'));})
]);
if(Date.now()-Date.parse(museum.sourceCheckedAt)>=90*86400000) report.failures.push('Quarterly substantive city and museum source review due; review facts and revise only where supported.');
mkdirSync('.artifacts',{recursive:true});writeFileSync('.artifacts/van-authority-review.json',JSON.stringify(report,null,2)+'\n');
for(const issue of report.failures) console.error(issue);
assert.equal(report.failures.length,0,'Van authority review has open issues');
