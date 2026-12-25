// Batch 050 evidence-only decisions; not shared registry updates.
export const BATCH050_HOLDS = [
  {
    "slug": "uplift-hampton-prep",
    "reason": "STALE_PROTECTED_UIL_ASSOCIATION",
    "campusId": "480003012200",
    "county": "dallas",
    "mascot": "Phoenixes",
    "identitySource": "https://uplifteducation.org/schools/uplift-hampton/",
    "currentAssociation": "TCSAAL",
    "division": "North Texas Varsity Division 1",
    "format": "11-Man",
    "leagueSource": "https://texascharter.org/tc_team/26-27-uplift-hampton-varsity-tackle-11-man/",
    "alignmentSource": "https://www.uiltexas.org/files/alignments/4AD2FB_Rvsd2-27.pdf",
    "oldAssociation": "UIL",
    "oldClassification": "4A",
    "oldDivision": 2,
    "oldDistrict": 5,
    "checkedAt": "2026-12-20",
    "action": "Reconcile stale protected UIL record, runtime alignment, district/member/sitemap behavior and exact league source with a separate guarded policy repair. Do not publish UIL placement."
  },
  {
    "slug": "utopia",
    "reason": "VARSITY_FOOTBALL_UNVERIFIED",
    "campusId": "484368004965",
    "county": "uvalde",
    "mascot": "Buffalo",
    "identitySource": "https://www.utopiaisd.net/",
    "currentAssociation": null,
    "division": null,
    "format": null,
    "leagueSource": null,
    "alignmentSource": [
      "https://www.uiltexas.org/files/alignments/1ad1fb.pdf",
      "https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf"
    ],
    "evidenceSource": [
      "https://www.utopiaisd.net/page/athletics",
      "https://www.utopiaisd.net/events"
    ],
    "checkedAt": "2026-12-20",
    "action": "Do not infer football from mascot, calendar timing, or volleyball. No verified current varsity football schedule or association."
  }
] as const;

