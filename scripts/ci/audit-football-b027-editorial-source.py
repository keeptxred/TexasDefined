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
  "src/data/high-school-football/program-editorial-b027-first-five.ts": "da703340efa78074e034f968b37f1679c690a4a1",
  "src/data/high-school-football/program-editorial-b027-second-five.ts": "b7822bdca0b623d72b362bc2f0fd443a2cb78965",
  "src/data/high-school-football/program-editorial-b027-third-five.ts": "224972d5854bfef727c09b8e0ebd9674014f4f33",
  "src/data/high-school-football/program-editorial-b027-fourth-five.ts": "ccca068453005bf7e5b44923a3908c87899a4fa8",
  "src/data/high-school-football/program-editorial-b027-fifth-five.ts": "f746b3b299c955a28dc2baa74d02ca7794313e96",
  "src/data/high-school-football/uil-football-all-time-history.server.ts": "bf0cbff21203afb35efd1550eb7d10240b49e4df"
}
profiles={}
for path,sha in expected.items():
    data=(root/path).read_bytes()
    actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha,('Reviewed editorial blob mismatch; review new revision before accepting',path,actual,sha)
    if 'program-editorial-b027' in path:
        raw=data.decode('utf-8')
        group=json.loads(raw[raw.index('= {')+2:raw.index('\n};')+2])
        assert len(group)==5 and not set(group)&set(profiles)
        profiles.update(group)
assert len(profiles)==25
reg=json.loads((root/'docs/football-authority/REGISTRY.json').read_text())
assert reg['batch']['number']==27 and reg['batch']['slugs']==list(profiles)
assert all(x['status']=='IMPLEMENTED' for x in reg['schoolRecords'] if x['slug'] in profiles)
assert len([x for x in reg['schoolRecords'] if x['slug'] in profiles])==25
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
    if slug=='katy-harmony':
        assert not p.get('venue') # no independently supported stadium
    else:
        assert p['venue']['name'] and p['venue']['note']
    assert len(p['milestones'])>=3 and all(m['date'] and m['title'] and m['body'] and is_https(m['sourceUrl']) for m in p['milestones'])
    assert all(f['question'] and f['answer'] for f in p['faq'])
    urls={p['campus']['sourceUrl'],p['schedule']['sourceUrl'],*(m['sourceUrl'] for m in p['milestones'])}
    urls.update(p[k]['sourceUrl'] for k in ('notice','venue','coach') if p.get(k))
    assert all(is_https(u) for u in urls) and len(urls)>=4
    assert not p.get('photo') and not p.get('season')
    paragraphs.extend(p['overview'])
    questions.extend(f['question'] for f in p['faq'])
    grams[slug]=shingles(' '.join(p['overview']))
    rows.append({'slug':slug,'overviewWordCount':len(words(' '.join(p['overview']))),'distinctAttributedUrls':len(urls),'milestones':len(p['milestones']),'venue':p.get('venue',{}).get('name')})
assert len(paragraphs)==len(set(paragraphs))==125
assert len(questions)==len(set(questions))==150
assert sum(r['milestones'] for r in rows)==83
overlaps=[]
for a,b in itertools.combinations(grams,2):
    overlap=len(grams[a]&grams[b])/len(grams[a]|grams[b])
    overlaps.append({'pair':[a,b],'fiveWordJaccard':overlap})
result={'sourceSha':pins['sourceSha'],'reviewedRevision':'8ac5f4dd3cbf5916363a1b24002ff2cfad010f7e','reviewedBlobs':expected,'schools':rows,'uniqueOverviewParagraphs':125,'uniqueFaqQuestions':150,'milestones':83,'venueCoverage':24,'largestInternalOverviewOverlap':max(overlaps,key=lambda x:x['fiveWordJaccard']),'limitations':'Internal distinctness and exact reviewed-source integrity only; no external plagiarism check, universal factual certification, human editorial signoff, or Google quality guarantee.'}
Path('b027-independent-editorial-source-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
