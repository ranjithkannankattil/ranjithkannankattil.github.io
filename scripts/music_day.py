#!/usr/bin/env python3
"""A day in Indian music: the daily Radio Velvet poster (his ask, 11 Dec 2026; automatic, no Claude).

Every night (music-day.yml) this reads Wikipedia's "on this day" births and deaths for the next Indian date, keeps Indian
singers, composers and musicians (Malayalam ones first, then the most-read on Wikipedia), and makes:
  - the poster, 1080 x 1920 like the hand-made 11 December one (names, what they did, born / remembered year; no verses),
    uploaded to R2 at radio/days/<date>.png by the workflow;
  - radio-day.html, the share page ("Share as your status");
  - the day's in-app note in radio-notes.json (id day-<date>, shown up to twice, that day only).
A day with nobody found gets no poster and no note. Facts come only from Wikipedia's own lists: nothing is invented.

  python3 scripts/music_day.py [YYYY-MM-DD] [--dry-run] [--force]
"""
import datetime as dt
import html
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "RadioVelvetMusicDay/1.0 (https://ranjithkb.com/radio.html; hello@ranjithkb.com)"}
MUSIC = re.compile(r"\b(singer|playback|composer|music director|musician|vocalist|lyricist|songwriter|instrumentalist|"
                   r"sitar|sitarist|tabla|veena|violinist|flautist|flute|santoor|sarod|shehnai|mridangam|carnatic|hindustani|"
                   r"ghazal|qawwal|qawwali|thumri|bhajan|classical (vocalist|musician|singer)|percussionist|guitarist|pianist|"
                   r"rapper|music producer|film score)\b", re.I)
INDIAN = re.compile(r"\bIndian\b|\bMalayali\b|\bKeralite\b", re.I)
NOT = re.compile(r"\b(cricketer|politician|actor|actress|footballer|businessman|judge|athlete)\b", re.I)  # unless also music
FIRST = re.compile(r"\bMalayal(am|i)\b|\bKerala\b", re.I)


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return json.loads(r.read())


# Indian singers, composers and musicians born or who died on a day, from Wikidata (the facts behind Wikipedia).
# Wikipedia's own "on this day" lists are too short (12 Dec: four Indians, none in music), so this asks Wikidata.
OCCUPATIONS = ("wd:Q177220 wd:Q2643890 wd:Q36834 wd:Q639669 wd:Q822146 wd:Q753110 wd:Q855091 wd:Q1259917 wd:Q486748 "
               "wd:Q1415090 wd:Q2865819 wd:Q16145150 wd:Q1198887 wd:Q3089940 wd:Q12800682 wd:Q55960555 wd:Q20669622")
# Wikidata can't search by day and month quickly (a "who was born on 12 Dec" question times out), so once a month the job
# asks, one occupation at a time, for every Indian musician known in 6+ Wikipedias with an exact birth or death date,
# and files them by day in js/music-calendar.json. Each night then just reads that day.
CAL = ROOT / "js" / "music-calendar.json"
LIST = """SELECT ?p ?name ?desc ?sl ?b ?bp ?d ?dp ?ml ?en WHERE {
  ?p wdt:P106 wd:%s; wdt:P27 ?c . VALUES ?c { wd:Q668 wd:Q129286 wd:Q1775277 }
  ?p wikibase:sitelinks ?sl . FILTER(?sl >= 6)
  OPTIONAL { ?p p:P569/psv:P569 [ wikibase:timeValue ?b; wikibase:timePrecision ?bp ] }
  OPTIONAL { ?p p:P570/psv:P570 [ wikibase:timeValue ?d; wikibase:timePrecision ?dp ] }
  OPTIONAL { ?p rdfs:label ?name FILTER(LANG(?name) = "en") }
  OPTIONAL { ?p schema:description ?desc FILTER(LANG(?desc) = "en") }
  OPTIONAL { ?en schema:about ?p; schema:isPartOf <https://en.wikipedia.org/> }
  BIND(EXISTS { ?p wdt:P1412 wd:Q36236 } AS ?ml)
}"""


def sparql(q):
    url = "https://query.wikidata.org/sparql?format=json&query=" + urllib.parse.quote(q)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return json.loads(r.read())["results"]["bindings"]
        except Exception as e:
            print("  Wikidata busy, trying again:", e)
    return None


