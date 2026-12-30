import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQueue, readStaticIcons, parseCursor, title, MAX_ENDPOINTS, MAX_PER_BATCH } from './build-texas-icons-maintenance.mjs';
import { sourceReviewEligible } from '../editorial/sitewide-rewrite-target.mjs';

const asOf='2026-12-28';
const fixture=(slug,url,checked='2026-08-25')=>({path:'/texas-icons/'+slug,sources:[{url,checked,role:'narrative'}]});

test('all 220 canonical readers reconcile exact current static roster, corrected aliases, and 36 final Talent overlays',async()=>{
  const {records,excluded}=await readStaticIcons();
  assert.equal(records.length,220);
  assert.equal(excluded.length,24);
  assert.equal(records.filter(r=>r.kind==='research').length,183);
  assert.equal(records.filter(r=>r.kind==='talent').length,36);
  assert.equal(records.filter(r=>r.kind==='corrected').length,1);
  assert.equal(records.find(r=>r.path==='/texas-icons/beyonce-knowles').profileSlug,'beyonce');
  assert.equal(records.find(r=>r.path==='/texas-icons/selena-quintanilla').profileSlug,'selena');
  assert.equal(records.find(r=>r.path==='/texas-icons/matt-stone').profileSlug,'matt-stone');
  assert.equal(excluded.find(r=>r.slug==='the-cotton-bowl').path,'/sports-venue/cotton-bowl-stadium');
  assert.equal(records.filter(r=>r.sources.some(s=>s.role==='authority-context')).length,25);
  const q=buildQueue(records,new Date().toISOString().slice(0,10));
  assert.ok(q.endpoints.length>=700&&q.endpoints.length<=MAX_ENDPOINTS);
  assert.equal(new Set(q.endpoints.map(g=>g.url)).size,q.endpoints.length);
  assert.ok(q.missedRunSlack>=2);
  assert.ok(q.batch.length<=MAX_PER_BATCH);
  assert.equal(q.sourceRequests,0);
  assert.ok(q.scope.every(r=>r.sources.some(s=>s.role==='narrative')));
  assert.ok(records.filter(r=>r.kind==='talent').every(r=>r.baseReviewedAt&&r.finalReviewedAt&&r.finalUrls.length&&r.sources.some(s=>s.role==='talent-readiness')));
});

test('persistent exact cursor resumes the next bounded due endpoints after a missed run, wraps, and groups shared URLs once',()=>{
  const urls=['a','b','c','d'].map(n=>'https://example.org/'+n);
  const rows=urls.map((url,i)=>fixture('icon-'+i,url));
  rows.push(fixture('another',urls[0]));
  const first=buildQueue(rows,asOf,null,5,2);
  assert.deepEqual(first.batch.map(g=>g.url),urls.slice(0,2));
  assert.equal(first.endpoints.length,4);
  assert.equal(first.endpoints[0].pages.length,2);
  assert.equal(parseCursor(first.body),urls[1]);
  const next=buildQueue(rows,asOf,parseCursor(first.body),5,2);
  assert.deepEqual(next.batch.map(g=>g.url),urls.slice(2));
  const wrap=buildQueue(rows,asOf,parseCursor(next.body),5,2);
  assert.deepEqual(wrap.batch.map(g=>g.url),urls.slice(0,2));
  // A missed schedule did not update the durable issue cursor.
  assert.deepEqual(buildQueue(rows,asOf,parseCursor(first.body),5,2).batch,next.batch);
  assert.equal(next.body.split(urls[2]).length,2);
});

