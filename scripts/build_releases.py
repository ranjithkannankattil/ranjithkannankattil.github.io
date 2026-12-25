"""New films in cinemas and on OTT, for ranjithkb.com/movies.html#/new.

Malayalam and English films with their cinema date, OTT date and platform in India, the UK, Italy and China.
Everything comes from the movies-api Worker (TMDB dates, JustWatch platforms). OTT dates are often missing for
Malayalam films, so this also remembers the first day a film was seen on a platform in each country.
Director, cast, story and ratings come from the Worker's film page (TMDB + OMDb); budget and box office also from the
film's English Wikipedia infobox, because TMDB rarely has them for Malayalam films.
Runs from .github/workflows/build-releases.yml; output goes to the releases-data branch. No Claude, no Gemini.
"""
import argparse
import datetime as dt
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://api.ranjithkb.com"
UA = "ranjithkb.com new releases (hello@ranjithkb.com)"
COUNTRIES = ("IN", "GB", "IT", "CN")
KEEP_DAYS = 300   # how long a film is followed after its first release
OLD_DAYS = 400    # older than this = an old film back in cinemas, not a new release
GAP_DAYS = 4      # after a longer break, "first seen today" would be a wrong date
MAX_DETAILS = 330  # film pages read per run: each may use one of OMDb's 1,000 free requests a day


class Gone(Exception):
    pass


