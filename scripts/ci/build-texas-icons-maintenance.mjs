import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const title = 'Texas Icons maintenance — no-paid operations queue';
export const MAX_PER_BATCH = 100;
export const MAX_ENDPOINTS = 1000;
export const EXPECTED_CANONICAL_SLUGS = ["aaron-watson","adina-de-zavala","adrian-peterson","aj-foyt","alan-bean","albert-collins","alberto-gonzales","alex-jones","allan-shivers","andre-johnson","ann-richards","anson-jones","anthony-lucas","asleep-at-the-wheel","babe-didrikson-zaharias","barbara-jordan","ben-hogan","bernard-harris","beyonce-knowles","big-tex","bill-moyers","blind-lemon-jefferson","bob-lilly","bob-wills","boz-scaggs","buddy-holly","bun-b","byron-nelson","carol-burnett","carroll-shelby","chace-crawford","charles-goodnight","chris-simms","clara-driscoll","cody-johnson","colt-mccoy","cormac-mccarthy","craig-biggio","cynthia-ann-parker","dan-rather","dat-nguyen","david-robinson","deion-sanders","demi-lovato","denton-cooley","derrick-lewis","dirk-nowitzki","dj-screw","doak-walker","don-henley","drew-brees","dusty-baker","dwight-d-eisenhower","earl-campbell","ebby-halliday","emmitt-smith","eric-dickerson","ernest-tubb","erykah-badu","ethan-hawke","eva-longoria","flaco-jimenez","freddie-king","freddy-fender","gary-clark-jr","gene-kranz","gene-roddenberry","gene-stallings","george-foreman","george-h-w-bush","george-mitchell","george-strait","george-t-ruby","george-w-brackenridge","george-w-bush","geto-boys","gregg-popovich","guy-clark","h-l-hunt","hakeem-olajuwon","harry-huntt-ransom","henry-b-gonzalez","herb-kelleher","hilary-duff","howard-hughes","irma-rangel","j-frank-dobie","jack-kilby","james-baker","james-hogg","jamie-foxx","janis-joplin","jared-padalecki","jeff-bagwell","jensen-ackles","jerry-jones","jim-mcingvale","jim-parsons","jj-watt","john-connally","john-nance-garner","john-young","jordan-spieth","jose-altuve","jose-antonio-navarro","justin-verlander","kacey-musgraves","kamaru-usman","katherine-anne-porter","kay-bailey-hutchison","kelly-clarkson","kenny-rogers","khruangbin","kris-kristofferson","lady-bird-johnson","lamar-hunt","lance-armstrong","larry-mcmurtry","lead-belly","lee-trevino","leon-bridges","lightnin-hopkins","lorenzo-de-zavala","lowry-mays","luke-wilson","lulu-belle-madison-white","lydia-mendoza","lyle-lovett","lyndon-b-johnson","ma-ferguson","mark-cuban","mary-kay-ash","matt-stone","matthew-mcconaughey","megan-thee-stallion","mia-hamm","michael-debakey","michael-dell","michael-johnson","mike-judge","miranda-lambert","molly-goodnight","myles-garrett","nolan-ryan","norris-wright-cuney","owen-wilson","pantera","patrick-mahomes","patrick-swayze","peggy-whitson","phil-gramm","pimp-c","prada-marfa","quanah-parker","ray-price","red-mccombs","renee-zellweger","rex-tillerson","richard-king","richard-linklater","rick-perry","robert-dennard","robert-earl-keen","robert-mcnair","robert-rodriguez","roger-staubach","ross-perot","roy-bedichek","roy-orbison","sallie-reynolds-matthews","sam-rayburn","sammy-baugh","satanta","scott-joplin","scottie-scheffler","selena-gomez","selena-quintanilla","shaquille-oneal","sheryl-swoopes","shiner-bock","simone-biles","spoon","spud-webb","steve-martin","stevie-ray-vaughan","t-bone-walker","t-boone-pickens","taylor-sheridan","tex-avery","texas-longhorn","texas-sheet-cake","texas-smoked-brisket","the-bluebonnet","the-chicks","the-cowboy-boot","the-texas-mockingbird","tilman-fertitta","tim-duncan","tom-connally","tom-landry","tom-slick","tommy-lee-jones","townes-van-zandt","travis-scott","troy-aikman","vanilla-ice","vince-young","von-miller","wallace-jefferson","walter-cronkite","walter-prescott-webb","walter-splawn","waylon-jennings","wes-anderson","whataburger","william-bill-clements","william-marsh-rice","willie-nelson","woody-harrelson","zz-top"];
const RESEARCH_IMPORTS = [["TEXAS_ICON_RESEARCH_HISTORY_BATCH_1","texas-icons-research-history-1.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_2","texas-icons-research-history-2.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_3","texas-icons-research-history-3.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_4","texas-icons-research-history-4.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_5","texas-icons-research-history-5.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_6","texas-icons-research-history-6.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_7","texas-icons-research-history-7.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_8","texas-icons-research-history-8.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_9","texas-icons-research-history-9.server.ts"],["TEXAS_ICON_RESEARCH_HISTORY_BATCH_10","texas-icons-research-history-10.server.ts"],["TEXAS_ICON_RESEARCH_MUSIC_BATCH_1","texas-icons-research-music-1.server.ts"],["TEXAS_ICON_RESEARCH_MUSIC_BATCH_2","texas-icons-research-music-2.server.ts"],["TEXAS_ICON_RESEARCH_MUSIC_BATCH_3","texas-icons-research-music-3.server.ts"],["TEXAS_ICON_RESEARCH_MUSIC_BATCH_4","texas-icons-research-music-4.server.ts"],["TEXAS_ICON_RESEARCH_MUSIC_BATCH_5","texas-icons-research-music-5.server.ts"],["TEXAS_ICON_RESEARCH_SPORTS_BATCH_1","texas-icons-research-sports-1.server.ts"],["TEXAS_ICON_RESEARCH_SPORTS_BATCH_2","texas-icons-research-sports-2.server.ts"],["TEXAS_ICON_RESEARCH_SPORTS_BATCH_3","texas-icons-research-sports-3.server.ts"],["TEXAS_ICON_RESEARCH_SPORTS_BATCH_4","texas-icons-research-sports-4.server.ts"],["TEXAS_ICON_RESEARCH_SPORTS_BATCH_5","texas-icons-research-sports-5.server.ts"],["TEXAS_ICON_RESEARCH_BUSINESS_BATCH_1","texas-icons-research-business-1.server.ts"],["TEXAS_ICON_RESEARCH_BUSINESS_BATCH_2","texas-icons-research-business-2.server.ts"],["TEXAS_ICON_RESEARCH_BUSINESS_BATCH_3","texas-icons-research-business-3.server.ts"],["TEXAS_ICON_RESEARCH_BUSINESS_BATCH_4","texas-icons-research-business-4.server.ts"],["TEXAS_ICON_RESEARCH_MEDIA_BATCH_1","texas-icons-research-media-1.server.ts"],["TEXAS_ICON_RESEARCH_MEDIA_BATCH_2","texas-icons-research-media-2.server.ts"],["TEXAS_ICON_RESEARCH_MEDIA_BATCH_3","texas-icons-research-media-3.server.ts"],["TEXAS_ICON_RESEARCH_MEDIA_BATCH_4","texas-icons-research-media-4.server.ts"],["TEXAS_ICON_RESEARCH_SYMBOLS_BATCH_1","texas-icons-research-symbols-1.server.ts"],["TEXAS_ICON_RESEARCH_SYMBOLS_BATCH_2","texas-icons-research-symbols-2.server.ts"],["TEXAS_ICON_RESEARCH_SYMBOLS_BATCH_3","texas-icons-research-symbols-3.server.ts"]];
const TALENT_IMPORTS = [["TEXAS_TALENT_EDITORIAL_STATUS_OVERRIDES","texas-talent-editorial-status.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE1","texas-talent-launch-depth-wave1.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE2","texas-talent-launch-depth-wave2.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE3","texas-talent-launch-depth-wave3.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE4","texas-talent-launch-depth-wave4.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE4_REPAIR","texas-talent-launch-depth-wave4-repair.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE5","texas-talent-launch-depth-wave5.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE5_REPAIR","texas-talent-launch-depth-wave5-repair.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE6","texas-talent-launch-depth-wave6.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE6_REPAIR","texas-talent-launch-depth-wave6-repair.ts"],["TEXAS_TALENT_LAUNCH_DEPTH_WAVE7","texas-talent-launch-depth-wave7.ts"],["TEXAS_TALENT_PLACE_CONTEXT_OVERRIDES","texas-talent-place-context-overrides.ts"],["TEXAS_TALENT_PROFILES","texas-talent-profiles.ts"],["TEXAS_TALENT_MUSIC_EXPANSION","texas-talent-profiles-wave2-music.ts"],["TEXAS_TALENT_FILM_EXPANSION","texas-talent-profiles-wave2-film.ts"],["TEXAS_TALENT_ARTS_EXPANSION","texas-talent-profiles-wave2-arts.ts"],["TEXAS_TALENT_WAVE3","texas-talent-profiles-wave3.ts"],["TEXAS_TALENT_PROFILE_CORRECTIONS","texas-talent-profile-corrections.ts"],["TEXAS_TALENT_READINESS","texas-talent-readiness.ts"],["TEXAS_TALENT_READINESS_BATCH3","texas-talent-readiness-batch3.ts"],["TEXAS_TALENT_READINESS_BATCH4","texas-talent-readiness-batch4.ts"],["TEXAS_TALENT_READINESS_BATCH5","texas-talent-readiness-batch5.ts"],["TEXAS_TALENT_READINESS_BATCH6","texas-talent-readiness-batch6.ts"],["TEXAS_TALENT_READINESS_BATCH7","texas-talent-readiness-batch7.ts"],["TEXAS_TALENT_READINESS_BATCH8","texas-talent-readiness-batch8.ts"],["TEXAS_TALENT_READINESS_BATCH9","texas-talent-readiness-batch9.ts"],["TEXAS_TALENT_READINESS_BATCH10","texas-talent-readiness-batch10.ts"],["TEXAS_TALENT_READINESS_BATCH11","texas-talent-readiness-batch11.ts"],["TEXAS_TALENT_READINESS_BATCH12","texas-talent-readiness-batch12.ts"]];
const TALENT_BASES = ['TEXAS_TALENT_PROFILES','TEXAS_TALENT_MUSIC_EXPANSION','TEXAS_TALENT_FILM_EXPANSION','TEXAS_TALENT_ARTS_EXPANSION','TEXAS_TALENT_WAVE3'];
const READINESS_KEYS = ['TEXAS_TALENT_READINESS',...Array.from({length:10},(_,i)=>'TEXAS_TALENT_READINESS_BATCH'+(i+3))];
const PRE_REPAIR_OVERLAYS = ['TEXAS_TALENT_PROFILE_CORRECTIONS','TEXAS_TALENT_LAUNCH_DEPTH_WAVE1','TEXAS_TALENT_LAUNCH_DEPTH_WAVE2','TEXAS_TALENT_LAUNCH_DEPTH_WAVE3','TEXAS_TALENT_LAUNCH_DEPTH_WAVE4','TEXAS_TALENT_LAUNCH_DEPTH_WAVE4_REPAIR','TEXAS_TALENT_LAUNCH_DEPTH_WAVE5','TEXAS_TALENT_LAUNCH_DEPTH_WAVE5_REPAIR','TEXAS_TALENT_LAUNCH_DEPTH_WAVE6'];
const DAY=86_400_000;
const dataRoot = new URL('../../src/data/',import.meta.url).href;
const defaultReadText = name => readFileSync(new URL(name,dataRoot),'utf8');
const gitBlob = text => createHash('sha1').update('blob '+Buffer.byteLength(text)+'\0').update(text).digest('hex');
function equalSet(a,b,context) {
  if(new Set(a).size!==a.length || new Set(b).size!==b.length || a.length!==b.length || [...a].sort().join('\n')!==[...b].sort().join('\n')) throw Error('Identity contract changed: '+context);
}
function objectBlock(source, from, to) {
  const a=source.indexOf(from), b=source.indexOf(to,a+from.length);
  if(a<0||b<=a) throw Error('Static source contract block missing: '+from);
  return source.slice(a,b);
}
export function assertCurrentComposition(readText=defaultReadText) {
  const talent=readText('texas-talent.server.ts'), icon=readText('texas-icons.server.ts');
  if(gitBlob(objectBlock(talent,'function withReadiness','export function loadTexasTalentProfilesServer'))!=='cbc45da1006d5cdf751de511f5e1c6e3c5f1856b') throw Error('Talent composition changed; reconcile exact current overlay before queue');
  const keys=source=>[...source.matchAll(/\.\.\.(TEXAS_[A-Z0-9_]+)/g)].map(m=>m[1]);
  equalSet(keys(objectBlock(talent,'const TEXAS_TALENT_ALL_PROFILES','const TEXAS_TALENT_ALL_READINESS')),TALENT_BASES,'Talent base enrollment');
  equalSet(keys(objectBlock(talent,'const TEXAS_TALENT_ALL_READINESS','const profileSlugs')),READINESS_KEYS,'Talent readiness enrollment');
  equalSet(keys(objectBlock(icon,'const TEXAS_ICON_RESEARCH_PROFILES','export type TexasIconReuseKind')),RESEARCH_IMPORTS.map(([key])=>key),'Icon research enrollment');
}
export function composeTalent(profile,maps,readiness) {
  let base={...profile};
  for(const key of PRE_REPAIR_OVERLAYS) base={...base,...(maps[key][profile.slug]??{})};
  const repair=maps.TEXAS_TALENT_LAUNCH_DEPTH_WAVE6_REPAIR[profile.slug];
  const corrected={...base,...(repair?{overview:[...base.overview,...repair.overviewAppend],legacy:[...base.legacy,...repair.legacyAppend],lastReviewedAt:repair.lastReviewedAt}:{}),...(maps.TEXAS_TALENT_LAUNCH_DEPTH_WAVE7[profile.slug]??{}),...(maps.TEXAS_TALENT_EDITORIAL_STATUS_OVERRIDES[profile.slug]??{})};
  return {...corrected,texasPlaces:corrected.texasPlaces.map(place=>({...place,context:maps.TEXAS_TALENT_PLACE_CONTEXT_OVERRIDES[profile.slug+'::'+place.name]??place.context})),readiness:readiness[profile.slug]};
}
function epoch(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Invalid source record date');
  const t=Date.parse(value+'T00:00:00Z');
  if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==value) throw Error('Invalid source record date');
  return t;
}
function exactUrl(value) {
  const parsed=new URL(value);
  if(parsed.protocol!=='https:'||parsed.username||parsed.password||/[\r\n|]/.test(value)||value.length>2000) throw Error('Unsafe exact source URL');
  return value;
}
export function resolveStaticIcons(inputs, onHeadInput) {
  const {roster,normalize,correctionSourceSlug,correctedResearch,applyCorrection,research,baseTalents,maps,readiness,isPublishable,majorVenues,authority,authorityDate}=inputs;
  const add=(map,key,value)=>{const n=normalize(key);if(!n)return;const seen=map.get(n)??[];if(!seen.includes(value))seen.push(value);map.set(n,seen)};
  const unique=(map,keys)=>{const matches=new Set(keys.flatMap(key=>map.get(normalize(key))??[]));if(matches.size>1)throw Error('Ambiguous static icon narrative: '+keys.join('/'));return [...matches][0]??null};
  const talentMap=new Map(),researchMap=new Map(),rosterBySlug=new Map(roster.map(r=>[r.slug,r]));
  const finalTalents=baseTalents.map(p=>composeTalent(p,maps,readiness));
  equalSet(finalTalents.map(p=>p.slug),baseTalents.map(p=>p.slug),'Talent identity after overlays');
  for(const p of finalTalents){if(!p.readiness)throw Error('Missing Talent source readiness');add(talentMap,p.slug,p);add(talentMap,p.name,p);}
  for(const p of research){add(researchMap,p.slug,p);const r=rosterBySlug.get(p.slug);if(r){add(researchMap,r.name,p);for(const alias of r.aliases)add(researchMap,alias,p);}}
  const cotton=majorVenues.find(e=>e.slug==='cotton-bowl-stadium'&&e.kind==='sports-venue');
  if(!cotton||![cotton.name,...cotton.aliases].some(v=>normalize(v)===normalize('The Cotton Bowl')))throw Error('Known Cotton Bowl canonical reuse changed; do not guess');
  const output=[],excluded=[];
  for(const entry of roster){
    if(entry.canonicalPath){excluded.push({slug:entry.slug,path:entry.canonicalPath,reason:'explicit canonical reuse'});continue;}
    if(entry.slug==='the-cotton-bowl'&&entry.subjectType==='place'){excluded.push({slug:entry.slug,path:'/sports-venue/cotton-bowl-stadium',reason:'exact static graph canonical reuse'});continue;}
    const corrected=applyCorrection({...entry,href:'/texas-icons/'+entry.slug,summary:entry.rosterNote,reuseKind:'new-starter',indexableAtOwnRoute:false});
    const slug=corrected.slug;
    let profile,kind;
    if(slug!==entry.slug){
      if(correctionSourceSlug(slug)!==entry.slug)throw Error('Correction source identity mismatch');
      profile=correctedResearch(slug);kind='corrected';
    }else{
      const keys=[entry.slug,entry.name,...entry.aliases];
      const talent=unique(talentMap,keys);
      if(talent){
        if(isPublishable(talent)){excluded.push({slug,path:'/texas-talent/'+talent.slug,reason:'Talent canonical moved; explicit inventory reconciliation required'});continue;}
        profile=talent;kind='talent';
      }else{profile=unique(researchMap,keys);kind='research';}
    }
    if(!profile?.sources?.length||!profile.lastReviewedAt)throw Error('Missing exact current narrative/source record: '+slug);
    const sources=profile.sources.map(s=>({url:exactUrl(s.url),role:'narrative',checked:profile.lastReviewedAt}));
    let baseProfile=null;
    if(kind==='talent'){
      baseProfile=baseTalents.find(p=>p.slug===profile.slug);
      const sr=profile.readiness.sourceReview;
      for(const url of sr.verifiedSources??[])sources.push({url:exactUrl(url),role:'talent-readiness',checked:sr.status==='reviewed'?(sr.reviewedAt??null):null});
    }
    const context=authority[slug];
    for(const note of context?.notes??[]){if(!note.source?.url)throw Error('Authority source note missing exact URL');sources.push({url:exactUrl(note.source.url),role:'authority-context',checked:authorityDate});}
    if (onHeadInput) {
      const narrative = kind === 'talent' || !context ? profile : {...profile, authorityContext: {...context, reviewedAt: authorityDate}};
      // Mirrors the public route's actual head inputs; no graph/network needed.
      // Correction summary is the actual roster-correction output for Matt Stone.
      const icon = {...corrected, summary: kind === 'corrected' ? corrected.summary : profile.dek};
      onHeadInput({icon, talentProfile: kind === 'talent' ? narrative : null, researchProfile: kind === 'talent' ? null : narrative});
    }
    output.push({path:'/texas-icons/'+slug,profileSlug:profile.slug,kind,baseReviewedAt:baseProfile?.lastReviewedAt??profile.lastReviewedAt,finalReviewedAt:profile.lastReviewedAt,baseUrls:baseProfile?.sources.map(s=>s.url)??profile.sources.map(s=>s.url),finalUrls:profile.sources.map(s=>s.url),sources});
  }
  equalSet(output.map(r=>r.path.slice('/texas-icons/'.length)),EXPECTED_CANONICAL_SLUGS,'Archived 220 exact public canonical identities');
  if(roster.length!==244||excluded.length!==24||output.filter(r=>r.kind==='talent').length!==36||output.filter(r=>r.kind==='research').length!==183||output.filter(r=>r.kind==='corrected').length!==1)throw Error('Icon roster/source disposition count changed');
  equalSet(Object.keys(authority),output.filter(r=>r.sources.some(s=>s.role==='authority-context')).map(r=>r.path.slice('/texas-icons/'.length)),'Existing authority 25 scope');
  return {records:output.sort((a,b)=>a.path.localeCompare(b.path)),excluded};
}
export async function readStaticIcons(readText=defaultReadText, onHeadInput) {
  assertCurrentComposition(readText);
  const hook=registerHooks({resolve(specifier,context,next){
    if(context.parentURL?.startsWith(dataRoot)){
      if(specifier.startsWith('@/data/'))return next(new URL(specifier.slice(7)+(/\.(?:[cm]?[jt]s|json)$/i.test(specifier)?'':'.ts'),dataRoot).href,context);
      if(/^\.\.?\//.test(specifier)&&!/\.(?:[cm]?[jt]s|json)$/i.test(specifier)){const target=new URL(specifier+'.ts',context.parentURL);if(!target.href.startsWith(dataRoot))throw Error('Static data resolver escaped scope');return next(target.href,context)}
    }return next(specifier,context);
  }});
  try{
    const load=async([key,file])=>[key,(await import(new URL(file,dataRoot).href))[key]];
    const researchMaps=Object.fromEntries(await Promise.all(RESEARCH_IMPORTS.map(load)));
    const maps=Object.fromEntries(await Promise.all(TALENT_IMPORTS.map(load)));
    const roster=await import(new URL('texas-icons-roster.server.ts',dataRoot).href);
    const correction=await import(new URL('texas-icons-roster-corrections.server.ts',dataRoot).href);
    const launch=await import(new URL('texas-talent-launch.ts',dataRoot).href);
    const venues=await import(new URL('knowledge-graph/major-sports-venues.ts',dataRoot).href);
    const authority=JSON.parse(readText('texas-icons-authority-20261217.json'));
    const authorityDate=readText('texas-icons-authority-20261217.server.ts').match(/const REVIEWED_AT = "(\d{4}-\d{2}-\d{2})";/)?.[1];
    if(!authorityDate||Object.keys(authority).length!==25)throw Error('Existing authority cohort changed; explicit reconciliation required');
    const readiness=Object.assign({},...READINESS_KEYS.map(key=>maps[key]));
    return resolveStaticIcons({roster:roster.TEXAS_ICON_ROSTER,normalize:roster.normalizeTexasIconKey,correctionSourceSlug:correction.texasIconCorrectionSourceSlug,correctedResearch:correction.texasIconCorrectedResearchProfile,applyCorrection:correction.applyTexasIconRosterCorrection,research:RESEARCH_IMPORTS.flatMap(([key])=>researchMaps[key]),baseTalents:TALENT_BASES.flatMap(key=>maps[key]),maps,readiness,isPublishable:launch.isTexasTalentPublishable,majorVenues:venues.MAJOR_TEXAS_SPORTS_VENUES,authority,authorityDate}, onHeadInput);
  }finally{hook.deregister()}
}
export function buildQueue(records,asOf,previousCursor=null,expected=220,maxPerBatch=MAX_PER_BATCH) {
  const now=epoch(asOf),byPath=new Map(),groups=new Map();
  if(!Number.isInteger(maxPerBatch)||maxPerBatch<1||maxPerBatch>MAX_PER_BATCH)throw Error('Invalid bounded queue cap');
  if(previousCursor!==null)exactUrl(previousCursor);
  for(const row of records){
    if(!/^\/texas-icons\/[a-z0-9-]+$/.test(row.path)||byPath.has(row.path)||!row.sources?.length)throw Error('Invalid or duplicate canonical icon source row');
    const sourceKeys=new Set(),sources=[];
    for(const x of row.sources){
      const url=exactUrl(x.url),checked=x.checked??null,role=x.role;
      if(!['narrative','talent-readiness','authority-context'].includes(role))throw Error('Invalid source role');
      const age=checked===null?null:(now-epoch(checked))/DAY;
      if(age!==null&&age<0)throw Error('Future source record date');
      const key=[url,role,checked].join('|');if(sourceKeys.has(key))continue;sourceKeys.add(key);
      const source={url,checked,role,ageDays:age};sources.push(source);
      if(!groups.has(url))groups.set(url,{url,pages:new Map()});
      const pages=groups.get(url).pages;if(!pages.has(row.path))pages.set(row.path,[]);pages.get(row.path).push(source);
    }
    if(!sources.some(s=>s.role==='narrative'))throw Error('Missing narrative source evidence');
    byPath.set(row.path,{...row,sources});
  }
  if(byPath.size!==expected||groups.size>MAX_ENDPOINTS)throw Error('Icon coverage/cap changed; reconcile before scheduling');
  const slots=Math.ceil(groups.size/maxPerBatch);
  if(slots>10)throw Error('Insufficient 90-day queue capacity or missed-run slack');
  // At least 12 weekly opportunities in 90 days. A persistent cursor does not
  // advance for missed runs; reserve two opportunities plus six-day phase wait.
  const dueAfterDays=Math.max(0,90-7*(slots+2)-6);
  const due=s=>s.ageDays===null||s.ageDays>=dueAfterDays;
  const scope=[...byPath.values()].map(r=>({...r,due:r.sources.some(due)})).sort((a,b)=>a.path.localeCompare(b.path));
  const endpoints=[...groups.values()].map(g=>({url:g.url,pages:[...g.pages].map(([path,sources])=>({path,evidence:sources,due:sources.some(due)})).sort((a,b)=>a.path.localeCompare(b.path)),due:[...g.pages.values()].some(ss=>ss.some(due))})).sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0);
  const dueGroups=endpoints.filter(g=>g.due),first=previousCursor===null?0:dueGroups.findIndex(g=>g.url>previousCursor),rotated=first<0?dueGroups:[...dueGroups.slice(first),...dueGroups.slice(0,first)],batch=rotated.slice(0,maxPerBatch),nextCursor=batch.at(-1)?.url??previousCursor;
  const marker=nextCursor===null?'none':Buffer.from(nextCursor,'utf8').toString('base64url');
  const body=['# Texas Icons maintenance','',`As of ${asOf}: ${scope.filter(r=>r.due).length}/${scope.length} source records due; ${dueGroups.length}/${endpoints.length} unique source endpoints due. Current bounded batch: ${batch.length}. Full pending scope and exact source role/dates are in this Actions artifact.`,'','This queue is source ownership and recorded-date review only, not a fresh source check or quality/indexing certification. For each exact URL, verify linked claims for every affected page; correct actual drift through protected review and signed reader verification. Preserve unresolved sources and their existing dates; no blocked-source retry, new database traffic, paid writer, or review-date restamp. All unresolved rows remain in the full artifact.','',...batch.map(g=>'- '+g.url+' | '+g.pages.map(p=>p.path+(p.due?'':' (linked)')).join(', ')),'',`<!-- td-icons-maintenance-cursor: ${marker} -->`,''].join('\n');
  if(Buffer.byteLength(body)>56_000)throw Error('Issue cap exceeded; preserve full scope and reconcile');
  return {title,asOf,dueAfterDays,slots,missedRunSlack:12-slots,scope,endpoints,batch,nextCursor,body,sourceRequests:0};
}
export function parseCursor(body) {
  const matches=[...String(body).matchAll(/<!-- td-icons-maintenance-cursor: ([A-Za-z0-9_-]{1,2700}) -->/g)];
  if(matches.length!==1)throw Error('Missing or duplicate exact maintenance cursor');
  if(matches[0][1]==='none')return null;
  const s=Buffer.from(matches[0][1],'base64url').toString('utf8');
  if(Buffer.from(s,'utf8').toString('base64url')!==matches[0][1])throw Error('Malformed exact cursor');
  return exactUrl(s);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const priorPath=process.argv.find(a=>a.startsWith('--prior='))?.slice(8);
  const prior=priorPath?JSON.parse(readFileSync(priorPath,'utf8')):null;
  const previousCursor=prior?.number?parseCursor(prior.body):null;
  const {records,excluded}=await readStaticIcons();
  const q=buildQueue(records,new Date().toISOString().slice(0,10),previousCursor);
  mkdirSync('.artifacts',{recursive:true});
  const {body,...receipt}=q;
  writeFileSync('.artifacts/texas-icons-maintenance.json',JSON.stringify({...receipt,excluded,previousCursor},null,2)+'\n');
  writeFileSync('.artifacts/texas-icons-maintenance.md',body);
  console.log(JSON.stringify({records:q.scope.length,endpoints:q.endpoints.length,batch:q.batch.length,slots:q.slots,slack:q.missedRunSlack,sourceRequests:0}));
}