test('source dates stay independent: old narrative remains due despite fresh authority; unknown evidence stays due',()=>{
  const row=fixture('proof','https://example.org/old','2026-08-25');
  row.sources.push({url:'https://example.org/new',checked:'2026-12-27',role:'authority-context'});
  row.sources.push({url:'https://example.org/unknown',checked:null,role:'talent-readiness'});
  const q=buildQueue([row],asOf,null,1,10);
  assert.equal(q.scope[0].sources[0].checked,'2026-08-25');
  assert.equal(q.scope[0].sources[1].checked,'2026-12-27');
  assert.equal(q.scope[0].sources[2].checked,null);
  assert.equal(q.scope[0].due,true);
  assert.ok(q.endpoints.find(g=>g.url.endsWith('/old')).due);
  assert.equal(q.endpoints.find(g=>g.url.endsWith('/new')).due,false);
  assert.ok(q.endpoints.find(g=>g.url.endsWith('/unknown')).due);
});
test('duplicate/missing scope, malformed dates/protocol/cursor and insufficient cadence fail closed',()=>{
  const row=fixture('proof','https://example.org/a');
  assert.throws(()=>buildQueue([row,row],asOf,null,2),/duplicate/);
  assert.throws(()=>buildQueue([row],asOf,null,2),/coverage/);
  assert.throws(()=>buildQueue([fixture('bad','http://example.org')],asOf,null,1),/Unsafe/);
  assert.throws(()=>buildQueue([fixture('bad','https://example.org','2026-02-30')],asOf,null,1),/Invalid source record date/);
  assert.throws(()=>buildQueue([fixture('bad','https://example.org','2026-12-29')],asOf,null,1),/Future/);
  assert.throws(()=>buildQueue([row],asOf,'javascript:alert(1)',1),/Unsafe/);
  assert.throws(()=>parseCursor('missing'),/cursor/);
  assert.throws(()=>parseCursor('<!-- td-icons-maintenance-cursor: none -->\n<!-- td-icons-maintenance-cursor: none -->'),/cursor/);
  const many=Array.from({length:11},(_,i)=>fixture('path-'+i,'https://example.org/'+i));
  assert.throws(()=>buildQueue(many,asOf,null,11,1),/capacity/);
});
test('exact queue title is excluded from existing paid writer; ordinary source reviews still select',()=>{
  const body='https://texasdefined.com/texas-icons/barbara-jordan — https://history.house.gov/People/Detail/16031 — independently verify';
  const issue={state:'open',title,body};
  assert.equal(sourceReviewEligible(issue),false);
  assert.equal(sourceReviewEligible({...issue,title:'Texas Icons source review needed'}),true);
});


test('Barbara Jordan appointment predates the end of her final congressional term without a review-date restamp',async()=>{
  let profile;
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='barbara-jordan')profile=researchProfile;});
  assert.ok(profile && profile.overview.some(text=>text.includes('In 1978, during her final congressional term') && text.includes('After Congress, she continued teaching')));
  assert.ok(profile.timeline.some(item=>item.year==='1978' && item.event.includes('during her last congressional term')));
  assert.ok(profile.sources.some(source=>source.url==='https://barbarajordan.lbj.utexas.edu/legacy'));
});

test('Henley official resolution and Dell grant citations use exact current relevant primary records',async()=>{
  const {records}=await readStaticIcons();
  const henley=records.find(row=>row.path==='/texas-icons/don-henley');
  const dell=records.find(row=>row.path==='/texas-icons/michael-dell');
  const resolution='https://capitol.texas.gov/tlodocs/851/billtext/html/HR00122F.htm';
  const wrong='https://capitol.texas.gov/tlodocs/85R/billtext/html/HR01731F.htm';
  assert.ok(henley.sources.some(s=>s.role==='narrative'&&s.url===resolution));
  assert.ok(henley.sources.some(s=>s.role==='talent-readiness'&&s.url===resolution));
  assert.ok(!henley.sources.some(s=>s.url===wrong));
  assert.ok(dell.sources.some(s=>s.role==='narrative'&&s.url==='https://news.utexas.edu/2013/01/30/dells-foundation-invests-50-million-in-ut-med-school/'));
  assert.ok(!dell.sources.some(s=>s.url==='https://dellmed.utexas.edu/news/dells-foundation-invests-50-million-in-ut-med-school'));
});

test('DJ Screw store-opening chronology preserves both documented dates instead of declaring one settled',async()=>{
  let profile;
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='dj-screw')profile=researchProfile;});
  assert.ok(profile && profile.overview.some(text=>text.includes('Handbook of Texas dates the opening to 1996') && text.includes('University of Houston Libraries finding aid dates it to 1998') && text.includes('exact year remains unresolved')));
  assert.ok(profile.timeline.some(item=>item.year==='1996–1998' && item.event.includes('1996') && item.event.includes('1998')));
  assert.ok(profile.sources.some(source=>source.url==='https://findingaids.lib.uh.edu/repositories/2/resources/14'));
  assert.ok(profile.sources.some(source=>source.url==='https://www.tshaonline.org/handbook/entries/davis-robert-earl-jr-dj-screw'));
});

