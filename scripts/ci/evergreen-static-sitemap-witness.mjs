import {createHash} from 'node:crypto';
import {SignedReaderWorkerMismatch} from './reader-postsign-worker.mjs';

export const EVERGREEN_SITEMAP_URL='https://texasdefined.com/sitemap-evergreen.xml';
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=message=>{throw new SignedReaderWorkerMismatch('Static evergreen sitemap identity: '+message);};

// This path is a Vite public-directory asset, not a Worker-rendered HTML
// document. Accept a missing Worker header only when every byte is identical
// to the immutable file in the exact protected source checkout.
export async function verifyStaticEvergreenSitemap(receipt,response,expectedBytes){
 if(!receipt)fail('missing signed source receipt');
 if(response.url!==EVERGREEN_SITEMAP_URL||response.redirected!==false)fail('unexpected URL or redirect');
 if(response.status!==200)fail('HTTP '+response.status);
 const mime=response.headers.get('content-type')||'';
 if(!/^(application|text)\/xml(?:\s*;|$)/i.test(mime))fail('unexpected content type');
 const worker=response.headers.get('x-texasdefined-worker-version');
 if(worker!==null&&worker!==receipt.workerVersion)fail('present Worker mismatch');
 const actual=Buffer.from(await response.arrayBuffer());
 if(!Buffer.isBuffer(expectedBytes)||expectedBytes.length===0||actual.length!==expectedBytes.length||!actual.equals(expectedBytes))fail('exact source bytes mismatch');
 return {xml:actual.toString('utf8'),evidence:{url:response.url,status:response.status,worker,sourceSha:receipt.sourceSha,bytes:actual.length,sha256:sha256(actual),witness:worker===null?'exact-static-source-bytes':'exact-static-source-bytes-and-worker'}};
}
