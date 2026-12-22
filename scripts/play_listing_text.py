#!/usr/bin/env python3
"""Read the Radio Velvet store text on Google Play, or add a line about Android TV to it.

  read     prints every language's title, short and full description and how many TV screenshots / TV banner
           are on the listing; changes nothing.
  tv-text  adds one paragraph about Android TV to the full description (only where "Android TV" isn't there yet)
           and sends the listing to Google for review.
  stations:<n>  sets "more than <n> live radio stations" in the full description (e.g. stations:6,000; 22 Dec 2026)
           and sends the listing to Google for review.
Run by hand from Actions ("Play store screenshots" with read or tv-text); needs the PLAY_SERVICE_ACCOUNT secret.
"""
import json, os, re, sys
from google.oauth2 import service_account
from googleapiclient.discovery import build

PKG = "com.ranjithkb.radio"
mode = sys.argv[1]
TV = ("\n\nOn Android TV and Google TV too: browse stations with the remote and listen on the big screen, "
      "with your favourites synced from your phone.")
creds = service_account.Credentials.from_service_account_info(
    json.loads(os.environ["PLAY_SERVICE_ACCOUNT"]), scopes=["https://www.googleapis.com/auth/androidpublisher"])
edits = build("androidpublisher", "v3", credentials=creds, cache_discovery=False).edits()
edit = edits.insert(packageName=PKG, body={}).execute()["id"]
listings = edits.listings().list(packageName=PKG, editId=edit).execute().get("listings", [])
changed = []
for l in listings:
    lang = l["language"]
    if mode == "read":
        tvs = edits.images().list(packageName=PKG, editId=edit, language=lang, imageType="tvScreenshots").execute().get("images", [])
        ban = edits.images().list(packageName=PKG, editId=edit, language=lang, imageType="tvBanner").execute().get("images", [])
        print(f"=== {lang} · {len(tvs)} TV screenshots · TV banner: {'yes' if ban else 'no'}")
        print("Title:", l.get("title")); print("Short:", l.get("shortDescription")); print("Full:\n" + l.get("fullDescription", "")); print()
    elif mode == "tv-text" and "android tv" not in l.get("fullDescription", "").lower():
        full = (l.get("fullDescription", "").rstrip() + TV)[:4000]
        edits.listings().patch(packageName=PKG, editId=edit, language=lang, body={"fullDescription": full}).execute()
        changed.append(lang)
    elif mode.startswith("stations:"):
        old = l.get("fullDescription", "")
        new = re.sub(r"more than [\d,]+ live radio stations", f"more than {mode.split(':', 1)[1]} live radio stations", old)
        if new != old:
            edits.listings().patch(packageName=PKG, editId=edit, language=lang, body={"fullDescription": new}).execute()
            changed.append(lang); print(lang, "now:", re.search(r"more than [\d,]+ live radio stations", new).group(0))
if changed:
    edits.commit(packageName=PKG, editId=edit).execute()
    print("Changed the description for", ", ".join(changed), "- sent to Google for review")
else:
    edits.delete(packageName=PKG, editId=edit).execute()
    if mode != "read": print("Nothing to change.")