def get(path, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raise Gone(path) from e
            last = e
        except Exception as e:  # noqa: BLE001
            last = e
        time.sleep(3 * (i + 1))
    raise RuntimeError(f"{path}: {last}")


def tidy(names):
    """One name per platform: 'Netflix' and 'Netflix Standard with Ads' are the same place to a viewer."""
    out, had = [], set()
    for n in names or []:
        n = re.sub(r"\s+(Standard|Basic)?\s*with Ads$", "", n).strip()
        n = re.sub(r"\s+(Amazon|Apple TV)\s+Channel$", "", n).strip()
        key = re.sub(r"\W", "", n).lower()   # 'Sony Liv' = 'Sonyliv'
        if n and key not in had:
            had.add(key)
            out.append(n)
    return out


def days(a, b):
    return (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days


def ott(w, since, today):
    """(date, how) of the OTT release in one country. how: 'listed' = TMDB's date, 'seen' = first day we saw it."""
    dig = w.get("digital")
    if dig and dig > today:
        # already on a platform although the listed date is ahead: the listed date can't be right
        if w.get("on"):
            return (since, "seen") if since else (None, None)
        return dig, "listed"
    if w.get("on") and since:
        # a rental date weeks before the subscription release isn't when it reached the platform
        return (dig, "listed") if dig and days(dig, since) <= 10 else (since, "seen")
    return (dig, "listed") if dig else (None, None)


def merge(facts, seen, known, fresh, today):
    """The record the page reads. `seen` {country: date or ''} is updated in place; '' = already there, date unknown."""
    r = {}
    for c in COUNTRIES:
        src = (facts.get("where") or {}).get(c)
        if not src:
            continue
        w = {k: src[k] for k in ("cinema", "digital", "note", "link") if src.get(k)}
        on, rent = tidy(src.get("stream")), tidy(src.get("rent"))
        if on:
            w["on"] = on[:5]
            if c not in seen:
                seen[c] = today if known and fresh else ""
        if rent:
            w["rent"] = rent[:4]
        date, how = ott(w, seen.get(c), today)
        if date:
            w["ott"], w["how"] = date, how
        if set(w) - {"link"}:
            r[c] = w
    out = {k: facts[k] for k in ("id", "t", "ot", "l", "d", "p", "g", "v") if facts.get(k)}
    out["r"] = r
    return out


def shorten(text, limit=700):
    text = " ".join((text or "").split())
    if len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
    return cut[:end + 1] if end > 200 else cut.rsplit(" ", 1)[0] + "…"


def details(m, old, today):
    """What the list shows about the film itself, from the Worker's /movie/{id} answer."""
    r = m.get("ratings") or {}
    names = lambda key, n: [p["name"] for p in m.get(key) or []][:n]  # noqa: E731
    x = {
        "at": today, "g": names("genres", 4), "min": m.get("runtime"), "dir": names("directors", 3), "cast": names("cast", 6),
        "wri": names("writers", 3), "mus": names("composer", 2), "plot": shorten(m.get("overview")), "tag": m.get("tagline"),
        "kw": names("keywords", 8), "imdb": r.get("imdb"), "rt": r.get("rt"), "mc": r.get("mc"),
        "aw": m.get("awards"), "bud": m.get("budget"), "rev": m.get("revenue"), "us": m.get("boxOffice"),
        "tr": m.get("trailer"), "tt": m.get("imdb"),
    }
    keep = ["gross", "wbud", "wiki"]
    if "limit" in str(m.get("ratingsNote") or "").lower():
        keep += ["imdb", "rt", "mc", "aw", "us"]   # OMDb's daily allowance is used up: the last ratings beat none
    for k in keep:
        x[k] = (old or {}).get(k)
    return {k: v for k, v in x.items() if v not in (None, "", [])}


def due(f, today):
    """New films are read again every 2 days while their ratings settle, older ones weekly."""
    x = f.get("x")
    return not x or days(x["at"], today) >= (2 if abs(days(f["d"], today)) <= 60 else 7)


def plain_money(raw):
    """'{{estimation}} {{INR}}50 crore<ref>…</ref>' → 'est. ₹50 crore'. None when it can't be read safely."""
    t = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>", "", raw or "", flags=re.S)
    t = re.sub(r"\{\{\s*(?:est\.?|estimation|estimated)\s*(?:\|[^{}]*)?\}\}", "est. ", t, flags=re.I)
    t = re.sub(r"\{\{\s*INR ?Convert\s*\|\s*([\d.,–-]+)\s*\|\s*c[^{}]*\}\}", r"₹\1 crore", t, flags=re.I)
    t = re.sub(r"\{\{\s*(?:INR|Indian rupees?|₹)\s*\|?([^{}|]*)(?:\|[^{}]*)?\}\}", r"₹\1", t, flags=re.I)
    t = re.sub(r"\{\{\s*(?:US\$|USD)\s*\|?([^{}|]*)(?:\|[^{}]*)?\}\}", r"$\1", t, flags=re.I)
    t = re.sub(r"\{\{\s*(?:nowrap|small|nbsp)\s*\|?([^{}|]*)\}\}", r"\1 ", t, flags=re.I)
    t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
    t = re.split(r"<br\s*/?>", t)[0]
    t = " ".join(re.sub(r"<[^>]+>|&nbsp;|'{2,}", " ", t).split())
    t = re.sub(r"₹\s+", "₹", t)
    if re.search(r"[{}|\[\]=]", t) or not re.search(r"\d", t) or not re.search(r"[₹$£€]|Rs", t) or len(t) > 60:
        return None
    return t


def infobox(text, field):
    m = re.search(r"^\s*\|\s*" + field + r"\s*=[ \t]*(.*?)(?=^\s*\|\s*\w+\s*=|^\s*\}\})", text, flags=re.S | re.M)
    return plain_money(m.group(1)) if m else None


def web(url, data=None):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def add_wikipedia(films):
    """Budget and gross from each film's own English Wikipedia article, found by IMDb id, never by title."""
    by_tt = {f["x"]["tt"]: f for f in films if re.fullmatch(r"tt\d+", (f.get("x") or {}).get("tt", ""))}
    if not by_tt:
        return 0
    ids = " ".join(f'"{t}"' for t in by_tt)
    query = (f"SELECT ?tt ?page WHERE {{ VALUES ?tt {{ {ids} }} ?f wdt:P345 ?tt . "
             "?page schema:about ?f ; schema:isPartOf <https://en.wikipedia.org/> . }")
    rows = web("https://query.wikidata.org/sparql?format=json", urllib.parse.urlencode({"query": query}).encode())["results"]["bindings"]
    pages = {urllib.parse.unquote(r["page"]["value"].rsplit("/wiki/", 1)[1]).replace("_", " "): by_tt[r["tt"]["value"]] for r in rows}
    names, found = list(pages), 0
    for i in range(0, len(names), 20):
        q = urllib.parse.urlencode({"action": "query", "format": "json", "formatversion": 2, "prop": "revisions", "rvprop": "content",
                                    "rvslots": "main", "rvsection": 0, "titles": "|".join(names[i:i + 20])})
        for pg in web("https://en.wikipedia.org/w/api.php?" + q).get("query", {}).get("pages", []):
            f = pages.get(pg["title"])
            if not f or not pg.get("revisions"):
                continue
            text, x = pg["revisions"][0]["slots"]["main"]["content"], f["x"]
            x["wiki"] = "https://en.wikipedia.org/wiki/" + urllib.parse.quote(pg["title"].replace(" ", "_"))
            for key, field in (("gross", "gross"), ("wbud", "budget")):
                v = infobox(text, field)
                if v:
                    x[key] = v
                else:
                    x.pop(key, None)
            found += "gross" in x
        time.sleep(1)
    return found


def load(path, default):
    try:
        return json.loads(pathlib.Path(path).read_text())
    except (OSError, ValueError):
        return default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--prev", default="prev")
    a = ap.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    today = now.date().isoformat()
    prev = load(f"{a.prev}/releases.json", {"films": []})
    seen_all = load(f"{a.prev}/seen.json", {})
    old = {f["id"]: f for f in prev["films"]}
    fresh = bool(prev.get("updated")) and days(prev["updated"][:10], today) <= GAP_DAYS

    ids = []
    for lang in ("ml", "en"):
        got = get(f"/releases?lang={lang}")["ids"]
        if len(got) < 10:
            sys.exit(f"Only {len(got)} {lang} films listed: something is wrong, yesterday's list stays up")
        ids += got
    ids += [i for i, f in old.items() if days(f.get("d") or today, today) <= KEEP_DAYS]
    ids = list(dict.fromkeys(ids))

    films, failed = [], 0
    for i in ids:
        try:
            facts = get(f"/release/{i}")
        except Gone:
            continue   # TMDB merged or deleted the entry
        except RuntimeError as e:
            failed += 1
            print(e)
            if i in old:
                films.append(old[i])
            continue
        # the lists give a country's own date, so a 1994 film shown again this month looks new there
        if not facts.get("d") or days(facts["d"], today) > OLD_DAYS:
            continue
        seen = seen_all.setdefault(str(i), {})
        films.append(merge(facts, seen, i in old, fresh, today))
        time.sleep(0.1)
    if failed > len(ids) / 4:
        sys.exit(f"{failed} of {len(ids)} films failed: yesterday's list stays up")

    for f in films:
        if old.get(f["id"], {}).get("x"):
            f["x"] = old[f["id"]]["x"]
    todo = sorted((f for f in films if due(f, today)), key=lambda f: (bool(f.get("x")), abs(days(f["d"], today))))[:MAX_DETAILS]
    missed = 0
    for f in todo:
        try:
            f["x"] = details(get(f"/movie/{f['id']}"), f.get("x"), today)
        except (Gone, RuntimeError, KeyError, TypeError) as e:
            missed += 1
            print("details", f["id"], e)
            if missed > 20:
                break   # the service is having a bad moment; the next run carries on
        time.sleep(0.1)
    try:
        grosses = add_wikipedia(films)
    except Exception as e:  # noqa: BLE001 — box office is an extra: the list must still go out
        grosses = f"failed ({e})"

    keep = {str(f["id"]) for f in films}
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    dump = lambda name, d: (out / name).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))  # noqa: E731
    dump("releases.json", {"updated": now.strftime("%Y-%m-%dT%H:%MZ"), "films": films})
    dump("seen.json", {k: v for k, v in seen_all.items() if k in keep and v})
    lines = [f"## New releases, {today}", f"{len(films)} films followed, {failed} could not be read"]
    lines.append(f"{len(todo)} film pages read, {missed} failed; Wikipedia box office: {grosses}")
    for lang in ("ml", "en"):
        fl = [f.get("x", {}) for f in films if f["l"] == lang]
        n = lambda *ks: sum(any(k in x for k in ks) for x in fl)  # noqa: E731
        lines.append(f"- {lang}: {len(fl)} films, director {n('dir')}, cast {n('cast')}, story {n('plot')}, IMDb {n('imdb')}, "
                     f"RT {n('rt')}, Metacritic {n('mc')}, box office {n('gross', 'rev', 'us')}")
    for lang in ("ml", "en"):
        fl = [f for f in films if f["l"] == lang]
        for c in COUNTRIES:
            lines.append(f"- {lang} {c}: {sum('cinema' in f['r'].get(c, {}) for f in fl)} cinema dates, "
                         f"{sum('ott' in f['r'].get(c, {}) for f in fl)} OTT dates, {sum('on' in f['r'].get(c, {}) for f in fl)} streaming")
    (out / "report.txt").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
