import snapshot from './football-manually-verified-finals-2026.snapshot.json';
import type { FootballProgramEditorial } from './program-editorial';

type Editorial = FootballProgramEditorial | null;
type Game = NonNullable<FootballProgramEditorial['season']>['games'][number];
type Verified = {
  slug: string; date: string; opponent: string; playedDate?: string; reportedScores?: readonly string[]; playedOpponent?: string; playedSite?: 'Home' | 'Away' | 'Neutral';
  verifiedAt: string; primarySourceUrl: string; secondarySourceUrl: string;
  verificationMethod: 'manual-editorial-review';
} & ({pointsFor: number; pointsAgainst: number; outcome?: never} |
  {outcome: 'forfeit-win' | 'forfeit-loss' | 'not-played' | 'score-disputed-win'; pointsFor?: never; pointsAgainst?: never});
const registry = snapshot.verifiedFinals as readonly Verified[];
const B006_HISTORICAL_RECORD_QUESTIONS: Readonly<Record<string,string>> = {
  blanco: "What was Blanco's varsity football record through October 9, 2026?",
  blanket: "What is Blanket's football record as of October 8, 2026?",
  'blooming-grove': "What was Blooming Grove's varsity record through October 9, 2026?",
  bloomington: "What was Bloomington's 2026 varsity football record through October 9?",
};
function validOutcome(row: Verified): boolean {
  return row.outcome !== undefined ?
    ['forfeit-win','forfeit-loss','not-played','score-disputed-win'].includes(row.outcome) && row.pointsFor === undefined && row.pointsAgainst === undefined && (row.outcome==='score-disputed-win'?row.reportedScores?.length===2&&new Set(row.reportedScores).size===2&&row.reportedScores.every(s=>{const m=/^(\d+)–(\d+)$/.exec(s);return !!m&&Number(m[1])>Number(m[2]);}):row.reportedScores===undefined) :
    Number.isInteger(row.pointsFor) && Number.isInteger(row.pointsAgainst) && Math.min(row.pointsFor,row.pointsAgainst)>=0 && row.pointsFor!==row.pointsAgainst;
}
function resultText(row: Verified): string {
  if(row.outcome==='score-disputed-win') return 'W reported scores differ ('+row.reportedScores!.join(' / ')+')';
  if(row.outcome==='not-played') return 'Not played — bye week';
  if(row.outcome) return row.outcome==='forfeit-win'?'W by forfeit':'L by forfeit';
  return (row.pointsFor>row.pointsAgainst?'W ':'L ')+row.pointsFor+'–'+row.pointsAgainst;
}
const normalized = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
function fixtureDate(raw: string): string {
  if (/^2026-\d{2}-\d{2}$/.test(raw)) return raw;
  // Original source-ledger fixture dates are a mix of ISO and "Nov. 6".
  // Only source-verified 2026 schedule dates normalize; no fuzzy matching.
  const m=/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s+2026)?$/i.exec(raw.trim());
  if (!m) return '';
  const months: Record<string,string>={jan:'01',feb:'02',mar:'03',apr:'04',may:'05',jun:'06',jul:'07',aug:'08',sep:'09',sept:'09',oct:'10',nov:'11',dec:'12'};
  return '2026-'+months[m[1].toLowerCase()]+'-'+m[2].padStart(2,'0');
}

/** A reviewed, manually published score ledger is applied at render time.
 * No fetches or result inference; an unexpected opponent, date, or conflicting
 * existing final rejects publication rather than silently rewriting a score. */
