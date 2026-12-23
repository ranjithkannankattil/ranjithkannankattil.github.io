#!/usr/bin/env python3
"""Station data audit for Radio Velvet: finds problems in js/stations/*.js without touching the network.

  python3 scripts/audit_stations.py                 # report for every language (Markdown, to stdout)
  python3 scripts/audit_stations.py malayalam tamil # only these collections
  python3 scripts/audit_stations.py --json out.json # also write every finding as JSON (for patches / CI)
  python3 scripts/audit_stations.py --fail-on removed,dup-url   # exit 1 if any finding of these kinds (CI gate)

What it checks (each finding has a kind):
  removed     a station that was taken off on purpose (js/stations-removed.json) is back
  dup-url     two stations share a stream link (same station listed twice, or one link pointing at the wrong one)
  dup-name    two stations in the same language have the same name once spelling/frequency noise is removed
  cross-name  the same name appears in two languages (fine for real multi-language stations; check the others)
  placeholder a name that is only a placeholder ("Station 12", "FM", a bare number)
  name        spelling/format: ALL CAPS, junk at the ends, double spaces, "98.6FM", "MHz", duplicated words
  http-only   no https link: plays in the app, but not on the https website
  no-stream   no stream links at all
  br          the bitrate list doesn't line up with the stream list
  category    a category the file's header doesn't allow
  lang-hint   the name mentions a different language than the file it's in
  dead        hidden by the stream checks and still failing (see --dead-after) -> graveyard candidate
  offline     marked offline (no link played at the last check), not yet hidden
  no-logo     no logo in js/station-logos.json (only matters for Android Auto / station icons)
Uses scripts/stream-health.json (failed checks in a row, per station) written by scripts/check_streams.py.
"""
from __future__ import annotations
import argparse, json, re, sys, unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATIONS = ROOT / "js" / "stations"
CHECKS_PER_DAY = 2


def js_array(text: str, marker: str) -> list:
    i = text.index(marker)
    a = text.index("[", i)
    depth, inq, esc = 0, False, False
    for j in range(a, len(text)):
        ch = text[j]
        if inq:
            esc = (ch == "\\" and not esc)
            if ch == '"' and not esc: inq = False
            continue
        if ch == '"': inq = True
        elif ch == "[": depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0: return json.loads(text[a:j + 1])
    raise ValueError("unterminated array")


def collections() -> list[dict]:
    t = (ROOT / "js" / "collections.js").read_text(encoding="utf-8")
    try:
        return js_array(t, "window.RADIO_COLLECTIONS")
    except Exception:      # collections.js may be plain JS objects, not JSON
        return [{"id": p.stem, "name": p.stem} for p in sorted(STATIONS.glob("*.js"))]


def load(col: str) -> tuple[str, list]:
    t = (STATIONS / f"{col}.js").read_text(encoding="utf-8")
    return t, js_array(t, "window.STATIONS")


def allowed_categories(header: str) -> set[str] | None:
    m = re.search(r"category:[ \t]*([a-z| \t-]+)", header)
    return {c.strip() for c in m.group(1).split("|") if c.strip()} if m else None


