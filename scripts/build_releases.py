"""New films in cinemas and on OTT, for ranjithkb.com/movies.html#/new.

Malayalam and English films with their cinema date, OTT date and platform in India, the UK, Italy and China.
Everything comes from the movies-api Worker (TMDB dates, JustWatch platforms). OTT dates are often missing for
Malayalam films, so this also remembers the first day a film was seen on a platform in each country.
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
import urllib.request

API = "https://api.ranjithkb.com"
UA = "ranjithkb.com new releases (hello@ranjithkb.com)"
COUNTRIES = ("IN", "GB", "IT", "CN")
KEEP_DAYS = 300   # how long a film is followed after its first release
OLD_DAYS = 400    # older than this = an old film back in cinemas, not a new release
GAP_DAYS = 4      # after a longer break, "first seen today" would be a wrong date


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

    keep = {str(f["id"]) for f in films}
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    dump = lambda name, d: (out / name).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))  # noqa: E731
    dump("releases.json", {"updated": now.strftime("%Y-%m-%dT%H:%MZ"), "films": films})
    dump("seen.json", {k: v for k, v in seen_all.items() if k in keep and v})
    lines = [f"## New releases, {today}", f"{len(films)} films followed, {failed} could not be read"]
    for lang in ("ml", "en"):
        fl = [f for f in films if f["l"] == lang]
        for c in COUNTRIES:
            lines.append(f"- {lang} {c}: {sum('cinema' in f['r'].get(c, {}) for f in fl)} cinema dates, "
                         f"{sum('ott' in f['r'].get(c, {}) for f in fl)} OTT dates, {sum('on' in f['r'].get(c, {}) for f in fl)} streaming")
    (out / "report.txt").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
