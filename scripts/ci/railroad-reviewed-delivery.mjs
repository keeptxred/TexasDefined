// The application renders deliveryDerivatives when present; derivatives alone
// are the legacy/base renditions and remain the fallback for other photos.
export function reviewedDeliveryCandidates(photo) {
  const candidates = photo.deliveryDerivatives ?? photo.derivatives;
  if (!Array.isArray(candidates) || candidates.length === 0 ||
      new Set(candidates.map(d => d.path)).size !== candidates.length ||
      new Set(candidates.map(d => d.width)).size !== candidates.length ||
      candidates.some(d => !/^\/images\/[A-Za-z0-9_./-]+\.webp$/.test(d.path) ||
        !Number.isSafeInteger(d.width) || d.width <= 0)) {
    throw new Error("Malformed reviewed delivery candidates: " + photo.file);
  }
  return candidates;
}

// Match the browser's selected resource AND every advertised width candidate
// exactly. No arbitrary v2 paths, substring matches, extra/unreviewed sources,
// or width substitutions are accepted. Local asset bytes, SHA-256 and license
// metadata are independently covered by the existing IMAGE/NETWORK gate.
export function matchesReviewedDelivery(photo, observed, origin) {
  const candidates = reviewedDeliveryCandidates(photo);
  const expected = new Map(candidates.map(d => [new URL(d.path, origin).href, d.width]));
  if (!expected.has(observed.src)) return false;
  if (typeof observed.srcset !== "string") return false;
  const entries = observed.srcset.split(",").map(s => s.trim());
  if (entries.length !== expected.size) return false;
  const seen = new Set();
  for (const entry of entries) {
    const match = /^(\S+)\s+([1-9]\d*)w$/.exec(entry);
    if (!match) return false;
    let url;
    try { url = new URL(match[1], origin).href; } catch { return false; }
    if (seen.has(url) || expected.get(url) !== Number(match[2])) return false;
    seen.add(url);
  }
  return true;
}
