/** Match the independently source-pinned Palestine season to the rendered reader.
 * A missing booking CTA is correct only in the explicitly unannounced season.
 */
import assert from 'node:assert/strict';
export const PALESTINE_RAILROAD_URL = 'https://texasstaterailroad.net/the-polar-express/';

export function expectedPalestineSeason(manifest, now = new Date()) {
  assert.equal(manifest?.sourceUrl, PALESTINE_RAILROAD_URL, 'Palestine manifest has wrong official source');
  assert.equal(manifest?.status, 'verified', 'Palestine manifest has unverified status');
  if (manifest.year === 2027) return 'verified2027';
  assert.equal(manifest.year, 2026, 'Palestine manifest has unsupported year');
  assert.equal(manifest.endDate, '2026-12-28', 'Palestine historical final date changed');
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = type => today.find(p => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}` > manifest.endDate ? 'pending' : 'active2026';
}

export function assertPalestineBrowserSeason(d, season) {
  assert.equal(d.essential, true, 'Palestine editorial trip essentials missing');
  assert.equal(d.hasDebug, false, 'Palestine obsolete dashboard visible');
  assert.equal(d.railroadSource, true, 'Palestine exact official railroad link missing');
  if (season === 'pending') {
    assert.equal(d.pendingPanel, true, 'Palestine future calendar pending panel missing');
    assert.equal(d.pendingNotice, true, 'Palestine historical season/future-date warning missing');
    assert.equal(d.pendingSource, true, 'Palestine exact official schedule-announcement link missing');
    assert.equal(d.officialRailroad, false, 'Palestine expired booking CTA still present');
    assert.equal(d.schedule2026, false, 'Palestine expired 2026 booking panel still present');
    assert.equal(d.schedule2027, false, 'Palestine unverified 2027 booking panel present');
    return;
  }
  assert.ok(season === 'active2026' || season === 'verified2027', 'Unknown Palestine season');
  assert.equal(d.officialRailroad, true, 'Palestine active or source-verified booking CTA missing');
  assert.equal(d.bookingSource, true, 'Palestine booking CTA wrong official destination');
  assert.equal(d.pendingPanel, false, 'Palestine verified season incorrectly marked pending');
  assert.equal(d.pendingNotice, false, 'Palestine verified season has stale next-season warning');
  assert.equal(d.schedule2026, season === 'active2026', 'Palestine historical booking panel mismatch');
  assert.equal(d.schedule2027, season === 'verified2027', 'Palestine verified 2027 booking panel mismatch');
}
