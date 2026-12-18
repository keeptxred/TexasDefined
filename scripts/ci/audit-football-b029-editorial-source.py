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
  "scripts/ci/football-b029-identity-contract.mjs": "7c8e9cefc1992796c3e646100484e30ab65ad8d7",
  "src/data/high-school-football/batch029-fifth-five-county-edges.ts": "02d46fdf3d754e7e38d29bed368276d41459ac9e",
  "src/data/high-school-football/batch029-first-five-county-edges.ts": "43378db96ebf9ff9b08c0965b9f417c84a1f3299",
  "src/data/high-school-football/batch029-fourth-five-county-edges.ts": "9d1a6a6a827061824f0d871034c6c613a88c92b5",
  "src/data/high-school-football/batch029-second-five-county-edges.ts": "3735ceab81176e84a52be424e355eb783308e7c8",
  "src/data/high-school-football/batch029-third-five-county-edges.ts": "7ba55f1ee59bc61f2115b89b1cbe90ed0d154ad5",
  "src/data/high-school-football/football-program-profile.server.ts": "09882932a6ccc53e2610e4ffe5d4d6f3b487edfd",
  "src/data/high-school-football/google-index-eligibility.generated.json": "23b64dbdc2787f597a9a8bf3d0a15354f66081a7",
  "src/data/high-school-football/program-editorial-b029-fifth-five.ts": "8e8d9360e8f0b2ac1bfe0d65b1e8772ed72c8b9a",
  "src/data/high-school-football/program-editorial-b029-first-five.ts": "f7b29452c90146bc6d2eea58fcd27f4ceb16242a",
  "src/data/high-school-football/program-editorial-b029-fourth-five.ts": "751299a5676ca47d42cc594a6765b0bbdc0f3c6f",
  "src/data/high-school-football/program-editorial-b029-second-five.ts": "543543c681acf41bec71b8f57809b8b2680cb9bd",
  "src/data/high-school-football/program-editorial-b029-third-five.ts": "c0c57339f1bca536b716f0866b3c7660a69c3d20",
  "src/data/high-school-football/school-identities.ts": "2fdb3a12220efcb8b8b634b99ae27e8d3c324dfb",
  "src/data/high-school-football/uil-football-alignments-2026.server.ts": "4ad72d4c8c50154a6fe05a6dcb46ac6350f4e059",
  "src/routes/texas-high-school-football-teams_.$slug.tsx": "538b357ba05dae5bf23ea681f32792b12bbe171d"
}
profiles={}
for path,sha in expected.items():
    data=(root/path).read_bytes()
    actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha,('Reviewed editorial blob mismatch; review new revision before accepting',path,actual,sha)
    if 'program-editorial-b029' in path:
        raw=data.decode('utf-8')
        group=json.loads(raw[raw.index('= {')+2:raw.index('\n};')+2])
        assert len(group)==5 and not set(group)&set(profiles)
        profiles.update(group)
