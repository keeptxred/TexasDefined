// Bounded, no-extra-service compatibility window for previously emitted
// content-hashed client JS/CSS. Wrangler scans dist/client AFTER this step,
// so the next Worker version includes selected previously healthy old URLs.
// Source bytes are fetched from the still-active public Worker BEFORE replace.
// Only a tiny JSON manifest is carried in existing GitHub Actions artifacts.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INCIDENT_OMITTED_PROOFS } from './incident-omitted-hashed-assets-20261102.mjs';

const SNAPSHOT = '.artifacts/asset-handoff-snapshot.json';
const REPORT = '.artifacts/retained-critical-assets-report.json';
const ASSET_FOLDER = 'dist/client/assets';
const SOURCE_ORIGIN = 'https://texasdefined.com';
// Incident recovery retains immutable JS/CSS from active and prior browser versions.
// Nov 4 production run 41750349729 verified 424 old-only assets (24,460,827 bytes)
// and then reached another 1,825,890-byte, SHA-matched main chunk: 26,286,717
// bytes exceeded the prior 24 MiB budget even though all files were legitimate.
// The snapshot contains 439 eligible old paths and frequent safe deployments can
// add versions before the fixed 72-hour expiry. The previous 448-file/24 MiB
// capacity was therefore below real verified demand, not a security invariant.
// Observed production run 42065924607 preserved 768 verified original files
// (43,317,120 bytes) but omitted exactly 50 additional healthy old-only hashes
// solely because of the FILE COUNT cap; the separate 48 MiB byte cap was not hit.
// Nov 5 run 42085396054 actually recovered 884 original-byte, SHA-verified
// old-only files (48,574,753 bytes); the next healthy main chunk (1,824,174
// bytes) would make 50,398,927 bytes, just 67,279 bytes over 48 MiB.
// This is OUR conservative compatibility budget, not a Cloudflare static-asset
// platform aggregate limit (20,000 files and 25 MiB each on Workers Free).
// Nov 5 production runs 42103001762 and 42105902951 each failed closed
// after preserving 1,024 proven original hashes because 66–67 additional
// originally healthy files remained inside the 72-hour retention window.
// Latest measured 1,024 files were 56,348,390 bytes; all 1,091 eligible
// paths require retention, not a CI bypass. The old file ceiling, not a
// platform file limit, was the observed failure. Nov 6 02:20Z successful
// production run 42149204797 retained 1,431 old-only files / 80,757,434 bytes,
// leaving only 105 file slots below 1,536. Until independent KV is fully
// published and verified, use a finite, measured 4,096-file / 384 MiB bridge, well
// below the documented Workers Free static-assets file-count limit.
// This is NOT a permanent archive or a change to original-byte obligations.
// Preserve strict 2 MiB/file, firstSeenAt, 72-hour expiry, same-origin HTTP
// 200, MIME, and SHA-256 checks and fail closed rather than omit healthy paths.
// Fail closed again if even the higher measured headroom is exceeded;
// never drop a healthy in-window URL to make a release succeed.
// Nov 9 release measured 197,061,812 retained bytes, leaving only 4,264,780
// under the historical 192 MiB ceiling. This is a *local safety budget*, not
// a Cloudflare asset-total limit: free static assets allow 20,000 files and
// 25 MiB per individual asset. Use 384 MiB finite headroom while continuing
// original SHA, 72h expiry and exact availability enforcement.
// 2026-11-10 production run 42771750816 stopped BEFORE Worker replacement:
 // 3,072 verified original-byte hashes (229,046,997 bytes) fit, but 27 further
 // previously healthy in-window hashes were omitted ONLY by the local file cap.
 // Cloudflare Workers Free permits 20,000 static assets/version; Wrangler 4.120+
 // is installed. Maintain a finite old-hash file/384 MiB capacity, still well
 // below Cloudflare's file limit even alongside the current generated assets.
 // No asset is eligible without prior 200/MIME/original SHA-256 proof, exact bytes,
 // its firstSeenAt inside 72h, and strict 4 MiB/asset size. If ANY candidate
 // exceeds either finite cap or cannot be retrieved, fail BEFORE Worker replace.
