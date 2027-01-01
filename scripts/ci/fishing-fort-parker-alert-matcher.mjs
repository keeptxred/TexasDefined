/**
 * Fort Parker's updated low-water restriction supersedes the earlier dated
 * Navasota roadwork closure. Independently preserve the fishing-pier closure.
 * Missing or changed text is review-needed, NEVER evidence of reopening.
 * Evidence: https://tpwd.texas.gov/state-parks/fort-parker/alert
 */
export function matchesFortParkerAlertText(text) {
  return /\bDec\.?\s*29,\s*2026\s*[-–—]\s*The day-use boat ramp,\s*Navasota boat ramp,\s*and kayak and canoe rentals are closed due to low lake level\b/i.test(text)
    && /\bJan\.?\s*7,\s*2025\s*[-–—]\s*Both fishing piers are closed\b/i.test(text);
}
