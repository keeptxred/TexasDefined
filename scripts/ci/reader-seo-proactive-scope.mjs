// Bounded proactive reader repair scopes. Register only released groups, not queued candidates.
export const PROACTIVE_SCOPE_FILE = 'scripts/ci/reader-seo-proactive-scope.mjs';
export const PROACTIVE_READER_GROUPS = Object.freeze({
  'civic-and-vehicle': Object.freeze({
    descriptions: Object.freeze({
  "/county": "Find all 254 Texas county guides by county, city, ZIP or address. Explore local history, towns, attractions, government services, DMV and property taxes.",
  "/find-my-dmv": "Find the Texas office for vehicle registration, title or plates. Most work goes through the county tax office; DPS handles driver licenses.",
  "/replace-texas-registration-receipt": "Lost your Texas vehicle registration receipt? Learn the TxDMV duplicate-receipt process, Form VTR-275, identification and where to confirm the fee.",
  "/texas-by-texas-txt": "Learn how Texas by Texas (TxT) supports state government transactions, linked services and reminders through one official account and dashboard.",
  "/texas-dmv": "Understand TxDMV services and how they differ from DPS. Find Texas registration, title, dealer and motor-carrier resources and the right office.",
  "/texas-toll-tags": "Compare Texas toll-tag interoperability and account management across Houston, Austin and Dallas, including HCTRA-serviced migrated TxTag accounts.",
  "/texas-vehicle-registration": "Learn Texas vehicle registration, online renewal, county tax offices, notices, inspections and the distinction between TxDMV and DPS.",
  "/track-texas-drivers-license": "Use the official Texas DPS mailing-status tool to check whether a newly issued, renewed or replaced driver license or ID card has been mailed.",
  "/texas-capital-designations": null,
  "/texas-facts": null,
  "/texas-explained": "Explore 10 Texas guides, 25 supporting explainers and 140 answers on roads, water, government, food, traditions, landscapes, homes and local systems.",
  "/everything-bigger-in-texas": "Fact-check Texas size claims about King Ranch, bat colonies, the Capitol and the state's vast territory using measurable definitions and sources."
}),
    owners: Object.freeze({
  "src/routes/county.tsx": [
    "/county"
  ],
  "src/routes/everything-bigger-in-texas.tsx": [
    "/everything-bigger-in-texas"
  ],
  "src/routes/find-my-dmv.tsx": [
    "/find-my-dmv"
  ],
  "src/routes/replace-texas-registration-receipt.tsx": [
    "/replace-texas-registration-receipt"
  ],
  "src/routes/texas-by-texas-txt.tsx": [
    "/texas-by-texas-txt"
  ],
  "src/routes/texas-dmv.tsx": [
    "/texas-dmv"
  ],
  "src/routes/texas-explained.tsx": [
    "/texas-explained"
  ],
  "src/routes/texas-capital-designations.tsx": [
    "/texas-capital-designations"
  ],
  "src/routes/texas-facts.lazy.tsx": [
    "/texas-facts"
  ],
  "src/routes/texas-toll-tags.tsx": [
    "/texas-toll-tags"
  ],
  "src/routes/texas-vehicle-registration.tsx": [
    "/texas-vehicle-registration"
  ],
  "src/routes/track-texas-drivers-license.tsx": [
    "/track-texas-drivers-license"
  ]
}),
    landmarks: Object.freeze(["/texas-capital-designations","/texas-facts"]),
  }),
});
export const PROACTIVE_READER_DESCRIPTIONS = Object.freeze(Object.assign({}, ...Object.values(PROACTIVE_READER_GROUPS).map(g=>g.descriptions)));
export const PROACTIVE_READER_LANDMARKS = Object.freeze(Object.values(PROACTIVE_READER_GROUPS).flatMap(g=>g.landmarks));

export function proactiveReaderScope(changedFiles) {
  const changed=new Set(changedFiles);
  const manifestChanged=changed.has(PROACTIVE_SCOPE_FILE);
  const pathSet=new Set();
  const complete=[];
  for(const [id,group] of Object.entries(PROACTIVE_READER_GROUPS)) {
    const owners=Object.keys(group.owners);
    const changedOwners=owners.filter(p=>changed.has(p));
    if(changedOwners.length===owners.length) complete.push(id);
    for(const path of changedOwners.flatMap(p=>group.owners[p])) pathSet.add(path);
  }
  if(manifestChanged && complete.length!==1) throw Error('Proactive reader manifest change requires exactly one complete group of owning source files');
  if(manifestChanged) {
    const exact=Object.keys(PROACTIVE_READER_GROUPS[complete[0]].descriptions);
    if(pathSet.size!==exact.length||exact.some(p=>!pathSet.has(p))) throw Error('Proactive reader manifest change must match its exact group, without other proactive owners');
  }
  return { paths:Object.keys(PROACTIVE_READER_DESCRIPTIONS).filter(p=>pathSet.has(p)), manifestChanged };
}
