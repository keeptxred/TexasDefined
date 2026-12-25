// One-time exact recovery for the rejected B052 numeric report identity.
export const EXACT_PARENT='d6e14deb73adb6fe53fbed951c8f27d9d0277951';
export const EXPECTED_PENDING='f4a6485dc5234a0cd1c2dd006d52206d70f775ee';
export const OLD_VERIFIER='cdbbb7670af06ecf003db1aa7f8e595a5d55ec76';
export const NEW_VERIFIER='9d0236dd65dd5671c6b036f432a20c72f2caacce';
export const REPORT_SCOPE='13f4807c49f296450ec7474601f283a9a7dfa7af';
const paths=[[".github/workflows/verify-football-b052-production.yml","modified"],["scripts/ci/football-b052-report-recovery-trigger.mjs","added"],["scripts/ci/football-b052-report-scope.mjs","added"],["scripts/ci/football-b052-report-scope.test.mjs","added"],["scripts/ci/verify-football-b052-production.mjs","modified"]];
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
export function isExactBatch052ReportRecovery(x){
 if(!x||x.parent!==EXACT_PARENT||!sha(x.source)||x.source===x.parent||x.former!==EXPECTED_PENDING||x.current!==EXPECTED_PENDING||x.oldVerifier!==OLD_VERIFIER||x.newVerifier!==NEW_VERIFIER||x.reportScope!==REPORT_SCOPE||!Array.isArray(x.files)||x.files.length!==paths.length)return false;
 const c=x.compare;if(!c||c.base!==x.parent||c.mergeBase!==x.parent||c.aheadBy!==1||c.behindBy!==0||c.status!=='ahead'||c.head!==x.source)return false;
 const files=x.files.map(f=>[f.filename,f.status]).sort((a,b)=>a[0].localeCompare(b[0]));return JSON.stringify(files)===JSON.stringify(paths);
}
