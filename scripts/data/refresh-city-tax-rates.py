"""Build deterministic public city-tax snapshots solely from official Comptroller XLSX.
No database credentials or writes. Summary is one row per municipal taxing-unit ID;
Detail supplies counties, reporting flags and reconciliation. Historical rate values
are preserved, including literal zero; the UI decides whether estimates are safe.
"""
import argparse, collections, datetime, hashlib, io, json, math, pathlib, re, urllib.request, urllib.error
import openpyxl

BASE = "https://comptroller.texas.gov/taxes/property-tax/docs/"
FIRST_YEAR = 2021
# Must agree with the independently reviewed statewide publication boundary.
# Working/unreviewed later year files belong in source-only audit evidence.
MAX_REVIEWED_PUBLICATION_TAX_YEAR = 2025
# Exact frozen 2021 city snapshot, independently regenerated from the original
# on 2026-12-24: PR 8436 / run 51511574204 / job 159194000339.
# Comptroller's active index rolled to 2022–2026 by 2027-01-01.
ARCHIVED_2021_BLOB = "948260b6f8e0a62f00dc00516875dc4d16b2d4dd"
ARCHIVED_2021_ORIGINAL_SHA256 = "57301ebd5ca9f7a7988f58781f7c59b174920d3ae203a0d365d62e67f75fa3ee"
ARCHIVED_2021_SOURCE = "https://comptroller.texas.gov/taxes/property-tax/docs/2021-city-rates-levies.xlsx"
def git_blob_sha(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()
def retain_archived_2021(y, err, raw, prior):
    # Not a source validation pass: preserve only a previously signed exact blob.
    if (y != 2021 or err.code != 404 or err.geturl() != ARCHIVED_2021_SOURCE
            or raw is None or prior is None or git_blob_sha(raw) != ARCHIVED_2021_BLOB
            or prior.get("year") != 2021 or prior.get("sourceUrl") != ARCHIVED_2021_SOURCE
            or prior.get("sourceSha256") != ARCHIVED_2021_ORIGINAL_SHA256
            or prior.get("sourceBytes") != 295767 or prior.get("summaryCount") != 1085
            or prior.get("detailCount") != 1231 or prior.get("versionDates") != ["2024-10-25"]):
        raise err
    print("::warning::2021 official XLSX unavailable (HTTP404); exact archived snapshot retained, NOT freshly reverified")
    return {"year": 2021, "state": "historical-retained-source-unavailable",
            "sourceUrl": ARCHIVED_2021_SOURCE, "originalSha256": ARCHIVED_2021_ORIGINAL_SHA256,
            "snapshotGitBlob": ARCHIVED_2021_BLOB, "freshSourceVerified": False}

RATE_KEYS = ("TOTALTAXRATE", "NO-NEW-REVENUERATE", "VOTER-APPROVALRATE", "M&ORATE", "I&SRATE")
ID = re.compile(r"\d{3}-\d{3}-03")
DETAIL_ID = re.compile(r"\d{3}-\d{3}-03(?:-\d{3}-\d{3})?")
def clean(v): return re.sub(r"\s+", " ", str(v or "")).strip()
def strip_stars(v): return re.sub(r"\s*\*+\s*$", "", clean(v))
def star(v): return bool(re.search(r"(?<!\*)\*$", clean(v)))
def slug(v): return re.sub(r"[^a-z0-9]+", "-", clean(v).lower().replace("&", " and ")).strip("-")
def hkey(v): return re.sub(r"\s+", "", clean(v).upper())
def rate(v):
    if v is None or v == "": return None
    if type(v) not in (int,float) or not math.isfinite(v) or not 0 <= v <= 20:
        raise ValueError(f"Invalid numeric rate: {v!r}")
    return round(v,8)
def stamped(v):
    if isinstance(v,datetime.datetime): return v.date().isoformat()
    return datetime.datetime.strptime(clean(v), "%m/%d/%Y").date().isoformat()
def url(y): return f"{BASE}{y}-city-rates-levies.xlsx"
def read_sheet(wb, label):
    names=[s for s in wb.sheetnames if s.casefold()==label]
    if len(names)!=1: raise ValueError(f"Missing or duplicate {label} worksheet")
    rows=list(wb[names[0]].values)
    matches=[i for i,r in enumerate(rows[:15]) if "TAXINGUNITID" in map(hkey,r)]
    if len(matches)!=1: raise ValueError(f"Invalid {label} header")
    ix=matches[0]; headers=list(map(hkey,rows[ix]))
    required=("TAXINGUNITID","TAXINGUNITNAME","SPLIT",*RATE_KEYS)
    if label=="detail": required+=("COUNTYNAME","COUNTYID","VERSIONDATE")
    if any(headers.count(k)!=1 for k in required): raise ValueError(f"Missing or repeated {label} columns")
    return rows[:ix], [dict(zip(headers,r)) for r in rows[ix+1:] if any(v not in (None,"") for v in r)]
def parse(data,y):
    wb=openpyxl.load_workbook(io.BytesIO(data),read_only=True,data_only=True)
    title,details=read_sheet(wb,"detail"); summary_title,summaries=read_sheet(wb,"summary")
    for rows in (title,summary_title):
        if not any(clean(c).upper() in {f"{y} CITY REPORT OF PROPERTY VALUE",f"{y} CITY TAX RATES AND LEVIES"} for r in rows for c in r):
            raise ValueError("Wrong workbook year/type")
    d=collections.defaultdict(list); seen=set(); dates=set()
    for r in details:
        oid=clean(r["TAXINGUNITID"])
        if not DETAIL_ID.fullmatch(oid): raise ValueError(f"Unexpected detail ID {oid!r}")
        name=clean(r["TAXINGUNITNAME"])
        county=strip_stars(re.sub(r"\s+County$","",clean(r["COUNTYNAME"]),flags=re.I))
        county_id=clean(r["COUNTYID"]).zfill(3)
        if not name or not county or not re.fullmatch(r"\d{3}",county_id) or not 1<=int(county_id)<=254:
            raise ValueError(f"Invalid name/county for {oid}")
        key=(oid,county_id)
        if key in seen: raise ValueError(f"Duplicate detail row {key}")
        seen.add(key); dates.add(stamped(r["VERSIONDATE"]))
        d[oid[:10]].append((name,county,county_id,tuple(rate(r[k]) for k in RATE_KEYS)))
    out=[]; ids=set(); base_names={}
    for r in summaries:
        oid=clean(r["TAXINGUNITID"]); name=clean(r["TAXINGUNITNAME"])
        if not ID.fullmatch(oid) or oid in ids or oid not in d or not name:
            raise ValueError(f"Invalid/duplicate/unmatched summary identity {oid}")
        ids.add(oid)
        group=d[oid]
        vals=tuple(rate(r[k]) for k in RATE_KEYS); cleanname=strip_stars(name)
        flags=[]
        if star(name) or any(star(a[0]) for a in group): flags.append("not-fully-reported")
        # Actual non-star Detail values, not a zero placeholder from a starred row.
        good=[a for a in group if not star(a[0])]
        if any(len({a[3][i] for a in good})>1 or (good and vals[i] not in {a[3][i] for a in good}) for i in range(5)):
            flags.append("summary-detail-difference")
        if vals[0] is None or vals[0]==0: flags.append("zero-or-missing-adopted")
        if vals[1] is None or vals[1]==0: flags.append("zero-or-missing-nnr")
        if vals[2] is None or vals[2]==0: flags.append("zero-or-missing-voter")
        if all(vals[i] is not None for i in [0,3,4]) and abs(vals[0]-vals[3]-vals[4])>0.0000011:
            flags.append("components-differ")
        # Reproduce existing published city slug convention from Detail identically.
        base=slug(sorted(set(strip_stars(a[0]) for a in group),key=lambda n:(len(n),n.casefold()))[0])
        base_names[oid]=base
        counties=sorted({(a[1],a[2]) for a in group})
        out.append([oid,cleanname,[a[0] for a in counties],*vals,flags,base])
    if ids!=set(d) or len(out)<1000 or len(details)<1100:
        raise ValueError("Incomplete Detail/Summary cohort or unjoined IDs")
    collisions=collections.Counter(base_names.values())
    for row in out:
        if collisions[row[-1]]>1: row[-1]+="-"+slug(row[0])
    if len({row[-1] for row in out})!=len(out): raise ValueError("Ambiguous normalized labels")
    return {"year":y,"sourceUrl":url(y),"sourceSha256":hashlib.sha256(data).hexdigest(),
            "sourceBytes":len(data),"summaryCount":len(out),"detailCount":len(details),
            "versionDates":sorted(dates),"rows":sorted(out,key=lambda a:a[0])}
def fetch(y):
    if y > MAX_REVIEWED_PUBLICATION_TAX_YEAR:
        raise ValueError("Tax year held pending independent publication acceptance")
    req=urllib.request.Request(url(y),headers={"User-Agent":"TexasDefined city rate source refresh / official annual workbook","Cache-Control":"no-cache"})
    with urllib.request.urlopen(req,timeout=45) as res:
        if res.geturl()!=url(y) or res.status!=200: raise ValueError('Unexpected official workbook URL or status')
        data=res.read(4_000_001)
    if len(data)>4_000_000 or not data.startswith(b"PK\x03\x04"): raise ValueError("Invalid workbook payload")
    return parse(data,y)
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--output",default="src/data/property/city-rates")
    p.add_argument("--stdout-year",type=int)
    a=p.parse_args()
    if a.stdout_year:
        print(json.dumps(fetch(a.stdout_year),ensure_ascii=False,separators=(",",":")))
        return
    dest=pathlib.Path(a.output); dest.mkdir(parents=True,exist_ok=True)
    previous_raw={int(f.stem):f.read_bytes() for f in dest.glob("[0-9][0-9][0-9][0-9].json")}
    previous={y:json.loads(raw) for y,raw in previous_raw.items()}
    candidates={}; observations=[]; retained=set()
    if any(y > MAX_REVIEWED_PUBLICATION_TAX_YEAR for y in previous):
        raise ValueError("Unreviewed city snapshot already present; retain it for protected reconciliation")
    current=min(datetime.datetime.now(datetime.timezone.utc).year, MAX_REVIEWED_PUBLICATION_TAX_YEAR)
    for y in range(FIRST_YEAR,current+1):
        try: candidate=fetch(y)
        except urllib.error.HTTPError as e:
            observation=retain_archived_2021(y,e,previous_raw.get(y),previous.get(y))
            observations.append(observation); retained.add(y); candidates[y]=previous[y]
            continue
        if y == 2021:
            regenerated=(json.dumps(candidate,ensure_ascii=False,separators=(",",":"))+"\n").encode("utf-8")
            if previous_raw.get(y)!=regenerated or git_blob_sha(regenerated)!=ARCHIVED_2021_BLOB:
                raise ValueError("Historical 2021 source changed; owner review required")
            retained.add(y)
            print("::notice::2021 original source returned and matched the archived bytes; review dated reader availability before changing its label")
        observations.append({"year":y,"state":"original-source-rechecked","sourceUrl":url(y),
                             "originalSha256":candidate["sourceSha256"],"freshSourceVerified":True})
        if y in previous and candidate["summaryCount"] < previous[y]["summaryCount"]*0.97:
            raise ValueError(f"Unexpected city ID count contraction for {y}")
        candidates[y]=candidate
    if not candidates or set(previous)-set(candidates) or set(candidates)!=set(range(FIRST_YEAR,max(candidates)+1)): raise ValueError("Published city-year source disappeared or has a gap")
    # No writes until every requested official file validates. Preserve exact
    # workbook content and don't restamp unchanged checks.
    for y,candidate in candidates.items():
        if y in retained: continue  # no archived snapshot write or date restamp
        (dest/f"{y}.json").write_text(json.dumps(candidate,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    index_bytes=(json.dumps({"years":sorted(candidates)},separators=(",",":"))+"\n").encode("utf-8")
    if not (dest/"index.json").exists() or (dest/"index.json").read_bytes()!=index_bytes:
        (dest/"index.json").write_bytes(index_bytes)
    print(json.dumps({"citySourceReview": observations},separators=(",",":")))

if __name__=="__main__": main()
