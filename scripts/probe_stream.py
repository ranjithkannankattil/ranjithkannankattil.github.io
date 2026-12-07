#!/usr/bin/env python3
"""Tell what a radio stream is: HTTP status, the station's own name/description/website (ICY headers), the format and
bitrate, and the song title it sends now. Run by hand from Actions ("Probe radio streams"); no Claude involved.
Usage: python3 scripts/probe_stream.py URL [URL ...]"""
import re, sys, urllib.request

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
            elif re.search("html|json", (h.get("content-type") or ""), re.I):  # a station page or a directory's data     # a station page: list the stream-like links in it
                import re
                page = r.read(800_000).decode("utf-8", "replace")
                links = sorted(set(re.findall(r"""https?://[^\s"'<>()\\]+""", page.replace("\\/", "/"))))
                hits = [l for l in links if re.search(r"stream|listen|/live|\.m3u8|\.mp3|\.aac|:\d{4}|openstream|fastcast|radio\.co|zeno|shoutcast|icecast|audio", l, re.I)
                        and not re.search(r"\.(png|jpe?g|webp|svg|css|js|ico)(\?|$)|facebook|twitter|instagram|google|youtube|whatsapp", l, re.I)]
                print("  stream-like links on the page:"); [print("   ", l) for l in hits[:40]]
            elif "mpegurl" in (h.get("content-type") or "").lower():
                print("  playlist:", r.read(600).decode("utf-8", "replace").replace("\n", " | ")[:600])
    except Exception as e:
        print("  ERROR", e)

for u in sys.argv[1:]: probe(u)
