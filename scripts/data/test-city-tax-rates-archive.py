"""Exact non-network archive disposition and fail-closed city source tests."""
import contextlib, io, json, pathlib, runpy, sys, unittest, urllib.error
from unittest.mock import patch
SOURCE=pathlib.Path("scripts/data/refresh-city-tax-rates.py")
FIXTURE=pathlib.Path("src/data/property/city-rates/2021.json")
M=runpy.run_path(str(SOURCE))
raw=FIXTURE.read_bytes()
prior=json.loads(raw)
def http(url,code):
    return urllib.error.HTTPError(url,code,"test",{},None)
class ArchiveTests(unittest.TestCase):
    def test_pinned_archive_retention(self):
        self.assertEqual(M["git_blob_sha"](raw),M["ARCHIVED_2021_BLOB"])
        with contextlib.redirect_stdout(io.StringIO()) as log:
            receipt=M["retain_archived_2021"](2021,http(M["ARCHIVED_2021_SOURCE"],404),raw,prior)
        self.assertFalse(receipt["freshSourceVerified"])
        self.assertEqual(receipt["state"],"historical-retained-source-unavailable")
        self.assertIn("NOT freshly reverified",log.getvalue())
        self.assertEqual(receipt["originalSha256"],prior["sourceSha256"])
    def test_no_generic_http_tolerance(self):
        for year,source,status,content,fixture in [
            (2022,M["url"](2022),404,raw,prior),
            (2021,M["ARCHIVED_2021_SOURCE"],403,raw,prior),
            (2021,M["ARCHIVED_2021_SOURCE"],503,raw,prior),
            (2021,M["ARCHIVED_2021_SOURCE"],410,raw,prior),
            (2021,"https://example.com/2021-city-rates-levies.xlsx",404,raw,prior),
            (2021,M["ARCHIVED_2021_SOURCE"],404,raw+b" ",prior),
            (2021,M["ARCHIVED_2021_SOURCE"],404,None,prior),
            (2021,M["ARCHIVED_2021_SOURCE"],404,raw,None),
            (2021,M["ARCHIVED_2021_SOURCE"],404,raw,dict(prior,versionDates=["2027-01-01"])),
            (2021,M["ARCHIVED_2021_SOURCE"],404,raw,dict(prior,summaryCount=1)),
            (2021,M["ARCHIVED_2021_SOURCE"],404,raw,dict(prior,sourceSha256="0"*64)),
        ]:
            with self.subTest(year=year,status=status,source=source):
                with self.assertRaises(urllib.error.HTTPError):
                    M["retain_archived_2021"](year,http(source,status),content,fixture)
    def test_fetch_rejects_future_and_unexpected_source_identity_before_read(self):
        g=M["fetch"].__globals__
        with patch.object(g["urllib"].request,"urlopen") as net:
            with self.assertRaises(ValueError): M["fetch"](2026)
            net.assert_not_called()
        class Response:
            status=200
            def __enter__(self): return self
            def __exit__(self,*args): pass
            def geturl(self): return "https://example.com/2022-city.xlsx"
            def read(self,*args): raise AssertionError("Read incorrect source")
        with patch.object(g["urllib"].request,"urlopen",return_value=Response()):
            with self.assertRaises(ValueError): M["fetch"](2022)
        class BadStatus(Response):
            status=206
            def geturl(self): return M["url"](2022)
        with patch.object(g["urllib"].request,"urlopen",return_value=BadStatus()):
            with self.assertRaises(ValueError): M["fetch"](2022)
    def test_main_archived_snapshot_never_written_and_current_sources_strict(self):
        files={f"{y}.json":(json.dumps(dict(prior,year=y,sourceUrl=M["url"](y)),ensure_ascii=False,separators=(",",":"))+"\n").encode() for y in range(2022,2026)}
        files["2021.json"]=raw
        files["index.json"]=b'{"years":[2021,2022,2023,2024,2025]}\n'
        writes=[]; requested=[]
        original=dict(files)
        class Path:
            def __init__(self,name): self.name=str(name).split("/")[-1]
            def mkdir(self,**kw): pass
            def glob(self,pattern): return [Path(n) for n in files if n!="index.json"]
            @property
            def stem(self): return self.name.split(".")[0]
            def __truediv__(self,n): return Path(n)
            def exists(self): return self.name in files
            def read_bytes(self): return files[self.name]
            def write_bytes(self,b): writes.append(self.name); files[self.name]=b
            def write_text(self,s,**kw): self.write_bytes(s.encode())
        def fetch(y):
            requested.append(y)
            if y==2021: raise http(M["url"](y),404)
            return json.loads(files[f"{y}.json"])
        g=M["main"].__globals__
        with patch.dict(g,{"fetch":fetch}),patch.object(g["pathlib"],"Path",Path),patch.object(sys,"argv",["archive-test"]),contextlib.redirect_stdout(io.StringIO()) as log:
            M["main"]()
        self.assertEqual(requested,[2021,2022,2023,2024,2025])
        self.assertNotIn("2021.json",writes)
        self.assertNotIn("index.json",writes)
        self.assertEqual(files,original)
        receipt=json.loads(log.getvalue().splitlines()[-1])["citySourceReview"]
        self.assertFalse(receipt[0]["freshSourceVerified"])
        self.assertTrue(all(x["freshSourceVerified"] for x in receipt[1:]))
        # Other years may not be retained in lieu of original-source validation.
        def wrong(y):
            if y==2021: raise http(M["url"](y),404)
            if y==2022: raise http(M["url"](y),404)
            return fetch(y)
        writes.clear()
        with patch.dict(g,{"fetch":wrong}),patch.object(g["pathlib"],"Path",Path),patch.object(sys,"argv",["archive-test"]),contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(urllib.error.HTTPError): M["main"]()
        self.assertEqual(writes,[])
        # A reappearing but different historical workbook must not overwrite the pin.
        def changed(y):
            if y==2021: return dict(prior,sourceBytes=123456)
            return fetch(y)
        with patch.dict(g,{"fetch":changed}),patch.object(g["pathlib"],"Path",Path),patch.object(sys,"argv",["archive-test"]):
            with self.assertRaises(ValueError): M["main"]()
        self.assertEqual(writes,[])
        # A reappearing exact original is rechecked but must never restamp archive.
        def restored(y): return prior if y==2021 else fetch(y)
        with patch.dict(g,{"fetch":restored}),patch.object(g["pathlib"],"Path",Path),patch.object(sys,"argv",["archive-test"]),contextlib.redirect_stdout(io.StringIO()) as log:
            M["main"]()
        self.assertNotIn("2021.json",writes)
        self.assertIn("review dated reader availability",log.getvalue())
        self.assertTrue(json.loads(log.getvalue().splitlines()[-1])["citySourceReview"][0]["freshSourceVerified"])
if __name__=="__main__": unittest.main()
