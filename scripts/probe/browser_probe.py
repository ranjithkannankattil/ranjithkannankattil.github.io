"""One-off: look closer at Health NZ, Workforce Australia, Queensland and EURES."""
import json, re, urllib.request
from playwright.sync_api import sync_playwright
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
SIG = re.compile(r"[^.]{0,120}(sponsor|visa|overseas|international (?:applicants|nurses|candidates)|work permit|relocation|non-EU|outside the EU|482|skills in demand)[^.]{0,140}", re.I)

if False:
    req = urllib.request.Request("https://www.workforceaustralia.gov.au/api/v1/global/vacancies/?searchText=registered%20nurse%20sponsorship", headers={"User-Agent": UA, "Accept": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=60))
    print("TOTAL", d.get("totalCount"), "KEYS", list(d.keys()))
    r0 = d["results"][0]["result"]; print("RESULT KEYS", list(r0.keys()))
    for x in d["results"][:6]:
        r = x["result"]; desc = r.get("description") or ""
        print("AU", r.get("title"), "|", r.get("employerName") or r.get("organisationName"), "|", [m.group(0)[:200] for m in SIG.finditer(desc)][:2])

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(user_agent=UA, locale="en-GB")
    page = ctx.new_page()
    print("== HEALTH NZ")
    page.goto("https://jobs.tewhatuora.govt.nz/jobtools/jncustomsearch.searchResults?in_organid=19739&in_jobDate=All&in_summary=S&in_searchBox=registered%20nurse", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(9000)
    try:
        page.fill("input[name=in_searchBox], #in_searchBox, input[type=search]", "registered nurse"); page.keyboard.press("Enter"); page.wait_for_timeout(8000)
        print("NZ URL after search", page.url)
    except Exception as e: print("NZ fill err", e)
    links = page.eval_on_selector_all("a", "els => els.map(e => [e.innerText.trim(), e.getAttribute('href') || ''])")
    nz = [(t, h) for t, h in links if ("jnCounter" in h or "viewFull" in h) and re.search("nurs|midwi", t, re.I)] or [(t, h) for t, h in links if "jnCounter" in h]
    print("NZ LINKS", len(nz)); [print("NZ", t[:90].replace("\n", " "), "->", h[:200]) for t, h in nz[:8]]
    m = re.search(r"(\d+) jobs found", page.inner_text("body")); print("NZ COUNT", m.group(0) if m else None)
    if nz:
        h = nz[0][1]; h = h if h.startswith("http") else "https://jobs.tewhatuora.govt.nz/jobtools/" + h
        page.goto(h, wait_until="domcontentloaded", timeout=60000); page.wait_for_timeout(6000)
        txt = re.sub(r"\s+", " ", page.inner_text("body"))
        print("NZJOB", txt[:1500]); [print("NZSIG", m.group(0)[:260]) for m in SIG.finditer(txt)][:5]

    print("== QLD jobs")
    page.goto("https://smartjobs.qld.gov.au/jobtools/jncustomsearch.searchResults?in_organid=14904&in_searchBox=registered%20nurse", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(7000)
    links = page.eval_on_selector_all("a", "els => els.map(e => [e.innerText.trim(), e.href])")
    q = [(t, h) for t, h in links if "viewFullSingle" in h][:12]
    hits = 0
    for t, h in q:
        page.goto(h, wait_until="domcontentloaded", timeout=60000); page.wait_for_timeout(2500)
        txt = re.sub(r"\s+", " ", page.inner_text("body"))
        sig = [m.group(0)[:220] for m in SIG.finditer(txt)]
        close = re.search(r"Closing date[^0-9]{0,30}([0-9][^|]{5,40})", txt)
        print("QLD", t[:60], "| close:", close.group(1)[:30] if close else None, "| SIG", sig[:2]); hits += bool(sig)
    print("QLD with signal", hits, "of", len(q))

    print("== EURES search feed")
    feeds = []
    def on_req(r):
        if "search" in r.url and r.resource_type in ("xhr", "fetch"):
            feeds.append((r.method, r.url, r.post_data))
    page.on("request", on_req)
    page.goto("https://europa.eu/eures/portal/jv-se/search?page=1&resultsPerPage=10&orderBy=MOST_RECENT&keywordsEverywhere=nurse%20visa&lang=en", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(10000)
    for f in feeds[:5]: print("EFEED", f[0], f[1][:200], "| POST", (f[2] or "")[:900])
    txt = re.sub(r"\s+", " ", page.inner_text("body")); m = re.search(r"([\d,. ]+) (job vacancies|results)", txt); print("ECOUNT", m.group(0) if m else txt[1500:2200])
    b.close()
