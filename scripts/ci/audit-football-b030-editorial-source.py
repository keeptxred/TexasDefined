#!/usr/bin/env python3
"""Check that the independent browser evidence is tied to the reviewed editorial revision.
This checks source integrity and internal duplication, not truth of every external claim.
"""
import hashlib, itertools, json, re, sys
from pathlib import Path
from urllib.parse import urlsplit
root=Path(sys.argv[1])
pins=json.loads(Path(sys.argv[2]).read_text())
expected={
  "docs/football-authority/preparation/BATCH030-CAMPUS-IDENTITIES.json": "6369610cc7e67bc1abc5a1477828358751eeb81b",
  "docs/football-authority/REGISTRY.json": "07adbc93eca32d76ffa403335b8fab0dfae4121c",
  "docs/football-authority/official-source-watch.json": "044751343694e690940a84b8ec0f8e37a8f43600",
  "src/data/high-school-football/school-identities.ts": "bb348463cf53d6dde9e62a03aded6aef54ca3910",
  "src/data/high-school-football/google-index-eligibility.generated.json": "23b64dbdc2787f597a9a8bf3d0a15354f66081a7",
  "src/data/high-school-football/football-program-profile.server.ts": "fb25b1e2b4a7eb62a1a6f1954658ad8acc1c980c",
  "src/data/high-school-football/program-editorial-b030-loader.ts": "60d4d9c677a160e922712438d13548ee700c4653",
  "scripts/ci/football-b030-identity-contract.mjs": "d9b95ef38677f288f8f85af610e8aa10be1574b3",
  "scripts/ci/verify-football-b030-production.mjs": "2e86435b380392eaf50396b06016364cf227ec61",
  ".github/workflows/verify-football-b030-production.yml": "86053a5f593af14550c91704cbbdc254ed0efead",
  "src/data/high-school-football/batch030-group-1-county-edges.ts": "a5e85edda58ab0b82d84d7b013502c9818ab742a",
  "src/data/high-school-football/program-editorial-b030-group-1.ts": "83160fac0a9ae29263a86c3c28390e83934df0e5",
  "src/data/high-school-football/batch030-group-2-county-edges.ts": "cc8fcbb5773ed12b87a2d43efb43c1ef677590b0",
  "src/data/high-school-football/program-editorial-b030-group-2.ts": "887f81359588cd6433bbb225d94f2b140a8a34c4",
  "src/data/high-school-football/batch030-group-3-county-edges.ts": "dd8d331ce6f7eecec2b802c99eaccd94509ab996",
  "src/data/high-school-football/program-editorial-b030-group-3.ts": "333775f408baff52a7d1159a544621a97f03bb10",
  "src/data/high-school-football/batch030-group-4-county-edges.ts": "9771b68c43bd56640c2fd5c10bf227353833f664",
  "src/data/high-school-football/program-editorial-b030-group-4.ts": "e619cea66283d1b7e21cd4fb2a1bf641a4918dd5",
  "src/data/high-school-football/batch030-group-5-county-edges.ts": "6157422c14a7fa2a26d925bdd1861d124f7b0e92",
  "src/data/high-school-football/program-editorial-b030-group-5.ts": "0e99ea9d49752008ecfde9586a5c09c2fd9e7e78"
}
profiles={}
for path,sha in expected.items():
    data=(root/path).read_bytes()
    actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha,('Reviewed editorial blob mismatch; review new revision before accepting',path,actual,sha)
    if 'program-editorial-b030-group-' in path:
        raw=data.decode('utf-8')
        group=json.loads(raw[raw.index('= {')+2:raw.index(' satisfies')])
        assert len(group)==5 and not set(group)&set(profiles)
        profiles.update(group)
