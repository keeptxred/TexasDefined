import assert from 'node:assert/strict';

export const DRIVER_READER_PATH = '/track-texas-drivers-license';
export const DRIVER_READER_CTA = 'https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card';

export function validateDriverReaderEvidence(evidence, width) {
  assert.equal(evidence.readerCount, 1, 'exactly one visible reader');
  assert.equal(evidence.hydrated, true, 'actual reader must hydrate before acceptance');
  assert.equal(evidence.loading, false, 'loading-only screenshot is not acceptance');
  assert.equal(evidence.quickAnswer, true, 'visible mailing-time quick answer required');
  assert.equal(evidence.cta, true, 'visible official DPS CTA required');
  assert.equal(evidence.support, true, 'visible official customer-service source required');
  assert.equal(evidence.eligibility, true, 'visible separate eligibility source required');
  assert.equal(evidence.privacy, true, 'visible privacy instruction required');
  assert.equal(evidence.mainCount, 1);
  assert.equal(evidence.skipTargetCount, 1);
  assert.equal(evidence.h1Count, 1);
  assert.equal(evidence.privateInputs, 0, 'no identity input fields or forms in the reader');
  assert.equal(evidence.overflow, false);
  assert.equal(evidence.pageErrors.length, 0);
  if (width === 390) assert.ok(evidence.delayedModuleAssets >= 1, 'mobile proof must delay an actual reader module asset');
}
