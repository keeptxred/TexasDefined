/** NIST international foot (exact since 2023); legacy US survey-foot plats are separate. */
export const ACRE_SOURCE = 'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors';
export const ACRE_SOURCE_CHECKED = '2026-12-24';
export const FEET_PER_ACRE = 43_560;
export const METERS_PER_FOOT = 0.3048;
export const AREA_IN_SQUARE_FEET = {
  acres: FEET_PER_ACRE,
  squareFeet: 1,
  squareYards: 9,
  squareMeters: 1 / (METERS_PER_FOOT ** 2),
  hectares: 10_000 / (METERS_PER_FOOT ** 2),
  squareMiles: 5_280 ** 2,
  squareKilometers: 1_000_000 / (METERS_PER_FOOT ** 2),
  metricDunams: 1_000 / (METERS_PER_FOOT ** 2),
} as const;
export type AcreUnit = keyof typeof AREA_IN_SQUARE_FEET;
function valid(value: number, max = 1e15) {
  if (!Number.isFinite(value) || value < 0 || value > max) throw new RangeError('Enter a finite nonnegative area within the displayed range.');
  return value;
}
export function convertLandArea(amount: number, unit: AcreUnit, lengthToWidth = 1) {
  if (!Object.hasOwn(AREA_IN_SQUARE_FEET, unit)) throw new RangeError('Choose a supported unit.');
  if (!Number.isFinite(lengthToWidth) || lengthToWidth < 1 || lengthToWidth > 1_000) throw new RangeError('Enter a length-to-width ratio from 1 to 1,000.');
  const squareFeet = valid(valid(amount) * AREA_IN_SQUARE_FEET[unit]);
  const widthFeet = Math.sqrt(squareFeet / lengthToWidth);
  const lengthFeet = widthFeet * lengthToWidth;
  return {
    acres: squareFeet / FEET_PER_ACRE,
    squareFeet,
    squareYards: squareFeet / 9,
    squareMeters: squareFeet * METERS_PER_FOOT ** 2,
    hectares: squareFeet * METERS_PER_FOOT ** 2 / 10_000,
    squareMiles: squareFeet / (5_280 ** 2),
    squareKilometers: squareFeet * METERS_PER_FOOT ** 2 / 1_000_000,
    metricDunams: squareFeet * METERS_PER_FOOT ** 2 / 1_000,
    widthFeet, lengthFeet,
    squareSideFeet: Math.sqrt(squareFeet),
    footballFieldsIncludingEndZones: squareFeet / (360 * 160),
    footballFieldsExcludingEndZones: squareFeet / (300 * 160),
  };
}
export function rectangularLandArea(length: number, width: number, unit: 'feet' | 'meters' | 'yards') {
  const scale = unit === 'feet' ? 1 : unit === 'meters' ? 1 / METERS_PER_FOOT : unit === 'yards' ? 3 : NaN;
  return convertLandArea(valid(valid(length) * valid(width) * scale ** 2), 'squareFeet');
}
