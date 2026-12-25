/**
 * Texas Department of Insurance, Commissioner Order 2025-9697 Exhibit A.
 * Official HTML and original PDF independently reconciled 2026-12-24.
 * Current residential purchase-time estimator; not a policy or quote.
 */
export const TITLE_RATE_EFFECTIVE = '2026-03-01';
export const TITLE_GUARANTY_EFFECTIVE = '2026-10-01';
export const TITLE_SOURCE_CHECKED = '2026-12-24';
export const TITLE_SOURCES = {
  schedule: 'https://www.tdi.texas.gov/title/titlerates2026.html',
  adopted: 'https://www.tdi.texas.gov/title/documents/titlerates2026.pdf',
  rules: 'https://www.tdi.texas.gov/title/titlem3b.html',
  fee: 'https://www.tdi.texas.gov/title/index.html',
  order: 'https://www.tdi.texas.gov/orders/documents/20259697.pdf',
} as const;
// Face amounts up to and including $25,000, then every $500 through $100,000.
export const TITLE_SMALL_PREMIUMS = [308, 310, 314, 317, 319, 322, 325, 328, 333, 336, 339, 341, 345, 348, 351, 355, 357, 361, 364, 368, 371, 373, 376, 380, 383, 386, 390, 393, 395, 399, 401, 406, 408, 412, 415, 418, 420, 424, 428, 431, 434, 437, 440, 444, 446, 448, 453, 457, 460, 462, 465, 468, 470, 474, 478, 482, 484, 488, 491, 493, 496, 499, 504, 507, 509, 513, 517, 519, 522, 525, 529, 533, 536, 537, 541, 545, 547, 551, 554, 557, 560, 563, 567, 571, 574, 575, 579, 582, 585, 588, 592, 596, 599, 601, 604, 608, 611, 613, 617, 621, 625, 627, 629, 632, 636, 639, 643, 646, 650, 651, 655, 658, 662, 664, 667, 672, 675, 677, 680, 684, 687, 689, 692, 697, 701, 703, 705, 709, 713, 715, 718, 721, 725, 729, 731, 734, 737, 741, 742, 747, 751, 754, 755, 759, 763, 766, 769, 773, 776, 779, 780] as const;
// Upper bound, base face amount, rate in 1/100000 units, base premium dollars.
export const TITLE_RATE_BANDS = [
  [1_000_000, 100_000, 494, 780],
  [5_000_000, 1_000_000, 406, 5_226],
  [15_000_000, 5_000_000, 335, 21_466],
  [25_000_000, 15_000_000, 238, 54_966],
  [50_000_000, 25_000_000, 143, 78_766],
  [100_000_000, 50_000_000, 129, 114_516],
  [Number.MAX_SAFE_INTEGER, 100_000_000, 116, 179_016],
] as const;
export const TITLE_GUARANTY_DOLLARS = 3;
function faceAmount(value: number) {
  if (!Number.isSafeInteger(value) || value < 1 || value > 1_000_000_000) throw new RangeError('Enter a whole-dollar policy amount between $1 and $1 billion.');
  return value;
}
export type TitleRateSchedule = Readonly<{small: readonly number[]; bands: readonly (readonly [number, number, number, number])[]}>;
export const CURRENT_TITLE_RATE_SCHEDULE: TitleRateSchedule = {small: TITLE_SMALL_PREMIUMS, bands: TITLE_RATE_BANDS};
export function texasBasicTitlePremium(amount: number, schedule: TitleRateSchedule = CURRENT_TITLE_RATE_SCHEDULE): number {
  const face = faceAmount(amount);
  if (face <= 100_000) return schedule.small[Math.max(0, Math.ceil((face - 25_000) / 500))];
  const band = schedule.bands.find(([max]) => face <= max)!;
  const numerator = BigInt(face - band[1]) * BigInt(band[2]);
  // Rate schedule rounds the multiplication to the nearest dollar, then adds the base.
  return Number((numerator + 50_000n) / 100_000n) + band[3];
}
export interface TitleInput {
  ownerFace: number;
  loanFace: number;
  confirmsR5: boolean;
  residentialSurveyAmendment: boolean;
}
export function estimateTexasTitle(input: TitleInput, schedule: TitleRateSchedule = CURRENT_TITLE_RATE_SCHEDULE) {
  const owner = texasBasicTitlePremium(input.ownerFace, schedule);
  if (!Number.isSafeInteger(input.loanFace) || input.loanFace < 0 || input.loanFace > 1_000_000_000) throw new RangeError('Enter a loan policy amount from $0 to $1 billion.');
  const loan = input.loanFace === 0 ? 0 : input.confirmsR5
    ? 100 + (input.loanFace > input.ownerFace ? texasBasicTitlePremium(input.loanFace, schedule) - owner : 0)
    : texasBasicTitlePremium(input.loanFace, schedule);
  // R-16 residential owner's exception amendment: 5%, at least $20.
  // Loan-policy exception amendment costs $0. Keep cents rather than rounding an extra amount without authority.
  const surveyCents = input.residentialSurveyAmendment ? Math.max(2_000, owner * 5) : 0;
  const guarantyCents = (input.loanFace > 0 ? 2 : 1) * TITLE_GUARANTY_DOLLARS * 100;
  return { ownerCents: owner * 100, loanCents: loan * 100, surveyCents, guarantyCents, totalCents: (owner + loan) * 100 + surveyCents + guarantyCents };
}