def build_calendar():
    people_by_id = {}
    for occ in OCCUPATIONS.split():
        rows = sparql(LIST % occ.split(":")[1])
        if rows is None:
            print("  skipped", occ); continue
        print(f"  {occ}: {len(rows)} rows")
        for r in rows:
            g = lambda k: r.get(k, {}).get("value")
            name = re.sub(r"\s*\(.*?\)$", "", g("name") or "").strip()
            if not name or re.match(r"^Q\d+$", name):
                continue
            p = people_by_id.setdefault(g("p"), {"name": name, "role": role(g("desc")), "wikis": int(g("sl") or 0), "en": g("en"),
                                                  "ml": g("ml") == "true" or bool(FIRST.search(g("desc") or "")), "ev": {}})
            for k, kind in (("b", "births"), ("d", "deaths")):
                if g(k) and g(k + "p") and int(g(k + "p")) >= 11 and not g(k).startswith("-"):
                    p["ev"][kind] = g(k)[:10]
    cal = {}
    for p in people_by_id.values():
        for kind, date in p["ev"].items():
            cal.setdefault(date[5:10], []).append({"name": p["name"], "role": p["role"], "kind": kind, "year": int(date[:4]),
                                                    "wikis": p["wikis"], "ml": p["ml"], "en": p.get("en")})
    if len(people_by_id) < 200:
        raise SystemExit(f"only {len(people_by_id)} people found; keeping the old calendar")
    for v in cal.values():
        v.sort(key=lambda x: (not x["ml"], -x["wikis"]))
    CAL.write_text(json.dumps({"_about": "Indian singers, composers and musicians by day (MM-DD), from Wikidata; "
                               "rebuilt monthly by scripts/music_day.py --calendar", "built": str(dt.date.today()),
                               "days": dict(sorted(cal.items()))}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"calendar: {len(people_by_id)} people, {len(cal)} days")


def role(desc):
    """'Indian playback singer (1929–2022)' -> 'Playback singer'."""
    r = re.sub(r"\s*\(.*?\)\s*", " ", desc or "").strip()
    r = re.sub(r"^(Indian|Malayali|Keralite)\s+", "", r, flags=re.I)
    r = r.split(",")[0].strip()
    return (r[:1].upper() + r[1:])[:48] if r else "Musician"


def people(day):
    if not CAL.exists() or "--calendar" in sys.argv or \
            (dt.date.today() - dt.date.fromisoformat(json.loads(CAL.read_text(encoding="utf-8"))["built"])).days > 30:
        build_calendar()
    day_list = json.loads(CAL.read_text(encoding="utf-8"))["days"].get(f"{day:%m-%d}", [])
    if "--dry-run" in sys.argv:
        for p in day_list[:25]:
            print(f"   {p['name']} | {p['role']} | {p['kind']} {p['year']} | {p['wikis']} wikis{' | Malayalam' if p['ml'] else ''}")
    seen, out = set(), []
    for p in day_list:
        # Wikidata lists anyone who ever sang (actors too) and British India's people (Pakistan's too): keep only those
        # whose description is about music, and not Pakistani or Bangladeshi
        if p["name"] in seen or not MUSIC.search(p["role"]) or re.search(r"Pakistani|Bangladeshi|Sri Lankan|Nepali", p["role"]):
            continue
        seen.add(p["name"]); out.append({**p, "views": p["wikis"], "first": p["ml"]})
    return out[:3]


MARK = re.sub(r"<svg ", '<svg class="mark" aria-hidden="true" ', (ROOT / "assets/icons/radio-velvet-mark.svg").read_text(encoding="utf-8").strip(), count=1)


FACT = re.compile(r"\b(first|award|awarded|Padma|Bharat Ratna|National Film|Filmfare|honou?red|Grammy|record(ed)?|over [\d,]+|"
                  r"more than [\d,]+|[\d,]{3,} songs|best[- ]known|known as|regarded|pioneer|legend|youngest|only|popular for|"
                  r"introduced|founded|composed (the|music for))\b", re.I)


def sentence(p, limit=170):
    """Who they were and one interesting fact, word for word from the introduction of their English Wikipedia article
    (so nothing is invented): the first sentence, then the intro's sentence that best looks like a fact (an award, a
    first, a record, how many songs). Brackets (dates, other names) are dropped. One sentence each when three share a day."""
    if not p.get("en"):
        return ""
    title = urllib.parse.unquote(p["en"].rsplit("/wiki/", 1)[-1])
    try:
        d = get("https://en.wikipedia.org/w/api.php?format=json&action=query&prop=extracts&exintro=1&explaintext=1&redirects=1"
                "&titles=" + urllib.parse.quote(title))
        t = next(iter(d["query"]["pages"].values())).get("extract", "")
    except Exception:
        return ""
    t = re.sub(r"\s*\([^()]*(\([^()]*\)[^()]*)*\)", "", t)            # (born 12 Dec 1907 – ...), nested too
    t = re.sub(r"\s+", " ", t).replace(" ,", ",").strip()
    parts = [x for x in re.split(r"(?<=[.!?])\s+(?=[A-Z])", t) if 20 < len(x) < 260]
    if not parts:
        return ""
    who, rest = parts[0], parts[1:]
    facts = sorted((x for x in rest if FACT.search(x)), key=lambda x: (-len(FACT.findall(x)), len(x)))
    fact = facts[0] if facts else (rest[0] if rest else "")

    def cut(x, n):
        return x if len(x) <= n + 15 else x[:x.rfind(" ", 0, n)].rstrip(",;:") + "…"
    if limit < 150:                                    # three people: the fact alone (it names them), else who they were
        return cut(fact if fact and len(fact) < 200 else who, limit)
    return cut(who, limit // 2 + 20) + (" " + cut(fact, limit) if fact else "")


def poster_html(day, ps):
    words = {1: "one voice, one day", 2: "two voices, one day", 3: "three voices, one day"}[len(ps)]
    blocks = []
    for i, p in enumerate(ps):
        when = f"Born {p['year']}" if p["kind"] == "births" else f"Remembered, {p['year']}"
        if i:
            blocks.append('<div class="rule"></div>')
        blocks.append(f'<div class="who"><div class="name">{html.escape(p["name"])}</div>'
                      f'<div class="meta">{html.escape(p["role"])} · {when}</div>'
                      + (f'<div class="line">{html.escape(p["line"])}</div>' if p.get("line") else "") + '</div>')
    size = {1: 104, 2: 84, 3: 68}[len(ps)]
    lsize = {1: 44, 2: 38, 3: 33}[len(ps)]
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Poppins:wght@400;500&display=swap" rel="stylesheet">
<style>
body{{margin:0;width:1080px;height:1920px;background:#f8f4ec;color:#2a1a1f;font-family:Poppins,sans-serif;position:relative;overflow:hidden}}
.mark{{position:absolute;left:40px;top:520px;width:1000px;opacity:.05}}
.top{{position:absolute;top:150px;width:100%;text-align:center;font:500 30px Poppins;letter-spacing:14px;color:#9a7838}}
.date{{position:absolute;top:310px;width:100%;text-align:center;font:500 150px/1 'Cormorant Garamond',serif}}
.sub{{position:absolute;top:490px;width:100%;text-align:center;font:italic 500 46px 'Cormorant Garamond',serif;color:#7a5a2e}}
.list{{position:absolute;top:600px;bottom:300px;left:90px;right:90px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:44px}}
.rule{{width:90px;height:1px;background:#b08d4a}}
.line{{margin:22px auto 0;max-width:820px;font:italic 500 {lsize}px/1.35 'Cormorant Garamond',serif;color:#5a3a22}}
.credit{{position:absolute;bottom:96px;width:100%;text-align:center;font:400 20px Poppins;letter-spacing:2px;color:#b8a07a}}
.who{{text-align:center}}
.name{{font:500 {size}px/1.1 'Cormorant Garamond',serif}}
.meta{{margin-top:22px;font:400 26px/1.6 Poppins;letter-spacing:5px;text-transform:uppercase;color:#9a7838}}
.foot{{position:absolute;bottom:150px;width:100%;text-align:center}}
.brand{{font:500 34px Poppins;letter-spacing:18px}}
.url{{margin-top:22px;font:400 30px Poppins;letter-spacing:3px;color:#9a7838}}
</style></head><body>
{MARK}
<div class="top">A DAY IN INDIAN MUSIC</div>
<div class="date">{day.day} {day:%B}</div>
<div class="sub">{words}</div>
<div class="list">{''.join(blocks)}</div>
<div class="foot"><div class="brand">RADIO VELVET</div><div class="url">ranjithkb.com/radio</div></div>
{'<div class="credit">Words from Wikipedia (CC BY-SA)</div>' if any(p.get("line") for p in ps) else ''}
</body></html>"""


def render(page, out):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.set_content(page, wait_until="networkidle")
        pg.evaluate("document.fonts.ready")
        pg.screenshot(path=str(out))
        b.close()


def names(ps):
    n = [p["name"] for p in ps]
    return n[0] if len(n) == 1 else ", ".join(n[:-1]) + " and " + n[-1]


def share_page(day, ps, img):
    label = f"{day.day} {day:%B}"
    alt = f"{label}, a day in Indian music. " + " ".join(
        f"{p['name']}, {p['role'].lower()}, {'born' if p['kind'] == 'births' else 'remembered'} {p['year']}." for p in ps) + " Radio Velvet."
    t = (ROOT / "radio-day.html").read_text(encoding="utf-8")
    t = re.sub(r"<title>.*?</title>", f"<title>{label} · A day in Indian music · Radio Velvet</title>", t)
    t = re.sub(r'(og:title" content=")[^"]*', rf"\g<1>{label} · A day in Indian music", t)
    t = re.sub(r'(og:description" content=")[^"]*', rf"\g<1>{html.escape(names(ps))}. Listen free on Radio Velvet.", t)
    t = re.sub(r'https://media\.ranjithkb\.com/radio/days/\d{4}-\d{2}-\d{2}\.png', img, t)
    t = re.sub(r'(id="poster" src="[^"]*"\s*alt=")[^"]*', lambda m: m.group(1) + html.escape(alt, quote=True), t, flags=re.S)
    t = re.sub(r"const text = '[^']*';", f"const text = '{label}, a day in Indian music. Listen free on Radio Velvet: https://ranjithkb.com/radio.html';", t)
    t = re.sub(r"'radio-velvet-[^']*\.png'", f"'radio-velvet-{day.day}-{day:%B}.png'".lower(), t)
    (ROOT / "radio-day.html").write_text(t, encoding="utf-8")


def note(day, ps):
    label = f"{day.day} {day:%B}"
    born = [p for p in ps if p["kind"] == "births"]; gone = [p for p in ps if p["kind"] == "deaths"]
    parts = []
    if born: parts.append(f"{names(born)}, born on this day in {' and '.join(str(p['year']) for p in born)}")
    if gone: parts.append(f"{names(gone)}, who left us on this day in {' and '.join(str(p['year']) for p in gone)}")
    p = ROOT / "radio-notes.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    d["notes"] = [n for n in d["notes"] if not n.get("id", "").startswith("day-")]
    d["notes"].insert(0, {"id": f"day-{day}", "to": "all", "times": 2, "until": str(day),
                          "title": f"{label}: a day in Indian music",
                          "text": f"On {label} we remember " + ", and ".join(parts) + ".\n\nShare the poster as your WhatsApp status.",
                          "button": "See and share the poster", "link": "https://ranjithkb.com/radio-day.html"})
    p.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    ist = dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5, minutes=30)
    day = dt.date.fromisoformat(args[0]) if args else ist.date()
    notes = json.loads((ROOT / "radio-notes.json").read_text(encoding="utf-8"))["notes"]
    if not dry and "--force" not in sys.argv and any(n.get("id") == f"day-{day}" for n in notes):
        print(f"{day}: already made"); return
    ps = people(day)
    for p in ps:
        p["line"] = sentence(p, {1: 300, 2: 200, 3: 130}[len(ps)])
        print(f"  {p['name']}: {p['line']}")
    print(f"{day}: " + ("; ".join(f"{p['name']} ({p['role']}, {p['kind'][:-1]} {p['year']}, {p['views']} wikis"
                                    f"{', Malayalam' if p['first'] else ''})" for p in ps) or "nobody found"))
    if not ps:
        return
    out = ROOT / "media-incoming" / "radio" / "days" / f"{day}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    render(poster_html(day, ps), out)
    print("poster:", out)
    if dry:
        return
    share_page(day, ps, f"https://media.ranjithkb.com/radio/days/{day}.png")
    note(day, ps)


if __name__ == "__main__":
    main()
