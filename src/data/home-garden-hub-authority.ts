/** Claim-level source review for the Home & Garden navigation hub, not for its child guides. */
export const HOME_GARDEN_REVIEW_DATE = '2026-12-17';
export const HOME_GARDEN_SOURCES = [
  { id: 'landscape', name: 'Texas A&M AgriLife Extension — Texas Urban Landscape Guide', url: 'https://agrilifeextension.tamu.edu/asset-local/texas-urban-landscape-guide/', claim: 'Select plants and management practices for the local plant-adaptability region and actual site conditions.' },
  { id: 'soil', name: 'Texas A&M AgriLife Extension — Fertilizing a Garden', url: 'https://agrilifeextension.tamu.edu/library/gardening/fertilizing/', claim: 'A soil test identifies existing nutrients and informs fertilizer decisions.' },
  { id: 'irrigation', name: 'Texas Water Development Board — A Watering Guide for Texas Landscapes', url: 'https://www.twdb.texas.gov/publications/brochures/conservation/doc/Texas-Landscape-Water-Guide-2505_eBook.pdf', claim: 'Measure sprinkler delivery with shallow containers; check penetration, account for rainfall and runoff, and adjust to site conditions.' },
  { id: 'winter', name: 'Texas Department of Insurance — Winter storms: Tips for preparing your house and pipes', url: 'https://www.tdi.texas.gov/tips/winter-safety.html', claim: 'Identify the water shutoff, insulate exposed pipes and follow local water-use instructions during freezes.' },
  { id: 'storm', name: 'National Weather Service — 2026 Southeast Texas Hurricane Guide', url: 'https://www.weather.gov/media/hgx/hurricanes/2026HurricaneGuide/HurricaneGuide2026.pdf', claim: 'Know flood and evacuation exposure before storm threats, and inspect drainage, trees and building protection in advance.' },
  { id: 'flood', name: 'National Weather Service — Before a Flood', url: 'https://www.weather.gov/safety/flood-before', claim: 'Plan evacuation and safe lodging in advance rather than waiting for flooded roads or a mandatory order.' },
] as const;

/** Arithmetic example only; not a watering requirement, legal schedule, or recommendation. */
export function meanAppliedInches(samples: readonly number[]): number | null {
  if (samples.length === 0 || samples.some((v) => !Number.isFinite(v) || v < 0)) return null;
  return samples.reduce((sum, v) => sum + v, 0) / samples.length;
}
export const SAMPLE_SPRINKLER_MEASUREMENTS = [0.2, 0.25, 0.25, 0.3, 0.25] as const;

/** Exact verified Commons photograph; resized/encoded, and presentation may crop to fit. */
export const HOME_GARDEN_HERO = {
  src: '/images/editorial/optimized/home-garden-wildflower-center-trail-1200.webp',
  alt: 'A path beside blooming bluebonnets at the Lady Bird Johnson Wildflower Center in Austin',
  width: 1200, height: 800,
  creator: 'Dcrjsr',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wildflower_Center_bluebonnet_trail.jpg',
  licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  captured: '2013-04-08',
  derivative: 'Resized from the verified 1280px Commons thumbnail and converted to WebP; display may crop to fit.',
} as const;