// Nov 12 run 43329087899 proved that 4,096 verified old-only hashes (280,133,020
// bytes) fit under 384 MiB while 79 more healthy in-window originals were omitted
// solely by the file count ceiling. Raise this finite local retention headroom
// to 6,144, still far below the Workers Free 20,000 static-asset platform cap;
// preserve every original SHA, 72-hour expiry, MIME and per-file/total byte cap.
// Nov 14 release #43617777094 proved 5,875 distinct original-byte, in-window
// old-only hashes totaling 402,253,235 bytes; the next original, 568,924 bytes,
// would reach 402,822,159 bytes, just 168,975 above the arbitrary 384 MiB
// local byte ceiling. The active Worker and all prior hash proofs remained valid.
// Increase finite headroom to 8,192 files / 512 MiB, under 20,000 assets/version,
// without waiving 72-hour firstSeen expiry, exact SHA-256/MIME checks, 4 MiB
// per-file limit or mandatory fail-closed behavior for ANY still-healthy omission.
// This is capacity for verified live compatibility, not indefinite asset storage.
const LIMIT_FILES = 8192;
const LIMIT_BYTES = 512 * 1024 * 1024;
// 2026-11-08 incident: run 42450404917 preserved each original SHA but
// refused /assets/state-park-heroes-BZc-RXc8.js (3,004,913 bytes) under the
// arbitrary 2 MiB legacy cap. Cloudflare's documented static-asset ceiling is
// higher; use a measured, finite 4 MiB original-file cap. Keep 192 MiB total,
// 4,096 old-only files, 72h expiry, verified original SHA/MIME and fail closed.
const LIMIT_ONE_FILE = 4 * 1024 * 1024;
const RETENTION_MS = 72 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 20000;
// Keep original-byte fetching bounded, while avoiding thousands of serial edge round trips.
// No bytes enter the next Worker until each candidate passes its original SHA, MIME and budget checks.
const MAX_CONCURRENT_FETCHES = 8;

export function safeCriticalAsset(path) {
  if (typeof path !== 'string' || !/^\/assets\/[A-Za-z0-9_][A-Za-z0-9._-]{1,155}\.(?:js|css)$/.test(path)) return false;
  const name = basename(path);
  return /^(?:main-|Container-|Header-|Footer-|RouteStatusScreens-|styles-|x-|property-tax\.|texas-high-school-football-teams_|texas-high-school-football-districts_|texas-high-school-football-districts\.lazy-|useLocation-|SponsoredSportsPlacement-|createLucideIcon-|ContextualOfficialSources-|CitationTrustPanel-|CitationCollectionTrustRouter-|analytics-|events\.lazy-|events\._collection\.lazy-|food\._slug\.lazy-|article\._slug-|destination\._slug-|events\.index\.lazy-|explore\.index\.lazy-|search\.lazy-|fishing\.lakes\._slug-|texas-high-school-football-playoff-brackets-|MuseumAuthorityNetworkSection-|CountyCityMuseums-|museum-authority-heroes-|external-link-|useBaseQuery-|DestinationCard-|PropertyCalculatorFramework-|useSuspenseQuery-|ProductCard-|ProductDetailPage-|DestinationVisitPlanner-|StateParkVisitorEssentials-|CountySelectorField-|destination-query-runtime-|state-park-heroes-|index\.lazy-|index-|events-generated-|HighSchoolFootballLookup-|SchoolSupplyPartners-|PrioritySearchPage-|football-district21-2026-|national-wildlife-refuge-destinations-|texas-gateway-(?:lifestyle|identity|monthly|decision|regional|bestof)-batch[0-9]+-|texas-high-school-football-teams\.lazy-|lazy-authority-legacy-|county\.lazy-|fishing\.lakes\._slug\._section-|TexasPointMapGraphic-|TopAttractionCollectionLinks-|CategoryPage-|ExploreDestinationComparison-|image-library-|SamRayburnContext-|explore\._category\.lazy-|texas-high-school-football-matchups-|FishingMerchSpotlight-|TaxingUnitRatePage-|find-my-county\.lazy-|fishing\.species-|fishing\.species\._slug-|fishing\.species\._slug\.lazy-|EventTicketCta-|sports\.lazy-|texas-data\._datasetSlug\.lazy-|SportsVenueLandingIndex-|DestinationAuthorityGuide-|DepartmentHero-|SportsVenueGuidePilotContent-|ViatorLiveProducts-|CoastalBeachFieldGuide-|ShowcaseLakeGuide-|fishing-|texas-vs\._state-|sports-venue\._slug-|CountyTaxRateSection-|PublishableGraphic-|_kind\._slug\.lazy-|AnswerSummary-|texas-home-insurance-calculator\.lazy-|useQuery-|SectionHeader-|FootballFanOffers-|ElPasoAreaAuthority-|internal-linking-|ArticleCard-|UnusualBusinessAuthorityPanel-|AlvinHistoricalPhotographs-|ArticleBody-|ParkingMapPanel-|event\._slug\.lazy-|shop\.lazy-|shop\.product\._productId-|historic-sites-|museum-authority-network-|DestinationVerifiedVisitorFacts-|BookingCarRentalCard-|DestinationViatorBooking-|town-authority-links-|CityPassContextualCallout-|CityPassCalloutContent-|TexasExplainedContextLinks-|TexasEventCarousel-|MapPreview-|dallas-small-town-drives-|explore\.near\._metro\._collection\.lazy-|explore\.near\._metro\.lazy-|explore\.near\._metro\._collection-|explore\.near\._metro-|sports-traffic\.functions-|texas-data\.lazy-)/.test(name) || /^texas-[A-Za-z0-9_-]{8}\.js$/.test(name) || /^(?:events\.index|network)-[A-Za-z0-9_-]+\.css$/.test(name);
}

