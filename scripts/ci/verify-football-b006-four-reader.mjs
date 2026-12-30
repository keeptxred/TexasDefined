#!/usr/bin/env node
// Explicit B006 four-school corrective evidence only; never graduation.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire,stripTypeScriptTypes} from 'node:module';
import {execFileSync} from 'node:child_process';
const root='https://texasdefined.com',direct='https://texasdefined-site.freddy-coppola.workers.dev',prefix='/texas-high-school-football-teams/';
export const counties=Object.freeze({blanco:'blanco',blanket:'brown','blooming-grove':'navarro',bloomington:'victoria'});
export const widths=Object.freeze([1366,390,320]), origins=Object.freeze([root,direct]);
const expected={
  "blanco": {
    "games": [
      {
        "date": "2026-08-27",
        "opponent": "Crockett",
        "site": "Away",
        "result": "W 60–15"
      },
      {
        "date": "2026-09-04",
        "opponent": "Salado",
        "site": "Home",
        "result": "L 14–34"
      },
      {
        "date": "2026-09-11",
        "opponent": "Llano",
        "site": "Away",
        "result": "W 39–34"
      },
      {
        "date": "2026-09-18",
        "opponent": "Burnet",
        "site": "Home",
        "result": "W 28–7"
      },
      {
        "date": "2026-09-25",
        "opponent": "Poth",
        "site": "Away",
        "district": true,
        "result": "L 14–19"
      },
      {
        "date": "2026-10-02",
        "opponent": "Nixon-Smiley",
        "site": "Home",
        "district": true,
        "result": "W 56–12"
      },
      {
        "date": "2026-10-09",
        "opponent": "Stockdale",
        "site": "Away",
        "district": true,
        "result": "L 28–37"
      },
      {
        "date": "2026-10-16",
        "opponent": "Karnes City",
        "site": "Home",
        "district": true,
        "result": "W 54–6"
      },
      {
        "date": "2026-10-23",
        "opponent": "San Antonio Young Men's Leadership Academy",
        "site": "Away",
        "district": true
      },
      {
        "date": "2026-11-06",
        "opponent": "Comfort",
        "site": "Home",
        "district": true
      }
    ],
    "record": "5–3 through October 16, 2026 (source-dated reported finals; partial historical snapshot; later independently reviewed outcomes are tracked in the separate results ledger)",
    "coach": "Kent Walker",
    "seo": {
      "title": "Blanco Panthers Football 2026 | 2001 State Title & Stadium",
      "description": "Blanco Panthers football: 2001 UIL state title, 2026 District 15, 5–3 through October 16 and official Panther Stadium visitor guidance."
    },
    "links": [
      "https://www.maxpreps.com/tx/football/game/blanco-vs-stockdale/10-9-2026/?c=275828a1-57ab-4ea1-b665-46f19f8faaf6",
      "https://www.maxpreps.com/tx/blanco/blanco-panthers/football/staff/",
      "https://www.blancoisd.org/athletics",
      "https://www.blancoisd.org/athletics"
    ],
    "prose": [
      "Blanco High School's Panthers represent Blanco ISD in Blanco County, Texas. The 2026–28 UIL official football realignment places Blanco in eleven-man Class 3A Division II, District 15 with Comfort, Karnes City, Nixon-Smiley, Poth, San Antonio Young Men's Leadership Academy and Stockdale. The classification is specific to the current cycle and must not be confused with the school's title-winning era.",
      "In 2026, a dated seven-game review through October 9 places the Panthers 4–3, including wins over Crockett, Llano, Burnet and Nixon-Smiley. Blanco lost its October 9 district trip to Stockdale 37–28, reported both in the MaxPreps game box and the Texas Prep Football current-season summary. A separately cached MaxPreps fixture list showed 4–2 because it was updated before that October 9 match; it must not override the completed result. Blanco subsequently defeated Karnes City 54–6 on October 16, improving to a reported 5–3; its October 23 Young Men's Leadership Academy and November 6 Comfort games were listed fixtures in the October snapshot. A later, separately sourced November 21 review confirms Blanco won 64–0 against Young Men's Leadership Academy and 74–29 against Comfort; the updated table distinguishes the two later results from this historical 5–3 cutoff."
    ],
    "coachRecord": {
      "name": "Kent Walker",
      "title": "Blanco varsity head football coach (2026 MaxPreps football staff; Blanco ISD independently confirms athletics director role)",
      "sourceUrl": "https://www.maxpreps.com/tx/blanco/blanco-panthers/football/staff/",
      "sourceLabel": "MaxPreps 2026 Blanco football staff names Kent Walker head coach; Blanco ISD Athletics independently identifies him as athletic director",
      "verifiedAt": "2026-10-19"
    },
    "noticeRecord": {
      "title": "Tickets are online only; check the official event listing",
      "body": "Blanco ISD Athletics advertises Home Town Ticketing for athletic events, online only. Confirm current available event tickets, pricing, gate, weather changes, visitor seating and accessibility directly with the district. Blanco ISD's athletics page identifies Kent Walker as athletic director; the separately dated 2026 MaxPreps varsity staff listing identifies Walker as head football coach. These are distinct sources for two roles, not an inference from athletic-director title alone.",
      "sourceUrl": "https://www.blancoisd.org/athletics",
      "sourceLabel": "District athletics first-party stadium, online ticketing and athletics director entry",
      "verifiedAt": "2026-10-15"
    },
    "venueRecord": {
      "name": "Panther Stadium",
      "address": "604 Terri Lane, Blanco, TX 78606",
      "sourceUrl": "https://www.blancoisd.org/athletics",
      "sourceLabel": "Blanco ISD Athletics explicitly identifies Panther Stadium and its street address",
      "verifiedAt": "2026-10-15",
      "note": "Panther Stadium (604 Terri Lane) differs from the official Blanco High School campus (1215 Fourth Street) and the district/elementary address (814 11th Street). Blanco ISD directs fans to online-only Home Town Ticketing. Parking, precise gate, accessible seating and prices for individual dates were not independently certified; consult district announcements."
    }
  },
  "blanket": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Valera Panther Creek",
        "site": "Away",
        "result": "W 72–26"
      },
      {
        "date": "2026-09-03",
        "opponent": "Rocksprings",
        "site": "Neutral",
        "result": "L 0–63"
      },
      {
        "date": "2026-09-10",
        "opponent": "Brookesmith",
        "site": "Home",
        "result": "W 66–34"
      },
      {
        "date": "2026-09-18",
        "opponent": "Sidney",
        "site": "Home",
        "result": "W 50–48"
      },
      {
        "date": "2026-09-25",
        "opponent": "Rochelle",
        "site": "Away",
        "result": "L 22–68"
      },
      {
        "date": "2026-10-02",
        "opponent": "Iredell",
        "site": "Home",
        "result": "L 20–65"
      },
      {
        "date": "2026-10-08",
        "opponent": "Abilene X-Dot Academy",
        "site": "Home",
        "result": "W 65–13"
      },
      {
        "date": "2026-10-23",
        "opponent": "Mullin",
        "site": "Away",
        "district": true
      },
      {
        "date": "2026-10-30",
        "opponent": "Zephyr",
        "site": "Away",
        "district": true
      },
      {
        "date": "2026-11-06",
        "opponent": "Gustine",
        "site": "Home",
        "district": true
      }
    ],
    "record": "4–3 through October 8, 2026 (Brownwood News contemporaneous game reports; partial historical snapshot; later independently reviewed outcomes are tracked in the separate results ledger)",
    "coach": "Jalen Helms",
    "seo": {
      "title": "Blanket Tigers Six-Man Football 2026 | Scores & District 12",
      "description": "Blanket Tigers six-man football in Brown County: UIL 2026 District 12, locally reported 4–3 through October 8, head coach Jalen Helms and school contacts."
    },
    "links": [
      "https://www.brownwoodnews.com/2026/10/10/local-high-school-football-standings-after-week-7/",
      "https://www.blanketisd.org/high-school-sports",
      "https://www.brownwoodnews.com/wpb_gallery/gridiron-glance-26-mullin-bulldogs/",
      "https://www.blanketisd.org/events/2026-10-22"
    ],
    "prose": [
      "Blanket High School's Tigers represent Blanket Independent School District in Blanket, Brown County, Texas. This is a six-player program: the official UIL 2026–28 football alignment places Blanket in Class 1A Division II, District 12 with Gustine, Mullin, Priddy and Zephyr. Do not substitute a third-party directory's longer pooled standings for the official five-school UIL assignment. Participation changes and cancellations need direct school/UIL announcements; a preseason forum claimed Priddy might not field a varsity team.",
      "The 2026 Tigers are not well described by the stale MaxPreps and DCTF season tiles. Firsthand regional reporting establishes seven outcomes through October 8: victories at Panther Creek, against Brookesmith and Sidney, and over late-added Abilene X-Dot Academy, plus defeats against Rocksprings, Rochelle and Iredell. The Brownwood News District 12 table confirms a 4–3 record entering the October 16 week. A separate November 21 reviewed ledger records the October 22 win over Mullin 62–16 (originally listed for October 23), the October 30 loss to Zephyr 38–83 and the November 6 loss to Gustine 8–62. The October 8 record was a historical cutoff, not the later tally.",
      "Blanket ISD lists its school at 901 Avenue H in Blanket and publishes 325-748-5311 as the main phone. Its October 22, 2026 junior-high football calendar names Tiger Stadium and maps it to 901 Avenue H; a separate football directory calls the venue Switzer Field. These differently named records do not establish the exact varsity spectator gate, wheelchair access, parking, current ticket terms or photo rights. Confirm the venue and entrance for the specific varsity event with Blanket ISD.",
      "Blanket ISD lists Tiger Stadium and maps it to 901 Avenue H for its October 22, 2026 junior-high football event; a third-party directory calls the football venue Switzer Field. The school contact is 325-748-5311. Confirm the specific varsity venue, gate, parking and accessible seating directly with the district; the dated junior-high notice does not establish those arrangements.",
      "Blanket ISD's High School Sports staff directory, checked October 20, 2026, explicitly listed Jalen Helms as High School Head Football. A September 11 Brownwood News firsthand report quoted him as head coach after the Brookesmith victory. Confirm any later staff changes with Blanket ISD."
    ],
    "coachRecord": {
      "name": "Jalen Helms",
      "title": "Blanket Tigers head football coach (Blanket ISD staff listing checked October 20, 2026; later changes unverified)",
      "sourceUrl": "https://www.blanketisd.org/high-school-sports",
      "sourceLabel": "Blanket ISD High School Sports staff directory explicitly lists Jalen Helms as High School Head Football; September 11 Brownwood News game report independently corroborates",
      "verifiedAt": "2026-10-20"
    },
    "noticeRecord": {
      "title": "Verify Blanket scores and the canceled Priddy 2026 season",
      "body": "The independently reported 2026 Blanket–Brookesmith final is Blanket W66–34, though an older MaxPreps feed wrongly records Blanket L34–66. Rochelle beat Blanket 68–22, not the 28–0 shown in another old snapshot. Brownwood News reported a late added Abilene X-Dot Academy match, and Blanket won 65–13 on October 8 after older calendars had displayed a bye. Brownwood News reported before kickoff that Priddy canceled its entire 2026 season. Although UIL realignment still assigns Priddy to District 12 and some external calendars list Blanket at Priddy on October 16, those listings do not establish that a varsity game was played. Do not award Blanket a win, forfeit or district result without school or district evidence. First-party football gate, parking and ADA access have not been independently certified; contact Blanket ISD for specific events.",
      "sourceUrl": "https://www.brownwoodnews.com/wpb_gallery/gridiron-glance-26-mullin-bulldogs/",
      "sourceLabel": "Brownwood News Mullin 2026 preseason interview explicitly reports Priddy canceled its 2026 season; individual Blanket score results are independently detailed in the October 10 local recap",
      "verifiedAt": "2026-10-15"
    },
    "venueRecord": {
      "name": "Tiger Stadium",
      "address": "901 Avenue H, Blanket, TX 76432",
      "sourceUrl": "https://www.blanketisd.org/events/2026-10-22",
      "sourceLabel": "Blanket ISD October 22, 2026 junior-high football calendar lists Tiger Stadium and mapped 901 Avenue H",
      "verifiedAt": "2026-10-27",
      "note": "Blanket ISD lists a current football contest at Tiger Stadium and maps the venue to 901 Avenue H. District event information does not by itself establish every varsity home game assignment or the correct pedestrian/ADA gate, parking lot, ticket policy or sold-out status."
    }
  },
  "blooming-grove": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Frost",
        "site": "Home",
        "result": "L 0–31"
      },
      {
        "date": "2026-09-04",
        "opponent": "Eustace",
        "site": "Away",
        "result": "L 30–44"
      },
      {
        "date": "2026-09-11",
        "opponent": "Wortham",
        "site": "Home",
        "result": "L 30–39"
      },
      {
        "date": "2026-09-18",
        "opponent": "Valley Mills",
        "site": "Away",
        "result": "L 6–48"
      },
      {
        "date": "2026-09-25",
        "opponent": "Hillsboro",
        "site": "Home",
        "result": "L 12–53"
      },
      {
        "date": "2026-10-09",
        "opponent": "Teague",
        "site": "Away",
        "district": true,
        "result": "L 0–68"
      },
      {
        "date": "2026-10-16",
        "opponent": "Elkhart",
        "site": "Home",
        "district": true,
        "result": "L 0–40"
      },
      {
        "date": "2026-10-23",
        "opponent": "Rice",
        "site": "Away",
        "district": true
      },
      {
        "date": "2026-10-30",
        "opponent": "Corsicana Mildred",
        "site": "Home",
        "district": true
      },
      {
        "date": "2026-11-06",
        "opponent": "Buffalo",
        "site": "Away",
        "district": true
      }
    ],
    "record": "0–7 through October 16, 2026 (Elkhart 40–0 reported final; partial historical snapshot; later independently reviewed outcomes are tracked in the separate results ledger)",
    "coach": "Kevin Sherrill",
    "seo": {
      "title": "Blooming Grove Lions Football 2026 | Scores & Lion Stadium",
      "description": "Blooming Grove Lions 2026 football: head coach Kevin Sherrill, UIL 3A Division II District 11, 0–7 through October 16 and official campus visitor contact."
    },
    "links": [
      "https://www.maxpreps.com/news/s1pJrwmNrkCdU5qR8UOdtw/football-recap-tough-loss-for-blooming-grove.htm",
      "https://www.bgisd.org/apps/news/article/2157034?categoryId=6258",
      "https://www.bgisd.org/apps/pages/index.jsp?uREC_ID=424977&type=d&pREC_ID=927170",
      "https://www.bgisd.org/apps/events/2026/10/?id=0&id=2",
      "https://www.bgisd.org/apps/news/article/2229105?categoryId=6258",
      "https://www.bgisd.org/apps/news/article/2230399?categoryId=6258",
      "https://el.bgisd.org/apps/news/article/2244598?categoryId=6057",
      "https://www.bgisd.org/apps/events/2026/10/23/47719570/?id=0&id=4&id=5",
      "https://hs.bgisd.org/apps/events/2026/11/6/47719631/?id=0"
    ],
    "prose": [
      "Blooming Grove High School's Lions represent Blooming Grove ISD in Navarro County, Texas. For the 2026–28 UIL realignment, the team is in eleven-man Class 3A Division II, District 11 with Buffalo, Elkhart, Mildred, Rice and Teague. Although Teague also calls its team the Lions, the two school districts and game-day destinations are different. The UIL alignment governs this season rather than prior-cycle districts.",
      "Blooming Grove ISD places its high school at 212 West Grady Street, with the school office at 903-695-2541 extension 1013. This contact address is separate from any verified spectator entrance. The district's October 12 homecoming calendar names Lion Stadium. Its athletics ticket page lists online-only home admission, with varsity football prices of $6 adult and $4 student as reviewed December 27, 2026. The September 10 Silver Lion Express notice describes assistance between the south parking area and stands; the September 8 school notice reserves the area behind the football field for personnel and buses. Confirm current event-specific entrance, availability and access directly with the district.",
      "October 16 against Elkhart ended in a reported 0–40 home defeat; October 23 at Rice, October 30 against Mildred and November 6 at Buffalo were listed fixtures as of October 19; a later November 21 reviewed ledger records Rice 67–8 and Mildred 63–0 as Blooming Grove defeats. The Buffalo fixture is a separately reported administrative loss by forfeit, not a played score. Consult Blooming Grove ISD's event calendar for kickoff, changes and ticket arrangements; do not assign numerical points to the Buffalo forfeit.",
      "Blooming Grove ISD's athletics ticket page lists varsity football admission at $6 for adults and $4 for students, no ticket for children age four or younger, and free home admission with a senior pass for people age 62 and above. Its home-game ticket policy is online sales only; no cash tickets. The school contact address is 212 West Grady Street, not a verified spectator gate. Recheck prices, access and event-specific arrangements before attending.",
      "Blooming Grove ISD's October 2026 calendar names Lion Stadium as a homecoming parade and pep-rally venue. Its September 10, 2026 Silver Lion Express notice describes assistance between the south parking area and the stands, arranged through the school office. Confirm service availability, exact spectator gate, accessible parking/seating and event-specific arrival instructions with the district; no continuing accessibility guarantee is made.",
      "The district lists Blooming Grove High School at 212 West Grady Street and its office at 903-695-2541 extension 1013. Lion Stadium is named in the district's homecoming calendar. A September 10, 2026 district notice describes assistance from the south parking area to the stands via Silver Lion Express; ask the district about current availability, exact spectator gate and accessible parking or seating.",
      "Use Blooming Grove ISD's event calendar for game dates and its tickets and season passes page for admission. Reviewed December 27, 2026, the district listed varsity football at $6 adult and $4 student, with online-only home-game ticket sales. The Rice and Buffalo October 23 and November 6 dates were listed district fixtures; the later reviewed ledger records a Rice defeat and an administrative Buffalo forfeit loss, not a played Buffalo score. Confirm current admission and any event changes before traveling."
    ],
    "coachRecord": {
      "name": "Kevin Sherrill",
      "title": "Athletic director and head football coach (district-announced 2026 hire)",
      "sourceUrl": "https://www.bgisd.org/apps/news/article/2157034?categoryId=6258",
      "sourceLabel": "Blooming Grove ISD official 2026 new athletic director/head football coach hiring announcement",
      "verifiedAt": "2026-10-15"
    },
    "noticeRecord": {
      "title": "Lion Stadium home tickets and dated visitor guidance",
      "body": "Blooming Grove ISD's athletics ticket page lists varsity football admission at $6 for adults and $4 for students, no ticket for children age four or younger, and free home admission with a senior pass for people age 62 and above. Its home-game ticket policy is online sales only; no cash tickets. The school contact address is 212 West Grady Street, not a verified spectator gate. Recheck prices, access and event-specific arrangements before attending.",
      "sourceUrl": "https://www.bgisd.org/apps/pages/index.jsp?uREC_ID=424977&type=d&pREC_ID=927170",
      "sourceLabel": "Blooming Grove ISD official athletics tickets and season passes",
      "verifiedAt": "2026-12-27"
    },
    "venueRecord": {
      "name": "Lion Stadium",
      "sourceUrl": "https://www.bgisd.org/apps/events/2026/10/?id=0&id=2",
      "sourceLabel": "Blooming Grove ISD official October 2026 homecoming event calendar",
      "verifiedAt": "2026-10-15",
      "note": "Blooming Grove ISD's October 2026 calendar names Lion Stadium as a homecoming parade and pep-rally venue. Its September 10, 2026 Silver Lion Express notice describes assistance between the south parking area and the stands, arranged through the school office. Confirm service availability, exact spectator gate, accessible parking/seating and event-specific arrival instructions with the district; no continuing accessibility guarantee is made."
    }
  },
  "bloomington": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Woodsboro",
        "site": "Home",
        "result": "W 33–0"
      },
      {
        "date": "2026-09-04",
        "opponent": "Shiner St. Paul",
        "site": "Away",
        "result": "L 7–26"
      },
      {
        "date": "2026-09-11",
        "opponent": "Yorktown",
        "site": "Away",
        "result": "L 7–36"
      },
      {
        "date": "2026-09-18",
        "opponent": "Karnes City",
        "site": "Home",
        "result": "W 34–0"
      },
      {
        "date": "2026-09-25",
        "opponent": "Flatonia",
        "site": "Away",
        "district": true,
        "result": "L 14–41"
      },
      {
        "date": "2026-10-02",
        "opponent": "Kenedy",
        "site": "Home",
        "district": true,
        "result": "L 35–36"
      },
      {
        "date": "2026-10-09",
        "opponent": "Shiner",
        "site": "Away",
        "district": true,
        "result": "L 3–43 (some stale feeds 0–43)"
      },
      {
        "date": "2026-10-16",
        "opponent": "Danbury",
        "site": "Home",
        "district": true,
        "result": "W 42–0"
      },
      {
        "date": "2026-10-23",
        "opponent": "Weimar",
        "site": "Away",
        "district": true
      },
      {
        "date": "2026-11-06",
        "opponent": "Ganado",
        "site": "Home",
        "district": true
      }
    ],
    "record": "3–5 through October 16, 2026 (source-dated reported finals; partial historical snapshot; later independently reviewed outcomes are tracked in the separate results ledger)",
    "coach": "Lane Shands",
    "seo": {
      "title": "Bloomington Bobcats Football 2026 | Scores & Stadium Tickets",
      "description": "Bloomington Bobcats football: 2026 UIL 2A Division I District 15, 3–5 through October 16, 2026, Victoria County school and Bobcat Stadium tickets."
    },
    "links": [
      "https://www.pigskinprep.com/showfreeschedules.asp?distID=112&yr=2026",
      "https://www.texasfootball.com/article/2026/02/05/which-districts-have-the-best-head-coaches-after-realignment",
      "https://www.vancoevents.com/us/eventlist/bisdevents",
      "https://www.vancoevents.com/us/eventlist/bisdevents"
    ],
    "prose": [
      "Bloomington High School's Bobcats represent Bloomington Independent School District in Victoria County, Texas. This is not Bloomington High School of Illinois, California or Indiana, and the team's athletics is not a college program. UIL's official 2026–28 eleven-man football alignment places the Bobcats in Class 2A Division I, District 15 with Danbury, Flatonia, Ganado, Kenedy, Shiner and Weimar. District membership reflects the current cycle; older sources may still show another alignment.",
      "Bloomington's 2026 season through October 9 is dated at 2–5 by the Pigskin Prep District15 game ledger, featuring shutout victories against Woodsboro (33–0) and Karnes City (34–0) but losses to several teams including a narrow 36–35 defeat against Kenedy. The October 9 away result at Shiner was a defeat, 43–3 in Shiner's locally maintained sports site, Pigskin Prep and MaxPreps' completed game box. The Shiner result has a 43–0 variation in some syndicated recaps, so the as-of-date evidence and discrepancy remain transparent. Bloomington then defeated Danbury 42–0 on October 16 according to the Houston Chronicle statewide result list, improving to a reported 3–5 through that date. A separate November 21 review records later defeats against Weimar 8–44 and Ganado 14–56; the 3–5 October cutoff remains a distinct historical tally.",
      "For the October 16, 2026 home game against Danbury, Bloomington ISD's own Vanco ticket page says varsity starts at 7 PM at Bobcat Stadium and accepts no cash at the gate. The online listing is useful game-day guidance but neither an independent stadium map nor a guarantee that tickets remain available. Bloomington subsequently defeated Danbury 42–0 on October 16, as shown in the sourced results. The October 23 Weimar away game and November 6 Ganado home finale were listed fixtures in the October record. Their later independently reviewed results appear in the updated game table; verify current event and ticket arrangements with Bloomington ISD.",
      "October 16, 2026 Danbury ticket policy",
      "Bloomington ISD's October 16, 2026 Vanco listing for the Danbury game named Bobcat Stadium, gave 7 PM kickoff and stated that no cash was accepted at the gate for that event. Check the current official ticket portal for later games; the district contact at 2781 FM 616 is not a verified spectator gate. Confirm parking and accessible seating with the district.",
      "Pigskin Prep's 2026 District15 results list Bloomington at 2–5 through the October 9 away defeat at Shiner. The October 16 Danbury game is now a reported 42–0 Bloomington victory; the later reviewed Weimar and Ganado defeats are outside that October 9 historical cutoff."
    ],
    "coachRecord": {
      "name": "Lane Shands",
      "title": "Bloomington Bobcats head football coach (Dave Campbell's February 2026 coaching analysis; Bloomington ISD separately confirms athletic director role)",
      "sourceUrl": "https://www.texasfootball.com/article/2026/02/05/which-districts-have-the-best-head-coaches-after-realignment",
      "sourceLabel": "Dave Campbell's Texas Football February 5 2026 explicitly identifies Lane Shands as Bloomington head football coach; MaxPreps 2026-27 team history corroborates and district lists athletics director",
      "verifiedAt": "2026-10-19"
    },
    "noticeRecord": {
      "title": "October 16, 2026 Danbury ticket policy",
      "body": "Bloomington ISD's own Vanco ticket listing for the October 16, 2026 home matchup against Danbury gives varsity kickoff 7:00 PM at Bobcat Stadium and explicitly states NO CASH IS ACCEPTED AT THE GATE. Confirm current tickets, game postponements, gate and accessible parking with the district. Bloomington ISD's directory identifies Lane Shands as athletics director; Dave Campbell's February 5, 2026 coaching analysis separately names him head football coach, corroborated by 2026 MaxPreps program history. These distinct roles have distinct sources.",
      "sourceUrl": "https://www.vancoevents.com/us/eventlist/bisdevents",
      "sourceLabel": "First-party Bloomington ISD Vanco ticket event October 16, 2026",
      "verifiedAt": "2026-10-15"
    },
    "venueRecord": {
      "name": "Bobcat Stadium",
      "sourceUrl": "https://www.vancoevents.com/us/eventlist/bisdevents",
      "sourceLabel": "District-originated Vanco event listing identifies Bobcat Stadium, not an independently verified stadium street gate",
      "verifiedAt": "2026-10-15",
      "note": "Official Vanco listing places October 16, 2026 Bloomington versus Danbury varsity football at Bobcat Stadium at 7 PM and says no cash accepted at the gate. District high-school office address 2781 FM 616 may be a contact landmark, but exact stadium vehicle entrance, wheelchair access, parking and live ticket inventory have not been independently certified."
    }
  }
};
const effective={
  "blanco": {
    "games": [
      {
        "date": "2026-08-27",
        "opponent": "Crockett",
        "site": "Away",
        "result": "W 60–15"
      },
      {
        "date": "2026-09-04",
        "opponent": "Salado",
        "site": "Home",
        "result": "L 14–34"
      },
      {
        "date": "2026-09-11",
        "opponent": "Llano",
        "site": "Away",
        "result": "W 39–34"
      },
      {
        "date": "2026-09-18",
        "opponent": "Burnet",
        "site": "Home",
        "result": "W 28–7"
      },
      {
        "date": "2026-09-25",
        "opponent": "Poth",
        "site": "Away",
        "district": true,
        "result": "L 14–19"
      },
      {
        "date": "2026-10-02",
        "opponent": "Nixon-Smiley",
        "site": "Home",
        "district": true,
        "result": "W 56–12"
      },
      {
        "date": "2026-10-09",
        "opponent": "Stockdale",
        "site": "Away",
        "district": true,
        "result": "L 28–37"
      },
      {
        "date": "2026-10-16",
        "opponent": "Karnes City",
        "site": "Home",
        "district": true,
        "result": "W 54–6"
      },
      {
        "date": "2026-10-23",
        "opponent": "San Antonio Young Men's Leadership Academy",
        "site": "Away",
        "district": true,
        "result": "W 64–0"
      },
      {
        "date": "2026-11-06",
        "opponent": "Comfort",
        "site": "Home",
        "district": true,
        "result": "W 74–29"
      }
    ],
    "record": "7–3 in 10 individually verified listed finals (partial season snapshot; 4–2 among listed district finals)",
    "seo": {
      "title": "Blanco Panthers Football 2026 | 2001 State Title & Stadium",
      "description": "Blanco football 2026: won 74–29 against Comfort on November 6, 2026. 10 independently checked reported scores."
    },
    "verifiedAt": "2026-11-21",
    "latestResultSourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-nov-6-22517995.php",
    "faq": {
      "question": "What was Blanco's varsity football record through October 9, 2026?",
      "answer": "Blanco was 4–3 after a 37–28 away loss to Stockdale on October 9. A MaxPreps schedule cached October 3 showed 4–2 and is outdated for that result; see the dated October 9 box score."
    },
    "notice": "Blanco won 74–29 against Comfort on November 6, 2026, independently reviewed 2026-11-21. This is a source-dated published result, not live scores. All listed fixtures now have reported outcomes; any disputed score is identified separately.",
    "evidence": [
      {
        "listedDate": "2026-10-23",
        "outcomeDate": "2026-10-23",
        "opponent": "San Antonio Young Men's Leadership Academy",
        "outcome": "W 64–0",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-oct-22492121.php",
        "secondarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-october-23-01m5mzcsazsr"
      },
      {
        "listedDate": "2026-11-06",
        "outcomeDate": "2026-11-06",
        "opponent": "Comfort",
        "outcome": "W 74–29",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-nov-6-22517995.php",
        "secondarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-november-6-01m6rw22dr0m"
      }
    ]
  },
  "blanket": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Valera Panther Creek",
        "site": "Away",
        "result": "W 72–26"
      },
      {
        "date": "2026-09-03",
        "opponent": "Rocksprings",
        "site": "Neutral",
        "result": "L 0–63"
      },
      {
        "date": "2026-09-10",
        "opponent": "Brookesmith",
        "site": "Home",
        "result": "W 66–34"
      },
      {
        "date": "2026-09-18",
        "opponent": "Sidney",
        "site": "Home",
        "result": "W 50–48"
      },
      {
        "date": "2026-09-25",
        "opponent": "Rochelle",
        "site": "Away",
        "result": "L 22–68"
      },
      {
        "date": "2026-10-02",
        "opponent": "Iredell",
        "site": "Home",
        "result": "L 20–65"
      },
      {
        "date": "2026-10-08",
        "opponent": "Abilene X-Dot Academy",
        "site": "Home",
        "result": "W 65–13"
      },
      {
        "date": "2026-10-22",
        "opponent": "Mullin",
        "site": "Away",
        "district": true,
        "result": "W 62–16"
      },
      {
        "date": "2026-10-30",
        "opponent": "Zephyr",
        "site": "Away",
        "district": true,
        "result": "L 38–83"
      },
      {
        "date": "2026-11-06",
        "opponent": "Gustine",
        "site": "Home",
        "district": true,
        "result": "L 8–62"
      }
    ],
    "record": "5–5 in 10 individually verified listed finals (partial season snapshot; 1–2 among listed district finals)",
    "seo": {
      "title": "Blanket Tigers Six-Man Football 2026 | Scores & District 12",
      "description": "Blanket football 2026: lost 8–62 against Gustine on November 6, 2026. 10 independently checked reported scores."
    },
    "verifiedAt": "2026-11-21",
    "latestResultSourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-nov-6-22517995.php",
    "faq": {
      "question": "What is Blanket's football record as of October 8, 2026?",
      "answer": "Brownwood News reported Blanket 4–3 through a 65–13 October 8 win over Abilene X-Dot Academy. Older MaxPreps and DCTF season tiles lagged and misrecorded some results, so the October 10 regional standings are used for the dated tally."
    },
    "notice": "Blanket lost 8–62 against Gustine on November 6, 2026, independently reviewed 2026-11-21. This is a source-dated published result, not live scores. All listed fixtures now have reported outcomes; any disputed score is identified separately.",
    "evidence": [
      {
        "listedDate": "2026-10-23",
        "outcomeDate": "2026-10-22",
        "opponent": "Mullin",
        "outcome": "W 62–16",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.brownwoodnews.com/2026/10/24/week-9-gridiron-rewind-eight-local-squads-secure-district-victories/",
        "secondarySourceUrl": "https://www.aol.com/articles/week-9-big-country-high-090149000.html"
      },
      {
        "listedDate": "2026-10-30",
        "outcomeDate": "2026-10-30",
        "opponent": "Zephyr",
        "outcome": "L 38–83",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-october-30-01m671333d4q",
        "secondarySourceUrl": "https://www.maxpreps.com/tx/football/scores/?date=10%2F30%2F2026"
      },
      {
        "listedDate": "2026-11-06",
        "outcomeDate": "2026-11-06",
        "opponent": "Gustine",
        "outcome": "L 8–62",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-nov-6-22517995.php",
        "secondarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-november-6-01m6rw22dr0m"
      }
    ]
  },
  "blooming-grove": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Frost",
        "site": "Home",
        "result": "L 0–31"
      },
      {
        "date": "2026-09-04",
        "opponent": "Eustace",
        "site": "Away",
        "result": "L 30–44"
      },
      {
        "date": "2026-09-11",
        "opponent": "Wortham",
        "site": "Home",
        "result": "L 30–39"
      },
      {
        "date": "2026-09-18",
        "opponent": "Valley Mills",
        "site": "Away",
        "result": "L 6–48"
      },
      {
        "date": "2026-09-25",
        "opponent": "Hillsboro",
        "site": "Home",
        "result": "L 12–53"
      },
      {
        "date": "2026-10-09",
        "opponent": "Teague",
        "site": "Away",
        "district": true,
        "result": "L 0–68"
      },
      {
        "date": "2026-10-16",
        "opponent": "Elkhart",
        "site": "Home",
        "district": true,
        "result": "L 0–40"
      },
      {
        "date": "2026-10-23",
        "opponent": "Rice",
        "site": "Away",
        "district": true,
        "result": "L 8–67"
      },
      {
        "date": "2026-10-30",
        "opponent": "Corsicana Mildred",
        "site": "Home",
        "district": true,
        "result": "L 0–63"
      },
      {
        "date": "2026-11-06",
        "opponent": "Buffalo",
        "site": "Away",
        "district": true,
        "result": "L by forfeit"
      }
    ],
    "record": "0–10 in 10 documented outcomes (nine played scores, one administrative forfeit) (partial season snapshot; 0–5 among listed district finals)",
    "seo": {
      "title": "Blooming Grove Lions Football 2026 | Scores & Lion Stadium",
      "description": "Blooming Grove football 2026: lost by forfeit against Buffalo on November 6, 2026. 10 documented outcomes (one administrative forfeit)."
    },
    "verifiedAt": "2026-11-21",
    "latestResultSourceUrl": "https://www.aol.com/articles/north-texas-football-team-forfeits-190133000.html",
    "faq": {
      "question": "What was Blooming Grove's varsity record through October 9, 2026?",
      "answer": "The completed six-game district ledger lists Blooming Grove 0–6 through an October 9 away loss to Teague 68–0. MaxPreps' October 9 result independently confirms the game, while an older September 1 schedule was stale."
    },
    "notice": "Blooming Grove lost by forfeit against Buffalo on November 6, 2026, independently reviewed 2026-11-21. This is a source-dated published result, not live scores. All listed fixtures now have reported outcomes; any disputed score is identified separately.",
    "evidence": [
      {
        "listedDate": "2026-10-23",
        "outcomeDate": "2026-10-23",
        "opponent": "Rice",
        "outcome": "L 8–67",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.si.com/high-school/stats/texas/25008-division-3a2-region-2-district-8/football/scores?date=2026-10-23",
        "secondarySourceUrl": "https://www.maxpreps.com/tx/football/scores/?date=10%2F23%2F2026"
      },
      {
        "listedDate": "2026-10-30",
        "outcomeDate": "2026-10-30",
        "opponent": "Corsicana Mildred",
        "outcome": "L 0–63",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.mrt.com/sports/highschool/article/texas-statewide-high-school-football-scores-oct-22503759.php",
        "secondarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-october-30-01m671333d4q"
      },
      {
        "listedDate": "2026-11-06",
        "outcomeDate": "2026-11-06",
        "opponent": "Buffalo",
        "outcome": "L by forfeit",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.aol.com/articles/north-texas-football-team-forfeits-190133000.html",
        "secondarySourceUrl": "https://www.maxpreps.com/tx/buffalo/buffalo-bison/football/schedule/"
      }
    ]
  },
  "bloomington": {
    "games": [
      {
        "date": "2026-08-28",
        "opponent": "Woodsboro",
        "site": "Home",
        "result": "W 33–0"
      },
      {
        "date": "2026-09-04",
        "opponent": "Shiner St. Paul",
        "site": "Away",
        "result": "L 7–26"
      },
      {
        "date": "2026-09-11",
        "opponent": "Yorktown",
        "site": "Away",
        "result": "L 7–36"
      },
      {
        "date": "2026-09-18",
        "opponent": "Karnes City",
        "site": "Home",
        "result": "W 34–0"
      },
      {
        "date": "2026-09-25",
        "opponent": "Flatonia",
        "site": "Away",
        "district": true,
        "result": "L 14–41"
      },
      {
        "date": "2026-10-02",
        "opponent": "Kenedy",
        "site": "Home",
        "district": true,
        "result": "L 35–36"
      },
      {
        "date": "2026-10-09",
        "opponent": "Shiner",
        "site": "Away",
        "district": true,
        "result": "L 3–43 (some stale feeds 0–43)"
      },
      {
        "date": "2026-10-16",
        "opponent": "Danbury",
        "site": "Home",
        "district": true,
        "result": "W 42–0"
      },
      {
        "date": "2026-10-23",
        "opponent": "Weimar",
        "site": "Away",
        "district": true,
        "result": "L 8–44"
      },
      {
        "date": "2026-11-06",
        "opponent": "Ganado",
        "site": "Home",
        "district": true,
        "result": "L 14–56"
      }
    ],
    "record": "3–7 in 10 individually verified listed finals (partial season snapshot; 1–5 among listed district finals)",
    "seo": {
      "title": "Bloomington Bobcats Football 2026 | Scores & Stadium Tickets",
      "description": "Bloomington football 2026: lost 14–56 against Ganado on November 6, 2026. 10 independently checked reported scores."
    },
    "verifiedAt": "2026-11-21",
    "latestResultSourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-november-6-01m6rw22dr0m",
    "faq": {
      "question": "What was Bloomington's 2026 varsity football record through October 9?",
      "answer": "Pigskin Prep's 2026 District15 results list Bloomington at 2–5 through the October 9 away defeat at Shiner. The October 16 Danbury game is now a reported 42–0 Bloomington victory; the later reviewed Weimar and Ganado defeats are outside that October 9 historical cutoff."
    },
    "notice": "Bloomington lost 14–56 against Ganado on November 6, 2026, independently reviewed 2026-11-21. This is a source-dated published result, not live scores. All listed fixtures now have reported outcomes; any disputed score is identified separately.",
    "evidence": [
      {
        "listedDate": "2026-10-23",
        "outcomeDate": "2026-10-23",
        "opponent": "Weimar",
        "outcome": "L 8–44",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.coloradocountycitizen.com/article/9155%2Cwildcats-blowout-bloomington-on-homecoming-night",
        "secondarySourceUrl": "https://texasfootballroundup.com/teams/bloomington/"
      },
      {
        "listedDate": "2026-11-06",
        "outcomeDate": "2026-11-06",
        "opponent": "Ganado",
        "outcome": "L 14–56",
        "verifiedAt": "2026-11-21",
        "primarySourceUrl": "https://www.si.com/high-school/texas/texas-high-school-football-final-scores-results-november-6-01m6rw22dr0m",
        "secondarySourceUrl": "https://www.maxpreps.com/tx/ganado/ganado-indians/football/"
      }
    ]
  }
};
const slugs=Object.keys(counties),norm=x=>String(x??'').replace(/\s+/g,' ').trim();
const hash=x=>createHash('sha256').update(x).digest('hex');
const shaRE=/^[a-f0-9]{40}$/,workerRE=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/,idRE=/^[1-9][0-9]*$/;
export function parseModels(raw){return Object.fromEntries(slugs.map(k=>{const start='  "'+k+'": {',i=raw.indexOf(start);assert.ok(i>=0&&raw.indexOf(start,i+start.length)<0,'exact unique school '+k);const r=/\n  "[^"\n]+": \{/g;r.lastIndex=i+start.length;let end=r.exec(raw)?.index;assert.ok(end>i);const part=raw.slice(i,end).trim().replace(/,$/,'');return [k,JSON.parse(part.slice(part.indexOf('{')))];}));}
function allText(m){return [m.notice?.title,m.notice?.body,m.venue?.note,...m.overview,...m.faq.map(x=>x.answer)].map(norm);}
function allLinks(m){return new Set([m.season.sourceUrl,m.coach.sourceUrl,m.notice.sourceUrl,m.venue.sourceUrl,...m.milestones.map(x=>x.sourceUrl)]);}
export function validateModels(reg,models){
 assert.equal(reg.batch.number,53);assert.equal(reg.schoolRecords.length,1292);assert.equal(reg.counts.VERIFIED,1284);assert.equal(reg.counts.NOT_REVIEWED,8);assert.equal(reg.schoolRecords.filter(x=>x.status==='VERIFIED').length,1284);assert.equal(reg.schoolRecords.filter(x=>x.status==='NOT_REVIEWED').length,8);
 assert.deepEqual(Object.keys(models),slugs);
 let total=0,finals=0;
 for(const slug of slugs){const rows=reg.schoolRecords.filter(x=>x.slug===slug);assert.equal(rows.length,1);assert.equal(rows[0].id,'uil:'+slug);assert.equal(rows[0].batch,6);assert.equal(rows[0].status,'VERIFIED');const m=models[slug],e=expected[slug];
 assert.equal(m.slug,slug);assert.deepEqual(m.season.games,e.games);assert.equal(m.season.record,e.record);assert.deepEqual(m.seo,e.seo);assert.equal(m.coach.name,e.coach);assert.deepEqual(m.coach,e.coachRecord);assert.deepEqual(m.notice,e.noticeRecord);assert.deepEqual(m.venue,e.venueRecord);for(const l of e.links)assert.ok(allLinks(m).has(l),'missing pinned citation '+l);for(const p of e.prose)assert.ok(allText(m).includes(norm(p)),'missing exact revised text '+slug);total+=m.season.games.length;finals+=m.season.games.filter(g=>g.result).length;}
 assert.equal(total,40);assert.equal(finals,30);
}
export function validateRelease(p,e){
 assert.match(e.sha,shaRE);assert.match(e.worker,workerRE);for(const k of ['ledger','run','attempt'])assert.match(String(e[k]),idRE);
 assert.equal(p.main,e.sha);assert.equal(p.checkedOut,e.sha);assert.equal(p.repo,'keeptxred/TexasDefined');assert.equal(String(p.ledger.id),String(e.ledger));assert.equal(p.ledger.sha,e.sha);assert.equal(p.ledger.environment,'texasdefined-verified-worker');
 const payload=typeof p.ledger.payload==='string'?JSON.parse(p.ledger.payload):p.ledger.payload;
 assert.equal(payload.commit_sha,e.sha);assert.equal(payload.worker_version,e.worker);assert.equal(String(payload.source_run_id),String(e.run));assert.ok(Number.isFinite(Date.parse(payload.verified_at)));
 assert.equal(p.status.state,'success');assert.equal(String(p.run.id),String(e.run));assert.equal(String(p.run.run_attempt),String(e.attempt));assert.equal(p.run.head_sha,e.sha);assert.equal(p.run.head_branch,'main');assert.equal(p.run.head_repository.full_name,'keeptxred/TexasDefined');assert.equal(p.run.name,'Deploy TexasDefined production');assert.equal(p.run.status,'completed');assert.equal(p.run.conclusion,'success');
 assert.equal(p.jobs.length,2);assert.equal(p.jobs.filter(j=>j.name==='deploy').length,1);assert.equal(p.jobs.filter(j=>j.name==='Verify GSC manual-next production after deploy / verify').length,1);for(const j of p.jobs)assert.equal(j.conclusion,'success');
 assert.deepEqual(p.headers,origins.map(origin=>({origin,status:200,worker:e.worker})));
}
function graphicLabel(g){return g.date+', '+({W:'Win',L:'Loss',T:'Tie'}[g.result[0]])+' against '+g.opponent+', '+g.result;}
function expectedEvidence(e){const fmt=x=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(x+'T12:00:00Z'));return e.evidence.map(r=>({listed:r.listedDate,dates:[r.outcomeDate,r.verifiedAt],text:fmt(r.outcomeDate)+' · '+r.opponent+': '+r.outcome+(r.listedDate!==r.outcomeDate?' (originally listed '+fmt(r.listedDate)+')':'')+'. Reviewed '+fmt(r.verifiedAt)+'.',links:[{href:r.primarySourceUrl,label:'First source for '+r.opponent+', '+r.outcomeDate},{href:r.secondarySourceUrl,label:'Second source for '+r.opponent+', '+r.outcomeDate}]}));}
export function validateCase(d,slug,width){
 const authored=expected[slug],e=effective[slug];assert.ok(e&&authored);assert.ok(widths.includes(width));assert.equal(d.viewport,width);assert.ok(d.scroll<=width+1&&d.bodyWidth<=width+1);assert.equal(d.mainCount,1);assert.equal(d.h1.length,1);assert.ok(norm(d.h1[0]).toLowerCase().includes(slug.replaceAll('-',' ')));assert.deepEqual(d.canonical,[root+prefix+slug]);assert.ok(d.title.includes(e.seo.title));assert.equal(d.description,e.seo.description);assert.doesNotMatch(d.robots+' '+d.googlebot,/\bnoindex\b/i);assert.ok(d.schema.includes('SportsTeam')&&d.schema.includes('FAQPage'));assert.equal(d.broken,0);assert.equal(d.noAlt,0);assert.ok(d.coaches.length>0&&d.coaches.every(x=>x===authored.coach));
 assert.ok(d.main.includes(norm(e.record)));for(const text of authored.prose)assert.ok(d.main.includes(norm(text)),'Missing rendered corrected text '+slug);for(const l of authored.links)assert.ok(d.links.includes(l),'Missing rendered source '+l);assert.ok(d.links.includes('/county/'+counties[slug])||d.links.includes(root+'/county/'+counties[slug]));
 assert.equal(d.rows.length,e.games.length);for(let i=0;i<e.games.length;i++){const g=e.games[i],row=d.rows[i];assert.equal(row.date,g.date);assert.equal(row.opponent,norm(g.opponent+(g.district?' *':'')));assert.equal(row.site,norm(g.site));assert.equal(row.status,g.result?norm(g.result+(g.matchupPath?' · matchup →':'')):'Final not yet verified — check the reporting source');}
 const finals=e.games.filter(g=>g.result);assert.equal(d.graphic.present,true);assert.equal(d.graphic.title,true);assert.ok(d.graphic.width<=width+1);assert.deepEqual(d.graphic.labels,finals.map(graphicLabel));assert.ok(d.graphic.links.includes(authored.links[0]));assert.ok(d.main.includes(norm(e.faq.answer)));assert.ok(d.main.includes(norm(e.notice)));assert.ok(!d.main.includes('These are not upcoming games; the schedule and record may be incomplete.'));assert.deepEqual(d.evidence,expectedEvidence(e));assert.ok(d.links.includes(e.latestResultSourceUrl));
 assert.deepEqual(d.axe,[]);assert.deepEqual(d.errors,[]);assert.equal(d.focus,true);
}
export function validateCoverage(cases,edges){assert.deepEqual(cases.map(x=>[x.origin,x.slug,x.width]),origins.flatMap(origin=>slugs.flatMap(slug=>widths.map(width=>[origin,slug,width]))));assert.deepEqual(edges.map(x=>[x.origin,x.slug,x.county]),origins.flatMap(origin=>slugs.map(slug=>[origin,slug,counties[slug]])));for(const d of [...cases,...edges])assert.equal(d.pass,true);}
export function selfTest(reg,models){
 validateModels(reg,models);let n=0;const reject=(f)=>{assert.throws(f);n++;};
 for(const mutate of [r=>r.batch.number=6,r=>r.counts.VERIFIED=1283,r=>r.schoolRecords.find(x=>x.slug==='blanco').status='NOT_REVIEWED',r=>r.schoolRecords.find(x=>x.slug==='blanket').batch=7,r=>r.schoolRecords.push(r.schoolRecords[0])]){let r=structuredClone(reg);mutate(r);reject(()=>validateModels(r,models));}
 for(const k of slugs){for(const mutate of [m=>m.season.games[0].result='W 99–0',m=>m.season.games.at(-1).result='W 20–0',m=>m.season.games.pop(),m=>m.season.record='season ongoing',m=>m.coach.name='Other',m=>m.coach.sourceUrl='https://wrong.invalid/',m=>m.overview[0]='Wrong school',m=>m.seo.description='wrong']){let x=structuredClone(models);mutate(x[k]);reject(()=>validateModels(reg,x));}
 const authored=expected[k],e=effective[k],d={main:[e.record,...authored.prose,e.faq.answer,e.notice].map(norm).join(' '),viewport:390,scroll:390,bodyWidth:390,mainCount:1,h1:[k.replaceAll('-',' ')+' Football'],canonical:[root+prefix+k],title:e.seo.title+' | Texas Defined',description:e.seo.description,robots:'index, follow',googlebot:'index, follow',schema:'SportsTeam FAQPage',broken:0,noAlt:0,coaches:[authored.coach,authored.coach],links:[...authored.links,e.latestResultSourceUrl,'/county/'+counties[k]],rows:e.games.map(g=>({date:g.date,opponent:norm(g.opponent+(g.district?' *':'')),site:norm(g.site),status:g.result?norm(g.result+(g.matchupPath?' · matchup →':'')):'Final not yet verified — check the reporting source'})),graphic:{present:true,title:true,width:390,labels:e.games.filter(g=>g.result).map(graphicLabel),links:[authored.links[0]]},evidence:expectedEvidence(e),axe:[],errors:[],focus:true};validateCase(d,k,390);
 for(const mutate of [x=>x.rows.pop(),x=>x.rows.at(-1).status='Scheduled',x=>x.rows[0].status='W 100–0',x=>x.graphic.labels.pop(),x=>x.graphic.title=false,x=>x.coaches.push('Wrong'),x=>x.scroll=450,x=>x.canonical=[],x=>x.robots='noindex',x=>x.links.pop(),x=>x.links.splice(0,1),x=>x.main='stale',x=>x.axe=['definition-list'],x=>x.errors=['chunk'],x=>x.focus=false,x=>x.evidence.pop(),x=>x.evidence[0].links.pop(),x=>x.evidence[0].dates[0]='2026-10-01',x=>x.evidence[0].text='wrong outcome',x=>x.main=x.main.replaceAll(norm(e.faq.answer),''),x=>x.description=authored.seo.description,x=>x.main+=' These are not upcoming games; the schedule and record may be incomplete.']){let b=structuredClone(d);mutate(b);reject(()=>validateCase(b,k,390));}}
 const e={sha:'a'.repeat(40),worker:'11111111-1111-1111-1111-111111111111',ledger:'1',run:'2',attempt:'1'},p={main:e.sha,checkedOut:e.sha,repo:'keeptxred/TexasDefined',ledger:{id:1,sha:e.sha,environment:'texasdefined-verified-worker',payload:{commit_sha:e.sha,worker_version:e.worker,source_run_id:'2',verified_at:'2026-12-27T10:00:00Z'}},status:{state:'success'},run:{id:2,run_attempt:1,head_sha:e.sha,head_branch:'main',head_repository:{full_name:'keeptxred/TexasDefined'},name:'Deploy TexasDefined production',status:'completed',conclusion:'success'},jobs:[{name:'deploy',conclusion:'success'},{name:'Verify GSC manual-next production after deploy / verify',conclusion:'success'}],headers:origins.map(origin=>({origin,status:200,worker:e.worker}))};validateRelease(p,e);
 for(const mutate of [x=>x.main='b'.repeat(40),x=>x.checkedOut='b'.repeat(40),x=>x.ledger.payload.worker_version='bad',x=>x.ledger.payload.source_run_id='3',x=>x.status.state='pending',x=>x.run.run_attempt=2,x=>x.run.conclusion='failure',x=>x.run.head_branch='draft',x=>x.jobs.pop(),x=>x.jobs[0].conclusion='failure',x=>x.headers.pop(),x=>x.headers[0].status=503]){let b=structuredClone(p);mutate(b);reject(()=>validateRelease(b,e));}
 const c=origins.flatMap(origin=>slugs.flatMap(slug=>widths.map(width=>({origin,slug,width,pass:true})))),edges=origins.flatMap(origin=>slugs.map(slug=>({origin,slug,county:counties[slug],pass:true})));validateCoverage(c,edges);reject(()=>validateCoverage(c.slice(1),edges));reject(()=>validateCoverage(c,[...edges,edges[0]]));reject(()=>validateCoverage(c.map(x=>({...x,pass:false})),edges));return n;
}
async function signedProof(e){
 assert.ok(process.env.GH_TOKEN);const checkedOut=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 async function api(path){const res=await fetch('https://api.github.com/repos/keeptxred/TexasDefined'+path,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000),redirect:'error'});assert.equal(res.status,200);return res.json();}
 // Validate environment formats before constructing API paths.
 assert.match(e.sha,shaRE);assert.match(e.worker,workerRE);for(const k of ['ledger','run','attempt'])assert.match(String(e[k]),idRE);
 const main=(await api('/git/ref/heads/main')).object.sha,ledger=await api('/deployments/'+e.ledger),statuses=await api('/deployments/'+e.ledger+'/statuses?per_page=1'),run=await api('/actions/runs/'+e.run+'/attempts/'+e.attempt),jobs=(await api('/actions/runs/'+e.run+'/attempts/'+e.attempt+'/jobs?per_page=100')).jobs;
 const headers=[];for(const origin of origins){const res=await fetch(origin+prefix+'blanco',{headers:{'Cache-Control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(25000)});headers.push({origin,status:res.status,worker:res.headers.get('x-texasdefined-worker-version')});await res.body?.cancel();}
 const p={main,checkedOut,repo:process.env.GITHUB_REPOSITORY,ledger,status:statuses[0],run,jobs,headers};validateRelease(p,e);
 return {sha:e.sha,worker:e.worker,ledger:e.ledger,run:e.run,attempt:e.attempt,verifiedAt:(typeof ledger.payload==='string'?JSON.parse(ledger.payload):ledger.payload).verified_at,headers};
}
async function verifyEffectiveModels(models){
 const snapshotPath='src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json',matchupPath='src/data/high-school-football/football-matchups.snapshot.json',overlayPath='src/data/high-school-football/football-manually-verified-final-overlay.ts';
 const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 const snapshotRaw=readFileSync(snapshotPath),matchupsRaw=readFileSync(matchupPath);assert.equal(gitBlob(snapshotRaw),'240e66ca044b12469be21b3c42ba5c5b0da85d0e');assert.equal(gitBlob(matchupsRaw),'60b70198cb03e4f08560b97cc411c63fe2005375');
 const snapshot=JSON.parse(snapshotRaw),matchups=JSON.parse(matchupsRaw);assert.equal(snapshot.schemaVersion,1);assert.equal(snapshot.season,'2026');assert.equal(matchups.games.filter(g=>slugs.includes(g.home.slug)||slugs.includes(g.away.slug)).length,0);
 let source=readFileSync(overlayPath,'utf8');const imports=["import snapshot from './football-manually-verified-finals-2026.snapshot.json';","import type { FootballProgramEditorial } from './program-editorial';"];for(const t of imports)assert.equal(source.split(t).length,2);source=source.replace(imports[0],'const snapshot = '+JSON.stringify(snapshot)+';').replace(imports[1],'');
 const {applyManuallyVerifiedFootballFinals:apply}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source,{mode:'strip'})).toString('base64'));
 let total=0,numeric=0,forfeit=0,evidence=0;for(const slug of slugs){const m=apply(models[slug],slug),e=effective[slug];assert.deepEqual(m.season.games,e.games);assert.equal(m.season.record,e.record);assert.deepEqual(m.seo,e.seo);assert.equal(m.season.verifiedAt,e.verifiedAt);assert.equal(m.season.latestResultSourceUrl,e.latestResultSourceUrl);assert.deepEqual(m.season.resultEvidence,e.evidence);assert.deepEqual(m.faq.find(x=>x.question===e.faq.question),e.faq);assert.equal(m.overview[0],e.notice);total+=m.season.games.length;numeric+=m.season.games.filter(g=>/^[WLT] \d+–\d+/.test(g.result||'')).length;forfeit+=m.season.games.filter(g=>g.result==='L by forfeit').length;evidence+=m.season.resultEvidence.length;}
 assert.deepEqual([total,numeric,forfeit,evidence],[40,39,1,10]);
 const unrelatedRows=snapshot.verifiedFinals.filter(r=>r.slug==='alief-taylor'),fixture={slug:'alief-taylor',overview:[],faq:[{question:'What was the 2026 football record?',answer:'old'}],seo:{title:'T',description:'D'},season:{record:'old',verifiedAt:'2026-10-01',games:unrelatedRows.map(r=>({date:r.date,opponent:r.opponent,site:'Home'}))}};
 const unrelated=apply(fixture,'alief-taylor');assert.equal(unrelated.season.resultEvidence,undefined);assert.equal(unrelated.faq[0].answer,unrelated.season.record+'. Additional dated results require independently published sources.');
 return {authored:40,authoredFinals:30,effectiveOutcomes:40,numericIncludingDisputed:39,administrativeForfeit:1,evidencePairs:10,snapshotBlob:gitBlob(snapshotRaw),matchupsBlob:gitBlob(matchupsRaw)};
}
// Focused contrast follow-up keeps raw axe findings and never treats absence as a pass.
export function classifyFocusedContrast(measurement){
 if(!measurement||!measurement.unique||!measurement.visible||!measurement.resolvedBackground||!measurement.sameTarget)return 'UNRESOLVED';
 if(measurement.violation===1)return 'VIOLATION';
 if(measurement.pass===1&&measurement.violation===0&&measurement.incomplete===0&&Number.isFinite(measurement.ratio)&&measurement.ratio>=4.5)return 'PASS';
 return 'UNRESOLVED';
}
const allReportedContrastPassed=rows=>rows.length>0&&rows.every(x=>x.status==='PASS');
export function focusedContrastControls(){
 const ok={unique:true,visible:true,resolvedBackground:true,sameTarget:true,pass:1,violation:0,incomplete:0,ratio:5.5};assert.equal(classifyFocusedContrast(ok),'PASS');assert.equal(classifyFocusedContrast({...ok,pass:0,violation:1}),'VIOLATION');
 for(const bad of [{unique:false},{visible:false},{resolvedBackground:false},{sameTarget:false},{pass:0},{pass:2},{incomplete:1},{violation:2},{ratio:null},{ratio:4.49}])assert.equal(classifyFocusedContrast({...ok,...bad}),'UNRESOLVED');
 assert.equal(classifyFocusedContrast(null),'UNRESOLVED');assert.equal(allReportedContrastPassed([]),false);assert.equal(allReportedContrastPassed([{status:'PASS'}]),true);assert.equal(allReportedContrastPassed([{status:'PASS'},{status:'UNRESOLVED'}]),false);return 11;
}
async function reviewContrastNodes(page,a11y){
 const raw=a11y.incomplete.filter(r=>r.id==='color-contrast').flatMap(r=>r.nodes);
 const rows=[];
 for(const [i,node] of raw.entries()){
  const rawTarget=structuredClone(node.target),failureSummary=node.failureSummary||'';
  const row={rawTarget,failureSummary,status:'UNRESOLVED',measurement:null};rows.push(row);
  // Preserve unsupported nested frame/shadow targets and over-budget rows as unresolved.
  if(i>=64||!Array.isArray(rawTarget)||rawTarget.length!==1||typeof rawTarget[0]!=='string')continue;
  try{
   row.measurement=await page.evaluate(async selector=>{
    const nodes=document.querySelectorAll(selector),e=nodes[0];
    if(nodes.length!==1)return {unique:false};
    e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    const r=e.getBoundingClientRect(),rect={left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};
    let visible=r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
    let resolvedBackground=true,background=null;const st=getComputedStyle(e),foreground=st.color;
    const cv=document.createElement('canvas');cv.width=cv.height=1;const ctx=cv.getContext('2d',{willReadFrequently:true});
    function rgba(color){ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data];}
    const ancestors=[];
    for(let p=e;p;p=p.parentElement){
     const x=getComputedStyle(p),b=p.getBoundingClientRect();
     if(p!==e&&p!==document.body&&p!==document.documentElement){
      if(/auto|scroll|hidden|clip/.test(x.overflowX))visible=visible&&r.left>=b.left+p.clientLeft&&r.right<=b.left+p.clientLeft+p.clientWidth;
      if(/auto|scroll|hidden|clip/.test(x.overflowY))visible=visible&&r.top>=b.top+p.clientTop&&r.bottom<=b.top+p.clientTop+p.clientHeight;
     }
     if(x.opacity!=='1'||x.mixBlendMode!=='normal'||x.filter!=='none'||x.backdropFilter!=='none'||x.backgroundImage!=='none'||['::before','::after'].some(k=>!['none','normal'].includes(getComputedStyle(p,k).content)))resolvedBackground=false;
     const color=rgba(x.backgroundColor);ancestors.push({tag:p.tagName,background:x.backgroundColor,opacity:x.opacity,backgroundImage:x.backgroundImage});
     if(!background){if(color[3]===255)background=color;else if(color[3]!==0)resolvedBackground=false;}
    }
    for(const [x,y] of [[r.left+r.width/2,r.top+r.height/2],[r.left+Math.min(1,r.width/2),r.top+Math.min(1,r.height/2)],[r.right-Math.min(1,r.width/2),r.bottom-Math.min(1,r.height/2)]]){const top=document.elementFromPoint(x,y);if(!top||!e.contains(top))visible=false;}
    const fg=rgba(foreground);resolvedBackground=resolvedBackground&&Boolean(background)&&fg[3]===255&&st.visibility==='visible'&&st.textShadow==='none';
    const lum=color=>color.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const ratio=resolvedBackground?(Math.max(lum(fg),lum(background))+.05)/(Math.min(lum(fg),lum(background))+.05):null;
    const basic={unique:true,visible,resolvedBackground,rect,foreground,background,ratio,ancestors};
    if(!visible||!resolvedBackground)return basic;
    const scan=await axe.run(e,{runOnly:{type:'rule',values:['color-contrast']},resultTypes:['passes','violations','incomplete']});
    const exact=rows=>rows.filter(x=>x.id==='color-contrast').flatMap(x=>x.nodes).filter(n=>n.target.length===1&&n.target[0]===selector);
    const pass=exact(scan.passes),violation=exact(scan.violations),incomplete=exact(scan.incomplete);
    return {...basic,sameTarget:document.querySelectorAll(selector).length===1&&document.querySelector(selector)===e,pass:pass.length,violation:violation.length,incomplete:incomplete.length,focusedReasons:[...violation,...incomplete].map(n=>n.failureSummary||'')};
   },rawTarget[0]);
   row.status=classifyFocusedContrast(row.measurement);
  }catch(error){row.error=String(error).slice(0,300);}
 }
 return {rows,allReportedColorContrastNodesPassed:allReportedContrastPassed(rows),violations:rows.filter(x=>x.status==='VIOLATION').length};
}

