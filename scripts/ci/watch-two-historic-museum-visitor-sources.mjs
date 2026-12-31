// 50 exact source URLs, two per natural UTC day (1–25); unchanged content markers.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
const sources = [
  ["https://galvestonrrmuseum.org/about-us/plan-your-visit/", [/Adults:\s*\$14/i, /Seniors.*?\$10/i, /Ages 3 to 12:\s*\$8/i, /caboose rides.*?\$8/i, /parking.*?\$5/i, /November 1 through January 1/i]],
  ["https://villafinale.org/visit/", [/General adult:\s*\$12/i, /General adult:\s*\$15/i, /3:30\s*p\.?m\.?/i, /gardens.*?free of charge/i]],
  ["https://www.cottonginmuseum.org/", [/Admission\s*FREE/i, /10\s*am\s*&(?:amp;)?\s*2\s*pm/i, /Adults:\s*\$8/i]],
  ["https://southwestdairyfarmers.com/pages/museum", [/OPEN TO THE PUBLIC/i, /Monday-Friday/i, /9:00\s*a\.m/i, /4:00\s*p\.m/i]],
  ["https://www.heardmuseum.org/nature-trails/", [/indoor exhibits are wheelchair and stroller accessible/i, /nature trails are not wheelchair or walker accessible/i]],
  ["https://www.bosquemuseum.org/", [/Thursday\s*-\s*Saturday/i, /10a\s*-\s*5p/i, /Sunday/i]],
  ["https://theojac.org/planyourvisit", [/11:00\s*am\s*-\s*5:00\s*pm/i, /Closed Sundays,\s*Mondays and Major Holidays/i, /Always Free/i]],
  ["https://www.rosenbergrrmuseum.org/", [/Last Admission 45 mins before close/i, /every admission includes a tour/i, /Museum is Closed Monday and Tuesday/i]],
  ["https://squarehousemuseum.weebly.com/", [/9:00-5:00\s*Monday-Saturday/i, /1:00-5:00\s*Sunday/i, /no admission charge/i]],
  ["https://www.pearcemuseum.com/visit/", [/Monday\s*-\s*Friday/i, /10:00\s*am\s*-\s*4:00\s*pm/i, /Saturday/i, /12:00\s*pm\s*-\s*4:00\s*pm/i]],
  ["https://www.visitnbtx.com/directory/new-braunfels-railroad-museum", [/New Braunfels Railroad Museum/i, /302\s*W\s*San Antonio/i, /1907/i]],
  ["https://chisholmtrailmuseum.org/", [/Adults.{0,30}\$8/i, /Children.{0,40}\$4/i, /4:30/i]],
  ["https://www.museumofthecoastalbend.org/contact-us", [/pay-what-you-want/i, /10\s*am to 4\s*pm/i, /Free visitor parking/i]],
  ["https://www.samhoustonmemorialmuseum.com/visit/", [/Adults:\s*\$6/i, /grounds for free/i, /Wheelchair accessible entrances/i]],
  ["https://www.museumofwesternart.com/plan-your-visit", [/Adults\s*&(?:amp;)?\s*Seniors\s*-\s*\$7/i, /Parking is always free/i, /10 am - 4 pm/i]],
  ["https://tylermuseum.org/visit/hours-directions/", [/\$5 for adults/i, /\$3 for seniors/i, /Tuesday-Saturday/i]],
  ["https://www.hillcollege.edu/Museum/THM-Contact.html", [/4:30\s*p\.m\./i, /Historical Research Center hours by appointment/i]],
  ["https://www.rockportartcenter.com/contact", [/FREE ADMISSION/i, /Closed Monday/i, /Tuesday\s*-\s*Saturday/i]],
  ["https://www.myhahm.org/contact-harlingen-museum", [/admission is free/i, /two weeks/i, /10 AM/i]],
  ["https://laredocenterforthearts.org/Contact", [/500 San Agustin Ave/i, /Saturday/i]],
  ["https://www.fannincountymuseum.org/", [/Adults:.{0,20}\$4/i, /Seniors:.{0,20}\$3/i, /Youth to 17 years:\s*Free/i]],
  ["https://www.brazoriacountytx.gov/departments/museum/contact_us.php", [/100 E\.\s*Cedar/i, /979-864-1208/i]],
  ["https://matagordacounty-museum.org/About-us/", [/ADULTS\s*-\s*\$5/i, /SENIORS\s*\(50\+\)\s*-\s*\$4/i, /WEDNESDAY\s*-\s*1PM\s*-\s*4PM/i]],
  ["https://harrisoncountymuseum.org/visit-us", [/Winter Break/i, /First Tuesday in January/i, /Admission is by donation/i, /110 East Houston/i]],
  ["https://smithcountyhistoricalsociety.org/museum-store/", [/Saturday.{0,30}Call Ahead/i, /Archives.{0,30}By Appointment Only/i]],
  ["https://freestonecomuseum.com/", [/Wed,\s*Fri,\s*Sat/i, /appointment for genealogical research/i]],
  ["https://www.polkcountymemorialmuseum.com/contact-us/", [/Free Admission/i, /Guided Tours by Appointment/i, /2nd\s*&(?:amp;)?\s*4th Saturdays/i]],
  ["https://www.nactx.us/695/Nacogdoches-Railroad-Depot", [/Sunday\s*1:00\s*pm\s*-\s*4:00\s*pm/i, /Tours are FREE/i, /Closed major holidays/i]],
  ["https://hopkinsmuseum.org/", [/Hopkins County Museum/i, /Tue-Sat\s*10:00\s*-\s*2:00/i]],
  ["https://www.tylerparksandrec.com/Facilities/Tyler-Rose-Complex/Tyler-Rose-Garden", [/\$3\.50\s*\/\s*person/i, /9 a\.m\. - 4 p\.m\./i, /Closed on Sunday &(?:amp;)? Monday until March/i]],
  ["https://www.tylerparksandrec.com/Facilities/Tyler-Rose-Complex/Rose-Garden-Center", [/9 a\.m\. - 4:30 p\.m\./i, /Closed until Mid-March/i]],
  ["https://wfma.msutexas.edu/visit/", [/Admission is free/i, /Suggested donation is \$5/i, /1:00PM - 5:00PM/i]],
  ["https://heritagehouseoforangecounty.com/visit/", [/Tuesday through Thursday/i, /Tours are donation only/i, /Adults.{0,60}\$5\.00/i]],
  ["https://theshermanmuseum.org/visit-us/", [/Parking is available on site free of charge/i, /elevator.*rear of the building/i]],
  ["https://theshermanmuseum.org/tickets/regular-admission/", [/Adults\s*5\.00 USD/i, /Senior Adults\s*3\.00 USD/i, /Students\s*2\.00 USD/i]],
  ["https://www.bamtexas.org/visit", [/Admission is always free/i, /New Year.{0,5}s Eve/i, /dawn until dusk/i]],
  ["https://www.frontiertimesmuseum.org/", [/Adults \$10/i, /Seniors \$8/i, /Under 6 Free/i]],
  ["https://rockwallcountymuseum.com/visit/", [/ADMISSION IS FREE/i, /Last tour is at 2:30/i, /Groups over 10/i]],
  ["https://rockwallcountymuseum.com/planvisit/", [/Tenant Cabin is not ADA accessible/i, /back parking lot/i, /six or more people/i]],
  ["https://www.noelartmuseum.org/plan-your-visit", [/Admission to the Museum is always free/i, /THURSDAY 10 AM - 8 PM/i, /raised beds/i]],
  ["https://www.highskywing.org/?p=3699", [/OPEN Saturday 10 A\.M to 3 P\.M/i, /Free Admission and Parking/i, /432-254-6182/i]],
  ["https://fortworthaviationmuseum.com/tickets/", [/Door Prices/i, /Adults\s*\$10/i, /Online Prices/i, /Adults\s*\$9/i]],
  ["https://www.texasairmuseum.org/contact", [/General\s*\(12 thru 54\)\s*\$7\.00/i, /New Year.{0,5}s Eve\/Day/i, /All Group Tours\s*\$4\.00/i]],
  ["https://www.childresscountymusem.com/", [/Open Wednesday-Saturday 9am-5pm/i, /3rd Saturday/i]],
  ["https://pittsburgtexasmuseum.org/about-us/", [/Adults:\s*\$10/i, /Reservation required for a guided tour/i, /last guided tour is at 2:30 PM/i]],
  ["https://pittsburgtexasmuseum.org/contact-us/", [/946-9041/i, /acquire tickets at the Depot Museum/i]],
  ["https://calhouncountymuseum.org/visit/", [/Tuesday\s*&(?:amp;)?\s*Wednesday.{0,25}10:30 to 4:30/i, /Saturday.{0,25}10:00 to 3:00/i, /library is open to anyone by appointment/i]],
  ["https://www.burlesoncountytx.gov/page/gov.bchc", [/First Floor of the County Courthouse/i, /Friday from 1:30/i, /by appointment/i]],
  ["https://www.fortcroghan.com/about", [/second weekend in April/i, /second weekend of October/i, /uneven ground/i, /free to all/i]],
  ["https://www.browncountymuseum.org/contact-us", [/Thursday/i, /Saturday/i, /10:00 am\s*[–-]\s*4:00 pm/i]]
];
function sourceEvidence(status,body,markers){
  if(status!==200||!body||body.length>2_000_000||/<title[^>]*>\s*(?:access denied|forbidden|just a moment)/i.test(body))return "SOURCE_UNREACHABLE";
  const visible=body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/\s+/g," ");
  return markers.every(marker=>marker.test(visible))?"SOURCE_MARKERS_PRESENT":"SOURCE_CHANGED_REVIEW_REQUIRED";
}

