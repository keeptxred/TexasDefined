/** Separate explicit promotion approval from technical production certification. */
export function approvedFootballGooglePromotion(row){
 return row.status==='VERIFIED' && row.actualProductionVerified===true &&
   row.editorialHumanSignoff===true && row.manualAccessibilityAccepted===true &&
   row.schoolPhotoReuseRightsAccepted===true && row.googleIndexPromotionApproved===true;
}