export async function runFour({selfTestOnly=false}={}){
 const models=parseModels(readFileSync('src/data/high-school-football/program-editorial.ts','utf8')),reg=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
 const n=selfTest(reg,models),contrastControls=focusedContrastControls(),effectiveProof=await verifyEffectiveModels(models);console.log('B006 exact effective outcomes',JSON.stringify(effectiveProof));console.log('B006 four exact source mode '+n+' negative controls passed');console.log('B006 focused contrast '+contrastControls+' unresolved controls passed');if(selfTestOnly)return;
 const env=process.env,e={sha:env.B006_SOURCE_SHA||'',worker:env.B006_WORKER||'',ledger:env.B006_LEDGER_ID||'',run:env.B006_DEPLOY_RUN||'',attempt:env.B006_DEPLOY_ATTEMPT||''};
 const out='artifacts/b006-four-reader';mkdirSync(out,{recursive:true});const report={scope:'b006-four-reader',...e,effectiveProof,opening:null,closing:null,cases:[],countyEdges:[],sitemap:[],failures:[],noGraduation:true,editorialAccepted:false};const save=()=>writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n');
 let browser;
 try{report.opening=await signedProof(e);save();
 const require=createRequire(import.meta.url),{chromium}=require('/tmp/td-b006-chrome/node_modules/playwright-core'),axe=require('/tmp/td-b006-chrome/node_modules/axe-core');
 browser=await chromium.launch({headless:true,executablePath:env.CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
 const newPage=width=>browser.newPage({viewport:{width,height:900},extraHTTPHeaders:{'Cache-Control':'no-cache','Pragma':'no-cache'}});
 async function visit(page,origin,path){const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(res.status(),200);assert.equal(res.headers()['x-texasdefined-worker-version'],e.worker);assert.equal(new URL(page.url()).origin,origin);await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==='1',null,{timeout:40000});}
 for(const origin of origins){
 const sm=await fetch(origin+'/sitemap.xml',{redirect:'manual',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(35000)});assert.equal(sm.status,200);assert.equal(sm.headers.get('x-texasdefined-worker-version'),e.worker);const xml=await sm.text();for(const slug of slugs)assert.ok(xml.includes('<loc>'+root+prefix+slug+'</loc>'));report.sitemap.push({origin,entries:4,hash:hash(xml)});
 for(const slug of slugs)for(const width of widths){
 const page=await newPage(width),errors=[];page.on('pageerror',x=>errors.push(String(x)));page.on('requestfailed',r=>{if(/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push('Asset failure')});page.on('response',r=>{if(r.status()>=400&&/\.(?:js|css)(?:\?|$)/.test(r.url()))errors.push('Asset HTTP '+r.status())});
 try{await visit(page,origin,prefix+slug);await page.locator('#football-current-season tbody tr').first().waitFor({state:'visible',timeout:20000});
 const county=page.locator('main a[href="/county/'+counties[slug]+'"]').first();await county.focus();const focus=await county.evaluate(x=>document.activeElement===x);await page.addScriptTag({content:axe.source});
 const a11y=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
 const d=await page.evaluate(()=>{const n=x=>String(x??'').replace(/\s+/g,' ').trim(),f=document.querySelector('main figure[aria-label*="dated visual timeline of reported 2026 football finals"]');return {main:n(document.querySelector('main')?.innerText),mainCount:document.querySelectorAll('main').length,h1:[...document.querySelectorAll('main h1')].map(x=>x.innerText),title:document.title,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),description:document.querySelector('meta[name=description]')?.content||'',robots:document.querySelector('meta[name=robots]')?.content||'',googlebot:document.querySelector('meta[name=googlebot]')?.content||'',schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>x.textContent).join(''),links:[...document.querySelectorAll('main a[href]')].map(x=>x.getAttribute('href')),scroll:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,viewport:innerWidth,broken:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).length,noAlt:[...document.images].filter(i=>i.getBoundingClientRect().width&&!i.hasAttribute('alt')).length,evidence:[...document.querySelectorAll('main [data-football-outcome-evidence]')].map(el=>({listed:el.getAttribute('data-football-outcome-evidence'),dates:[...el.querySelectorAll('time')].map(t=>t.dateTime),text:n(el.querySelector('p')?.innerText),links:[...el.querySelectorAll('a')].map(a=>({href:a.getAttribute('href'),label:a.getAttribute('aria-label')}))})),coaches:[...document.querySelectorAll('main dt')].filter(el=>el.textContent?.trim().toLowerCase()==='head coach').map(el=>el.nextElementSibling?.textContent?.trim()||''),rows:[...document.querySelectorAll('#football-current-season tbody tr')].map(r=>({date:r.querySelector('time')?.dateTime,opponent:n(r.cells[1]?.innerText),site:n(r.cells[2]?.innerText),status:n(r.cells[3]?.innerText)})),graphic:{present:!!f,title:f?.textContent?.includes('The games behind the record')||false,width:f?.getBoundingClientRect().width||0,labels:[...f?.querySelectorAll('ol > li')||[]].map(x=>x.getAttribute('aria-label')),links:[...f?.querySelectorAll('a[href]')||[]].map(x=>x.href)}};});
 Object.assign(d,{axe:a11y.violations.map(x=>x.id),errors,focus});validateCase(d,slug,width);
 const screenshot=(origin===root?'apex':'direct')+'-'+slug+'-'+width+'.png';await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});const graphicScreenshot=screenshot.replace('.png','-graphic.png');await page.locator('main figure[aria-label*="dated visual timeline of reported 2026 football finals"]').first().screenshot({path:out+'/'+graphicScreenshot,timeout:20000});assert.deepEqual(errors,[]);const contrastFollowup=await reviewContrastNodes(page,a11y);assert.deepEqual(errors,[]);report.cases.push({origin,slug,width,pass:true,contrastFollowup,worker:e.worker,rows:d.rows,graphic:d.graphic,sourceLinks:d.links.filter(x=>expected[slug].links.includes(x)),evidence:d.evidence,exactDescription:d.description,historicalFaq:effective[slug].faq,bodyHash:hash(d.main),canonical:d.canonical[0],axe:d.axe,incomplete:a11y.incomplete.map(x=>({id:x.id,nodes:x.nodes.length})),focus,scroll:d.scroll,coaches:d.coaches,screenshot,graphicScreenshot});save();assert.equal(contrastFollowup.violations,0,'Focused contrast violation on '+slug+' at '+width);
 }finally{await page.close();save();}}
 for(const slug of slugs){const county=counties[slug],page=await newPage(390);try{await visit(page,origin,'/county/'+county);const link=page.locator('main a[href="'+prefix+slug+'"]').first();await link.waitFor({state:'visible',timeout:25000});const screenshot=(origin===root?'apex':'direct')+'-county-'+county+'.png';await page.screenshot({path:out+'/'+screenshot,fullPage:true,timeout:30000});report.countyEdges.push({origin,slug,county,pass:true,worker:e.worker,screenshot});}finally{await page.close();save();}}
 }
 report.closing=await signedProof(e);assert.deepEqual(report.opening,report.closing);validateCoverage(report.cases,report.countyEdges);assert.equal(report.sitemap.length,2);save();
 }catch(error){report.failures.push(String(error).slice(0,500));throw error;}finally{save();await browser?.close();}
}
