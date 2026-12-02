#!/usr/bin/env node
// Temporary diagnostic: print only HTML structure around bounded TPWD date metadata.
import { parseTpwdCalendar } from "./sync-tpwd-calendar.mjs";
const response = await fetch("https://tpwd.texas.gov/calendar",{signal:AbortSignal.timeout(25000)});
if(!response.ok)throw Error("TPWD HTML "+response.status);
const html=await response.text();
console.log("source HTML bytes",html.length);
const needles=[
 "/calendar/lockhart/not-my-programs/",
 "/calendar/goose-island/whooper-walk-registration-required",
 "/calendar/davis-mountains/birding-walk-1/",
 "/calendar/brazos-bend/birding-hike_all-26/"
];
for(const needle of needles){
 const index=html.indexOf(needle);
 console.log("TEST_PATH",needle,"index",index);
 if(index<0)continue;
 const pre=html.slice(Math.max(0,index-800),index+280)
   .replace(/>[^<]{100,}</g,">[prose omitted]<")
   .replace(/\s+/g," ").slice(0,1000);
 console.log("HTML_STRUCTURE",pre);
}
const urls=[...html.matchAll(/href\s*=\s*["']([^"']*\/calendar\/[^"']+)["']/gi)].map(m=>m[1]);
const distribution={};
for(const url of urls){const parts=url.split("?")[0].split("/").filter(Boolean);const len=parts.at(0)==="calendar"?parts.length-1:parts.at(2)==="calendar"?parts.length-3:-1;distribution[len]=(distribution[len]||0)+1;}
console.log("CALENDAR_PATH_LENGTHS",JSON.stringify(distribution));
const events=parseTpwdCalendar(html,new Date());
const parks=[...new Set(events.map(e=>e.parkKey))];
console.log("PARSED_CALENDAR_COVERAGE",JSON.stringify({records:events.length,uniqueParks:parks.length,earliest:events[0]?.startDate,latest:events.at(-1)?.startDate,sourceVeventCards:(html.match(/class="vevent event"/g)||[]).length,nestedDated:events.filter(e=>e.officialUrl.split("/").length>8).length}));
