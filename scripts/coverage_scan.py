#!/usr/bin/env python3
"""Station coverage scan (run by hand on GitHub: "Station coverage scan" workflow). Reports only, changes nothing.

Looks in open, public directories for working stations Radio Velvet doesn't list yet:
  1. Radio Browser by place, not by language tag: Indian states and single-language countries whose stations are often
     untagged (Telugu, Kannada, Bengali, Odia, Nepali, Sinhala ...).
  2. Radio Browser languages with many working stations that no collection searches for yet.
  3. The Icecast directory (dir.xiph.org), where stations list themselves, searched by language name.
Each candidate is tested with the same stream test as the twice-daily check. Writes scripts/coverage-scan.json and a
Markdown summary (scripts/coverage-scan.md).
"""
from __future__ import annotations

import concurrent.futures as cf
import html
import json
import re
import sys
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import check_streams as cs            # noqa: E402
import build_collections as bc        # noqa: E402
from discover_stations import sane_name, PROPAGANDA, REGION_LOCKED, REMOVED_URLS   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PER_SOURCE = 25        # candidates tested per collection per source

# Radio Browser places -> collection. Only places where most stations speak that language.
PLACES = {
    # English folk (his ask, 1 Jan 2027): by genre tag, English-language stations only
    "english-music": [{"tag": "folk", "language": "english"}, {"tag": "folk", "countrycode": "GB"}, {"tag": "folk", "countrycode": "IE"},
                      {"tag": "celtic", "language": "english"}, {"tag": "americana"}, {"tag": "singer-songwriter"},
                      {"tag": "bluegrass"}, {"tag": "acoustic", "language": "english"}, {"tag": "folk rock"}],
    "telugu":   [{"countrycode": "IN", "state": "Andhra Pradesh"}, {"countrycode": "IN", "state": "Telangana"}],
    "kannada":  [{"countrycode": "IN", "state": "Karnataka"}],
    "bengali":  [{"countrycode": "IN", "state": "West Bengal"}, {"countrycode": "BD"}],
    "odia":     [{"countrycode": "IN", "state": "Odisha"}, {"countrycode": "IN", "state": "Orissa"}],
    "bhojpuri": [{"countrycode": "IN", "state": "Bihar"}],
    "malayalam": [{"countrycode": "IN", "state": "Kerala"}, {"name": "malayalam"}, {"tag": "malayalam"}, {"name": "kerala"},
                  {"tag": "kerala"}, {"language": "malayalam"}, {"name": "malabar"}, {"name": "kochi"}, {"name": "thrissur"}],
    "tamil":    [{"countrycode": "IN", "state": "Tamil Nadu"}],
    "punjabi":  [{"countrycode": "IN", "state": "Punjab"}],
    "nepali":   [{"countrycode": "NP"}],
    "sinhala":  [{"countrycode": "LK"}],
    "vietnamese": [{"countrycode": "VN"}],
    "amharic":  [{"countrycode": "ET"}],
    "macedonian": [{"countrycode": "MK"}],
    "lithuanian": [{"countrycode": "LT"}],
    "azerbaijani": [{"countrycode": "AZ"}],
    "luganda":  [{"countrycode": "UG"}],
    "bambara":  [{"countrycode": "ML"}],
}
XIPH_WORDS = {"malayalam": "malayalam", "tamil": "tamil", "telugu": "telugu", "kannada": "kannada", "bengali": "bengali",
              "hindi": "hindi", "punjabi": "punjabi", "nepali": "nepali", "sinhala": "sinhala", "urdu": "urdu",
              "odia": "odia", "persian": "persian", "kurdish": "kurdish", "amharic": "amharic", "vietnamese": "vietnam"}


def rb(path: str, q: dict | None = None) -> list:
    for host in ("de1", "fi1", "nl1", "at1"):
        try:
            u = f"https://{host}.api.radio-browser.info/json/{path}" + ("?" + urllib.parse.urlencode(q) if q else "")
            return json.loads(cs.http_get(u, timeout=40))
        except Exception:  # noqa: BLE001
            continue
    return []


def have_index():
    cols = cs.load_collections()
    files = {}
    for c in cols:
        p = ROOT / "js" / "stations" / f"{c['id']}.js"
        if p.exists():
            files[c["id"]] = cs.load_stations(p)[1]
    urls = {bc.norm_url(u) for sts in files.values() for s in sts for u in s["streams"] + s.get("exclude", [])}
    names = {c: {re.sub(r"[^\w]", "", s["name"].lower()) for s in sts} for c, sts in files.items()}
    return cols, files, urls, names


