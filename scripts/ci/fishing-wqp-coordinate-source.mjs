/** Check exact TCEQ station identity using EPA's official WQP Station service.
 * https://waterqualitydata.epa.gov/webservices_documentation/
 * Public citations and review dates remain in the editorial registry.
 */
const stationPage = /^https:\/\/www\.waterqualitydata\.us\/provider\/STORET\/TCEQMAIN\/(TCEQMAIN-(?:12329|17017))\/$/;
export function wqpQueryForStationPage(value) {
  const match = stationPage.exec(value ?? "");
  if (!match) return null;
  const query = new URL("https://waterqualitydata.epa.gov/data/Station/search");
  query.searchParams.set("siteid", match[1]);
  query.searchParams.set("mimeType", "geojson");
  return { sourceId: match[1], queryUrl: query.href };
}
export function inspectWqpPoint(data, sourceId, record) {
  const feature = data?.type === "FeatureCollection" && Array.isArray(data.features) && data.features.length === 1
    ? data.features[0] : null;
  const p = feature?.properties;
  const identity = feature?.type === "Feature" && p?.ProviderName === "STORET"
    && p.OrganizationIdentifier === "TCEQMAIN" && p.MonitoringLocationIdentifier === sourceId;
  const nameMatched = typeof p?.MonitoringLocationName === "string" && typeof record.sourceNeedle === "string"
    && p.MonitoringLocationName.trim().toLowerCase() === record.sourceNeedle.trim().toLowerCase();
  const coords = feature?.geometry?.type === "Point" ? feature.geometry.coordinates : null;
  const [longitude, latitude] = Array.isArray(coords) && coords.length === 2 ? coords : [];
  const latMatched = Number.isFinite(latitude) && latitude === record.lat;
  const lngMatched = Number.isFinite(longitude) && longitude === record.lng;
  return {idMatched:Boolean(identity),nameMatched,latMatched,lngMatched,
    issue:identity && nameMatched && latMatched && lngMatched ? null : "WQP station ID, provider, name or source-reviewed coordinates differ"};
}
