#!/usr/bin/env python3
"""Read-only raw SSR postflight for Compare Fishing Pages 3; no Google/browser grading."""
import html, json, re, subprocess, sys
from html.parser import HTMLParser
from urllib.parse import urljoin
from collections import defaultdict

ORIGIN = "https://texasdefined.com"
T = "/fishing/techniques"
DESCRIPTIONS = {
    "vertical-jigging": "Learn how to fish slabs or spoons vertically near the bottom, with a TPWD Lake Tawakoni example and setup tips for Texas lakes.",
    "soft-plastics": "Choose a rig and weight for Texas bass: fish Rayburn vegetation and brush, or use a lighter soft-plastic presentation in Canyon Lake’s clear water.",
    "crankbaits": "Match crankbait running depth to the water: work rock at Lake Texoma, then compare Canyon Lake points and timber before choosing your retrieve.",
    "spinnerbaits": "Choose blade flash, vibration and retrieve speed for Texas bass. Compare Lake Fork’s spring shoreline with wind and vegetation at Sam Rayburn.",
    "topwater": "Choose a walking bait, popper or frog by cover and surface activity. Compare Canyon Lake’s rocky points with Sam Rayburn vegetation.",
}
PATHS = [T] + [f"{T}/{s}" for s in [*DESCRIPTIONS, "trolling", "jigs-and-minnows", "live-bait", "cut-bait"]] + [
    "/fishing/regulations", "/fishing/species", "/fishing/species/largemouth-bass",
    "/fishing/compare", "/fishing/lakes", "/fishing/plan",
]
EDGES = [(T+"/live-bait", T+"/cut-bait"), (T+"/cut-bait", T+"/live-bait"),
         ("/fishing/compare", "/fishing/lakes#lake-finder")]