export function retentionCandidates(history, now = Date.now(), historicalProof = [], {includeExpired = false} = {}) {
  const snapshots = Array.isArray(history?.snapshots) ? history.snapshots : [];
  const candidates = new Map();
  function include(item, firstSeenAt, priority) {
    if (!safeCriticalAsset(item?.path) || item.wasAvailable !== true) return;
    if (typeof item.preSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(item.preSha256)) return;
    const timestamp = Date.parse(item.firstSeenAt || firstSeenAt || '');
    if (!Number.isFinite(timestamp) || timestamp > now + 60_000) return;
    // Reconcile EVERY previously verified observation before applying expiry.
    // Filtering stale records first lets a newer snapshot silently re-age the
    // same old hashed URL, defeating automatic cleanup after 72 hours.
    const existing = candidates.get(item.path);
    const value = { path: item.path, kind: item.path.endsWith('.css') ? 'css' : 'js',
      preSha256: item.preSha256, firstSeenAt: new Date(timestamp).toISOString(), priority };
    if (existing && existing.preSha256 !== value.preSha256) throw new Error('Same hashed asset path has different contents: ' + item.path);
    // Prefer the earliest actual firstSeenAt, to avoid unbounded re-aging.
    if (existing) value.firstSeenAt = existing.firstSeenAt < value.firstSeenAt ? existing.firstSeenAt : value.firstSeenAt;
    candidates.set(item.path, value);
  }
  for (const snapshot of snapshots) {
    const at = snapshot?.capturedAt;
    for (const page of snapshot?.pages || []) for (const asset of page?.assets || []) include(asset, at, 1);
    for (const asset of snapshot?.legacyAssets || []) include(asset, at, 2);
    for (const asset of snapshot?.retainedAssets || []) include(asset, at, 3);
    // Omitted does not mean unavailable: it was proven healthy before a failed
    // release; a subsequent handoff must not erase the obligation silently.
    for (const asset of snapshot?.omittedAssets || []) include(asset, at, 4);
  }
  for (const asset of historicalProof) include(asset, asset.firstSeenAt, 4);
  const ordered = [...candidates.values()].sort((a, b) =>
    b.firstSeenAt.localeCompare(a.firstSeenAt) || b.priority - a.priority || a.path.localeCompare(b.path));
  return includeExpired ? ordered : ordered.filter(a => now - Date.parse(a.firstSeenAt) <= RETENTION_MS);
}