test('Tom Connally narrative accords with his January 1953 Senate departure',async()=>{
  let profile;
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='tom-connally')profile=researchProfile;});
  assert.ok(profile && profile.overview.some(text=>text.includes('March 1929 until January 3, 1953')));
  assert.ok(profile.timeline.some(item=>item.year==='1953' && item.event.includes('Leaves the Senate')));
  assert.ok(profile.sources.some(source=>source.url==='https://history.house.gov/People/Detail/11312'));
});

test('Kranz oral history points to the actual current NASA transcript, not its generic redirect',async()=>{
  const {records}=await readStaticIcons();
  const row=records.find(r=>r.path==='/texas-icons/gene-kranz');
  assert.ok(row.sources.some(s=>s.role==='narrative'&&s.url==='https://www.nasa.gov/wp-content/uploads/2025/08/kranzef-4-28-99.pdf'));
  assert.ok(!row.sources.some(s=>s.url==='https://historycollection.jsc.nasa.gov/JSCHistoryPortal/history/oral_histories/KranzEF/EFK_4-28-99.pdf'));
});
test('Ruby Senate service includes January 1874 and uncertain delegate count is not forced',async()=>{
  let profile;
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='george-t-ruby')profile=researchProfile;});
  assert.ok(profile && profile.overview.some(t=>t.includes('the Texas State Library identifies ten Black delegates')&&t.includes('other historical references give different totals')));
  assert.ok(profile.timeline.some(t=>t.year==='1870–1874'&&t.event.includes('January 13, 1874')));
  assert.ok(profile.sources.some(s=>s.url==='https://lrl.texas.gov/legeLeaders/members/memberdisplay.cfm?memberID=4382'));
});

test('Bun B Rice sources use the current announcement and separate actual opening evidence',async()=>{
 const {records}=await readStaticIcons();const r=records.find(r=>r.path==='/texas-icons/bun-b');
 assert.ok(r.sources.some(s=>s.url==='https://news.rice.edu/news/2026/bun-b-back-campus-trill-burgers-coming-rice-university'));
 assert.ok(r.sources.some(s=>s.url==='https://news.rice.edu/news/2026/social-media-buzzing-bun-bs-trill-burgers-rice-campus'));
 assert.ok(!r.sources.some(s=>s.url==='https://news.rice.edu/news/2026/professor-bun-b-back-campus-trill-burgers-coming-rice-university'));
});
test('Moyers first journalism job is correctly dated to 1950 with firsthand source',async()=>{
 let profile;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='bill-moyers')profile=researchProfile;});
 assert.ok(profile.timeline.some(t=>t.year==='1950'&&t.event.includes('age 16')));
 assert.ok(profile.sources.some(s=>s.url==='https://www.pbs.org/moyers/journal/blog/2007/08/'));
});

test('Gonzales classified-material oversight includes the documented declined prosecution',async()=>{
 let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='alberto-gonzales')p=researchProfile;});
 assert.ok(p.overview.some(t=>t.includes('mishandled highly classified materials')&&t.includes('declined prosecution')));
});
test('Brees retains Texas/Westlake identity without unsupported categorical city of birth and uses the correct Purdue source URL',async()=>{
 let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='drew-brees')p=researchProfile;});
 assert.ok(p.overview.some(t=>t.includes('exact birthplace has been reported inconsistently')&&t.includes('Westlake')));
 assert.ok(p.timeline.some(t=>t.year==='1979'&&t.event.startsWith('Born in Texas;')));
 assert.ok(p.sources.some(s=>s.url==='https://purduesports.com/news/2026/08/08/brees-enshrined-into-pro-football-hall-of-fame'));
});
test('Whitson doctorate dates transparently distinguish conflicting NASA and Rice records',async()=>{
 let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='peggy-whitson')p=researchProfile;});
 assert.ok(p.overview.some(t=>t.includes('1985')&&t.includes('1986 doctoral alumna')&&t.includes('sources differ')));
 assert.ok(p.timeline.some(t=>t.year==='1985–1986'));
 assert.ok(p.sources.some(s=>s.url==='https://president.rice.edu/communications/astronaut-rice-alumna-peggy-whitson-86-be-undergraduate-commencement-speaker'));
});