assert list(profiles)==["lamesa","lamesa-klondike","lampasas","lancaster","langham-creek","laredo-alexander","laredo-cigarroa","laredo-johnson","laredo-martin","laredo-nixon","laredo-united","laredo-united-south","lazbuddie","league-city-clear-creek","league-city-clear-falls","league-city-clear-springs","leakey","leander","leander-glenn","leander-rouse","lefors","lenorah-grady","leonard","levelland","lewisville"]
assert len(profiles)==25
reg=json.loads((root/'docs/football-authority/REGISTRY.json').read_text())
assert reg['batch']['number']==30 and reg['batch']['state']=='ASSIGNED_BATCH_030' and reg['batch']['slugs']==list(profiles)
assert all(x['status']=='NOT_REVIEWED' and x['batch']==30 and not x.get('actualProductionVerified') for x in reg['schoolRecords'] if x['slug'] in profiles)
assert len([x for x in reg['schoolRecords'] if x['slug'] in profiles])==25
assert (reg['counts']['VERIFIED'],reg['counts']['IMPLEMENTED'],reg['counts']['NOT_REVIEWED'])==(705,0,587)
identity_text=(root/'src/data/high-school-football/school-identities.ts').read_text()
approved=json.loads((root/'docs/football-authority/preparation/BATCH030-CAMPUS-IDENTITIES.json').read_text())
assert [x['slug'] for x in approved]==list(profiles)
for item in approved:
    slug=item['slug']
    pattern=r"\{\s*slug: '"+re.escape(slug)+r"',\s*mascot: '([^']+)',\s*(?:colors: '[^']+',\s*)?sourceUrl: '(https://[^']+)',\s*sourceLabel: '([^']+)',\s*verifiedAt: '(\d{4}-\d{2}-\d{2})',?\s*\}"
    matches=re.findall(pattern,identity_text)
    assert matches==[(item['mascot'],item['sourceUrl'],item['sourceLabel'],item['verifiedAt'])],slug
runner=(root/'scripts/ci/verify-football-b030-production.mjs').read_text()
gate=['for(const width of [1366,390,320])','H1 exact mascot','visible official mascot source link','exact SportsTeam node','SportsTeam exact mascot','report.schoolChecks.push']
assert [runner.index(x) for x in gate]==sorted(runner.index(x) for x in gate)
def words(text):
    return re.findall(r'[^\W_]+',text.casefold(),flags=re.UNICODE)
def shingles(text):
    tokens=words(text)
    return {tuple(tokens[i:i+5]) for i in range(len(tokens)-4)}
def is_https(url):
    u=urlsplit(url)
    return u.scheme=='https' and bool(u.hostname)
rows=[]; paragraphs=[]; questions=[]; grams={}
for slug,p in profiles.items():
    assert p['slug']==slug and len(p['overview'])==5 and len(p['faq'])==6
    assert p['intro'] and len(words(' '.join(p['overview'])))>=225
    if p.get('venue'): assert p['venue']['name'] and p['venue']['note']
    assert len(p['milestones'])>=3 and all(m['date'] and m['title'] and m['body'] and is_https(m['sourceUrl']) for m in p['milestones'])
    assert all(f['question'] and f['answer'] for f in p['faq'])
    urls={p['schedule']['sourceUrl'],*([p['campus']['sourceUrl']] if p.get('campus') else []),*( [p['venue']['sourceUrl']] if p.get('venue') else [] ),*(m['sourceUrl'] for m in p['milestones'])}
    assert all(is_https(u) for u in urls) and len(urls)>=2
    assert not p.get('photo') and not p.get('season')
    paragraphs.extend(p['overview'])
    questions.extend(f['question'] for f in p['faq'])
    grams[slug]=shingles(' '.join(p['overview']))
    rows.append({'slug':slug,'overviewWordCount':len(words(' '.join(p['overview']))),'distinctAttributedUrls':len(urls),'milestones':len(p['milestones']),'venue':p.get('venue',{}).get('name')})
assert len(paragraphs)==len(set(paragraphs))==125
assert len(questions)==len(set(questions))==150
assert sum(r['milestones'] for r in rows)==76
overlaps=[]
for a,b in itertools.combinations(grams,2):
    overlap=len(grams[a]&grams[b])/len(grams[a]|grams[b])
    overlaps.append({'pair':[a,b],'fiveWordJaccard':overlap})
result={'sourceSha':pins['sourceSha'],'reviewedRevision':pins['sourceSha'],'reviewedBlobs':expected,'schools':rows,'uniqueOverviewParagraphs':125,'uniqueFaqQuestions':150,'milestones':76,'venueCoverage':sum(bool(r['venue']) for r in rows),'exactIdentityCount':25,'largestInternalOverviewOverlap':max(overlaps,key=lambda x:x['fiveWordJaccard']),'limitations':'Internal distinctness and exact reviewed-source integrity only; no external plagiarism check, universal factual certification, human editorial signoff, or Google quality guarantee.'}
Path('b030-independent-editorial-source-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
