#!/usr/bin/env python3
"""Tidy station names in js/stations/*.js by fixed, safe rules (ids never change, so favourites keep working).

  python3 scripts/fix_station_names.py            # show what would change (nothing is written)
  python3 scripts/fix_station_names.py --write    # apply, and write scripts/station-name-fixes.json (old -> new)
Rules: trim spaces and junk at the ends, collapse double spaces, "98.6FM" / "98,6 fm" -> "98.6 FM",
"91.8 MHz" -> "91.8", drop "(https)" and web addresses in brackets. ALL CAPS names are only listed, not changed
(acronyms like BBC or NDTV are deliberate).
"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import audit_stations as A

def tidy(n: str) -> str:
    t = n
    t = re.sub(r"\s*\((?:https?|www\.[^)]*|[a-z0-9-]+\.(?:com|net|org|fm)[^)]*)\)", "", t, flags=re.I)
    t = re.sub(r"\b(\d{2,3})[.,](\d{1,2})\s?(?:fm)\b", lambda m: f"{m.group(1)}.{m.group(2)} FM", t, flags=re.I)
    t = re.sub(r"\b(\d{2,3})[.,](\d{1,2})\s?mhz\.?", lambda m: f"{m.group(1)}.{m.group(2)}", t, flags=re.I)
    t = re.sub(r"\s{2,}", " ", t)
    t = re.sub(r"^[\s\-|_.,:;/*~]+|[\s\-|_,:;/*~]+$", "", t)
    return t or n

def main():
    write = "--write" in sys.argv
    changes = {}
    for p in sorted(A.STATIONS.glob("*.js")):
        text = p.read_text(encoding="utf-8")
        arr = A.js_array(text, "window.STATIONS")
        out = text
        for st in arr:
            new = tidy(st["name"])
            if new != st["name"]:
                changes.setdefault(p.stem, []).append({"id": st["id"], "old": st["name"], "new": new})
                old_line = '"name": ' + json.dumps(st["name"], ensure_ascii=False)
                if out.count(old_line) == 1:
                    out = out.replace(old_line, '"name": ' + json.dumps(new, ensure_ascii=False))
        if write and out != text: p.write_text(out, encoding="utf-8")
    n = sum(len(v) for v in changes.values())
    for col, rows in changes.items():
        for r in rows: print(f'{col}:{r["id"]}  {r["old"]!r} -> {r["new"]!r}')
    print(f"{n} names in {len(changes)} collections{' changed' if write else ' would change'}.")
    if write: (A.ROOT / "scripts" / "station-name-fixes.json").write_text(json.dumps(changes, ensure_ascii=False, indent=1) + "\n")

if __name__ == "__main__":
    main()