test('Shiner visitor planning accounts for contradictory published tour times and holiday closures',async()=>{
 let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='shiner-bock')p=researchProfile;});
 assert.ok(p.overview.some(t=>t.includes('visitor and booking pages can disagree')&&t.includes('holiday closures')&&t.includes('contact the brewery directly')&&t.includes('15 minutes')));
 assert.ok(p.sources.some(s=>s.url==='https://shiner.com/visit/'));
 assert.ok(p.sources.some(s=>s.url==='https://shiner.com/book-your-tour/'));
 assert.equal(p.lastReviewedAt,'2026-09-19');
});

test('Keen and Lovett both identify the lost Northgate porch rather than suggesting a surviving visitor site',async()=>{
 const profiles=new Map();await readStaticIcons(undefined,({icon,researchProfile})=>{if(['robert-earl-keen','lyle-lovett'].includes(icon.slug))profiles.set(icon.slug,researchProfile);});
 const identifiesLostNorthgatePorch=t=>/Church Avenue/.test(t)&&/no longer stands/.test(t)&&/city parking lot/.test(t)&&/behind the Dixie Chicken/.test(t);
 for(const slug of ['robert-earl-keen','lyle-lovett']){const p=profiles.get(slug);assert.ok(p.overview.some(identifiesLostNorthgatePorch));assert.ok(p.sources.some(s=>s.url==='https://www.aggienetwork.com/news/158394/every-location-in-robert-earl-keen-78s-front-porch-song/'));}
 const positive='On Church Avenue the house no longer stands; behind the Dixie Chicken is now part of a city parking lot.';
 assert.ok(identifiesLostNorthgatePorch(positive));
 for(const [wrong,substitute] of [['Church Avenue','University Drive'],['no longer stands','still stands'],['city parking lot','private restaurant'],['behind the Dixie Chicken','behind an unrelated landmark']])assert.equal(identifiesLostNorthgatePorch(positive.replace(wrong,substitute)),false);
});
test('Spoon origin narrative cites an exact local firsthand interview instead of a broad music index',async()=>{
 const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/spoon');assert.ok(p.sources.some(s=>s.url==='https://alcalde.texasexes.org/2022/03/spoon-band-lucifer-on-the-sofa-austin-ut'));assert.ok(!p.sources.some(s=>s.url==='https://www.austinchronicle.com/music/'));assert.ok(p.sources.some(s=>s.url==='https://spoontheband.com/'));
});

test('Sheridan birth chronology is attributed to the exact Texas Cowboy Hall of Fame biography',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='taylor-sheridan')p=researchProfile;});assert.ok(p.timeline.some(t=>t.year==='1969'&&t.event.includes('Texas Cowboy Hall of Fame')));assert.ok(p.sources.some(s=>s.url==='https://www.tchof.com/post/taylor-sheridan-2021'));});
test('Fertitta diplomatic chronology uses exact current U.S. Embassy biography',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='tilman-fertitta')p=researchProfile;});assert.ok(p.timeline.some(t=>t.year==='2025'&&t.event.includes('May 6')));assert.ok(p.sources.some(s=>s.url==='https://it.usembassy.gov/ambassador-tilman-j-fertitta/'));});
test('Vince Young has the original correct-date title-game account rather than USC later notes',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/vince-young');assert.ok(p.sources.some(s=>s.url==='https://texaslonghorns.com/news/2006/1/4/010406aaa_835'));assert.ok(!p.sources.some(s=>s.url==='https://texaslonghorns.com/documents/download/2017/9/11/texrel17_fb.pdf'));});

test('McCoy actual commencement delivery is supported by the post-event UT report',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/colt-mccoy');assert.ok(p.sources.some(s=>s.url==='https://news.utexas.edu/2026/05/10/class-of-2026-celebrates-success-at-university-wide-commencement/'));});
test('Texas brisket history explicitly preserves East Texas African American pit tradition alongside Central Texas market history',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='texas-smoked-brisket')p=researchProfile;});assert.ok(p.overview.some(t=>t.includes('African American pit-barbecue traditions in East Texas')&&t.includes('African American and Mexican American workers')));assert.ok(p.sources.some(s=>s.url==='https://thc.texas.gov/blog/bringing-texas-barbecue-history-table'));});

