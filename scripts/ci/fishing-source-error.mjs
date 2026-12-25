// Preserve failed source checks and their original messages; expose bounded transport causes only.
const codes = new Set(["ENOTFOUND","EAI_AGAIN","ECONNRESET","ECONNREFUSED","ETIMEDOUT","EHOSTUNREACH","ENETUNREACH","UND_ERR_CONNECT_TIMEOUT","UND_ERR_HEADERS_TIMEOUT","UND_ERR_BODY_TIMEOUT","UND_ERR_SOCKET","CERT_HAS_EXPIRED","CERT_NOT_YET_VALID","UNABLE_TO_VERIFY_LEAF_SIGNATURE","UNABLE_TO_GET_ISSUER_CERT_LOCALLY","SELF_SIGNED_CERT_IN_CHAIN","DEPTH_ZERO_SELF_SIGNED_CERT","ERR_TLS_CERT_ALTNAME_INVALID"]);
export function fishingSourceError(error, includeName = false) {
  const original = includeName ? String(error) : String(error?.message ?? error);
  const code = error?.cause?.code ?? error?.code;
  const tag = error?.name === "TimeoutError" ? "TimeoutError" : error?.name === "AbortError" ? "AbortError" : codes.has(code) ? code : error?.name === "TypeError" && error?.message === "fetch failed" ? "unknown_transport" : null;
  return tag ? original + " [transport: " + tag + "]" : original;
}
