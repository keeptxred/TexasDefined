import {pathToFileURL} from 'node:url';
export const sculptureUrl='https://www.budaedc.com/wiener-dog-statue/';
export const downtownUrl='https://www.budaedc.com/dine-and-shop-on-main-street/';
const name='Beaūty';
function visible(html){
 return html.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
  .replace(/&#(?:0*363|x0*16b);|&umacr;/gi,'ū')
  .replace(/&#(?:0*8217|x0*2019);|&rsquo;/gi,'’')
  .replace(/&#(?:0*8211|x0*2013);|&ndash;/gi,'–')
  .replace(/&nbsp;|&#160;/gi,' ').replace(/<[^>]*>/g,' ').normalize('NFC').replace(/\s+/g,' ').trim();
}
export function requireCorroboratedName(sculpture,downtown){
 const primary=visible(sculpture), secondary=visible(downtown);
 if(!/\bCome See Beaūty\b/u.test(primary)||!/wiener dog/i.test(primary)||!/Buda City Park/i.test(primary)||
   !/\bBeaūty\b[^.!?]{0,150}wiener dog sculpture[^.!?]{0,70}\bBuda City Park\b/iu.test(secondary)){
  throw Error('Official Beaūty name, sculpture or location no longer corroborated by both Buda EDC pages. Inspect existing issue #7316; no automatic editorial change.');
 }
 return name;
}
async function get(url){
 const response=await fetch(url,{redirect:'error',headers:{'User-Agent':'TexasDefined-OfficialSourceMonitor/1.0'},signal:AbortSignal.timeout(25000)});
 if(!response.ok||!/^text\/html\b/i.test(response.headers.get('content-type')||''))throw Error('Buda EDC source unavailable or unexpected response: '+url+' HTTP '+response.status);
 return await response.text();
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const pages=await Promise.all([get(sculptureUrl),get(downtownUrl)]);
 console.log(JSON.stringify({sources:[sculptureUrl,downtownUrl],name:requireCorroboratedName(...pages),observedAt:new Date().toISOString()}));
}
