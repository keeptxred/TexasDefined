import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B053_EXPECTED_TITLES=Object.freeze({"wolfe-city":"Wolfe City Wolves Football: Schedule & School Guide | Texas Defined","wolfforth-frenship":"Frenship Tigers Football: Schedule & School Guide | Texas Defined","woodsboro":"Woodsboro Eagles Football: Schedule & School Guide | Texas Defined","woodson":"Woodson Cowboys Football: Schedule & School Guide | Texas Defined","woodville":"Woodville Eagles Football: Schedule & School Guide | Texas Defined","wortham":"Wortham Bulldogs Football: Schedule & School Guide | Texas Defined","wylie":"Wylie Pirates Football: Schedule & School Guide | Texas Defined","wylie-east":"Wylie East Raiders Football: Schedule & School Guide | Texas Defined","yoakum":"Yoakum Bulldogs Football: Schedule & School Guide | Texas Defined","yorktown":"Yorktown Wildcats Football: Schedule & School Guide | Texas Defined","zapata":"Zapata Hawks Football: Schedule & School Guide | Texas Defined","zephyr":"Zephyr Bulldogs Football: Schedule & School Guide | Texas Defined"});
const publisher=' | Texas Defined';
export function batch053ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch053 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch053SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch053 search/social title');
}
