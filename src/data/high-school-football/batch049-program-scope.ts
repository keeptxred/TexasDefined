import { BATCH049_CANDIDATES, BATCH049_RUNTIME, BATCH049_COUNTY_EDGES } from './batch049-county-edges.ts';
import { getBatch049PreparedFootballEditorial, getBatch049FootballEditorial } from './program-editorial-b049.ts';
export const BATCH049_PROGRAM_SCOPES = {
  "texas-wind-waco": {
    "programId": "texas-wind-athletics",
    "location": "home-football-venue",
    "county": "mclennan",
    "association": "TAIAO",
    "division": "Division I",
    "region": "North",
    "source": "https://taiao.org/football/playoffs",
    "finals": [
      [
        "2026-11-14",
        "Lubbock Titans",
        45,
        0
      ],
      [
        "2026-11-20",
        "Austin Royals",
        46,
        54
      ]
    ],
    "slug": "texas-wind-waco",
    "nces": null,
    "acceptanceKind": "PROGRAM_VENUE",
    "format": "6-Man",
    "countySource": "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress?address=1100+E+Lake+Shore+Dr%2C+Waco%2C+TX+76708&benchmark=Public_AR_Current&vintage=Current_Current&format=json"
  },
  "trinity-leadership-cedar-hill": {
    "programId": "uil-trinity-leadership-cedar-hill",
    "location": "secondary-campus",
    "county": "dallas",
    "association": "UIL",
    "division": "3A DII",
    "district": 6,
    "source": "https://realignment.uiltexas.org/alignments/2026/3AD2FB2026.pdf",
    "sharedTeaReportingId": "226801003",
    "slug": "trinity-leadership-cedar-hill",
    "nces": null,
    "acceptanceKind": "SHARED_REPORTING_PHYSICAL_SITE",
    "format": "11-Man",
    "countySource": "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress?address=1231+E+Pleasant+Run+Rd%2C+Cedar+Hill%2C+TX+75104&benchmark=Public_AR_Current&vintage=Current_Current&format=json"
  }
} as const;
export function getBatch049ProgramScope(slug:string) {
 if(slug==='texas-wind-waco'||slug==='trinity-leadership-cedar-hill')return BATCH049_PROGRAM_SCOPES[slug];
 return undefined;
}
export function getBatch049AcceptedFootballEditorial(slug:string) {
 return getBatch049FootballEditorial(slug) ?? (getBatch049ProgramScope(slug)?getBatch049PreparedFootballEditorial(slug):undefined);
}
export function getBatch049ProgramPrivateAlignment(slug:string) {
 if(slug!=='texas-wind-waco')return undefined;
 return {slug,association:'TAIAO' as const,divisionLabel:'Division I (North region)',footballType:'6-Man' as const,seasonLabel:'2026',sourceUrl:'https://taiao.org/football/playoffs',sourceLabel:'TAIAO official 2026 playoff bracket',sourceKind:'official-association' as const,verifiedAt:'2026-12-24'};
}
export const BATCH049_ACCEPTED_COUNTY_EDGES = BATCH049_CANDIDATES.map(row=>{
 const edge=BATCH049_COUNTY_EDGES.find(e=>e.slug===row.slug);
 if(edge)return edge;
 const p=getBatch049ProgramScope(row.slug);
 if(!p||row.nces!==null||!('programId' in row)||row.programId!==p.programId)throw new Error('Exact B049 official program scope required');
 return {slug:row.slug,county:p.county,name:row.name,context:p.acceptanceKind==='PROGRAM_VENUE'?'Official non-campus homeschool program; county of home football venue, not a school campus.':'Official UIL Cedar Hill secondary-campus football program; shared TEA reporting ID, not a separate NCES identity.'};
});
if(BATCH049_RUNTIME.length!==23||BATCH049_ACCEPTED_COUNTY_EDGES.length!==25||new Set(BATCH049_ACCEPTED_COUNTY_EDGES.map(e=>e.slug)).size!==25)throw new Error('Exact B049 accepted reader scope changed');
