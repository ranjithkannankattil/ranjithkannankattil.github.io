#!/usr/bin/env python3
"""Move Radio Velvet in-app messages whose start day has come from radio-notes-scheduled.json into radio-notes.json.

The owner schedules them on radio-admin.html (Messages to listeners). Runs hourly from scheduled-notes.yml; no Claude, no AI.
A message keeps its own settings; "from" is dropped when it goes live (the app doesn't read it). Unless the message says
"keep": true, it replaces the messages showing, like publishing from the page does by default.
"""
import datetime as dt
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIVE, LATER = ROOT / "radio-notes.json", ROOT / "radio-notes-scheduled.json"


def due(today: str, later: list) -> tuple[list, list]:
    """Pure: split scheduled messages into (going live today, still waiting)."""
    go = [n for n in later if n.get("from", "") <= today]
    wait = [n for n in later if n.get("from", "") > today]
    return go, wait


def merge(live: list, go: list) -> list:
    out = list(live)
    for n in go:
        n = {k: v for k, v in n.items() if k not in ("from", "keep")} | ({"keep": True} if n.get("keep") else {})
        if not n.get("keep"):
            out = []
        n.pop("keep", None)
        out = [n] + [x for x in out if x.get("id") != n["id"]]
    return out


def main() -> int:
    if not LATER.exists():
        print("nothing scheduled"); return 0
    later = json.loads(LATER.read_text(encoding="utf-8")).get("notes", [])
    # the owner is in the UK/Italy/India: a message goes live once its day has begun in India (the earliest of the three)
    today = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5, minutes=30)).date().isoformat()
    go, wait = due(today, later)
    if not go:
        print(f"{len(wait)} waiting, none due"); return 0
    live = json.loads(LIVE.read_text(encoding="utf-8")) if LIVE.exists() else {"notes": []}
    live["notes"] = merge(live.get("notes", []), go)
    LIVE.write_text(json.dumps(live, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    LATER.write_text(json.dumps({"notes": wait}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("live now:", ", ".join(n["id"] for n in go))
    return 0


if __name__ == "__main__":
    sys.exit(main())