test('Big Tex marker link identifies actual April 2025 state marker text',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/big-tex');assert.ok(p.sources.some(s=>s.url==='https://thc.texas.gov/sites/default/files/2025-04/THC_Quarterly_HPD_April2025.pdf#page=25'));assert.ok(!p.sources.some(s=>s.url.includes('THC_Quarterly_Public_April2025.pdf')));});
test('Webb college hall of fame recognition uses Midland College',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='spud-webb')p=researchProfile;});assert.ok(p.legacy.some(t=>t.includes('athletic hall of fame class in 1997')));assert.ok(p.sources.some(s=>s.url==='https://midland.edu/about/history.php'));assert.ok(!p.sources.some(s=>s.url==='https://tshof.org/inductees/'));});
test('Parsons theater alumnus has a specific dated UH institutional citation',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/jim-parsons');assert.ok(p.sources.some(s=>s.url==='https://www.uh.edu/news-events/stories/2014/september/0911theatre.php'));assert.ok(!p.sources.some(s=>s.url==='https://uh.edu/class/alumni/1990s/index.php'));});

test('Hamm Olympic years and goal/assist records use exact governing-body sources',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/mia-hamm');assert.ok(p.sources.some(s=>s.url==='https://www.ussoccer.com/stories/2022/06/uswnt-legend-mia-hamm-named-to-usopc-hall-of-fame-class-of-2022'));assert.ok(!p.sources.some(s=>s.url==='https://usopm.org/mia-hamm/'));});
test('Watt college path includes Central Michigan and actual Wisconsin hall feature',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='jj-watt')p=researchProfile;});assert.ok(p.overview.some(t=>t.includes('Central Michigan as a tight end')));assert.ok(p.sources.some(s=>s.url==='https://uwbadgers.com/news/2023/6/19/general-news-uw-athletic-hall-of-fame-j-j-watt-football'));});
test('Johnson has separate official Olympic source without duplicate inaccessible World Athletics URL',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/michael-johnson');assert.ok(p.sources.some(s=>s.url==='https://usopm.org/michael-johnson/'));assert.ok(p.sources.some(s=>s.url==='https://worldathletics.org/athletes/united-states/michael-johnson-14242187'));assert.ok(!p.sources.some(s=>s.url.endsWith('/-/14242187')));});
test('Kelleher long CEO tenure begins February 1982 per company chronology',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='herb-kelleher')p=researchProfile;});assert.ok(p.timeline.some(t=>t.year==='1982'&&t.event.includes('February 23')));assert.ok(!p.timeline.some(t=>t.year==='1981'&&t.event.includes('CEO')));});
test('Mendoza first family recording year is attributed to NEA 1928 chronology',async()=>{let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='lydia-mendoza')p=researchProfile;});assert.ok(p.timeline.some(t=>t.year==='1928'&&t.event.includes('Okeh')));assert.ok(!p.timeline.some(t=>t.year==='1927'));});
test('Wilson film origins cite Criterion release and short rather than unavailable Chronicle link',async()=>{const {records}=await readStaticIcons();const p=records.find(r=>r.path==='/texas-icons/luke-wilson');assert.ok(p.sources.some(s=>s.url==='https://www.criterion.com/films/594-bottle-rocket'));assert.ok(!p.sources.some(s=>s.url.includes('launching-bottle-rocket-11737070')));});


test('source conflict: UFC July result comes from official event, not the contradictory profile summary',async()=>{
  let p;await readStaticIcons(undefined,({icon,researchProfile})=>{if(icon.slug==='kamaru-usman')p=researchProfile;});
  assert.ok(p.overview.some(t=>t.includes('official event results record a unanimous-decision loss')&&t.includes('inconsistent athlete-page result label')));
  assert.ok(p.timeline.some(t=>t.year==='2026'&&t.event.includes('Loses a July middleweight bout')));
  assert.ok(p.sources.some(s=>s.url==='https://www.ufc.com/news/ufc-oklahoma-city-results'));
  assert.ok(!p.dek.includes('won at middleweight'));
  assert.equal(p.lastReviewedAt,'2026-08-26');
  assert.equal(p.editorialStatus,'researched-staged');
  assert.ok(p.publicationNote.includes('remains noindex'));
});

