// 43 exact destination sources, existing daily watchdog triggers once per month.
import assert from "node:assert/strict";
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
  ["https://www.texasairmuseum.org/contact", [/General\s*\(12 thru 54\)\s*\$7\.00/i, /New Year.{0,5}s Eve\/Day/i, /All Group Tours\s*\$4\.00/i]]
];
function sourceEvidence(status,body,markers){
  if(status!==200||!body||body.length>2_000_000||/<title[^>]*>\s*(?:access denied|forbidden|just a moment)/i.test(body))return "SOURCE_UNREACHABLE";
  const visible=body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/\s+/g," ");
  return markers.every(marker=>marker.test(visible))?"SOURCE_MARKERS_PRESENT":"SOURCE_CHANGED_REVIEW_REQUIRED";
}
if(process.argv.includes("--self-test")){
  assert.equal(sourceEvidence(200,"<p>Adults: $14</p>",[/Adults:\s*\$14/]),"SOURCE_MARKERS_PRESENT");
  assert.equal(sourceEvidence(200,"<p>Adults: $15</p>",[/Adults:\s*\$14/]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  assert.equal(sourceEvidence(403,"Adults: $14",[/Adults:\s*\$14/]),"SOURCE_UNREACHABLE");
  assert.equal(sourceEvidence(200,"<title>Access denied</title>Adults: $14",[/Adults:\s*\$14/]),"SOURCE_UNREACHABLE");
  assert.equal(sourceEvidence(200,"<script>Adults: $14</script>",[/Adults:\s*\$14/]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  assert.equal(sourceEvidence(200,"x".repeat(2_000_001),[/x/]),"SOURCE_UNREACHABLE");
  assert.equal(sources.length,43);
  assert.equal(new Set(sources.map(([url])=>url)).size,43);
  assert.equal(sourceEvidence(200,"<p>Admission FREE 10 am &amp; 2 pm Adults: $8</p>",sources[2][1]),"SOURCE_MARKERS_PRESENT");
  assert.equal(sourceEvidence(200,"<p>Admission FREE 10 am &amp; 2 pm Adults: $9</p>",sources[2][1]),"SOURCE_CHANGED_REVIEW_REQUIRED");
  console.log("Ten deterministic source-watch controls passed.");
}else if(new Date().getUTCDate()===1){
  let failed=0;
  for(const [url,markers] of sources){
    try{
      const response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(20_000),headers:{"user-agent":"TexasDefinedHistoricMuseumSourceWatch/1.0"}});
      let body="",size=0;const reader=response.body?.getReader(),decoder=new TextDecoder();
      if(response.status===200&&reader){while(true){const next=await reader.read();if(next.done){body+=decoder.decode();break;}size+=next.value.byteLength;if(size>2_000_000){await reader.cancel();body="";break;}body+=decoder.decode(next.value,{stream:true});}}
      const state=sourceEvidence(response.status,body,markers);
      console.log(JSON.stringify({url,state}));
      if(state!=="SOURCE_MARKERS_PRESENT"){failed++;console.error("::warning title=Historic museum source needs review::"+url+" "+state);}
    }catch(error){failed++;console.error("::warning title=Historic museum source unavailable::"+url+" "+String(error));}
  }
  if(failed)throw Error(failed+" exact source checks require editorial review; no claim, date, or index change was made.");
}else console.log("Historic museum source watch: monthly check not due.");
