import housing from './texas-investor-market.snapshot.json';
import geometry from './statewide-municipality-county-geometry.json';
import neutral from './acs-2024-neutral-aggregates.json';
import type { SupportingData, HousingSnapshot, CountyParts, NeutralSnapshot } from './statewide-municipality-model';

// Independent Census source layers retain their own vintage, original source
// evidence, exact GEOID and missing codes. No name-only data join or substitution.
export const statewideMunicipalitySupportingData: SupportingData = {
  neutral: neutral as unknown as NeutralSnapshot,
  housing: housing as unknown as HousingSnapshot,
  countyParts: geometry as unknown as CountyParts,
};
