"""One-off: are Job Bank pages answering?"""
import json, urllib.request, time
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
jobs = [j for j in json.load(open("js/nursing-jobs.json"))["jobs"] if j["source"] == "jobbank"]
urls = ["https://www.jobbank.gc.ca/home"] * 3 + ["https://www.jobbank.gc.ca/home", "https://www.jobbank.gc.ca/jobsearch/jobposting/50243763"] + [j["url"] for j in jobs[:15]]
ok = bad = 0
for u in urls:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=40)
        body = r.read().decode("utf-8", "replace")
        import re
        t = re.sub(r"<[^>]+>", " ", body); t = re.sub(r"\s+", " ", t)
        m = [x.group(0) for x in re.finditer(r".{60}(no longer|expired|Advertised until).{60}", t)][:2]
        print("JB", r.status, m, u); ok += 1
    except Exception as e:
        print("JB ERR", str(e)[:80], u); bad += 1
    time.sleep(1)
print("JB SUMMARY ok", ok, "bad", bad)