export const BATCH050_VAN_HORN_AUTHORITY = {
  "slug": "van-horn",
  "name": "Van Horn Eagles",
  "seo": {
    "title": "Van Horn Eagles Football: UIL District & Schedule",
    "description": "Identify the Van Horn Eagles, current UIL district and official varsity matchup evidence, including the Fabens schedule listing."
  },
  "overview": [
    "Van Horn School is the Culberson County-Allamoore ISD campus at 200 West Seventh Street. Its official federal identifier is 481599001171. The district’s name, the campus address and the Van Horn UIL label describe the same program, not three schools. The district’s published 2026–27 athletic handbook, independently downloaded on December 24, identifies the team as the Van Horn Eagles and lists football among its fall sports. Valentine ISD's January 2022 school report independently uses that same mascot; it concerns basketball, not football results.",
    "The UIL football sheet revised October 19, 2026 lists Van Horn in 2A Division II District 4 with Eldorado, McCamey, Wink and Iraan. The previous cycle also included Sterling City, which is why prior opponent lists should not be substituted for the current district membership.",
    "Culberson County-Allamoore’s own calendar labels the August 14 2026 football trip to Alpine a scrimmage. This proves a scheduled activity and where the announcement directs readers, not a varsity regular-season result. Keep scrimmages separate when putting together any season timeline or account of district play.",
    "Fabens ISD’s 2026 varsity football schedule, previously checked December 20 and December 24, lists an August 28 game away at Van Horn High School, at 6 p.m. Mountain Time. This is affirmative evidence of a regular-season varsity fixture scheduled for Van Horn; it does not by itself document a final score. By contrast, a McCamey calendar entry located at Van Horn School names Anthony and McCamey as the teams, so that entry is not evidence of an Eagles game.",
    "Start with the district’s calendar, the UIL alignment and the dated schedule supplied by the opposing school. The August 28 Fabens listing is dated evidence; later retrieval returned HTTP 403, so reconfirm current access before treating it as an active source. It is one verified scheduled matchup, not a promise of a complete Van Horn schedule or a current gate/ticket arrangement. The campus address identifies the school, but check each host's event and local time before planning a visit."
  ],
  "faq": [
    {
      "question": "What is the Van Horn football team's name?",
      "answer": "The district's 2026–27 athletic handbook identifies the team as the Van Horn Eagles. The district is Culberson County-Allamoore ISD."
    },
    {
      "question": "Which 2026–28 UIL group lists the program?",
      "answer": "The football alignment places Van Horn in 2A Division II District 4."
    },
    {
      "question": "Does the August 14 2026 Alpine event count as a regular game?",
      "answer": "No. The Van Horn district calendar calls it a scrimmage."
    },
    {
      "question": "Which varsity regular-season matchup appears in an official schedule?",
      "answer": "Fabens ISD lists its August 28, 2026 varsity game at Van Horn High School, at 6 p.m. Mountain Time. That entry is a schedule, not a verified final score."
    },
    {
      "question": "Does a game at Van Horn School automatically feature its own team?",
      "answer": "No. The teams named in the event determine the matchup, not the venue."
    },
    {
      "question": "What is the Van Horn School address?",
      "answer": "Federal and district records identify 200 West Seventh Street in Van Horn."
    }
  ],
  "milestones": [
    {
      "date": "2026–27",
      "title": "District handbook names the Van Horn Eagles",
      "body": "The athletic handbook establishes the official team name and identifies football as a fall sport.",
      "sourceUrl": "https://ccaisd.net/athletic-handbook-2025-26",
      "sourceLabel": "Culberson County-Allamoore ISD athletic handbook"
    },
    {
      "date": "2026-08-14",
      "title": "District labels Alpine trip as scrimmage",
      "body": "Culberson County-Allamoore's event avoids confusing this trip with a regular-season fixture.",
      "sourceUrl": "https://www.ccaisd.net/event_view?calIDref=ccaisd.net_e4is68n1nkke6f1higsremlek8%40group.calendar.google.com&eventDate=2026-08-14&event_id=6v9qee182rs4msptelv8hnhj41&feed_type=google",
      "sourceLabel": "Official school district or athletic conference"
    },
    {
      "date": "2026-08-28",
      "title": "Fabens varsity schedule lists an away game at Van Horn",
      "body": "The opposing district lists the date, varsity level, venue and local time. No final score is inferred.",
      "sourceUrl": "https://www.fabensisd.net/departments/athletics/sports/football/schedule",
      "sourceLabel": "Fabens ISD official varsity football schedule"
    }
  ],
  "watch": "https://www.fabensisd.net/departments/athletics/sports/football/schedule",
  "sources": [
    "https://www.ccaisd.net/event_view?calIDref=ccaisd.net_e4is68n1nkke6f1higsremlek8%40group.calendar.google.com&eventDate=2026-08-14&event_id=6v9qee182rs4msptelv8hnhj41&feed_type=google",
    "https://www.ccaisd.net/",
    "https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=481599001171",
    "https://realignment.uiltexas.org/alignments/2024/2AD2FB2024.pdf",
    "https://realignment.uiltexas.org/alignments/2026/2AD2FB2026.pdf",
    "https://ccaisd.net/athletic-handbook-2025-26",
    "https://drive.google.com/file/d/1uoWlP6Xq8BvWDQrXOdOBcy9rKDWwAgGF/view?usp=sharing",
    "https://www.fabensisd.net/departments/athletics/sports/football/schedule",
    "https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf",
    "https://www.valentineisd.com/article/622084",
    "https://www.mcisd.esc18.net/athletics?filter_ids=128601"
  ],
  "association": "UIL",
  "classification": "2A",
  "division": 2,
  "district": 4,
  "format": "11-Man",
  "schedule": {
    "label": "Fabens ISD official varsity schedule: Van Horn matchup",
    "sourceUrl": "https://www.fabensisd.net/departments/athletics/sports/football/schedule",
    "sourceLabel": "Official opponent district football schedule; one dated matchup",
    "verifiedAt": "2026-12-20"
  }
} as const;
