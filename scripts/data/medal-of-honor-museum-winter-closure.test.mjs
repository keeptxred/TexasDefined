import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {activeWinterClosure,winterClosureMissing,WINTER_CLOSURE_URL} from "./monitor-medal-of-honor-host-city-museum.mjs";
const raw=readFileSync("src/data/medal-of-honor-host-city-museum.ts","utf8");
const js=raw.replace(/^import type .*$/m,"").replace(": Destination[] ="," =").replace(/ as const/g,"");
const {campusWinterClosure,veteransDayCampusClosure,medalOfHonorHostCityMuseumDestinations:records}=await import("data:text/javascript;base64,"+Buffer.from(js).toString("base64"));
const subject=records[0], start=Date.UTC(2026,11,18,6),end=Date.UTC(2027,0,4,6);
const message="December 18, 2026 through January 3, 2027";
test("active exactly local Dec18 through Jan3, window agrees on monitoring and reader",()=>{for(const [t,on] of [[start-1,false],[start,true],[Date.UTC(2026,11,23),true],[end-1,true],[end,false],[end+1,false]]){assert.equal(campusWinterClosure(t),on);assert.equal(activeWinterClosure(t),on);}});
test("warm already-imported destination no active warning before/after local window; current source specific provenance",()=>{const realNow=Date.now;try{Date.now=()=>start-1;assert.ok(!subject.entryNote.includes(message));assert.ok(!subject.visitorFacts.some(x=>x.sourceUrl===WINTER_CLOSURE_URL));Date.now=()=>start;assert.ok(subject.entryNote.includes(message));assert.ok(subject.entryNote.includes("Do not assume the museum is admitting visitors"));assert.ok(subject.entryNote.includes("does not guarantee a particular reopening date"));let f=subject.visitorFacts.find(x=>x.sourceUrl===WINTER_CLOSURE_URL);assert.equal(f.checkedAt,"2026-12-23");assert.ok(f.detail.includes("Confirm museum-specific access"));Date.now=()=>end;assert.ok(!subject.entryNote.includes(message));assert.ok(!subject.visitorFacts.some(x=>x.sourceUrl===WINTER_CLOSURE_URL));assert.equal(subject.sourceCheckedAt,"2026-11-08");assert.ok(subject.entryNote.includes("Admission is free"));assert.ok(subject.entryNote.includes("Monday–Thursday 8 a.m.–5 p.m."));}finally{Date.now=realNow;}});
const actualShape="<h1>Winter Break - College Closed</h1><p>Dec 18, &rsquo;26 to Jan 3, &rsquo;27</p><p>All campuses will be closed for Winter Break. Enjoy the Holidays!</p>";
test("official dated closure content markers match",()=>assert.deepEqual(winterClosureMissing(actualShape),[]));
for(const [a,b] of [["Dec 18","Dec 19"],["Jan 3","Jan 4"],["All campuses will be closed","Only one campus will be closed"],["Winter Break - College Closed","Winter Break registration"]])test("detect source drift "+b,()=>assert.ok(winterClosureMissing(actualShape.replace(a,b)).length));
test("script/hidden payload not accepted as visible date evidence",()=>assert.ok(winterClosureMissing("<script>"+actualShape+"</script>").length===3));

const veteransStart=Date.UTC(2026,10,11,6),veteransEnd=Date.UTC(2026,10,12,6);
const veteransMarker="IMPORTANT: NCTC lists all campuses CLOSED Wednesday, November 11, 2026";
test("Veterans Day warning expires on a warm loaded module and never overlaps winter break",()=>{const realNow=Date.now;try{for(const [t,on] of [[veteransStart-1,false],[veteransStart,true],[veteransEnd-1,true],[veteransEnd,false],[start,true],[end,false]]){Date.now=()=>t;const expected=t>=veteransStart&&t<veteransEnd;assert.equal(veteransDayCampusClosure(t),expected);assert.equal(subject.entryNote.includes(veteransMarker),expected);assert.equal(subject.visitorFacts.some(x=>x.label==="NCTC campus closure calendar"),expected);assert.equal(subject.entryNote.includes(message),campusWinterClosure(t));}}finally{Date.now=realNow;}});
