import assert from 'node:assert/strict';
import { collectAustinSourceEvidence,persistAustinSourceEvidence } from './austin-source-watch.mjs';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const d=JSON.parse(read('src/data/mount-bonnell-authority.ts').split('export const mountBonnellAuthority: Destination = ')[1].trim().replace(/;$/,''));
assert.equal(d.slug,'mount-bonnell');
assert.ok(d.hero.credit.includes('Leaflet') && !/https?:\/\//i.test(d.hero.credit),'Hero credit must be concise and linked, not a clipped literal URL');
assert.equal(d.county,'Travis');
assert.equal(d.authorityGuide.itineraries.length,3);
assert.ok(d.body.length>=12 && d.body.join(" ").split(/\s+/).length>=800 && d.visitorFaqs.length>=8 && d.authorityGuide.sources.length>=12);
assert.ok(Object.keys(d.bodyReferences).length>=4,'visible contextual research references');
assert.ok(d.gallery[0].image.credit.includes('creativecommons.org/licenses/by/2.0/'));
for(const [p,needle] of [['src/data/destination-query-runtime.ts','mountBonnellAuthority'],['src/routes/sitemap-explore[.]xml.ts','mountBonnellAuthority'],['src/data/city-authority-profiles.ts','/destination/mount-bonnell'],['src/data/county-visitor-places.ts','/destination/mount-bonnell'],['src/lib/reviewed-attraction-canonical-redirect.ts','/destination/mount-bonnell']]) assert.ok(read(p).includes(needle),p);
assert.ok(read('src/components/explore/MetroProximityHubPage.tsx').includes('slug: "mount-bonnell"'),'Austin hub direct link must not depend solely on ranked highlights');
assert.ok(read('src/lib/reviewed-attraction-gallery-rights.ts').includes(d.gallery[0].sourceUrl),'verified marker credit and license registry');
assert.match(d.body.join(" "),/GeoSign.*Balcones Escarpment/i,"summit-specific interpretive research");
assert.ok(d.visitorFaqs.every(f=>d.authorityGuide.sources.some(s=>s.url===f.sourceUrl)),"registered FAQ sources");
const sources=[
 ['https://www.jsg.utexas.edu/news/2021/11/mount-bonnell-gets-geosign/',/GeoSign/i,/Balcones Escarpment/i,/groundwater/i],
 ['https://www.tshaonline.org/handbook/entries/mount-bonnell',/Custer/i,/picnic/i],
 [d.officialUrl,/Mount Bonnell/i,/5:00\s*a\.m\./i,/10:00\s*p\.m\./i],
 ['https://www.austintexas.gov/parks/locations/trail-directory',/Mount Bonnell at Covert Park Trail/i,/0\.32/],
 ['https://www.austintexas.gov/parks/locations/park-directory',/Covert Park at Mount Bonnell/i,/5\.36/],
 ['https://www.austintexas.org/austin-insider-blog/blog/post/mount-bonnell-for-beginners/',/102/,/free parking/i],
 ['https://traviscountyhistory.org/online-exhibits/parkshistory/covert-park-former-park/',/1939/,/1957/,/1967/],
 ['https://npgallery.nps.gov/AssetDetail/NRIS/15000619',/Covert Park at Mount Bonnell/i],
 ['https://www.lcra.org/water/dams-and-lakes/',/Tom Miller Dam/i,/1940/],
 ['https://www.austintexas.org/austin-insider-blog/blog/post/mayfield-park-mount-bonnell/',/Mount Bonnell/i,/Mayfield Park/i,/35th/i],
];
async function get(url){const res=await fetch(url,{signal:AbortSignal.timeout(25000),headers:{'user-agent':'TexasDefined-AuthorityReview/1.0'}});assert.equal(res.status,200,url);return res.text();}
if(process.env.VERIFY_LIVE==='1'){
 const report=await collectAustinSourceEvidence([d],sources.map(([url,...patterns])=>({slug:d.slug,url,patterns})));
 await persistAustinSourceEvidence('artifacts/mount-bonnell-source-watch/report.json',report);
 const origin='https://texasdefined.com',path='/destination/mount-bonnell';
 const html=await get(origin+path);
 assert.match(html,/Mount Bonnell/i);assert.ok(html.includes(origin+path));assert.match(html,/TouristAttraction/);assert.match(html,/0\.32/);
 for(const p of ['/city/austin','/county/travis','/explore/near/austin'])assert.ok((await get(origin+p)).includes(path),'Missing inbound '+p);
 const xml=await get(origin+'/sitemap-explore.xml');assert.equal(xml.split('<loc>'+origin+path+'</loc>').length-1,1,'sitemap canonical');
 const redirect=await fetch(origin+path+'?utm_source=authority-review',{redirect:'manual',signal:AbortSignal.timeout(20000)});assert.equal(redirect.status,301);assert.equal(redirect.headers.get('location'),origin+path);
 // A quarterly review requires a human/editorial reassessment even if source anchors remain intact.
 const age=(Date.now()-Date.parse(d.sourceCheckedAt))/86400000;assert.ok(age<=92,'Quarterly editorial fact review due; never automatically restamp');
 assert.equal(report.unresolved.length,0,'Source watch requires editorial follow-up; review every outcome in report.json');
}
console.log('Mount Bonnell authority contract passed',process.env.VERIFY_LIVE==='1'?'with live source and page checks':'(static only)');