def candidate(r: dict, urls: set, names: set) -> dict | None:
    raw = (r.get("url_resolved") or r.get("url") or "").strip()
    if not raw.startswith("http"):
        return None
    u = bc.norm_url(raw)
    name = re.sub(r"\s*\([^)]{18,}\)", "", bc.clean(r.get("name") or "")).strip(" ,-–")
    nk = re.sub(r"[^\w]", "", name.lower())
    if not nk or u in urls or nk in names or u in REMOVED_URLS or bc.BLOCK.search(name) or PROPAGANDA.search(name):
        return None
    if not sane_name(name) or (REGION_LOCKED.search(u) and (r.get("countrycode") or "").upper() == "US"):
        return None
    return {"name": name, "url": u, "country": r.get("countrycode") or "", "state": r.get("state") or "",
            "language": r.get("language") or "", "tags": (r.get("tags") or "")[:80], "clicks": r.get("clickcount") or 0,
            "votes": r.get("votes") or 0, "homepage": r.get("homepage") or ""}


def xiph(word: str) -> list[dict]:
    """dir.xiph.org search results: name + listen link (.m3u / .xspf), resolved to the stream URL."""
    out = []
    try:
        page = cs.http_get("https://dir.xiph.org/search?q=" + urllib.parse.quote(word), timeout=30)
    except Exception as e:  # noqa: BLE001
        print("xiph", word, "not read:", e)
        return out
    for block in re.split(r'<div class="card', page)[1:]:
        nm = re.search(r'<h5[^>]*>(.*?)</h5>', block, re.S)
        link = re.search(r'href="([^"]+\.(?:m3u|xspf)[^"]*)"', block) or re.search(r'href="(https?://[^"]+/[^"]*)"[^>]*>\s*(?:Play|Listen)', block)
        if not nm or not link:
            continue
        name = re.sub(r"<[^>]+>", "", html.unescape(nm.group(1))).strip()
        href = urllib.parse.urljoin("https://dir.xiph.org/", html.unescape(link.group(1)))
        stream = href
        if re.search(r"\.(m3u|xspf)", href):
            try:
                body = cs.http_get(href, timeout=20)
                m = re.search(r"https?://[^\s<\"]+", body)
                stream = m.group(0) if m else ""
            except Exception:  # noqa: BLE001
                stream = ""
        if stream:
            out.append({"name": name, "url_resolved": stream, "tags": word, "clickcount": 0})
    return out


def main() -> None:
    only = set(sys.argv[1:])
    cols, files, urls, names = have_index()
    col_ids = {c["id"] for c in cols}
    plan = []          # (collection, source, candidate)

    # 1. places
    for col, qs in PLACES.items():
        if col not in col_ids or (only and col not in only):
            continue
        seen, n = set(), 0
        rows = [r for q in qs for r in rb("stations/search", dict(q, order="clickcount", reverse="true", hidebroken="true", limit="300"))]
        rows.sort(key=lambda r: -(r.get("clickcount") or 0))
        for r in rows:
            c = candidate(r, urls, names.get(col, set()))
            if c and c["url"] not in seen:
                seen.add(c["url"]); plan.append((col, "radio-browser by place or name", c)); n += 1
                if n >= (60 if col == "english-music" else PER_SOURCE):
                    break

    # 3. Icecast directory
    for col, word in XIPH_WORDS.items():
        if col not in col_ids or (only and col not in only):
            continue
        n = 0
        for r in xiph(word):
            c = candidate(r, urls, names.get(col, set()))
            if c:
                plan.append((col, "icecast directory", c)); n += 1
                if n >= PER_SOURCE:
                    break

    # 2. languages nobody searches for yet
    searched = {l.lower() for c in cols for l in c.get("rb", [])}
    langs = [l for l in rb("languages") if (l.get("stationcount") or 0) >= 25 and l["name"].lower() not in searched]
    langs.sort(key=lambda l: -l["stationcount"])

    print(f"testing {len(plan)} candidates")
    with cf.ThreadPoolExecutor(max_workers=32) as ex:
        res = list(ex.map(lambda p: cs.test_stream(p[2]["url"]), plan))
    found = {}
    for (col, src, c), (status, detail) in zip(plan, res):
        c["works"] = status == cs.OK
        c["test"] = detail if isinstance(detail, str) else str(detail)
        c["source"] = src
        found.setdefault(col, []).append(c)

    report = {"collections": found, "new_languages": [{"name": l["name"], "stations": l["stationcount"]} for l in langs[:40]]}
    (ROOT / "scripts" / "coverage-scan.json").write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    md = ["# Station coverage scan", ""]
    for col, cs_ in sorted(found.items()):
        ok = [c for c in cs_ if c["works"]]
        md.append(f"## {col}: {len(ok)} of {len(cs_)} candidates play")
        md += [f"- {c['name']} ({c['country']}{', ' + c['state'] if c['state'] else ''}; {c['source']}; {c['clicks']} plays) {c['url']}" for c in ok]
        md.append("")
    md.append("## Languages with 25+ stations that no collection searches yet")
    md += [f"- {l['name']}: {l['stationcount']}" for l in langs[:40]]
    (ROOT / "scripts" / "coverage-scan.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("\n".join(md))


if __name__ == "__main__":
    main()