export function applyManuallyVerifiedFootballFinals(editorial: Editorial, slug: string): Editorial {
  const updates = registry.filter(row => row.slug === slug);
  if (!updates.length) return editorial;
  if (snapshot.schemaVersion !== 1 || snapshot.season !== '2026' ||
      !editorial?.season?.games?.length) throw Error('Source-backed football result missing an authored 2026 season: '+slug);
  const publishedDates = new Set<string>();
  for (const row of updates) {
    const first = new URL(row.primarySourceUrl), second = new URL(row.secondarySourceUrl);
    if (!/^2026-\d{2}-\d{2}$/.test(row.date) ||
        !/^2026-\d{2}-\d{2}$/.test(row.verifiedAt) ||
        row.verificationMethod !== 'manual-editorial-review' ||
        !validOutcome(row) || (row.playedOpponent!==undefined && (!row.playedOpponent.trim() || row.outcome!==undefined || !row.playedDate || !row.playedSite)) ||
        (row.playedSite!==undefined && (!row.playedOpponent || !['Home','Away','Neutral'].includes(row.playedSite))) || (row.playedDate !== undefined && (!/^2026-\d{2}-\d{2}$/.test(row.playedDate) || row.playedDate>row.verifiedAt)) ||
        first.protocol !== 'https:' || second.protocol !== 'https:' ||
        first.hostname === second.hostname ||
        publishedDates.has(row.date)) throw Error('Unapproved duplicate or invalid football final: '+slug+' '+row.date);
    publishedDates.add(row.date);
  }
  const found = new Set<string>(), corrections = new Set<string>();
  const games: Game[] = editorial.season.games.map(game => {
    const row = updates.find(result => result.date === fixtureDate(game.date));
    if (!row) return game;
    if (normalized(game.opponent)!==normalized(row.opponent)) throw Error(
      'Football postgame opponent mismatch, no score published: '+slug+' '+row.date);
    const result=resultText(row);
    if (game.result && game.result.replace(/[–—]/g,'-') !== result.replace(/[–—]/g,'-')) throw Error(
      'Football source result conflicts with previously published final: '+slug+' '+row.date);
    found.add(row.date);
    if (!game.result||row.playedDate||row.playedOpponent) corrections.add(row.date);
    return {...game,...(row.playedDate?{date:row.playedDate}:{}),...(row.playedOpponent?{opponent:row.playedOpponent,site:row.playedSite!,kickoff:undefined,matchupPath:undefined,district:false}:{}),result};
  });
  for (const row of updates) if (!found.has(row.date)) throw Error(
    'Unlisted football fixture, refusing to publish result: '+slug+' '+row.date);
  if (!corrections.size) return editorial;
  const completed=games.filter(game=>/^[WLT] /.test(game.result??''));
  const won=completed.filter(game=>game.result?.startsWith('W ')).length;
  const lost=completed.filter(game=>game.result?.startsWith('L ')).length;
  const tied=completed.filter(game=>game.result?.startsWith('T ')).length;
  const districtGames=completed.filter(game=>game.district);
  const districtWins=districtGames.filter(game=>game.result?.startsWith('W ')).length;
  const districtLosses=districtGames.filter(game=>game.result?.startsWith('L ')).length;
  const scopedB006=Object.hasOwn(B006_HISTORICAL_RECORD_QUESTIONS,slug);
  const record=won+'–'+lost+(tied?'–'+tied:'')+' in '+completed.length+
    (scopedB006 && slug==='blooming-grove' ? ' documented outcomes (nine played scores, one administrative forfeit)' : ' individually verified listed final'+(completed.length===1?'':'s'))+
    ' (partial season snapshot'+(districtGames.length?'; '+districtWins+'–'+districtLosses+' among listed district finals':'')+')';
  const mostRecent=updates.reduce((latest,row)=>(row.playedDate??row.date)>(latest.playedDate??latest.date)?row:latest);
  const recentResult=resultText(mostRecent);
  const headline=mostRecent.outcome==='not-played'?'had a bye rather than the listed game':(recentResult.startsWith('W ')?'won ':'lost ')+recentResult.slice(2);
  const displayedName=slug.split('-').map(part=>part.slice(0,1).toUpperCase()+part.slice(1)).join(' ');
  const gameDate=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
    .format(new Date((mostRecent.playedDate??mostRecent.date)+'T12:00:00Z'));
  const conflictNotices=updates.filter(row=>row.outcome==='score-disputed-win').map(row=>row.date+' vs '+row.opponent+': victory confirmed, but MaxPreps reports '+row.reportedScores![0]+' and North Channel Star reports '+row.reportedScores![1]+'. The exact numerical score remains under review.');
  const updateNotice=displayedName+' '+headline+
    ' against '+(mostRecent.playedOpponent??mostRecent.opponent)+' on '+gameDate+', independently reviewed '+mostRecent.verifiedAt+'.'+
    ' This is a source-dated published result, not live scores.'+(games.some(game=>!game.result)?' Other fixtures without confirmed finals remain unverified.':' All listed fixtures now have reported outcomes; any disputed score is identified separately.');
  const original=editorial.season;
  return {
    ...editorial,
    overview:[updateNotice,...conflictNotices,...(editorial.overview??[])],
    season:{
      ...original,games:games.sort((a,b)=>fixtureDate(a.date).localeCompare(fixtureDate(b.date))),record,
      recordLabel:scopedB006 && slug==='blooming-grove'?'Partial 2026 scorecard from documented outcomes including an administrative forfeit, NOT full-season standings':'Partial 2026 scorecard from independently verified final results, NOT full-season standings',
      ...(scopedB006 ? {resultEvidence:updates.map(row=>({listedDate:row.date,outcomeDate:row.playedDate??row.date,opponent:row.playedOpponent??row.opponent,outcome:resultText(row),verifiedAt:row.verifiedAt,primarySourceUrl:row.primarySourceUrl,secondarySourceUrl:row.secondarySourceUrl})).sort((a,b)=>a.outcomeDate.localeCompare(b.outcomeDate))} : {}),
      verifiedAt:mostRecent.verifiedAt>original.verifiedAt?mostRecent.verifiedAt:original.verifiedAt,
      latestResultSourceUrl:mostRecent.primarySourceUrl,
    },
    seo:editorial.seo?{...editorial.seo,description:
      displayedName+' football 2026: '+headline+' against '+(mostRecent.playedOpponent??mostRecent.opponent)+' on '+gameDate+'. '+completed.length+
      (scopedB006 && slug==='blooming-grove'?' documented outcomes (one administrative forfeit).':' independently checked reported scores.')}:editorial.seo,
    faq:editorial.faq?.map(entry=>entry.question===B006_HISTORICAL_RECORD_QUESTIONS[slug]?entry:/(2026.*record|record.*2026)/i.test(entry.question)
      ?{...entry,answer:record+'. Additional dated results require independently published sources.'}
      :entry)??[],
  };
}
