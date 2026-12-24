/** Neutral historical ACS aggregates only. Not a listing, ranking, steering, or forecast. */
export type RawCell = number | null;
export type NeutralTuple = readonly RawCell[];
export function acsNumeric(raw: RawCell) { return typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0 ? raw : null; }
export function acsMeasure(row: NeutralTuple, offset: number) {
  const estimateRaw = row[offset], marginRaw = row[offset + 1];
  return { estimate: acsNumeric(estimateRaw), margin: acsNumeric(marginRaw), estimateRaw, marginRaw };
}
export function readNeutralAggregates(row: NeutralTuple) {
  if (row.length !== 14 || row.some(v => v !== null && !Number.isSafeInteger(v))) throw new Error('Invalid ACS tuple');
  const population = acsMeasure(row, 0), householdIncome = acsMeasure(row, 2), occupied = acsMeasure(row, 4), owner = acsMeasure(row, 6), renter = acsMeasure(row, 8), commutingWorkers = acsMeasure(row, 10), aggregateMinutes = acsMeasure(row, 12);
  const renterShare = occupied.estimate != null && occupied.estimate > 0 && renter.estimate != null && renter.estimate <= occupied.estimate ? 100 * renter.estimate / occupied.estimate : null;
  const meanOneWayMinutes = commutingWorkers.estimate != null && commutingWorkers.estimate > 0 && aggregateMinutes.estimate != null && aggregateMinutes.estimate > 0 ? aggregateMinutes.estimate / commutingWorkers.estimate : null;
  return {population, householdIncome, occupied, owner, renter, commutingWorkers, aggregateMinutes, renterShare, meanOneWayMinutes};
}
export function neutralGeoId(kind: 'county' | 'place', geoid: string) {
  if (kind === 'county' && /^48\d{3}$/.test(geoid)) return '0500000US' + geoid;
  if (kind === 'place' && /^48\d{5}$/.test(geoid)) return '1600000US' + geoid;
  return null;
}