const DAILY_BUDGET = 2, SOURCE_TIMEOUT_MS = 20_000, LAST_SOURCE_DAY = 25, FIRST_ROTATION_MONTH = "2027-01";
function dateKey(date){return date.toISOString().slice(0,10);}
function monthDate(date,day,monthOffset=0){return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth()+monthOffset,day));}
function sourcePlan(date){
  const day=date.getUTCDate();
  if(sources.length!==50||new Set(sources.map(([url])=>url)).size!==50)throw Error("Exact 50 unique source inventory required");
  const list=day<=LAST_SOURCE_DAY?sources.slice((day-1)*DAILY_BUDGET,day*DAILY_BUDGET):[];
  if(list.length>DAILY_BUDGET)throw Error("Daily source budget exceeded");
  return list;
}
function expectedCoverage(date){
  const day=date.getUTCDate();
  // Audit current elapsed days and the entire preceding month unless its exact completion receipt already exists.
  const current=Array.from({length:Math.min(day-1,LAST_SOURCE_DAY)},(_,i)=>dateKey(monthDate(date,i+1)));
  const previous=Array.from({length:LAST_SOURCE_DAY},(_,i)=>dateKey(monthDate(date,i+1,-1)));
  return [...previous,...current].filter(day=>day.slice(0,7)>=FIRST_ROTATION_MONTH);
}
const receiptName=(day,kind)=>"historic-museum-watch-v1-"+day+"-"+kind;
function receiptStatus(artifacts,expected){
  if(!Array.isArray(artifacts))throw Error("Invalid receipt metadata");
  const matching=artifacts.filter(a=>a?.name===expected);
  if(matching.length!==artifacts.length)throw Error("Unexpected receipt metadata name");
  if(matching.length>1)throw Error("Duplicate receipt metadata: "+expected);
  if(matching.length===0)return "MISSING";
  const item=matching[0];
  if(item.expired!==false||!Number.isSafeInteger(item.id)||item.id<=0||!Number.isSafeInteger(item.size_in_bytes)||item.size_in_bytes<=0||item.workflow_run?.head_branch!=="main"||!Number.isSafeInteger(item.workflow_run?.id))return "INVALID";
  const receiptDate=expected.match(/^historic-museum-watch-v1-(\d{4}-\d{2}(?:-\d{2})?)-/);if(!receiptDate||typeof item.created_at!=="string"||!item.created_at.startsWith(receiptDate[1]))return "INVALID";
  return "PRESENT";
}
async function inspectCoverage(date,lookup){
  const gaps=[];
  let days=expectedCoverage(date);
  const previousMonth=dateKey(monthDate(date,1,-1)).slice(0,7);
  try{
    if(previousMonth>=FIRST_ROTATION_MONTH){
    const monthly=receiptName(previousMonth,"month-pass");
    if(receiptStatus(await lookup(monthly),monthly)==="PRESENT")days=days.filter(day=>!day.startsWith(previousMonth));
    }
  }catch(error){gaps.push({day:previousMonth,state:"MONTH_RECEIPT_LOOKUP_FAILED",error:String(error)});}
  for(const day of days){
    try{
      const expected=receiptName(day,"pass");
      const state=receiptStatus(await lookup(expected),expected);
      if(state!=="PRESENT")gaps.push({day,state:"DAY_PASS_RECEIPT_"+state,urls:sourcePlan(new Date(day+"T12:37:00Z")).map(([url])=>url)});
    }catch(error){gaps.push({day,state:"DAY_RECEIPT_LOOKUP_FAILED",urls:sourcePlan(new Date(day+"T12:37:00Z")).map(([url])=>url),error:String(error)});}
  }
  return gaps;
}
async function inspectSource(url,markers,fetcher=fetch){
  try{
    const response=await fetcher(url,{redirect:"manual",signal:AbortSignal.timeout(SOURCE_TIMEOUT_MS),headers:{"user-agent":"TexasDefinedHistoricMuseumSourceWatch/1.0"}});
    let body="",size=0;const reader=response.body?.getReader(),decoder=new TextDecoder();
    if(response.status===200&&reader){while(true){const next=await reader.read();if(next.done){body+=decoder.decode();break;}size+=next.value.byteLength;if(size>2_000_000){await reader.cancel();body="";break;}body+=decoder.decode(next.value,{stream:true});}}
    return {url,state:sourceEvidence(response.status,body,markers)};
  }catch(error){return {url,state:"SOURCE_UNREACHABLE",error:String(error)};}
}
async function runSourcePlan(date,fetcher=fetch){
  const results=[];
  for(const [url,markers] of sourcePlan(date))results.push(await inspectSource(url,markers,fetcher));
  return results;
}
function naturalOpportunity(env){
  return env.GITHUB_EVENT_NAME==="schedule"&&env.GITHUB_RUN_ATTEMPT==="1";
}
function requireReservation(date,artifacts){
  const name=receiptName(dateKey(date),"attempt");
  return receiptStatus(artifacts,name)==="MISSING";
}
function output(name,value){writeFileSync(process.env.GITHUB_OUTPUT,name+"="+value+"\n",{flag:"a"});}
function writeReceipt(file,data){mkdirSync(".artifacts",{recursive:true});writeFileSync(".artifacts/"+file,JSON.stringify(data,null,2)+"\n");}
async function githubLookup(name){
  if(!process.env.GITHUB_TOKEN||!process.env.GITHUB_REPOSITORY)throw Error("Read-only GitHub receipt context missing");
  const endpoint=new URL(process.env.GITHUB_API_URL+"/repos/"+process.env.GITHUB_REPOSITORY+"/actions/artifacts");
  endpoint.searchParams.set("name",name);endpoint.searchParams.set("per_page","2");
  const response=await fetch(endpoint,{headers:{authorization:"Bearer "+process.env.GITHUB_TOKEN,accept:"application/vnd.github+json","x-github-api-version":"2022-11-28"},signal:AbortSignal.timeout(4_000)});
  if(!response.ok)throw Error("Receipt metadata HTTP "+response.status);
  const data=await response.json();
  if(!Number.isSafeInteger(data.total_count)||!Array.isArray(data.artifacts)||data.total_count!==data.artifacts.length||data.total_count>1)throw Error("Incomplete or duplicate receipt metadata");
  return data.artifacts;
}

