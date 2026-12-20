#!/usr/bin/env python3
"""Independent immutable B031 source audit. Does not issue a certificate."""
import hashlib,json,re,sys
from pathlib import Path
root=Path(sys.argv[1])
pins=json.loads(Path(sys.argv[2]).read_text())
assert pins['sourceSha']=='d333414469b5f05c33179574b91d797765fc4e2a'
blobs={
  "docs/football-authority/REGISTRY.json": "42bfdb3e305a12b444d5940c4754b49bd9a29eb7",
  "docs/football-authority/official-source-watch.json": "903f2e7f3e8936784c4deeca918ac8c707814b9c",
  "src/data/high-school-football/school-identities.ts": "50a04359f7928970a224f0bc95ab91e06f72d1c3",
  "src/data/high-school-football/batch031-publication.ts": "f60c57d6840328a2c016db10846c2662a2278582",
  "src/data/high-school-football/batch031-preparation-sources.ts": "7b93483e94c45d63ae0bd22e9f42ca897d679963",
  "src/data/high-school-football/batch031-county-edges.ts": "1b480ff08cec94d8c9b2eb494055e6286af8676c",
  "src/routes/$kind.$slug.lazy.tsx": "21877c1228e66884d37942860638126f2549f741",
  "src/routes/texas-high-school-football-teams_.$slug.lazy.tsx": "a16f3cb683bf346a657448b8580c8e7b67ee200e",
  "scripts/ci/football-b031-source-state.mjs": "013ada040ec181d5b01131dc2f280b051892ba09",
  "scripts/ci/football-b031-preassignment.mjs": "73d9b823fdc90d471caffb8bd5ce170db726dcd5",
  "scripts/ci/football-b030-intake.mjs": "d3cca8b16c51841014e73ee67a601daec866e98f",
  "scripts/ci/football-b031-identity-contract.mjs": "ae728e651a32c72c6f74bf7c1ece79355b75f424",
  "src/data/high-school-football/batch031-authority-first-five.ts": "a33428c964a4bce94752b9a8040c1df2a9e68f4a",
  "src/data/high-school-football/batch031-authority-second-five.ts": "ca8fa2d4eb8613f52602d4954027386a3c2737fa",
  "src/data/high-school-football/batch031-authority-third-five.ts": "d2e518f4ef8237d2497ba70f69dc0317fbb91fd5",
  "src/data/high-school-football/batch031-authority-fourth-five.ts": "efb119e6acc5c113aeeffd5736b08542f52fe037",
  "src/data/high-school-football/batch031-authority-fifth-five.ts": "9519e09b995e369159fdd06b6067514e11192241",
  "docs/football-authority/preparation/BATCH031-CAMPUS-IDENTITIES.json": "1fc93d00738ed05e49e1f05f68aaac8c2f704590",
  "src/data/high-school-football/batch031-campus-county-evidence.ts": "ee6e7b5dc605c524d331908f5254d437df6885c9",
  "src/data/high-school-football/google-index-eligibility.generated.json": "23b64dbdc2787f597a9a8bf3d0a15354f66081a7",
  ".github/workflows/verify-football-b031-production.yml": "224872b4728fc90c1d4dd78a0921ceb36f346a94",
  "src/data/high-school-football/program-editorial-b031-loader.ts": "b950d0ad629471c26400523ef95ce341c8da6432",
  "scripts/ci/verify-football-b031-production.mjs": "4942ba8fdb8469240154a5f5e1ff9767eff8b1d9"
}
for path,expected in blobs.items():
    data=(root/path).read_bytes()
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==expected,path
read=lambda path:(root/path).read_text()
registry=json.loads(read('docs/football-authority/REGISTRY.json'))
ids=json.loads(read('docs/football-authority/preparation/BATCH031-CAMPUS-IDENTITIES.json'))
slugs=[row['slug'] for row in ids]
assert len(slugs)==len(set(slugs))==25 and registry['batch']['slugs']==slugs
assert registry['batch']['number']==31 and registry['batch']['state']=='ASSIGNED_BATCH_031' and registry['batch']['individuallyVerified']==0
assert tuple(registry['counts'][k] for k in ('VERIFIED','IMPLEMENTED','NOT_REVIEWED'))==(730,0,562)
watch={r['slug']:r['url'] for r in json.loads(read('docs/football-authority/official-source-watch.json'))['sources']}
native=read('src/data/high-school-football/school-identities.ts')
for row in ids:
    slug=row['slug']
    assert row['directSourceStatus'] in ('direct-official-marker','preserved-runtime')
    fields=re.findall(r"\{\s*slug:\s*['\"]"+re.escape(slug)+r"['\"]([\s\S]*?)\n?\s*\}",native)
    assert len(fields)==1 and all(row[k] in fields[0] for k in ('mascot','sourceUrl','verifiedAt')),slug
    assert watch[slug].startswith('https://'),slug
    records=[r for r in registry['schoolRecords'] if r['slug']==slug]
    assert len(records)==1 and records[0]['batch']==31 and records[0]['status']=='NOT_REVIEWED'
runner=read('scripts/ci/verify-football-b031-production.mjs')
assert all(s in runner for s in ('for(const width of [1366,390,320])','visibleOfficialSourceUrl','heading:data.h1[0].trim()','teamName:teamNodes[0].name','loadRequired:true','report.identityChecks.length,75'))
report={'auditPass':True,'batch':31,'sourceSha':pins['sourceSha'],'exactSourceBlobs':len(blobs),'exactIdentitySources':25,'sourceWatches':25,'registryNoPrematurePromotion':True}
Path('b031-independent-editorial-source-audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
