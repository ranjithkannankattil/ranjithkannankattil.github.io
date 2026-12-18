"""One-off: open job sites in a headless browser and report job links and data feeds."""
import json, re, sys
from playwright.sync_api import sync_playwright

SITES = [
    ("healthnz", "https://jobs.tewhatuora.govt.nz/jobtools/jncustomsearch.searchResults?in_organid=19739&in_jobDate=All&in_summary=S&in_searchBox=registered%20nurse"),
    ("workforce-au", "https://www.workforceaustralia.gov.au/individuals/jobs/search?searchText=registered%20nurse"),
    ("nsw", "https://iworkfor.nsw.gov.au/jobs/all-keywords/health/all-locations/all-worktypes?keywords=registered+nurse"),
    ("vic", "https://www.careers.vic.gov.au/jobs?keywords=registered%20nurse"),
    ("qld", "https://smartjobs.qld.gov.au/jobtools/jncustomsearch.searchResults?in_organid=14904&in_searchBox=registered%20nurse"),
    ("wa", "https://jobs.health.wa.gov.au/"),
    ("eures", "https://europa.eu/eures/portal/jv-se/search?page=1&resultsPerPage=10&orderBy=BEST_MATCH&keywordsEverywhere=nurse&lang=en"),
]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, url in SITES:
        print("=" * 20, name, url)
        ctx = b.new_context(user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", locale="en-GB")
        page = ctx.new_page()
        feeds = []
        def on_resp(r):
            ct = r.headers.get("content-type", "")
            if ("json" in ct or "xml" in ct) and r.request.resource_type in ("xhr", "fetch"):
                try:
                    body = r.text()[:300]
                except Exception:
                    body = ""
                feeds.append((r.request.method, r.url[:220], r.status, body.replace("\n", " ")[:300], (r.request.post_data or "")[:400]))
        page.on("response", on_resp)
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(9000)
            print("TITLE", page.title()[:100], "| final", page.url[:160])
            links = page.eval_on_selector_all("a", "els => els.map(e => [e.innerText.trim(), e.href])")
            n = 0
            for t, h in links:
                if t and re.search(r"nurs|midwi", t, re.I):
                    print("LINK", t[:90].replace("\n", " "), "->", h[:180]); n += 1
                    if n > 12: break
            txt = page.inner_text("body")
            print("TEXT", re.sub(r"\s+", " ", txt)[:700])
        except Exception as e:
            print("ERROR", str(e)[:200])
        for f in feeds[:12]:
            print("FEED", f[0], f[2], f[1], "| POST", f[4], "| BODY", f[3])
        ctx.close()
    b.close()
