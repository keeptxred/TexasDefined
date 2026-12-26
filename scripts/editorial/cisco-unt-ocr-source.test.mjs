import assert from "node:assert/strict";
import {test} from "node:test";
import {UNT_MANIFEST,UNT_CANVAS,UNT_LABEL,UNT_OCR,UNT_ANCHORS,validateCiscoUntManifest,validateCiscoUntOcr,readCiscoUntOcr} from "./cisco-unt-ocr-source.mjs";
const manifest=()=>({"@id":UNT_MANIFEST,label:UNT_LABEL,sequences:[{canvases:[{"@id":UNT_CANVAS,otherContent:[{"@id":UNT_OCR,"@type":"sc:AnnotationList"}]},...Array.from({length:17},(_,i)=>({"@id":"page"+(i+2)}))]}]});
const annotation=()=>({"@id":UNT_OCR,"@type":"sc:AnnotationList",resources:[{on:UNT_CANVAS+"#xywh=0,0,1,1",resource:{chars:UNT_ANCHORS.join(" ")+" "+("Historic newspaper transcription context. ".repeat(35))}}]});
test("exact issue, first canvas and official OCR annotation text resolve",async()=>{
 const seen=[];
 const result=await readCiscoUntOcr(async url=>{seen.push(url);return {ok:true,text:async()=>JSON.stringify(url===UNT_MANIFEST?manifest():annotation())};});
 assert.deepEqual(seen,[UNT_MANIFEST,UNT_OCR]);assert.deepEqual(result.anchors,UNT_ANCHORS);assert.equal(result.annotation,UNT_OCR);assert.match(result.hash,/^[a-f0-9]{64}$/);
});
for(const [name,mutate] of [
 ["wrong manifest",m=>m["@id"]+="bad"],["wrong issue label",m=>m.label="different issue"],
 ["extra sequence",m=>m.sequences.push(m.sequences[0])],["wrong page count",m=>m.sequences[0].canvases.pop()],
 ["wrong first canvas",m=>m.sequences[0].canvases[0]["@id"]="wrong"],
 ["missing declared OCR link",m=>m.sequences[0].canvases[0].otherContent=[]],
 ["ambiguous declared OCR link",m=>m.sequences[0].canvases[0].otherContent.push(m.sequences[0].canvases[0].otherContent[0])]
])test(name,()=>{const m=manifest();mutate(m);assert.throws(()=>validateCiscoUntManifest(m));});
for(const [name,mutate] of [
 ["wrong annotation id",a=>a["@id"]+="bad"],["wrong annotation type",a=>a["@type"]="other"],
 ["missing resources",a=>a.resources=[]],["wrong canvas",a=>a.resources[0].on=UNT_CANVAS.replace("/1/","/2/")],
 ["wrong canvas with appended exact URL",a=>a.resources[0].on="https://example.org/?"+UNT_CANVAS],
 ["missing text",a=>delete a.resources[0].resource.chars],["short source",a=>a.resources[0].resource.chars="short"],
 ["missing required anchor",a=>a.resources[0].resource.chars=a.resources[0].resource.chars.replace("Carmichael","unknown")]
])test(name,()=>{const a=annotation();mutate(a);assert.throws(()=>validateCiscoUntOcr(a));});
test("publisher transport failure does not request alternate/HTML",async()=>{
 const seen=[];await assert.rejects(()=>readCiscoUntOcr(async url=>{seen.push(url);return {ok:false,status:403};}));
 assert.deepEqual(seen,[UNT_MANIFEST]);
});
test("unlinked annotation never requested",async()=>{
 const seen=[];const m=manifest();m.sequences[0].canvases[0].otherContent=[];
 await assert.rejects(()=>readCiscoUntOcr(async url=>{seen.push(url);return {ok:true,text:async()=>JSON.stringify(m)};}));
 assert.deepEqual(seen,[UNT_MANIFEST]);
});
