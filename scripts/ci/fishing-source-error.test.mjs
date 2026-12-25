import assert from "node:assert/strict";
import { test } from "node:test";
import { fishingSourceError } from "./fishing-source-error.mjs";
test("source failures expose bounded transport categories but preserve original error wording",()=>{
  for (const code of ["ENOTFOUND","EAI_AGAIN","ECONNRESET","UND_ERR_CONNECT_TIMEOUT","CERT_HAS_EXPIRED"]) {
    const error=new TypeError("fetch failed",{cause:Object.assign(new Error("private detail"),{code})});
    assert.equal(fishingSourceError(error),"fetch failed [transport: "+code+"]");
    assert.equal(fishingSourceError(error,true),"TypeError: fetch failed [transport: "+code+"]");
  }
  assert.equal(fishingSourceError(new DOMException("timed out","TimeoutError")),"timed out [transport: TimeoutError]");
  assert.equal(fishingSourceError(new DOMException("aborted","AbortError")),"aborted [transport: AbortError]");
  assert.equal(fishingSourceError(new TypeError("fetch failed",{cause:{code:"private untrusted code"}})),"fetch failed [transport: unknown_transport]");
  assert.equal(fishingSourceError(new Error("HTTP 403")),"HTTP 403");
  assert.equal(fishingSourceError(new Error("Source passage no longer matched")),"Source passage no longer matched");
  assert.equal(fishingSourceError(new Error("HTTP 429"),true),"Error: HTTP 429");
});
