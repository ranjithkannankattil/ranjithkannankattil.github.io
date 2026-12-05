#!/usr/bin/env python3
"""Tell what a radio stream is: HTTP status, the station's own name/description/website (ICY headers), the format and
bitrate, and the song title it sends now. Run by hand from Actions ("Probe radio streams"); no Claude involved.
Usage: python3 scripts/probe_stream.py URL [URL ...]"""
import sys, urllib.request

def probe(url):
    print("==", url)
    try:
        req = urllib.request.Request(url, headers={"Icy-MetaData": "1", "User-Agent": "Mozilla/5.0 RadioVelvet-probe"})
        with urllib.request.urlopen(req, timeout=15) as r:
            h = r.headers
            print("  status", r.status, "| final url", r.url)
            for k in ("icy-name", "icy-description", "icy-genre", "icy-url", "icy-br", "content-type"):
                if h.get(k): print(f"  {k}: {h.get(k)}")
            mi = int(h.get("icy-metaint") or 0)
            if mi:
                r.read(mi); n = r.read(1)[0] * 16
                meta = r.read(n).rstrip(b"\0").decode("utf-8", "replace") if n else "(no title this moment)"
                print("  now playing:", meta)
            elif "mpegurl" in (h.get("content-type") or "").lower():
                print("  playlist:", r.read(600).decode("utf-8", "replace").replace("\n", " | ")[:600])
    except Exception as e:
        print("  ERROR", e)

for u in sys.argv[1:]: probe(u)