profiles={k:profiles[k] for k in ["klein-oak","knippa","knox-city","kopperl","kountze","kress","krum","kyle-lehman","la-feria","la-grange","la-joya","la-joya-juarez-lincoln","la-joya-palmview","la-marque","la-porte","la-pryor","la-vernia","la-villa","ladonia-fannindel","lago-vista","laird-hill-leveretts-chapel","lake-belton","lake-dallas","lake-worth","lamar-fulshear"]}
assert len(profiles)==25
reg=json.loads((root/'docs/football-authority/REGISTRY.json').read_text())
assert reg['batch']['number']==29 and reg['batch']['state']=='ASSIGNED_BATCH_029' and reg['batch']['slugs']==list(profiles)
assert all(x['status']=='NOT_REVIEWED' and x['batch']==29 and not x.get('actualProductionVerified') for x in reg['schoolRecords'] if x['slug'] in profiles)
assert len([x for x in reg['schoolRecords'] if x['slug'] in profiles])==25
assert (reg['counts']['VERIFIED'],reg['counts']['IMPLEMENTED'],reg['counts']['NOT_REVIEWED'])==(680,0,612)
identity_text=(root/'src/data/high-school-football/school-identities.ts').read_text()
alignment=(root/'src/data/high-school-football/uil-football-alignments-2026.server.ts').read_text()
exact_names={"klein-oak":["Panthers","Klein Oak Panthers"],"knippa":["Rockcrushers","Knippa Rockcrushers"],"knox-city":["Greyhounds","Knox City Greyhounds"],"kopperl":["Eagles","Kopperl Eagles"],"kountze":["Lions","Kountze Lions"],"kress":["Kangaroos","Kress Kangaroos"],"krum":["Bobcats","Krum Bobcats"],"kyle-lehman":["Lobos","Kyle Lehman Lobos"],"la-feria":["Lions","La Feria Lions"],"la-grange":["Leopards","La Grange Leopards"],"la-joya":["Coyotes","La Joya Coyotes"],"la-joya-juarez-lincoln":["Huskies","La Joya Juarez-Lincoln Huskies"],"la-joya-palmview":["Lobos","La Joya Palmview Lobos"],"la-marque":["Cougars","La Marque Cougars"],"la-porte":["Bulldogs","La Porte Bulldogs"],"la-pryor":["Bulldogs","La Pryor Bulldogs"],"la-vernia":["Bears","La Vernia Bears"],"la-villa":["Cardinals","La Villa Cardinals"],"ladonia-fannindel":["Falcons","Ladonia Fannindel Falcons"],"lago-vista":["Vikings","Lago Vista Vikings"],"laird-hill-leveretts-chapel":["Lions","Laird Hill Leveretts Chapel Lions"],"lake-belton":["Broncos","Lake Belton Broncos"],"lake-dallas":["Falcons","Lake Dallas Falcons"],"lake-worth":["Bullfrogs","Lake Worth Bullfrogs"],"lamar-fulshear":["Chargers","Lamar Fulshear Chargers"]}
for slug in profiles:
    row=next(x for x in reg['schoolRecords'] if x['slug']==slug)
    matches=re.findall(r"^\s*\{ slug: '"+re.escape(slug)+r"', mascot: '([^']+)', sourceUrl: '(https://[^']+)', sourceLabel: '([^']+)', verifiedAt: '(\d{4}-\d{2}-\d{2})' \},\s*$",identity_text,re.M)
    assert len(matches)==1,slug
    mascot,url,label,date=matches[0]
    assert 'Official school' in label or 'Official district' in label,slug
    assert row['name'] in alignment and [mascot,row['name']+' '+mascot]==exact_names[slug],slug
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
    assert p['intro']
    if slug in ["knippa","knox-city","kopperl","kountze","kress","kyle-lehman","la-feria","la-joya","la-joya-juarez-lincoln","la-joya-palmview","la-marque","la-porte","la-pryor","la-villa","laird-hill-leveretts-chapel","lake-belton","lake-dallas"]: assert not p.get('venue')
    else: assert p['venue']['name'] and p['venue']['note']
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
assert sum(r['milestones'] for r in rows)==75
overlaps=[]
for a,b in itertools.combinations(grams,2):
    overlap=len(grams[a]&grams[b])/len(grams[a]|grams[b])
    overlaps.append({'pair':[a,b],'fiveWordJaccard':overlap})
result={'sourceSha':pins['sourceSha'],'reviewedRevision':pins['sourceSha'],'reviewedBlobs':expected,'schools':rows,'uniqueOverviewParagraphs':125,'uniqueFaqQuestions':150,'milestones':75,'venueCoverage':8,'exactIdentityCount':25,'largestInternalOverviewOverlap':max(overlaps,key=lambda x:x['fiveWordJaccard']),'limitations':'Internal distinctness and exact reviewed-source integrity only; no external plagiarism check, universal factual certification, human editorial signoff, or Google quality guarantee.'}
Path('b029-independent-editorial-source-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
