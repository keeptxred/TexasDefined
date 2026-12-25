// Only an evidenced, same-route main-frame document replacement may restart one audit.
const destroyed=/Execution context was destroyed, most likely because of a navigation/;
const absentAxe=/Cannot read properties of undefined \(reading 'run'\)/;
export function canRestartB004Document({attempt,expectedUrl,observedUrl,navigations,row,missingPhotoClaims}){
 if(attempt!==1||observedUrl!==expectedUrl||navigations.length!==1||navigations.some(url=>url!==expectedUrl)||missingPhotoClaims||row.rawViolation||row.errors.length)return false;
 if(!row.rawIncomplete||row.focused.length!==row.rawIncomplete)return false;
 const errors=row.focused.filter(x=>x.status==='RESCAN_ERROR');
 return errors.some(x=>destroyed.test(x.error||''))&&row.focused.every(x=>x.status==='PASS_AFTER_SCROLL'||(x.status==='RESCAN_ERROR'&&(destroyed.test(x.error||'')||absentAxe.test(x.error||''))));
}
export function b004DocumentIssue({expectedUrl,observedUrl,navigations}){
 if(observedUrl!==expectedUrl||navigations.some(url=>url!==expectedUrl))return 'Audit route drifted; no acceptance';
 if(navigations.length)return 'Main-frame document replaced during audit; no acceptance';
 return null;
}
