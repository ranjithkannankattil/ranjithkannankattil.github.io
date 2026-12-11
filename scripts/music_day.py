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


def views(title):
    """Wikipedia reads over the last 12 months, to put the best-known first."""
    end = dt.date.today().replace(day=1)
    start = (end - dt.timedelta(days=365)).replace(day=1)
    t = urllib.parse.quote(title.replace(" ", "_"), safe="")
    try:
        d = get(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{t}/monthly/"
                f"{start:%Y%m%d}00/{end:%Y%m%d}00")
        return sum(i["views"] for i in d.get("items", []))
    except Exception:
        return 0


def role(desc):
    """'Indian playback singer (1929–2022)' -> 'Playback singer'."""
    r = re.sub(r"\s*\(.*?\)\s*", " ", desc or "").strip()
    r = re.sub(r"^(Indian|Malayali|Keralite)\s+", "", r, flags=re.I)
    r = r.split(",")[0].strip()
    return (r[:1].upper() + r[1:])[:48] if r else "Musician"


def people(day):
    found = []
    for kind in ("births", "deaths"):
        d = get(f"https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/{kind}/{day:%m}/{day:%d}")
        if "--dry-run" in sys.argv:   # show what Wikipedia lists, to tune the filters
            ind = [e for e in d.get(kind, []) if INDIAN.search(e.get("text", "") + " " + ((e.get("pages") or [{}])[0].get("description") or ""))]
            print(f"  {kind}: {len(d.get(kind, []))} listed, {len(ind)} Indian:")
            for e in ind: print("   ", e.get("year"), "|", e.get("text", "")[:90], "|", ((e.get("pages") or [{}])[0].get("description") or "")[:70])
        for e in d.get(kind, []):
            p = (e.get("pages") or [{}])[0]
            desc = p.get("description") or ""
            blob = f"{e.get('text', '')} {desc}"
            if not (INDIAN.search(blob) and MUSIC.search(blob)) or (NOT.search(desc) and not MUSIC.search(desc)):
                continue
            name = (p.get("normalizedtitle") or p.get("title") or "").replace("_", " ")
            name = re.sub(r"\s*\(.*?\)$", "", name).strip()
            if not name or e.get("year") is None:
                continue
            found.append({"name": name, "title": p.get("title") or name, "kind": kind, "year": int(e["year"]),
                          "role": role(desc), "first": bool(FIRST.search(blob + " " + (p.get("extract") or "")))})
    seen, out = set(), []
    for f in found:
        if f["name"] not in seen:
            seen.add(f["name"]); out.append(f)
    for f in out:
        f["views"] = views(f["title"])
    out.sort(key=lambda f: (not f["first"], -f["views"]))
    return out[:3]


MARK = re.sub(r"<svg ", '<svg class="mark" aria-hidden="true" ', (ROOT / "assets/icons/radio-velvet-mark.svg").read_text(encoding="utf-8").strip(), count=1)


def poster_html(day, ps):
    words = {1: "one voice, one day", 2: "two voices, one day", 3: "three voices, one day"}[len(ps)]
    blocks = []
    for i, p in enumerate(ps):
        when = f"Born {p['year']}" if p["kind"] == "births" else f"Remembered, {p['year']}"
        if i:
            blocks.append('<div class="rule"></div>')
        blocks.append(f'<div class="who"><div class="name">{html.escape(p["name"])}</div>'
                      f'<div class="meta">{html.escape(p["role"])} · {when}</div></div>')
    size = {1: 104, 2: 88, 3: 76}[len(ps)]
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Poppins:wght@400;500&display=swap" rel="stylesheet">
<style>
body{{margin:0;width:1080px;height:1920px;background:#f8f4ec;color:#2a1a1f;font-family:Poppins,sans-serif;position:relative;overflow:hidden}}
.mark{{position:absolute;left:40px;top:520px;width:1000px;opacity:.05}}
.top{{position:absolute;top:150px;width:100%;text-align:center;font:500 30px Poppins;letter-spacing:14px;color:#9a7838}}
.date{{position:absolute;top:310px;width:100%;text-align:center;font:500 150px/1 'Cormorant Garamond',serif}}
.sub{{position:absolute;top:490px;width:100%;text-align:center;font:italic 500 46px 'Cormorant Garamond',serif;color:#7a5a2e}}
.list{{position:absolute;top:640px;bottom:300px;left:90px;right:90px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:56px}}
.rule{{width:90px;height:1px;background:#b08d4a}}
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
    print(f"{day}: " + ("; ".join(f"{p['name']} ({p['role']}, {p['kind'][:-1]} {p['year']}, {p['views']} reads"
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
