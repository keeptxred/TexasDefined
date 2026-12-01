#!/usr/bin/env node
// One-time deterministic, no paid service, exact licensed source only.
// The resulting binary files are committed, never fetched during normal builds.
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
const records=JSON.parse(await fs.readFile("src/lib/austin-reviewed-image-sources.json","utf8"));
const root="public/images/editorial/optimized/austin-v1";
const sha=b=>createHash("sha256").update(b).digest("hex");
const provenance=[];
await fs.mkdir(root,{recursive:true});
for(const r of records){
 const source="https://commons.wikimedia.org/wiki/Special:Redirect/file/"+encodeURIComponent(r.file)+"?width="+r.sourceWidth;
 // The production broker was already verified to deliver these exact licensed photographs.
 const urls=[source,"https://texasdefined.com/media/remote?url="+encodeURIComponent(source)];
 let bytes,deliveredFrom,lastError;
 for(const url of urls)try{
   const response=await fetch(url,{signal:AbortSignal.timeout(35000),headers:{"user-agent":"TexasDefinedImageAssetMaterializer/1.0 (https://texasdefined.com/about)","accept":"image/jpeg,image/png,image/webp,image/*;q=0.8"}});
   if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("HTTP "+response.status);
   let n=0;const chunks=[];for await(const chunk of response.body){n+=chunk.byteLength;if(n>8_000_000)throw Error("Source exceeds byte cap");chunks.push(chunk);}
   const candidate=Buffer.concat(chunks),metadata=await sharp(candidate).metadata();
   if(!metadata.width||metadata.width<r.sourceWidth||!metadata.height||metadata.height<300)throw Error("Source rendition too small");
   bytes=candidate;deliveredFrom=url;break;
 }catch(error){lastError=String(error);}
 if(!bytes)throw Error(r.file+" unavailable: "+lastError);
 const sourceMeta=await sharp(bytes).metadata();
 const assets=[];
 for(const w of r.widths){
   // Portrait historical marker text must remain legible. Its larger full-height
   // derivative is lazy, and still saves bytes versus the 611 KB original.
   const limit=r.kind==="gallery"&&r.slug==="mount-bonnell"&&w===960?420_000:r.kind==="gallery"&&w===768?200_000:w<=768?120_000:240_000;
   let data;
   for(const quality of [78,74,70,66,62,58,54]) {
     data=await sharp(bytes).rotate().resize({width:w,withoutEnlargement:true}).webp({quality,effort:6}).toBuffer();
     if(data.length<=limit)break;
   }
   const m=await sharp(data).metadata();
   if(m.format!=="webp"||m.width!==w||m.height<150||data.length>limit||data.length<5000)throw Error("Invalid derivative "+r.file+" "+w+" "+data.length);
   const path=root+"/"+r.slug+"-"+r.kind+"-"+w+".webp";
   await fs.writeFile(path,data);assets.push({path,width:m.width,height:m.height,bytes:data.length,sha256:sha(data)});
   console.log("PASS "+path+" "+m.width+"x"+m.height+" "+data.length+" bytes (source "+bytes.length+")");
 }
 provenance.push({...r,source,deliveredFrom,sourceWidthActual:sourceMeta.width,sourceHeightActual:sourceMeta.height,sourceBytes:bytes.length,sourceSha256:sha(bytes),assets});
}
await fs.writeFile(root+"/provenance.json",JSON.stringify({version:1,method:"Exact licensed source, resized and encoded as WebP; no crop or subject substitution",records:provenance},null,2)+"\n");
