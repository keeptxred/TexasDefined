const B050_PROGRAM_STATUS = {
  "uplift-hampton-prep": {
    "title": "Uplift Hampton Prep Football: 2026 TCSAAL Varsity",
    "description": "Official 2026–27 TCSAAL varsity tackle records list Uplift Hampton at 3–0. Its earlier UIL placement is not the current documented competition.",
    "heading": "Uplift Hampton Prep football",
    "identity": "Uplift Hampton Preparatory High School is a Dallas County public charter campus at 8915 South Hampton Road. The NCES 2023–24 school directory identifies the grades 9–12 campus as 480003012200; the school’s current campus page confirms the location and Phoenixes identity. Its school identity is distinct from its current athletic association.",
    "sections": [
      [
        "What is the verified 2026 competition?",
        "The Texas Charter School Academic & Athletic League lists Uplift Hampton boys varsity tackle football in North Texas Varsity Division 1 for 2026–27. The official program page records three wins and no losses, with 99 points scored and 21 allowed. This is the association’s listed record, not a claim about every game played."
      ],
      [
        "Which three finals are documented?",
        "The association records a 19–0 away win over Newman Gibbins on September 18, a 24–21 away win over Founders Classical Lewisville on September 25, and a 56–0 home win over Uplift Wisdom on November 6, 2026. The latter two also have individually documented association game records."
      ],
      [
        "Why is the earlier UIL listing not displayed as current?",
        "The preserved UIL alignment snapshot names Uplift Hampton in 4A Division II District 5. The UIL’s February 27 revised 4A Division II alignment lists Glen Rose, Hillsboro, Kemp and Venus in District 5, omitting Hampton. Current league records establish TCSAAL participation, so TexasDefined does not present the old UIL district as the current competition or imply UIL membership from it. Check both official associations for any future change."
      ]
    ],
    "sources": [
      [
        "Official TCSAAL 2026–27 varsity tackle team and results",
        "https://texascharter.org/tc_team/26-27-uplift-hampton-varsity-tackle-11-man/"
      ],
      [
        "Uplift Hampton Preparatory campus",
        "https://uplifteducation.org/schools/uplift-hampton/"
      ],
      [
        "NCES high school directory record, 2023–24",
        "https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480003012200"
      ],
      [
        "Official North Texas varsity tackle division",
        "https://texascharter.org/divisions/tackle-11-man/ntxtacklev-1/?gender=boys&grouping=varsity&season=26-27"
      ],
      [
        "UIL revised 4A Division II football alignment",
        "https://www.uiltexas.org/files/alignments/4AD2FB_Rvsd2-27.pdf"
      ]
    ],
    "internal": [
      [
        "Dallas County guide",
        "/county/dallas"
      ],
      [
        "Browse Texas high school football teams",
        "/texas-high-school-football-teams"
      ]
    ]
  },
  "utopia": {
    "title": "Utopia Football: 2026 UIL Assignment Status",
    "description": "UIL’s 2026–28 alphabetical listing shows no football assignment for Utopia. Current varsity tackle participation outside UIL has not been established.",
    "heading": "Utopia football",
    "identity": "This status page concerns Utopia ISD in Uvalde County, Texas (NCES 484368004965). It is not a verified active varsity football schedule.",
    "sections": [
      [
        "What does the official UIL alphabetical listing show?",
        "The 2026–28 UIL alphabetical listing, page 30, records Utopia as 1A with enrollment 71, volleyball district 30 and basketball district 31. Its football district and division columns are blank and FB Type is None. That is explicit evidence of no UIL football assignment in that listing, not evidence of no sports or no activity in every association."
      ],
      [
        "Is there a current varsity football schedule?",
        "Utopia ISD’s current athletics page lists separate high-school schedules for volleyball, cross country, tennis, girls’ and boys’ basketball, track and golf; its junior-high schedules cover volleyball, cross country, tennis, basketball and track. Neither published list includes football. The linked high-school volleyball schedule is dated 2026, and the 2026–27 Athletic Handbook addresses UIL eligibility and general athletic conduct but does not expressly state whether another football program exists. Together with the UIL record, these sources establish no listed current football assignment or schedule, not universal nonparticipation. No game, cancellation, forfeit or score is verified."
      ],
      [
        "What would establish a future change?",
        "Check an official updated UIL football assignment, another governing association or a school-issued varsity schedule or result. TexasDefined does not infer a future season from the 2026–28 alphabetical listing."
      ]
    ],
    "sources": [
      [
        "UIL 2026–28 alphabetical listing (PDF, page 30)",
        "https://www.realignment.uiltexas.org/alignments/2026/Alpha_26-28.pdf#page=30"
      ],
      [
        "Utopia ISD athletics",
        "https://www.utopiaisd.net/page/athletics"
      ],
      [
        "Utopia ISD public events",
        "https://www.utopiaisd.net/events"
      ],
      ["Utopia ISD 2026–27 Athletic Handbook","https://drive.google.com/file/d/1eGsSHimeB60gEgSWFlJxDvhqU7zZ81HX/view?usp=sharing"],
      ["Utopia ISD 2026 high-school volleyball schedule","https://docs.google.com/spreadsheets/d/1JFiswJorUaxT3bEP6hrRNrFzQ9JL-p_qlWIhN3XLENQ/edit#gid=0"]
    ],
    "internal": [
      [
        "Uvalde County guide",
        "/county/uvalde"
      ],
      [
        "Browse Texas high school football teams",
        "/texas-high-school-football-teams"
      ]
    ]
  }
} as const;
export function isB050NotCurrentUil(slug:string|undefined){return slug==='uplift-hampton-prep';}
export function getB050ProgramStatus(slug:string){return slug==='uplift-hampton-prep'||slug==='utopia'?B050_PROGRAM_STATUS[slug]:null;}
export function getB050ProgramProfile(slug:string){
 const status=getB050ProgramStatus(slug);if(!status)return null;
 return {slug,displayName:slug==='utopia'?'Utopia':'Uplift Hampton Prep',
 program:null,identity:null,enrollmentLink:null,districtPeers:[],districtPath:null,venueLinks:[],privateAlignment:null,privateAdmissions:null,editorial:null,profileSummary:status.description,quickFacts:[],faq:[]};
}
export function getB050StatusCountyLink(county:string){
 if(county==='dallas')return {href:'/texas-high-school-football-teams/uplift-hampton-prep',label:'Uplift Hampton Prep football',summary:'Current TCSAAL varsity tackle program; official 2026–27 association record.'};
 if(county==='uvalde')return {href:'/texas-high-school-football-teams/utopia',label:'Utopia football status',summary:'No UIL football assignment in the 2026–28 alphabetical listing; other varsity tackle activity is unverified.'};
 return null;
}

/** Status page delivery does not resolve the separate technical certification hold. */
export function isB050ParticipationHold(slug:string){return slug==='utopia';}
export function isB050ProgramScopedCandidate(slug:string){return slug==='uplift-hampton-prep';}
