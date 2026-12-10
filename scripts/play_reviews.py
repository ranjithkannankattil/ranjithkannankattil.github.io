#!/usr/bin/env python3
"""Radio Velvet reviews on Google Play (no Claude in the run; uses the PLAY_SERVICE_ACCOUNT secret).

  list   prints the written reviews Google's API returns (it only returns reviews with text from about the last week),
         with stars, language, date, review id and any reply already there. Nothing is changed.
  reply  posts the replies in scripts/data/play-review-replies.json ({"<review id>": "reply text", ...}) — only
         replies the owner approved go in that file. Reviews that already have the same reply are skipped.
"""
import json, os, sys, datetime as dt
from pathlib import Path
from google.oauth2 import service_account
from googleapiclient.discovery import build

PKG = "com.ranjithkb.radio"
creds = service_account.Credentials.from_service_account_info(
    json.loads(os.environ["PLAY_SERVICE_ACCOUNT"]), scopes=["https://www.googleapis.com/auth/androidpublisher"])
rv = build("androidpublisher", "v3", credentials=creds, cache_discovery=False).reviews()

def all_reviews():
    out, tok = [], None
    while True:
        r = rv.list(packageName=PKG, maxResults=100, **({"token": tok} if tok else {})).execute()
        out += r.get("reviews", [])
        tok = (r.get("tokenPagination") or {}).get("nextPageToken")
        if not tok: return out

mode = sys.argv[1]
if mode == "list":
    revs = all_reviews()
    print(f"{len(revs)} written reviews returned")
    for r in revs:
        u = next((c["userComment"] for c in r["comments"] if "userComment" in c), {})
        d = next((c["developerComment"] for c in r["comments"] if "developerComment" in c), None)
        when = dt.datetime.utcfromtimestamp(int(u.get("lastModified", {}).get("seconds", 0))).strftime("%Y-%m-%d")
        print(f"--- {r['reviewId']} | {u.get('starRating')}★ | {u.get('reviewerLanguage')} | {when} | app {u.get('appVersionName')}")
        print("   ", (u.get("text") or "").strip().replace("\n", " "))
        if d: print("    REPLIED:", d.get("text", "").replace("\n", " "))
elif mode == "reply":
    want = json.loads((Path(__file__).parent / "data" / "play-review-replies.json").read_text(encoding="utf-8"))
    have = {r["reviewId"]: next((c["developerComment"]["text"] for c in r["comments"] if "developerComment" in c), "")
            for r in all_reviews()}
    for rid, text in want.items():
        if have.get(rid, None) == text:
            print("already replied:", rid); continue
        if rid not in have:   # older than the API's ~week window, or removed: Google can't find it any more
            print("not returned by Google, skipped:", rid); continue
        rv.reply(packageName=PKG, reviewId=rid, body={"replyText": text[:350]}).execute()
        print("replied:", rid)
