import housing from './texas-investor-market.snapshot.json';
import geometry from './statewide-municipality-county-geometry.json';
import type { SupportingData, HousingSnapshot, CountyParts } from './statewide-municipality-model';

// Independent Census source layers retain their own vintage, original source
// evidence, exact GEOID and missing codes. No name-only data join or substitution.
export const statewideMunicipalitySupportingData: SupportingData = {
  housing: housing as unknown as HousingSnapshot,
  countyParts: geometry as unknown as CountyParts,
};