async function preflight(){
  if(!naturalOpportunity(process.env)){output("due","false");return;}
  const date=new Date(),day=dateKey(date);
  output("day",day);
  const gaps=await inspectCoverage(date,githubLookup);
  writeReceipt("museum-source-coverage.json",{day,gaps,expectedDays:expectedCoverage(date),scope:"GitHub receipt metadata only"});
  output("coverage",gaps.length?"failed":"passed");
  for(const gap of gaps)console.error("::warning title=Historic museum scheduled source receipt missing or invalid::"+JSON.stringify(gap));
  if(day.slice(0,7)<FIRST_ROTATION_MONTH){output("due","false");return;}
  if(date.getUTCDate()>LAST_SOURCE_DAY&&!gaps.some(g=>g.day.startsWith(day.slice(0,7)))){
    const month=day.slice(0,7), name=receiptName(month,"month-pass");
    const state=receiptStatus(await githubLookup(name),name);
    if(state==="MISSING"){
      writeReceipt("museum-source-month.json",{month,days:expectedCoverage(date).filter(d=>d.startsWith(month)),checks:50});
      output("month",month);
    }else if(state!=="PRESENT")throw Error("Current month completion receipt invalid");
  }
  if(sourcePlan(date).length===0){output("due","false");return;}
  const attempt=receiptName(day,"attempt");
  if(!requireReservation(date,await githubLookup(attempt)))throw Error("Prior same-day attempt reservation exists; no duplicate source requests or automatic replay.");
  writeReceipt("museum-source-attempt.json",{day,urls:sourcePlan(date).map(([url])=>url),runId:process.env.GITHUB_RUN_ID,attempt:1});
  output("due","true");
}
async function execute(){
  if(!naturalOpportunity(process.env))throw Error("Only the natural daily first attempt may read official sources.");
  const date=new Date(process.env.WATCH_DATE+"T12:37:00Z");
  if(dateKey(date)!==process.env.WATCH_DATE||dateKey(new Date())!==process.env.WATCH_DATE)throw Error("UTC day changed; no catch-up/replay.");
  if(dateKey(date).slice(0,7)<FIRST_ROTATION_MONTH||sourcePlan(date).length!==DAILY_BUDGET)throw Error("No scheduled source pair on this UTC day");
  const name=receiptName(dateKey(date),"attempt");
  let artifacts=[];
  for(let i=0;i<3;i++){
    artifacts=await githubLookup(name);
    if(artifacts.length||i===2)break;
    await new Promise(resolve=>setTimeout(resolve,1000));
  }
  if(receiptStatus(artifacts,name)!=="PRESENT"||String(artifacts[0].workflow_run?.id)!==process.env.GITHUB_RUN_ID)throw Error("Current run reservation not proven; no official source requests.");
  const results=await runSourcePlan(date);
  const failed=results.filter(x=>x.state!=="SOURCE_MARKERS_PRESENT");
  writeReceipt("museum-source-result.json",{day:dateKey(date),runId:process.env.GITHUB_RUN_ID,results,passed:failed.length===0});
  output("kind",failed.length?"fail":"pass");
  for(const result of results)console.log(JSON.stringify(result));
  if(failed.length){
    for(const result of failed)console.error("::warning title=Historic museum source needs review::"+JSON.stringify(result));
    throw Error(failed.length+" exact checks require editorial review; no claim, date, or index change was made.");
  }
}
if(process.argv.includes("--self-test")){
  assert.equal(sourceEvidence(200,"<p>Adults: $14</p>",[/Adults:\s*\$14/]),"SOURCE_MARKERS_PRESENT");
  assert.equal(sourceEvidence(200,"<p>Adults: $15</p>",[/Adults:\s*\$14/]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  assert.equal(sourceEvidence(403,"Adults: $14",[/Adults:\s*\$14/]),"SOURCE_UNREACHABLE");
  assert.equal(sourceEvidence(200,"<title>Access denied</title>Adults: $14",[/Adults:\s*\$14/]),"SOURCE_UNREACHABLE");
  assert.equal(sourceEvidence(200,"<script>Adults: $14</script>",[/Adults:\s*\$14/]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  assert.equal(sourceEvidence(200,"x".repeat(2_000_001),[/x/]),"SOURCE_UNREACHABLE");
  assert.equal(sources.length,50);
  assert.equal(new Set(sources.map(([url])=>url)).size,50);
  assert.equal(sourceEvidence(200,"<p>Admission FREE 10 am &amp; 2 pm Adults: $8</p>",sources[2][1]),"SOURCE_MARKERS_PRESENT");
  assert.equal(sourceEvidence(200,"<p>Admission FREE 10 am &amp; 2 pm Adults: $9</p>",sources[2][1]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  console.log("Ten deterministic source-watch controls passed.");

  for(const year of [2027,2028,2100])for(let month=0;month<12;month++){
    const max=new Date(Date.UTC(year,month+1,0)).getUTCDate();
    const all=Array.from({length:max},(_,i)=>sourcePlan(new Date(Date.UTC(year,month,i+1))).map(([url])=>url)).flat();
    assert.equal(all.length,50);assert.equal(new Set(all).size,50);
    for(let d=1;d<=max;d++)assert.equal(sourcePlan(new Date(Date.UTC(year,month,d))).length,d<=25?2:0);
  }
  assert.deepEqual(expectedCoverage(new Date("2027-01-01T12:37:00Z")),[]); // No invented pre-rotation December gap.
  assert.deepEqual(expectedCoverage(new Date("2027-02-01T12:37:00Z")),Array.from({length:25},(_,i)=>"2027-01-"+String(i+1).padStart(2,"0")));
  assert.equal(expectedCoverage(new Date("2027-02-03T12:37:00Z")).length,27);
  assert.equal(expectedCoverage(new Date("2028-02-29T12:37:00Z")).length,50);
  assert.equal(expectedCoverage(new Date("2027-03-01T12:37:00Z"))[24],"2027-02-25");
  const date=new Date("2027-01-26T12:37:00Z"),name=receiptName("2027-01-01","pass");
  const mockReceipt=(name,id=1,expired=false)=>({name,id,expired,size_in_bytes:100,workflow_run:{head_branch:"main",id:99},created_at:name.match(/^historic-museum-watch-v1-(\d{4}-\d{2}(?:-\d{2})?)-/)[1].padEnd(10,"-01")+"T12:37:00Z"});
  assert.equal(receiptStatus([],name),"MISSING");
  assert.equal(receiptStatus([mockReceipt(name)],name),"PRESENT");
  assert.equal(receiptStatus([mockReceipt(name,1,true)],name),"INVALID");
  assert.throws(()=>receiptStatus([mockReceipt(name),mockReceipt(name,2)],name),/Duplicate/);
  const gaps=await inspectCoverage(date,async n=>n.includes("01-01")?[]:n.includes("01-02")?[mockReceipt(n,1,true)]:n.includes("01-03")?Promise.reject(new Error("transport")):[mockReceipt(n)]);
  assert.deepEqual(gaps.map(x=>x.state),["DAY_PASS_RECEIPT_MISSING","DAY_PASS_RECEIPT_INVALID","DAY_RECEIPT_LOOKUP_FAILED"]);
  assert.equal(gaps.every(g=>g.urls?.length===2),true);
  let metadataCalls=0;
  const priorMissing=await inspectCoverage(new Date("2027-02-26T12:37:00Z"),async n=>{metadataCalls++;return n.endsWith("month-pass")||n.includes("2027-01-25")?[]:[mockReceipt(n)];});
  assert.equal(metadataCalls,51);assert.deepEqual(priorMissing.map(g=>g.day),["2027-01-25"]);
  assert.equal(receiptStatus([{...mockReceipt(name),workflow_run:{head_branch:"other",id:99}}],name),"INVALID");
  assert.equal(receiptStatus([{...mockReceipt(name),created_at:"2027-01-02T12:00:00Z"}],name),"INVALID");
  assert.throws(()=>receiptStatus([{...mockReceipt(name),name:"other"}],name),/Unexpected/);
  assert.equal(naturalOpportunity({GITHUB_EVENT_NAME:"schedule",GITHUB_RUN_ATTEMPT:"1"}),true);
  assert.equal(naturalOpportunity({GITHUB_EVENT_NAME:"schedule",GITHUB_RUN_ATTEMPT:"2"}),false);
  assert.equal(naturalOpportunity({GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_RUN_ATTEMPT:"1"}),false);
  assert.equal(requireReservation(date,[]),true);
  assert.equal(requireReservation(date,[mockReceipt(receiptName(dateKey(date),"attempt"))]),false);
  let calls=0;
  const failed=await runSourcePlan(new Date("2027-01-01T12:37:00Z"),async()=>{calls++;throw Error("transport");});
  assert.equal(calls,2);assert.deepEqual(failed.map(x=>x.state),["SOURCE_UNREACHABLE","SOURCE_UNREACHABLE"]);
  await runSourcePlan(date,async()=>{calls++;throw Error("unexpected");});assert.equal(calls,2);
  assert.equal((await inspectSource("https://example.com",[/Adults: \$14/],async()=>new Response("<p>Adults: $14</p>",{status:200}))).state,"SOURCE_MARKERS_PRESENT");
  assert.equal((await inspectSource("https://example.com",[/Adults: \$14/],async()=>new Response("<p>Adults: $15</p>",{status:200}))).state,"SOURCE_CHANGED_REVIEW_REQUIRED");
  assert.equal((await inspectSource("https://example.com",[/Adults: \$14/],async()=>new Response("Denied",{status:403}))).state,"SOURCE_UNREACHABLE");
  console.log("Calendar, daily budget, dedup, skip, missing-day and transport controls passed.");

}else if(process.argv.includes("--preflight"))await preflight();
else if(process.argv.includes("--execute"))await execute();
else throw Error("Explicit natural-watch phase required; no automatic replay.");
