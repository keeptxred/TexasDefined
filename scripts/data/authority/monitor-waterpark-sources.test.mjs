import { test } from "node:test";
import assert from "node:assert/strict";
import { inventory, rotation, MAX_WEEKLY_SOURCES } from "./monitor-waterpark-sources.mjs";
import { texasWaterParks } from "../../../src/data/texas-water-parks.ts";
import { WATER_PARK_FEATURE_EVIDENCE } from "../../../src/data/texas-water-park-features.ts";

test("full source manifest and exact rotating bounded coverage", () => {
  const rows=inventory(texasWaterParks,WATER_PARK_FEATURE_EVIDENCE);
  assert.ok(rows.length>=275);
  assert.equal(new Set(rows.map(row=>row.url)).size,rows.length);
  const seen=new Set();let cursor=0;
  do {
    const result=rotation(rows,cursor);
    assert.ok(result.selected.length>0&&result.selected.length<=MAX_WEEKLY_SOURCES);
    for (const row of result.selected) { assert.ok(!seen.has(row.url));seen.add(row.url); }
    cursor=result.nextCursor;
  } while(cursor!==0);
  assert.equal(seen.size,rows.length);
  for (const park of texasWaterParks) {
    for (const url of [park.officialUrl,...park.visitorFaqs.map(faq=>faq.sourceUrl),WATER_PARK_FEATURE_EVIDENCE[park.slug]?.source].filter(Boolean))
      assert.ok(rows.find(row=>row.url===url)?.slugs.includes(park.slug));
  }
});
test("shared URLs preserve oldest review and all venue IDs; malformed evidence is rejected",()=>{
  const url="https://example.com/source";
  const park=(slug,reviewedAt)=>({slug,officialUrl:url,reviewedAt,visitorFaqs:[]});
  assert.deepEqual(inventory([park("one","2026-12-28"),park("two","2026-10-17")],{}),[{url,checkedAt:"2026-10-17",slugs:["one","two"]}]);
  assert.throws(()=>inventory([park("one","invalid")],{}));
  assert.throws(()=>rotation([],0));assert.throws(()=>rotation([{url}],-1));
});
