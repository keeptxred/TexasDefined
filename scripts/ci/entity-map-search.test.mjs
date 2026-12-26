import test from "node:test";
import assert from "node:assert/strict";
import { entityMapSearchQuery as link } from "../../src/lib/entity-map-search.ts";

test("Van Zandt exact identity fallback without invented coordinates",()=>{assert.equal(link({kind:"county",slug:"van-zandt"}),"Van%20Zandt%20County%2C%20Texas");assert.equal(link({kind:"county",slug:"van-zandt",coordinates:null}),"Van%20Zandt%20County%2C%20Texas")});
test("existing coordinate behavior unchanged and preferred",()=>{assert.equal(link({kind:"county",slug:"van-zandt",coordinates:{latitude:32.1,longitude:-95.2}}),"32.1,-95.2");assert.equal(link({kind:"city",slug:"canton",coordinates:{latitude:0,longitude:0}}),"0,0")});
test("no unrelated search fallback",()=>{for(const e of [{kind:"county",slug:"aransas"},{kind:"city",slug:"van-zandt"},{kind:"county",slug:"van-zandt-other"},{kind:"destination",slug:"van-zandt"}])assert.equal(link(e),null)});
