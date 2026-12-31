const WILSON_STATUS={
  "title": "Wilson Football: 2026 Varsity Status",
  "description": "Wilson remains listed in UIL 1A Division II District 4. Conflicting evidence leaves 2026 varsity participation and results unverified.",
  "heading": "Wilson football",
  "identity": "This status page concerns Wilson ISD in Lynn County, Texas (NCES 484599005241), at 1411 Green Avenue. It is not an independently verified varsity football schedule.",
  "sections": [
    [
      "What does UIL currently list?",
      "The UIL’s June 15 revised 2026–28 1A Division II alignment names Wilson in District 4. A December 27 review confirms the same published placement, not that a varsity game occurred or that Wilson fielded a team throughout the season."
    ],
    [
      "Why is the October 8 fixture not certified?",
      "The school’s athletics page describes football among sports available in junior high and high school but does not publish a distinct varsity football schedule. TownTalk Radio’s February 3, 2026 report attributes a two-season varsity pause to then-superintendent Wesley Jones’s open letter, citing low player numbers. We have not located the original letter. KCBD’s October 8 scoreboard reported Holy Cross Catholic Academy 46, Wilson 0 under 1A. The Lubbock Avalanche-Journal’s October 6 schedule and October 10 results also report this matchup and score, and MaxPreps labels the Wilson side varsity. The October 8 Press Pass Sports preview listed a 7 p.m. non-district meeting at Glenwood Park; it was a prediction, not a result. The Six-Man Football specialist archive also reports the opponent’s 46–0 home win on October 8 at 7 p.m. Its published submission guidance allows fans, parents, players and coaches to supply schedules, so this is corroborative reporting, not independently authenticated school documentation. The MaxPreps Wilson schedule records one listed final and the opponent-side recap reports individual game statistics from the same platform. UIL’s football manual instructs schools to submit scores to MaxPreps, but the author of the disputed entry is not established. These reports may share score submissions; they are not independent proof of the disputed grade level, physical venue or complete varsity season. TAPPS’s school directory identifies the Amarillo Holy Cross campus at 4110 S. Bonham Street; its publicly available identity listing does not establish the disputed fixture’s grade level or final score. Holy Cross’s publicly linked September 5 revised schedule instead lists middle-school Plainview Classical on October 8 and a varsity open date October 9. Its dated middle-school fixture shows 5:30 p.m.; the later media schedule reports a different opponent and time. It may predate a later change, and the school-linked public video and calendar did not establish the exact varsity fixture on December 31. The conflicting record supports reporting that the matchup was listed and a final was reported; it does not independently establish a current varsity game, grade level, venue, result, forfeit or cancellation."
    ],
    [
      "What would establish the current program?",
      "An updated school-issued varsity schedule, official game report, or governing-body confirmation of current participation would resolve the conflict. The Wilson ISD contact page lists 1411 Green Avenue, Wilson, TX 79381 and 806-628-6261. Texas Defined requested clarification and had not received a response as of December 31, 2026. For the most up-to-date information about grade level, game dates and venues, contact the school office at 806-628-6261 or its publicly listed district secretary’s school email, szaragoza@wilsonisd.org, before traveling. No full-season or future-year claim is made."
    ]
  ],
  "sources": [
    [
      "UIL revised 1A Division II football alignment",
      "https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf"
    ],
    [
      "Wilson ISD athletics",
      "https://www.wilson.esc17.net/page/wilsonathletics"
    ],
    [
      "Wilson ISD Board",
      "https://www.wilson.esc17.net/page/school-board"
    ],
    [
      "Holy Cross Catholic Academy athletics",
      "https://www.holycrossama.org/athletics"
    ],
    [
      "Earlier Holy Cross revised football schedule",
      "https://files.ecatholic.com/1406/documents/2026/9/FB%202026-1.pdf?t=1788658581000"
    ],
    ["TownTalk Radio, February 3, 2026 realignment report","https://towntalkradio.com/uil-realignment-brings-familiar-challenges-and-new-opportunities-for-terry-county-schools/"],
    ["KCBD, October 8, 2026 reported score","https://www.kcbd.com/2026/10/09/end-zone-final-scores-highlights-thursday-oct-8/"],
    ["Lubbock Avalanche-Journal October 6 schedule report", "https://sports.yahoo.com/articles/week-7-schedule-lubbock-area-090516190.html"],
    ["Lubbock Avalanche-Journal October 10 results report", "https://sports.yahoo.com/articles/scores-week-7-lubbock-area-050101335.html"],
    ["MaxPreps Wilson team listing (secondary reported varsity label)", "https://www.maxpreps.com/tx/wilson/wilson-mustangs/football/"],
    ["MaxPreps Wilson 2026 schedule (reported game and final)", "https://www.maxpreps.com/tx/wilson/wilson-mustangs/football/schedule/"],
    ["MaxPreps opponent-side recap (same reporting platform)", "https://www.maxpreps.com/news/q4JofExd9Ue0-L1WL0HKfA/football-recap-holy-cross-catholic-academy-skates-past-wilson-with-ease.htm"],
    ["October 8 Press Pass Sports fixture preview, not a final", "https://www.presspass.news/2026/10/08/week-7-texas-panhandle-and-south-plains-high-school-football-predictions-2/"],
    ["Six-Man Football opponent schedule archive (reported result)", "https://sixmanfootball.com/teams/amarillo-holy-cross-mustangs.2026/schedule/"],
    ["Six-Man Football published schedule submission guidance", "https://sixmanfootball.com/?page=4"],
    ["UIL football manual: regular-season score submission", "https://www.uiltexas.org/football/page/football-manual-regular-season"],
    ["TAPPS official school directory (Holy Cross Amarillo campus identity)", "https://tapps.biz/school-directory-2/"],
    ["Wilson ISD official contact information", "https://www.wilson.esc17.net/page/contact-information"],
    ["Wilson ISD public staff directory (district secretary)", "https://www.wilson.esc17.net/staff?page_no=2"]
  ],
  "internal": [
    [
      "Lynn County guide",
      "/county/lynn"
    ],
    ["District 4 UIL alignment and school guide (not a certified Wilson schedule)", "/texas-high-school-football-districts/1a-division-ii-district-4"],
    [
      "Browse Texas high school football teams",
      "/texas-high-school-football-teams"
    ]
  ]
} as const;
export function isB052ParticipationHold(slug:string){return slug==='wilson';}
export function getB052ProgramStatus(slug:string){return isB052ParticipationHold(slug)?WILSON_STATUS:null;}
export function getB052ProgramProfile(slug:string){const status=getB052ProgramStatus(slug);if(!status)return null;return {slug,displayName:'Wilson',program:null,identity:null,enrollmentLink:null,districtPeers:[],districtPath:null,venueLinks:[],privateAlignment:null,privateAdmissions:null,editorial:null,profileSummary:status.description,quickFacts:[],faq:[]};}
export function getB052StatusCountyLink(county:string){return county==='lynn'?{href:'/texas-high-school-football-teams/wilson',label:'Wilson football status',summary:'UIL placement remains listed; current varsity participation is unverified.'}:null;}