test('source conflict: distinguish death announcement from exact unverified death day, and doping sanction month from conflicting day',async()=>{
  const profiles=new Map();
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(['zz-top','lance-armstrong'].includes(icon.slug))profiles.set(icon.slug,researchProfile);});
  const zz=profiles.get('zz-top'),arm=profiles.get('lance-armstrong');
  assert.ok(zz.overview.some(t=>t.includes('announced Beard')));
  assert.ok(zz.timeline.some(t=>t.year==='2026'&&t.event.includes('announces on August 18')));
  assert.ok(!zz.overview.some(t=>t.includes('died on August 17')));
  assert.equal(zz.lastReviewedAt,'2026-08-25');
  assert.ok(arm.overview.some(t=>t.includes('exact effective day awaits direct source rechecking')&&t.includes('August 1998 onward')));
  assert.ok(arm.overview.some(t=>t.includes('stripped the seven Tour de France titles')));
  assert.equal(arm.lastReviewedAt,'2026-08-26');
  assert.ok([zz,arm].every(p=>p.editorialStatus==='researched-staged'&&p.publicationNote.includes('remains noindex')));
});

test('verified institutional source replacements and exact historical chronology preserve earlier review dates',async()=>{
  const profiles=new Map();
  await readStaticIcons(undefined,({icon,researchProfile})=>{if(['sam-rayburn','tom-slick','walter-splawn'].includes(icon.slug))profiles.set(icon.slug,researchProfile);});
  const ray=profiles.get('sam-rayburn'),slick=profiles.get('tom-slick'),splawn=profiles.get('walter-splawn');
  assert.ok(ray.sources.some(s=>s.url==='https://thc.texas.gov/state-historic-sites/sam-rayburn-house/sam-rayburn-house-history'));
  assert.ok(!ray.sources.some(s=>s.url.endsWith('/sam-rayburn-house-state-historic-site')));
  assert.ok(ray.legacy.some(t=>t.includes('1972')&&t.includes('1975')));
  assert.ok(slick.sources.some(s=>s.url==='https://www.swri.org/press-release/swri-celebrates-75-years-of-service-humankind'));
  assert.ok(slick.overview.some(t=>t.includes('Mind Science Foundation')));
  assert.ok(splawn.overview.some(t=>t.includes('$50,000 legislative allocation')));
  assert.deepEqual([ray,slick,splawn].map(p=>p.lastReviewedAt),['2026-08-25','2026-08-26','2026-08-26']);
  assert.ok([ray,slick,splawn].every(p=>p.editorialStatus==='researched-staged'&&p.publicationNote.includes('remains noindex')));
});


test('Talent final overlays retain all six evidence repairs rather than hiding them behind base profiles',async()=>{
  const profiles=new Map();
  await readStaticIcons(undefined,({icon,talentProfile})=>{if(['jamie-foxx','eva-longoria','miranda-lambert','roy-orbison','t-bone-walker','george-strait'].includes(icon.slug))profiles.set(icon.slug,talentProfile);});
  assert.equal(profiles.size,6);
  const foxx=profiles.get('jamie-foxx');
  assert.ok(foxx.overview.some(t=>t.includes('Eric Marlon Bishop')&&t.includes('Terrell High School')));
  assert.ok(foxx.overview.some(t=>t.includes('2005 Academy Awards')&&t.includes('Supporting Actor nomination')));
  assert.ok(foxx.legacy.some(t=>t.includes('Juan Velazquez')&&t.includes('South Alley')));
  assert.ok(profiles.get('eva-longoria').overview.some(t=>t.includes('UnbeliEVAble Entertainment')));
  assert.ok(profiles.get('miranda-lambert').timeline.some(t=>t.year==='2011'&&t.event.includes('first Grammy')));
  assert.ok(profiles.get('roy-orbison').overview.some(t=>t.includes('Only the Lonely to 1960')&&t.includes('performer induction to 1987')));
  assert.ok(profiles.get('t-bone-walker').timeline.some(t=>t.year==='1987'&&t.event.includes('Musical Influence')));
  assert.ok(profiles.get('george-strait').timeline.some(t=>t.year==='2017'&&t.event.includes('official Texas state musician')));
});