def norm_name(s: str) -> str:
    t = unicodedata.normalize("NFKD", s.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"\b(\d{2,3})[.,](\d)\s*(?:mhz|fm)?\b", r"\1.\2", t)
    t = re.sub(r"\b(the|radio|fm|online|live|station|channel|official|hd)\b", " ", t)
    t = re.sub(r"[^0-9a-z\u0d00-\u0d7f\u0b80-\u0bff\u0900-\u097f.]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def norm_url(u: str) -> str:
    u = u.strip().lower().replace("http://", "https://")
    u = re.sub(r"[?&](type=http|nocache=\d+|_=\d+|ver=\d+|\d{6,})", "", u)
    u = re.sub(r"/?;(stream(\.mp3)?(/1)?)?$", "", u)
    return u.rstrip("/?;")


LANG_WORDS = {"malayalam": "malayalam", "tamil": "tamil", "telugu": "telugu", "kannada": "kannada", "hindi": "hindi",
              "punjabi": "punjabi", "gujarati": "more-indian", "marathi": "more-indian", "bangla": "bengali",
              "bengali": "bengali", "urdu": "urdu", "arabic": "arabic", "konkani": "more-indian", "tulu": "more-indian",
              "sinhala": "sinhala", "nepali": "nepali", "odia": "more-indian", "assamese": "more-indian"}
# files that are expected to hold other languages' names
MIXED = {"more-indian", "english-music", "english-talk", "english-news", "more-african", "more-world"}

FREQ_NOSPACE = re.compile(r"\b\d{2,3}[.,]\d\s?(?:FM|Fm)\b|\b\d{2,3}[.,]\dFM\b")


def name_issues(n: str) -> list[str]:
    out = []
    if n != n.strip(): out.append("spaces at the ends")
    if "  " in n: out.append("double space")
    if re.search(r"^[\s\-|_.,:;/*~]+|[\s\-|_,:;/*~]+$", n): out.append("junk at the ends")
    letters = [c for c in n if c.isalpha() and c.isascii()]
    words = [w for w in re.findall(r"[A-Za-z]+", n)]
    if len(letters) >= 6 and n.upper() == n and any(len(w) > 4 for w in words): out.append("ALL CAPS")
    if re.search(r"\b\d{2,3}[.,]\dFM\b", n, re.I): out.append('no space before FM ("98.6FM")')
    if re.search(r"\bmhz\b", n, re.I): out.append('"MHz" in the name')
    if re.search(r"\b(\d{2,3}),(\d)\b", n): out.append('comma in frequency ("98,6")')
    if re.search(r"\b(\w{3,})\s+\1\b", n, re.I): out.append("word repeated")
    if re.search(r"https?:|www\.|\.com\b", n, re.I): out.append("web address in the name")
    return out


def is_placeholder(n: str) -> bool:
    t = n.strip().lower()
    # "Station 12", "Stream", a bare "FM": names the directory made up. "Radio 10" or "538" are real stations.
    return bool(re.fullmatch(r"(station|stream|unnamed|untitled|test)\s*[-#]?\s*\d*|fm|radio|am", t)) or len(t) < 2


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cols", nargs="*")
    ap.add_argument("--json")
    ap.add_argument("--dead-after", type=int, default=60, help="failed checks in a row before a hidden station is a graveyard candidate (60 = ~30 days)")
    ap.add_argument("--fail-on", default="")
    a = ap.parse_args()

    cols = [c["id"] for c in collections()]
    files = [p.stem for p in sorted(STATIONS.glob("*.js"))]
    cols = [c for c in cols if c in files] + [f for f in files if f not in cols]
    if a.cols: cols = [c for c in cols if c in a.cols]

    health = json.loads((ROOT / "scripts" / "stream-health.json").read_text()) if (ROOT / "scripts" / "stream-health.json").exists() else {}
    fails = health.get("@station", {})
    logos = json.loads((ROOT / "js" / "station-logos.json").read_text()).get("logos", {})
    removed = json.loads((ROOT / "js" / "stations-removed.json").read_text()) if (ROOT / "js" / "stations-removed.json").exists() else {}
    st_rem = removed.get("stations", {})
    if isinstance(st_rem, dict):
        rem_keys = set(st_rem)
        rem_urls = {norm_url(u) for v in st_rem.values() for u in (v.get("streams", []) + v.get("neverAdd", []))}
    else:
        rem_keys = {x if isinstance(x, str) else x.get("key") for x in st_rem}
        rem_urls = set()
    rem_urls |= {norm_url(u) for u in (removed.get("streams", []) + removed.get("neverAdd", []))}

    findings, per = [], defaultdict(lambda: defaultdict(int))
    total = defaultdict(int)
    by_url, by_name_all = defaultdict(list), defaultdict(list)

    def add(kind, col, st, detail, fix=None):
        findings.append({"kind": kind, "col": col, "id": st.get("id"), "name": st.get("name"), "detail": detail, **({"fix": fix} if fix else {})})
        per[col][kind] += 1

    for col in cols:
        text, arr = load(col)
        cats = allowed_categories(text[:text.index("window.STATIONS")])
        names = defaultdict(list)
        total[col] = len(arr)
        for st in arr:
            key = f"{col}:{st['id']}"
            n = st.get("name", "")
            us = st.get("streams", [])
            if key in rem_keys or any(norm_url(u) in rem_urls for u in us) or (col == "malayalam" and re.search(r"\bmango\b|മാംഗോ", n, re.I)):
                add("removed", col, st, "taken off on purpose (stations-removed.json) but listed again")
            for u in us: by_url[norm_url(u)].append((col, st))
            nn = norm_name(n)
            if nn: names[nn].append(st); by_name_all[nn].append((col, st))
            if is_placeholder(n): add("placeholder", col, st, f'name is only "{n}"')
            for issue in name_issues(n): add("name", col, st, issue)
            if not us: add("no-stream", col, st, "no stream links")
            elif not any(u.startswith("https://") for u in us): add("http-only", col, st, "only http links (not on the website)")
            if "br" in st and len(st["br"]) != len(us): add("br", col, st, f'{len(st["br"])} bitrates for {len(us)} links')
            if cats and st.get("category") and st["category"] not in cats: add("category", col, st, f'category "{st["category"]}" not in {sorted(cats)}')
            if col not in MIXED:
                for w, lang in LANG_WORDS.items():
                    if re.search(rf"\b{w}\b", n, re.I) and lang != col and not (col.startswith("english") and lang == "english"):
                        add("lang-hint", col, st, f'name says "{w}" but it is in {col}'); break
            f = fails.get(key, 0)
            if st.get("hidden") and not st.get("keep"):
                if f >= a.dead_after: add("dead", col, st, f"hidden; {f} failed checks in a row (~{f // CHECKS_PER_DAY} days)")
            elif st.get("offline"):
                add("offline", col, st, f"offline; {f} failed checks in a row")
            if key not in logos and not st.get("hidden"): per[col]["no-logo"] += 1; findings.append({"kind": "no-logo", "col": col, "id": st["id"], "name": n, "detail": "no logo"})
        for nn, sts in names.items():
            if len(sts) > 1:
                ids = ", ".join(f'{s["name"]} ({s["id"]})' for s in sts)
                for s in sts: add("dup-name", col, s, f"same name as: {ids}")

    for u, owners in by_url.items():
        keys = {f"{c}:{s['id']}" for c, s in owners}
        if len(keys) > 1:
            who = ", ".join(sorted(f'{c}:{s["name"]}' for c, s in owners))
            for c, s in owners: add("dup-url", c, s, f"shares a link with: {who}  [{u}]")
    for nn, owners in by_name_all.items():
        cs = {c for c, _ in owners}
        if len(cs) > 1 and len(nn) > 3:
            for c, s in owners: add("cross-name", c, s, f'"{s["name"]}" is also in: {", ".join(sorted(cs - {c}))}')

    # de-duplicate (dup-url can repeat when a station has two shared links)
    seen, uniq = set(), []
    for f in findings:
        k = (f["kind"], f["col"], f["id"], f["detail"])
        if k not in seen: seen.add(k); uniq.append(f)
    findings = uniq
    per = defaultdict(lambda: defaultdict(int))
    for f in findings: per[f["col"]][f["kind"]] += 1

    kinds = ["removed", "dup-url", "dup-name", "cross-name", "placeholder", "name", "http-only", "no-stream", "br", "category", "lang-hint", "dead", "offline", "no-logo"]
    print("# Radio Velvet station audit\n")
    print(f"{sum(total.values())} stations in {len(cols)} collections.\n")
    print("| collection | stations | " + " | ".join(kinds) + " |")
    print("|---|---:|" + "---:|" * len(kinds))
    for col in cols:
        print(f"| {col} | {total[col]} | " + " | ".join(str(per[col].get(k, 0) or "") for k in kinds) + " |")
    print("| **all** | **%d** | " % sum(total.values()) + " | ".join(f"**{sum(per[c].get(k, 0) for c in cols)}**" for k in kinds) + " |\n")
    for k in kinds:
        if k == "no-logo": continue
        rows = [f for f in findings if f["kind"] == k]
        if not rows: continue
        print(f"## {k} ({len(rows)})\n")
        for f in rows[:400]:
            print(f'- `{f["col"]}:{f["id"]}` **{f["name"]}** — {f["detail"]}')
        if len(rows) > 400: print(f"- … and {len(rows) - 400} more (see --json)")
        print()
    if a.json:
        Path(a.json).write_text(json.dumps({"totals": total, "counts": per, "findings": findings}, ensure_ascii=False, indent=1))
    bad = {k for k in a.fail_on.split(",") if k}
    return 1 if any(f["kind"] in bad for f in findings) else 0


if __name__ == "__main__":
    sys.exit(main())
