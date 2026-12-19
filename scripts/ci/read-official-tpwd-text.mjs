import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execCurl = promisify(execFile);
const fallbackCodes = new Set(['connect:ECONNREFUSED','network:ENETUNREACH','network:EHOSTUNREACH']);
const curlExitCategories = new Map([
  [5, 'proxy-dns'], [6, 'dns'], [7, 'connect'], [18, 'partial-transfer'],
  [23, 'local-output'], [28, 'timeout'], [35, 'tls'], [51, 'tls'],
  [52, 'empty-response'], [55, 'send'], [56, 'receive'], [58, 'tls'],
  [59, 'tls'], [60, 'tls'], [77, 'tls'],
]);
function curlFailure(error, signal) {
  if (signal.aborted || error?.name === 'AbortError') return 'deadline';
  if (error?.code === 'ENOENT') return 'missing-curl';
  if (error?.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') return 'output-limit';
  if (Number.isInteger(error?.code) && error.code >= 1 && error.code <= 99)
    return (curlExitCategories.get(error.code) ?? 'other') + '; exit ' + error.code;
  if (error?.killed === true) return 'child-terminated';
  return 'unknown';
}
async function curlOfficial(url, {headers,signal,remainingMs,initialTransport=[]}, run = execCurl) {
  if (signal.aborted || remainingMs < 1) throw new Error('official curl deadline expired');
  const args = ['--disable','--silent','--show-error','--proto','=https','--proto-redir','=https','--max-redirs','0',
    '--max-time',String(remainingMs/1000),'--write-out','\n%{http_code}\t%{redirect_url}'];
  for (const [key,value] of Object.entries(headers ?? {})) args.push('--header',key+': '+value);
  args.push('--url',officialUrl(url).href);
  let stdout;
  try { ({stdout}=await run('curl',args,{signal,timeout:remainingMs,maxBuffer:8*1024*1024,encoding:'utf8'})); }
  catch (error) {
    const safeInitial = [...new Set(initialTransport.filter(code => fallbackCodes.has(code)))].sort();
    throw new Error('official curl transport failed (' + curlFailure(error, signal) + ')' + (safeInitial.length ? '; initial Node ' + safeInitial.join(', ') : ''));
  }
  const split = stdout.lastIndexOf('\n');
  const meta = /^(\d{3})\t([^\r\n]*)$/.exec(stdout.slice(split+1));
  if (split < 0 || !meta || Number(meta[1]) < 100 || Number(meta[1]) > 599) throw new Error('invalid official curl response metadata');
  const status = Number(meta[1]);
  return {status, ok:status>=200 && status<300, headers:new Headers(meta[2]?{location:meta[2]}:{}), text:async()=>stdout.slice(0,split)};
}
const allowedCodes = new Map([
  ['ENOTFOUND','dns'], ['EAI_AGAIN','dns'], ['ENETUNREACH','network'], ['EHOSTUNREACH','network'],
  ['ECONNREFUSED','connect'], ['ECONNRESET','connection'], ['EPIPE','connection'],
  ['ETIMEDOUT','timeout'], ['UND_ERR_CONNECT_TIMEOUT','timeout'], ['UND_ERR_HEADERS_TIMEOUT','timeout'],
  ['UND_ERR_BODY_TIMEOUT','timeout'], ['UND_ERR_SOCKET','connection'],
  ['CERT_HAS_EXPIRED','tls'], ['DEPTH_ZERO_SELF_SIGNED_CERT','tls'], ['SELF_SIGNED_CERT_IN_CHAIN','tls'],
  ['UNABLE_TO_VERIFY_LEAF_SIGNATURE','tls'], ['UNABLE_TO_GET_ISSUER_CERT_LOCALLY','tls'],
  ['ERR_TLS_CERT_ALTNAME_INVALID','tls'], ['ERR_SSL_WRONG_VERSION_NUMBER','tls'],
]);
function causeCodes(error) {
  const queue = [error], seen = new Set(), codes = new Set();
  for (let count = 0; queue.length && count < 16; count++) {
    const item = queue.shift();
    if (!item || typeof item !== 'object' || seen.has(item)) continue;
    seen.add(item);
    if (allowedCodes.has(item.code)) codes.add(item.code);
    if (item.name === 'TimeoutError' || item.name === 'AbortError') codes.add(item.name);
    if (item.cause) queue.push(item.cause);
    if (Array.isArray(item.errors)) queue.push(...item.errors.slice(0, 8));
  }
  return [...codes].sort().map(code => (allowedCodes.get(code) ?? 'timeout') + ':' + code);
}
function officialUrl(value, base) {
  let url;
  try { url = new URL(value, base); } catch { throw new Error('invalid official URL'); }
  if (url.protocol !== 'https:' || url.hostname !== 'tpwd.texas.gov' || url.port || url.username || url.password)
    throw new Error('noncanonical official HTTPS destination rejected');
  return url;
}
export async function readOfficialTpwdText(input, { headers, timeoutMs, request = fetch, fallback = request === fetch ? curlOfficial : undefined, now = Date.now }) {
  let url = officialUrl(input);
  const deadline = now() + timeoutMs;
  let fallbackUsed = false;
  let initialTransport = [];
  const signal = AbortSignal.timeout(timeoutMs);
  const redirects = new Set([301, 302, 303, 307, 308]);
  for (let hop = 0; hop <= 3; hop++) {
    let response;
    try { response = fallbackUsed ? await fallback(url.href, {headers,signal,remainingMs:Math.max(0,deadline-now()),initialTransport}) : await request(url.href, { headers, signal, redirect: 'manual' }); }
    catch (error) {
      const codes = causeCodes(error), remainingMs = deadline - now();
      if (!fallback || fallbackUsed || signal.aborted || remainingMs < 1 || !codes.length || !codes.every(code=>fallbackCodes.has(code)))
        throw new Error('request transport ' + (codes.join(', ') || 'unknown'));
      fallbackUsed = true;
      initialTransport = codes;
      response = await fallback(url.href,{headers,signal,remainingMs,initialTransport});
    }
    if (redirects.has(response.status)) {
      const location = response.headers.get('location');
      await response.body?.cancel();
      if (!location || hop === 3) throw new Error('official redirect missing/exceeds bound');
      url = officialUrl(location, url);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error('HTTP ' + response.status);
    }
    try { return await response.text(); }
    catch (error) { throw new Error('body transport ' + (causeCodes(error).join(', ') || 'unknown')); }
  }
}

export { curlOfficial };
