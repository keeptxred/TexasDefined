const WILSON_STATUS={
  "title": "Wilson Football: 2026 Varsity Status",
  "description": "Wilson remains listed in UIL 1A Division II District 4. Conflicting evidence leaves 2026 varsity participation and results unverified.",
  "heading": "Wilson football",
  "identity": "This status page concerns Wilson ISD in Lynn County, Texas (NCES 484599005241), at 1411 Green Avenue. It is not an independently verified varsity football schedule.",
  "sections": [
    [
      "What does UIL currently list?",
      "The UIL’s June 15 revised 2026–28 1A Division II alignment names Wilson in District 4. This confirms its published alignment placement, not that a varsity game occurred or that Wilson fielded a team throughout the season."
    ],
    [
      "Why is the October 8 fixture not certified?",
      "The school’s athletics page describes football among sports available in junior high and high school but does not publish a distinct varsity football schedule. TownTalk Radio’s February 3, 2026 report attributes a two-season varsity pause to then-superintendent Wesley Jones’s open letter, citing low player numbers. We have not located the original letter. KCBD’s October 8 scoreboard reported Holy Cross Catholic Academy 46, Wilson 0 under 1A; the scoreboard does not independently identify the grade level or establish that Wilson fielded a varsity team. Holy Cross’s publicly linked September 5 revised schedule instead lists middle-school Plainview Classical on October 8 and a varsity open date October 9. It may predate a later change. The conflicting record does not independently establish a current varsity game, result, forfeit or cancellation."
    ],
    [
      "What would establish the current program?",
      "An updated school-issued varsity schedule, official game report, or governing-body confirmation of current participation would resolve the conflict. Check the official sources before making plans; no full-season or future-year claim is made."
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
    ["KCBD, October 8, 2026 reported score","https://www.kcbd.com/2026/10/09/end-zone-final-scores-highlights-thursday-oct-8/"]
  ],
  "internal": [
    [
      "Lynn County guide",
      "/county/lynn"
    ],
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