export function expectedAssetResponse(kind, status, mime, bytes) {
  const contentType = String(mime || '').toLowerCase().split(';')[0].trim();
  return status === 200 && bytes > 0 && (kind === 'css'
    ? contentType === 'text/css'
    : ['text/javascript', 'application/javascript', 'application/x-javascript', 'text/ecmascript', 'application/ecmascript'].includes(contentType));
}

export async function retain({
  snapshotPath = SNAPSHOT, reportPath = REPORT, assetFolder = ASSET_FOLDER,
  sourceOrigin = SOURCE_ORIGIN, fetchImpl = fetch, now = Date.now(),
  historicalProof = INCIDENT_OMITTED_PROOFS,
} = {}) {
  const saved = JSON.parse(await readFile(snapshotPath, 'utf8'));
  const latest = saved.snapshots?.at(-1);
  if (!latest || !Array.isArray(latest.pages)) throw new Error('Current predeploy asset snapshot missing');
  // Build a single earliest-observation ledger across ALL previous releases.
  // Copies older than 72h must not be fetched or added to the next Worker.
  const proofLedger = retentionCandidates(saved, now, historicalProof, {includeExpired:true});
  const candidates = proofLedger.filter(a => now - Date.parse(a.firstSeenAt) <= RETENTION_MS);
  const expired = proofLedger.filter(a => now - Date.parse(a.firstSeenAt) > RETENTION_MS);
  const report = { format: 1, checkedAt: new Date(now).toISOString(), version: 'predeploy-current-worker',
    budget: { maxFiles: LIMIT_FILES, maxBytes: LIMIT_BYTES, maxAgeHours: 72 }, inspected: 0,
    copied: [], alreadyInBuild: [], alreadyInBuildDetails: [], unavailable: [],
    ignoredOld: 0, ignoredOldPaths: [], omittedDetails: [],
    expiredOriginalCount: expired.length, expiredOldCopyCount: 0,
    expiredOldCopyPaths: [] };
  const kept = [];
  const omitted = [];
  function markUnavailable(asset, data) {
    report.unavailable.push({path:asset.path,...data});
    // Preserve original SHA and firstSeenAt in the protected failure handoff.
    omitted.push({path:asset.path,kind:asset.kind,wasAvailable:true,
      preSha256:asset.preSha256,firstSeenAt:asset.firstSeenAt});
  }
  let totalBytes = 0;
  let attemptedOld = 0;
  await mkdir(assetFolder, { recursive: true });
  // Assets genuinely present in today's Vite output are CURRENT assets, not
  // deletions. Expired old-only copies are omitted from the new Worker build.
  report.expiredOldCopyPaths = expired.filter(a =>
    !existsSync(resolve(assetFolder, basename(a.path)))).map(a => a.path);
  report.expiredOldCopyCount = report.expiredOldCopyPaths.length;
  // The historical retention ledger is deduped and ordered; fetch its old-only
  // files in a bounded window while CONSUMING and validating in that same order.
  // Keep at most eight downloaded responses in memory at once. Current Vite
  // outputs are never fetched, and no file above the exact finite cap is fetched.
  const oldOnly = candidates.filter(asset =>
    !existsSync(resolve(assetFolder, basename(asset.path))));
  const inFlight = new Map();
  let nextFetch = 0;
  let nextConsume = 0;
  async function fetchOriginal(asset) {
    let response;
    let body;
    let networkError;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        response = await fetchImpl(sourceOrigin + asset.path, {
          redirect: 'manual', cache: 'no-store',
          headers: { 'User-Agent': 'TexasDefined-Predeploy-Chunk-Retention/1.0' },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        if ([408, 429, 500, 502, 503, 504].includes(response.status) && attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 250));
          continue;
        }
        body = Buffer.from(await response.arrayBuffer());
        networkError = null;
        break;
      } catch (error) {
        networkError = String(error);
        if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 250));
      }
    }
    return { response, body, networkError };
  }
  function prefetch() {
    while (inFlight.size < MAX_CONCURRENT_FETCHES &&
      nextFetch < Math.min(oldOnly.length, LIMIT_FILES)) {
      const index = nextFetch++;
      inFlight.set(index, fetchOriginal(oldOnly[index]));
    }
  }
  for (const asset of candidates) {
    const destination = resolve(assetFolder, basename(asset.path));
    // A chunk already emitted by Vite is guaranteed to enter Wrangler's
    // current asset manifest. It must NOT use one of the bounded slots needed
    // for genuinely old-only binaries that would otherwise disappear.
    if (existsSync(destination)) {
      // A matching filename is not proof of matching immutable contents.
      // Reject collisions even when Vite has already emitted this path.
      const currentHash = createHash('sha256').update(await readFile(destination)).digest('hex');
      if (currentHash !== asset.preSha256) {
        throw new Error('Current-build asset changed under identical hashed filename: ' + asset.path);
      }
      report.alreadyInBuild.push(asset.path);
      report.alreadyInBuildDetails.push({ path: asset.path, preSha256: currentHash,
        firstSeenAt: asset.firstSeenAt });
      continue;
    }
    // Enforce the finite, measured ceiling of attempted old-only
    // downloads. Count only candidates actually requiring a request.
    if (attemptedOld >= LIMIT_FILES) {
      report.ignoredOld += 1;
      report.ignoredOldPaths.push(asset.path);
      report.omittedDetails.push({ path: asset.path, preSha256: asset.preSha256,
        firstSeenAt: asset.firstSeenAt, kind: asset.kind });
      omitted.push({ path: asset.path, kind: asset.kind, wasAvailable: true,
        preSha256: asset.preSha256, firstSeenAt: asset.firstSeenAt });
      continue;
    }
    attemptedOld += 1;
    report.inspected += 1;
    // The original source proof is checked in candidate order. Prefetching
    // accelerates the network stage, never the SHA/MIME/budget acceptance gate.
    prefetch();
    const task = inFlight.get(nextConsume);
    if (!task || oldOnly[nextConsume]?.path !== asset.path) {
      throw new Error('Old-only retention queue lost original candidate order: ' + asset.path);
    }
    const { response, body, networkError } = await task;
    inFlight.delete(nextConsume++);
    prefetch();
    if (!response || !body) {
      markUnavailable(asset,{ status:'network-error', detail:networkError || 'Exhausted bounded retries' });
      continue;
    }
    const contentType = response.headers.get('content-type') || '';
    if (response.headers.get('cf-mitigated') === 'challenge' ||
        !expectedAssetResponse(asset.kind, response.status, contentType, body.byteLength)) {
      markUnavailable(asset,{ status:response.status, contentType });
      continue;
    }
    const actualHash = createHash('sha256').update(body).digest('hex');
    if (actualHash !== asset.preSha256) {
      throw new Error('Old static asset changed under identical hashed filename: ' + asset.path);
    }
    if (body.byteLength > LIMIT_ONE_FILE || totalBytes + body.byteLength > LIMIT_BYTES) {
      // Persist the exact failing candidate and all previously verified bytes
      // before refusing to deploy. A thrown error here used to lose the report.
      report.omittedDetails.push({ path: asset.path, preSha256: actualHash,
        firstSeenAt: asset.firstSeenAt, kind: asset.kind, bytes: body.byteLength,
        reason: body.byteLength > LIMIT_ONE_FILE ? 'per-file-byte-cap' : 'total-byte-cap' });
      omitted.push({ path: asset.path, kind: asset.kind, wasAvailable: true,
        preSha256: actualHash, firstSeenAt: asset.firstSeenAt });
      latest.retainedAssets = kept;
      latest.omittedAssets = omitted;
      report.bytes = totalBytes;
      report.retainedCount = kept.length;
      report.failure = { reason: 'retained-client-asset-size-budget-exceeded',
        path: asset.path, candidateBytes: body.byteLength,
        attemptedTotalBytes: totalBytes + body.byteLength,
        maxBytes: LIMIT_BYTES, maxOneFileBytes: LIMIT_ONE_FILE };
      await mkdir(dirname(snapshotPath), { recursive: true });
      await mkdir(dirname(reportPath), { recursive: true });
      await writeFile(snapshotPath, JSON.stringify(saved, null, 2) + '\n');
      await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
      throw new Error('Retained client asset size budget exceeded; diagnostic saved to ' + reportPath + '; refuse unbounded release payload');
    }
    totalBytes += body.byteLength;
    await writeFile(destination, body);
    const retained = { path: asset.path, kind: asset.kind, wasAvailable: true,
      preStatus: 200, preSha256: actualHash, firstSeenAt: asset.firstSeenAt,
      bytes: body.byteLength };
    kept.push(retained);
    report.copied.push({ path: asset.path, bytes: body.byteLength,
      preSha256: actualHash, firstSeenAt: asset.firstSeenAt,
      cfRay: response.headers.get('cf-ray') || null,
      cfCacheStatus: response.headers.get('cf-cache-status') || null });
  }
  // Records already present in the current compiled manifest need not be
  // separately retained; Wrangler already includes them. Future snapshots
  // will discover their hash from HTML and generated route chunks.
  latest.retainedAssets = kept;
  // Do not erase previously healthy hashes during a failed retention attempt.
  // This proof is carried into the next handoff even when only the newest
  // snapshot is restored. Original first-seen timestamps NEVER restart.
  latest.omittedAssets = omitted;
  report.bytes = totalBytes;
  report.retainedCount = kept.length;
  report.capacity = {remainingOldFileSlots:LIMIT_FILES-attemptedOld,
    remainingBytes:LIMIT_BYTES-totalBytes,
    fileUtilizationPercent:Math.round(1000*attemptedOld/LIMIT_FILES)/10,
    byteUtilizationPercent:Math.round(1000*totalBytes/LIMIT_BYTES)/10};
  if(report.unavailable.length) report.failure={reason:'previously-healthy-asset-unavailable',
    count:report.unavailable.length,paths:report.unavailable.map(x=>x.path)};
  await mkdir(dirname(snapshotPath), { recursive: true });
  await mkdir(dirname(reportPath), { recursive: true });
  await writeFile(snapshotPath, JSON.stringify(saved, null, 2) + '\n');
  await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  console.log('[chunk-retention] copied ' + kept.length + ' old critical JS/CSS assets (' + totalBytes
    + ' bytes) into next Worker; current-build duplicates=' + report.alreadyInBuild.length
    + '; already missing=' + report.unavailable.length
    + '; expired-old-copies-excluded=' + report.expiredOldCopyCount
    + '; over-budget-omitted=' + report.ignoredOld);
  for (const missing of report.unavailable) console.warn('::warning title=Pre-existing asset unavailable::' + missing.path + ' HTTP ' + missing.status);
  if(Math.max(report.capacity.fileUtilizationPercent,report.capacity.byteUtilizationPercent)>=80)
    console.warn('::warning title=Old hashed asset retention nearing bounded capacity::'+JSON.stringify(report.capacity));
  // Never silently ship a Worker that drops previously healthy, in-window old hashes.
  // The report is already persisted for diagnosis; fail BEFORE Wrangler deploy.
  if (report.ignoredOld > 0) {
    throw new Error('Old-only asset retention cap exceeded: ' + report.ignoredOld
      + ' previously healthy hashes omitted; inspect ' + reportPath + ' and preserve original bytes before deploying');
  }
  if (report.unavailable.length > 0) {
    throw new Error('Previously healthy in-window old assets are now unavailable: '+
      report.unavailable.length+'; inspect '+reportPath+'; refuse to drop original hashes');
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== '--retain') throw new Error('Expected --retain');
  await retain();
}