class Page(HTMLParser):
    def __init__(self, body, url):
        super().__init__(convert_charrefs=True)
        self.url, self.canonical, self.meta, self.ids = url, [], defaultdict(list), set()
        self.h1, self.main_h1, self.links, self.schema = 0, 0, set(), []
        self.main, self.ignored, self.script = 0, [], None
        self.feed(body)
        self.close()

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag in {"template", "noscript", "style", "script"}:
            if tag == "script" and not self.ignored and a.get("type") == "application/ld+json":
                self.script = ""
            self.ignored.append(tag)
            return
        if self.ignored:
            return
        if tag == "main":
            self.main += 1
        if tag == "h1":
            self.h1 += 1
            self.main_h1 += bool(self.main)
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonical.append(a.get("href"))
        if tag == "meta":
            self.meta[(a.get("name") or a.get("property") or "").lower()].append(a.get("content") or "")
        if self.main and a.get("id"):
            self.ids.add(a["id"])
        if self.main and tag == "a" and a.get("href") and "nofollow" not in a.get("rel", "").lower().split():
            self.links.add(urljoin(self.url, a["href"]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if self.ignored:
            if tag == self.ignored[-1]:
                self.ignored.pop()
                if tag == "script" and self.script is not None:
                    self.schema.append(self.script)
                    self.script = None
            return
        if tag == "main":
            self.main = max(0, self.main - 1)

    def handle_data(self, data):
        if self.script is not None:
            self.script += data

def get(url):
    # Curl does not follow redirects; the body and final headers are separated with write-out.
    proc = subprocess.run(["curl", "--disable", "--fail-early", "--silent", "--show-error",
                           "--connect-timeout", "5", "--max-time", "15", "--max-filesize", "5000000",
                           "--header", "Cache-Control: no-cache, no-store", "--write-out", "\n%{json}\n%{header_json}\n", url],
                          check=True, capture_output=True, encoding="utf-8")
    body, meta, headers = proc.stdout.rstrip("\n").rsplit("\n", 2)
    return json.loads(meta)["response_code"], json.loads(headers), body

def audit(expected, fetch):
    assert len(PATHS) == len(set(PATHS)) == 16
    rows, docs = {}, {}
    stop = None
    for path in PATHS:
        row = rows[path] = {"path":path, "failures":[]}
        bad = row["failures"].append
        if stop is not None:
            bad("not_run_after_" + stop)
            continue
        try:
            url = ORIGIN + path
            status, headers, body = fetch(url)
            worker = headers.get("x-texasdefined-worker-version", [])
            row.update(http=status, worker=worker)
            if worker != [expected] or status == 429 or status >= 500:
                stop = "release_mismatch" if worker != [expected] else "upstream_" + str(status)
                bad(stop)
                continue
            if status != 200 or not any(re.match(r"^text/html(?:;|$)", v, re.I) for v in headers.get("content-type", [])):
                bad("not_200_html")
                continue
            d = docs[path] = Page(body, url)
            if d.canonical != [url]:
                bad("canonical_not_exact")
            if d.h1 != 1 or d.main_h1 != 1:
                bad("expected_one_h1_in_main")
            directives = d.meta["robots"] + d.meta["googlebot"] + d.meta["bingbot"] + headers.get("x-robots-tag", [])
            if re.search(r"(?<![\w-])(?:noindex|none)(?![\w-])", " ".join(directives), re.I):
                bad("not_indexable")
            schemas = []
            for block in d.schema:
                try:
                    data = json.loads(block)
                    if not isinstance(data, (dict, list)):
                        raise ValueError("structured data must have an object or array")
                    schemas.extend(data if isinstance(data, list) else data.get("@graph", [data]))
                except (TypeError, ValueError):
                    bad("invalid_json_ld")
            row.update(canonicals=d.canonical, h1=d.h1, main_h1=d.main_h1,
                       robots=directives, json_ld_scripts=len(d.schema))
            want = DESCRIPTIONS.get(path.removeprefix(T+"/"))
            if want:
                row.update(description=d.meta["description"], og_description=d.meta["og:description"])
                if d.meta["description"] != [want]:
                    bad("description_not_exact")
                if d.meta["og:description"] != [want]:
                    bad("og_description_not_exact")
                if [x.get("description") for x in schemas if isinstance(x, dict) and
                    x.get("@type") == "WebPage" and x.get("url") == url] != [want]:
                    bad("webpage_json_ld_description_not_exact")
            elif d.meta["og:description"] and d.meta["og:description"] != d.meta["description"]:
                bad("og_description_differs_from_meta")
        except Exception as exc:
            stop = "request_or_parse_error"
            bad(stop)
            row["detail"] = str(exc)
    edges = []
    for path, target in EDGES:
        leaf, _, anchor = target.partition("#")
        found = bool(path in docs and ORIGIN+target in docs[path].links)
        valid = not anchor or bool(leaf in docs and anchor in docs[leaf].ids)
        edges.append({"source":path,"target":target,"main_followable_href":found,"target_fragment_in_main":valid if anchor else None})
        if not found or not valid:
            rows[path]["failures"].append("edge_not_observed:" + target)
    return {"expected_worker":expected,"scope":len(PATHS),"passed":sum(not r["failures"] for r in rows.values()),
            "stopped":stop,"rows":list(rows.values()),"edges":edges}

def self_test():
    def feed(url, mode=""):
        path = url.removeprefix(ORIGIN)
        want = DESCRIPTIONS.get(path.removeprefix(T+"/"), "Fixture overview")
        canonical = url if mode != "canonical" else ORIGIN
        tags = f'<link rel="canonical" href="{canonical}"><meta name="description" content="{html.escape(want)}"><meta property="og:description" content="{html.escape(want if mode != "og" else "Wrong")}">'
        payload = {"@graph":[{"@type":"WebPage","url":url,"description":want}]}
        tags += '<script type="application/ld+json">'+(json.dumps(payload) if mode != "schema" else "{bad")+'</script>'
        content = '<h1>Page title</h1>' + "".join(f'<a href="{href}">Link</a>' for source, href in EDGES if source == path and mode != "edge")
        if path == "/fishing/lakes" and mode != "anchor":
            content += '<section id="lake-finder"></section>'
        headers = {"x-texasdefined-worker-version":["right" if mode != "worker" else "wrong"],"content-type":["text/html"]}
        if mode == "robots":
            headers["x-robots-tag"] = ["googlebot: noindex"]
        return 200, headers, f"<html><head>{tags}</head><body><main>{content}</main></body></html>"
    seen = []
    out = audit("right", lambda url:(seen.append(url),feed(url))[1])
    assert out["passed"] == len(seen) == 16
    for mode, path, message in [("canonical",T,"canonical_not_exact"),("robots",T,"not_indexable"),
                                ("og",T+"/topwater","og_description_not_exact"),("schema",T+"/topwater","invalid_json_ld"),
                                ("edge",T+"/live-bait","edge_not_observed:"+T+"/cut-bait")]:
        rows = audit("right", lambda url:feed(url,mode if url==ORIGIN+path else ""))["rows"]
        assert message in next(row["failures"] for row in rows if row["path"]==path)
    assert not audit("right",lambda url:feed(url,"anchor"))["edges"][-1]["target_fragment_in_main"]
    seen.clear()
    assert audit("right",lambda url:(seen.append(url),feed(url,"worker"))[1])["stopped"] == "release_mismatch"
    assert len(seen)==1
    print("PASS exact 16-route scope, positive metadata/edges, wrong canonical/OG, invalid JSON-LD, noindex, missing href/target and first-request Worker stop")

if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]:
        self_test()
    elif len(sys.argv) == 2 and re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", sys.argv[1]):
        result = audit(sys.argv[1],get)
        print(json.dumps(result,indent=2,ensure_ascii=False))
        sys.exit(result["passed"] != len(PATHS))
    else:
        sys.exit("usage: python3 verify-compare-fishing-pages-3.py EXPECTED_WORKER_UUID | --self-test")
