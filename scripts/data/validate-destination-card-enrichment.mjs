import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const card = fs.readFileSync(path.join(root, 'src/components/editorial/DestinationCard.tsx'), 'utf8');
const reviewDateFormatter = fs.readFileSync(path.join(root, 'src/lib/editorial-review-date.ts'), 'utf8');
const imageFallback = fs.readFileSync(path.join(root, 'src/lib/image-fallback.ts'), 'utf8');
const categoryRoute = fs.readFileSync(path.join(root, 'src/routes/explore.$category.tsx'), 'utf8');
const regionRoute = fs.readFileSync(path.join(root, 'src/routes/explore.region.$region.tsx'), 'utf8');
const errors = [];

for (const feature of [
  'locationLabel(destination, regionLabel)',
  'destination.nearestTown',
  'countyLabel(destination.county)',
  '/\\bcount(?:y|ies)\\b/i.test(value)',
  'checkedLabel(destination.sourceCheckedAt)',
  'Best season:',
  'cardHighlights(destination)',
  'destination.highlights',
  'aria-label={`${destination.name} highlights`}',
  'Explore this place',
]) {
  if (!card.includes(feature)) errors.push(`Destination card enrichment feature missing: ${feature}`);
}

if (!card.includes('.slice(0, 3)')) errors.push('Destination cards must limit highlight chips to three.');
if (card.includes('Photo coming soon') || card.includes('Photo unavailable') || card.includes('destination-specific photograph not yet available')) errors.push('Destination cards must not expose internal image-placeholder copy to readers.');
if (!card.includes('formatEditorialReviewDate(value, false)') || !reviewDateFormatter.includes('Number.isNaN(date.getTime())') || !reviewDateFormatter.includes('timeZone: "UTC"')) errors.push('Destination cards must guard invalid source-check dates and format the same calendar month on server and client.');

for (const feature of [
  'destinationCardImageFallbacks',
  '"caddo-lake-national-wildlife-refuge"',
  'onError={(event) =>',
  'recoverOrHideImage(event.currentTarget',
]) {
  if (!card.includes(feature)) errors.push(`Destination card image-failure safeguard missing: ${feature}`);
}

for (const feature of [
  'image.dataset.fallbackSrc',
  'image.style.display = "none"',
  'image.closest<HTMLElement>("[data-image-frame]")',
  'frame.style.display = "none"',
]) {
  if (!imageFallback.includes(feature)) errors.push(`Shared destination image-failure safeguard missing: ${feature}`);
}

for (const feature of [
  'function validCoordinates(destination: Destination)',
  'function destinationSchema(destination: Destination)',
  'sameAs: destination.officialUrl',
  'dateModified: destination.sourceCheckedAt',
  'provider: destination.managingAuthority',
  'containedInPlace: destination.county',
  '"@type": "GeoCoordinates"',
  'latitude: destination.coordinates.lat',
  'longitude: destination.coordinates.lng',
  'item: destinationSchema(destination)',
]) {
  if (!categoryRoute.includes(feature)) errors.push(`Explore category destination schema feature missing: ${feature}`);
}

if (!categoryRoute.includes('!(lat === 0 && lng === 0)')) errors.push('Explore category schema must suppress 0,0 coordinates.');

for (const feature of [
  'destinationsQuery({ region: region.id, limit: 5000 })',
  'function destinationSchema(destination: Destination)',
  'sameAs: destination.officialUrl',
  'dateModified: destination.sourceCheckedAt',
  'provider: destination.managingAuthority',
  'containedInPlace: destination.county',
  'item: destinationSchema(destination)',
]) {
  if (!regionRoute.includes(feature)) errors.push(`Explore regional enrichment feature missing: ${feature}`);
}

if (regionRoute.includes('destinationsQuery({ limit: 5000 })')) errors.push('Regional Explore pages must not hydrate the statewide destination catalog before filtering.');

if (regionRoute.includes('fixtureDestinations')) errors.push('Regional Explore pages must not bypass the shared remote fallback query layer.');
if (regionRoute.includes('fetchExploreDestinations')) errors.push('Regional Explore pages must use destinationsQuery so core remote fallback remains available.');
if (!regionRoute.includes('!(lat === 0 && lng === 0)')) errors.push('Explore regional schema must suppress 0,0 coordinates.');

if (errors.length) {
  console.error('Destination card, category and regional enrichment validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Destination cards and Explore category/region schema enrichment validation passed.');
