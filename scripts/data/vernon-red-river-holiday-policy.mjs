import assert from "node:assert/strict";
export const RR_VISITOR_SOURCE="https://www.rrvmuseum.org/visitor-information";
export function checkRedRiverHolidayPolicy(html){
 const text=String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&rsquo;|&apos;|&#0*39;|&#8217;/gi,"'").replace(/[’‘]/g,"'").replace(/\s+/g," ");
 assert.match(text,/HOLIDAY HOURS\s*:\s*The Red River Valley Museum closes for the following holidays:\s*July 4(?:th)?\s*,\s*Thanksgiving Day\s*,\s*Christmas Eve\s*,\s*Christmas Day\s*,?\s*and New Year'?s Day\b/i,"Official holiday closure policy differs or is missing; review actual visitor source before editing.");
}
