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
export async function readOfficialTpwdText(input, { headers, timeoutMs, request = fetch }) {
  let url = officialUrl(input);
  const signal = AbortSignal.timeout(timeoutMs);
  const redirects = new Set([301, 302, 303, 307, 308]);
  for (let hop = 0; hop <= 3; hop++) {
    let response;
    try { response = await request(url.href, { headers, signal, redirect: 'manual' }); }
    catch (error) { throw new Error('request transport ' + (causeCodes(error).join(', ') || 'unknown')); }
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
