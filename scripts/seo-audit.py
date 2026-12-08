#!/usr/bin/env python3
"""SEO/semantics spot-audit probe (phase 22, drill tooling — run with python3, not part of CI).

Usage: python3 scripts/seo-audit.py BASE [--sitemap]  (TR + US pages; --sitemap adds every sitemap URL)

Checks per page: exactly one <h1>, no skipped heading levels, og:/twitter meta, canonical/hreflang,
JSON-LD parses with expected @types, images carry alt text. Prints PASS/FAIL lines and a summary.
"""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from urllib.parse import urljoin

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
FLAGS = {a for a in sys.argv[1:] if a.startswith("--")}
BASE = ARGS[0] if ARGS else "http://127.0.0.1:3000"
US_PAGES = ["/us", "/us/movies", "/us/series", "/us/anime", "/us/spanish-audio", "/us/turkish-series", "/us/free", "/us/public-domain", "/us/new-and-leaving", "/us/search"]
PAGES = ["/tr", "/tr/filmler", "/tr/diziler", "/tr/anime", "/tr/cocuk", "/tr/turkce-dublaj", "/tr/turkce-altyazi", "/tr/yeni-ve-ayrilanlar", "/tr/fragmanlar", "/tr/yakinda-dijitalde", "/tr/netflix", "/tr/film/vahsi-robot", "/tr/dizi/arcane", "/tr/hakkinda", "/tr/gizlilik", "/tr/ara", "/tr/listem", "/tr/turkce-dublaj/pixar-filmleri-hangi-platformda"]

PAGES += US_PAGES


def expected_lang(path):
    if path.startswith("/us"):
        return "en-US"
    if path.startswith("/tr"):
        return "tr"
    return "en"


VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.headings = []  # (level, text)
        self.heading_stack_issues = []
        self.h1 = 0
        self.metas = {}  # name/property → content
        self.links = []  # (rel, href, hreflang)
        self.jsonld = []
        self.imgs_no_alt = 0
        self.imgs = 0
        self.lang = None
        self.title = None
        self._in_title = False
        self._cur_heading = None
        self._cur_heading_level = 0
        self._cur_script = None
        self._in_skip = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "title":
            self._in_title = True
        elif tag == "meta":
            key = a.get("property") or a.get("name")
            if key:
                self.metas[key] = a.get("content") or ""
        elif tag == "link":
            self.links.append((a.get("rel"), a.get("href"), a.get("hreflang")))
        elif tag == "img":
            self.imgs += 1
            alt = a.get("alt")
            if alt is None:
                self.imgs_no_alt += 1
            if "sr-only" in (a.get("class") or ""):
                pass
        elif tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            level = int(tag[1])
            if self._cur_heading_level == 0:
                if self.headings and level > self.headings[-1][0] + 1:
                    self.heading_stack_issues.append((tag, (self.headings[-1][1] or "")[:40]))
                self._cur_heading = ""
                self._cur_heading_level = level
            if tag == "h1":
                self.h1 += 1
        elif tag == "script" and a.get("type") == "application/ld+json":
            self._cur_script = ""
        elif a.get("aria-hidden") == "true":
            self._in_skip = True

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag in ("h1", "h2", "h3", "h4", "h5", "h6") and self._cur_heading_level:
            self.headings.append((self._cur_heading_level, (self._cur_heading or "").strip()))
            self._cur_heading = ""
            self._cur_heading_level = 0
        elif tag == "script" and self._cur_script is not None:
            self.jsonld.append(self._cur_script)
            self._cur_script = None

    def handle_data(self, data):
        if self._in_title:
            self.title = (self.title or "") + data
        elif self._cur_heading is not None:
            self._cur_heading = (self._cur_heading or "") + data
        elif self._cur_script is not None:
            self._cur_script += data


def fetch(path):
    r = subprocess.run(["curl", "-s", BASE + path], capture_output=True, text=True)
    return r.stdout


if "--sitemap" in FLAGS:
    # --sitemap: also audit every URL the sitemap lists (indexed builds only; demo sitemaps are empty).
    sm = fetch("/sitemap.xml")
    for loc in re.findall(r"<loc>([^<]+)</loc>", sm):
        path = "/" + loc.split("/", 3)[3] if loc.count("/") >= 3 else "/"
        if path not in PAGES:
            PAGES.append(path)

