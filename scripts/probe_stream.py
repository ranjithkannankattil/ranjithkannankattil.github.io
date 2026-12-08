#!/usr/bin/env python3
"""Tell what a radio stream is: HTTP status, the station's own name/description/website (ICY headers), the format and
bitrate, and the song title it sends now. Run by hand from Actions ("Probe radio streams"); no Claude involved.
Usage: python3 scripts/probe_stream.py URL [URL ...]"""
import re, sys, urllib.request

def probe(url):
    print("==", url)
    if re.search(r"\.m3u8(\?|$)", url, re.I):            # HLS: the same test the twice-daily stream check uses
        import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import check_streams as cs
        st, why = cs.test_stream(url)
        print(f"  check: {st} ({why})" + (f" | {cs.BITRATE[url]} kbps" if url in cs.BITRATE else ""))
        return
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
            elif re.search("html|json", (h.get("content-type") or ""), re.I):  # a station page or a directory's data: list its stream-like links
                page = r.read(3_000_000).decode("utf-8", "replace").replace("\\/", "/")
                seen, hits = set(), []
                for m in re.finditer(r"""https?://[^\s"'<>()\\]+""", page):
                    l = m.group(0)
                    if l in seen or not re.search(r"stream|listen|/live|\.m3u8|\.mp3|\.aac|:\d{4}|openstream|fastcast|radio\.co|zeno|shoutcast|icecast|audio", l, re.I) \
                            or re.search(r"\.(png|jpe?g|webp|svg|css|js|ico)(\?|$)|facebook|twitter|instagram|google|youtube|whatsapp", l, re.I):
                        continue
                    seen.add(l)
                    # the words just before the link on the page (a directory's station name), to tell links apart
                    before = re.sub(r"<[^>]*>", "|", page[max(0, m.start() - 1500):m.start()])
                    words = [w.strip() for w in re.split(r"\|+|\n", before) if re.search(r"[A-Za-zऀ-෿]{3}", w.strip() or "")]
                    hits.append((l, " / ".join(words[-3:])[:120]))
                print(f"  stream-like links on the page ({len(hits)}):")
                for l, ctx in hits[:400]: print("   ", l, "  <-", ctx)
            elif "mpegurl" in (h.get("content-type") or "").lower():
                print("  playlist:", r.read(600).decode("utf-8", "replace").replace("\n", " | ")[:600])
    except Exception as e:
        print("  ERROR", e)

for u in sys.argv[1:]: probe(u)