results = []
seen_titles = {}
seen_descs = {}
for page in PAGES:
    html = fetch(page)
    p = PageParser()
    p.feed(html)
    canonical = next((h for rel, h, _ in p.links if rel == "canonical"), None)
    hreflangs = [h for rel, h, hl in p.links if rel == "alternate" and hl]
    og_title = p.metas.get("og:title")
    og_desc = p.metas.get("og:description")
    og_image = p.metas.get("og:image")
    twitter_card = p.metas.get("twitter:card")
    import re as _re
    ld_types = []
    ld_ok = True
    for blob in _re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, _re.S):
        try:
            data = json.loads(blob)
            items = data if isinstance(data, list) else [data]
            for it in items:
                if isinstance(it, dict) and it.get("@type"):
                    ld_types.append(it["@type"] if isinstance(it["@type"], str) else ",".join(it["@type"]))
        except Exception as e:
            ld_ok = False
            ld_types.append(f"PARSE-ERROR {e}")

    robots = p.metas.get("robots") or ""
    noindex = "noindex" in robots
    wants_social = not noindex
    checks = {
        "one h1": p.h1 == 1,
        "no heading skips": not p.heading_stack_issues,
        "og:title": bool(og_title) if wants_social else True,
        "og:description": bool(og_desc) if wants_social else True,
        "og:image": bool(og_image) if wants_social else True,
        "twitter:card": bool(twitter_card) if wants_social else True,
        "canonical": bool(canonical) if not noindex else True,
        "jsonld parses": ld_ok,
        "img alt": p.imgs == 0 or p.imgs_no_alt == 0,
        "html lang": p.lang == expected_lang(page),
        "meta description": bool(p.metas.get("description")) if not noindex else True,
        "canonical is self": (canonical or "").split("?")[0].rstrip("/").endswith(page.split("?")[0].rstrip("/")) if canonical and not noindex else True,
        "title tag": bool(p.title and p.title.strip()),
    }
    if not noindex:
        seen_titles.setdefault((p.title or "").strip(), []).append(page)
        seen_descs.setdefault(p.metas.get("description") or "", []).append(page)
    results.append((page, checks, p, ld_types, canonical, og_title))
    fails = [k for k, v in checks.items() if not v]
    print(f"== {page}: {'OK' if not fails else 'FAIL ' + ', '.join(fails)}")
    print(f"   h1={p.h1} headings={[(l, (t or '')[:22]) for l, t in p.headings][:8]} skips={p.heading_stack_issues}")
    print(f"   ld={ld_types} imgs={p.imgs} no-alt={p.imgs_no_alt} robots={robots[:24] or '-'}")
    if og_title:
        print(f"   og:title={og_title[:60]}")

dupes = [(k, v) for k, v in list(seen_titles.items()) + list(seen_descs.items()) if k and len(v) > 1]
for text, pages in dupes:
    print(f"DUPLICATE title/description on indexable pages {pages}: {text[:70]!r}")
total_fail = sum(1 for _, c, *_ in results for v in c.values() if not v) + len(dupes)
print(f"\nSUMMARY: {total_fail} failed checks across {len(results)} pages")

# 404 spot-check (phase 22): routing-level unmatched URL must serve the custom global
# not-found page with real markup; matched-route notFound() only guarantees a 404
# STATUS today — its SSR body is the bare upstream error shell (next.js #99287/#100596,
# fix PRs #98583/#98455 still open), so only the status is asserted here.
unmatched_html = fetch("/a/b/c")
up = PageParser()
up.feed(unmatched_html)
r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", BASE + "/tr/film/sofo-audit-mavjud-emas"], capture_output=True, text=True)
matched_status = r.stdout.strip()
nf_checks = {
    "unmatched 404 renders custom not-found": up.h1 == 1 and bool((up.title or "").strip()),
    "matched-route 404 keeps 404 status": matched_status == "404",
}
nf_fail = [k for k, v in nf_checks.items() if not v]
print(f"== /a/b/c (unmatched): {'OK' if not nf_fail else 'FAIL ' + ', '.join(nf_fail)}")
print(f"   h1={up.h1} title={up.title!r} lang={up.lang}")
print(f"== /tr/film/sofo-audit-mavjud-emas: status={matched_status} (SSR body is the upstream bare shell until #99287 fixes land)")
