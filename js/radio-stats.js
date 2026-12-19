/* Radio Velvet in numbers (radio-stats.html). Reads only the nightly totals file (js/station-stats.json: anonymous
   minutes per station per day, favourites counts, station names) and the live "listening now" counts from the
   velvet-live Worker. No Firestore reads, so the page costs nothing however many people open it. */
(() => {
  const $ = (id) => document.getElementById(id);
  const LIVE = "https://velvet-live.ranjeethkkb.workers.dev/counts";
  const cols = {};
  (window.RADIO_COLLECTIONS || []).forEach((c) => { cols[c.id] = c; });
  const fmt = (n) => Math.round(n).toLocaleString("en-GB");
  const hrs = (min) => (min >= 600 ? fmt(min / 60) : (min / 60).toFixed(1).replace(/\.0$/, "")) + " h";
  const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const colOf = (k) => k.split(":")[0];
  // a language, not a region: "English News", "English Talk" and "English Music" are all English
  const langOf = (k) => { const c = cols[colOf(k)]; return c ? c.name.replace(/^English .*/, "English").replace(/ \((Spain|Latin America|Brazil|Portugal)\)$/, "") : colOf(k); };
  const colName = (k) => { const c = cols[colOf(k)]; return c ? c.name : colOf(k); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const day = (iso, opts) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", opts || { day: "numeric", month: "short" });
  let names = {};
  const nameOf = (k) => names[k] || k.split(":")[1].replace(/[-_]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
  const link = (k) => `radio.html?c=${encodeURIComponent(colOf(k))}&s=${encodeURIComponent(k.split(":")[1])}`;

  function list(el, rows, val, opts = {}) {
    if (!rows.length) { el.innerHTML = `<li class="empty">${opts.empty || "Nothing yet."}</li>`; return; }
    const max = Math.max(...rows.map((r) => r[1])) || 1;
    el.innerHTML = rows.map(([k, v]) => {
      const title = opts.lang ? esc(k) : `<a href="${link(k)}"><b>${esc(nameOf(k))}</b></a>`;
      const sub = opts.lang ? "" : `<i>${esc(colName(k))}</i>`;
      return `<li><span class="nm">${opts.lang ? `<b>${title}</b>` : title}${sub}</span><span class="v">${val(v)}</span>` +
        `<span class="meter" style="transform:scaleX(${(v / max).toFixed(3)})"></span></li>`;
    }).join("");
  }
  // stations listed by name only: listeners' own links ("mine") and stations taken off Radio Velvet have none, so they're left out
  const top = (o, n, any) => Object.entries(o || {}).filter(([k, v]) => v > 0 && (any || names[k])).sort((a, b) => b[1] - a[1]).slice(0, n);

  function chart(perday) {
    const box = $("chart"), W = Math.max(280, Math.round(box.clientWidth || 720));
    const days = Object.keys(perday).sort().slice(W < 500 ? -28 : -60);
    if (!days.length) return;
    const vals = days.map((d) => perday[d] / 60);
    const H = W < 500 ? 200 : 240, L = 38, B = 24, T = 10;
    const max = Math.max(...vals), step = max > 400 ? 100 : max > 150 ? 50 : 20;
    const ceil = Math.ceil(max / step) * step || step;
    const bw = (W - L) / days.length, best = vals.indexOf(max);
    let g = "";
    for (let y = 0; y <= ceil; y += step) {
      const py = T + (H - T - B) * (1 - y / ceil);
      g += `<line class="grid" x1="${L}" x2="${W}" y1="${py}" y2="${py}"/><text class="ax" x="${L - 6}" y="${py + 4}" text-anchor="end">${y}</text>`;
    }
    days.forEach((d, i) => {
      const h = (H - T - B) * vals[i] / ceil, x = L + i * bw;
      g += `<rect class="bar${i === best ? " top" : ""}" x="${(x + bw * 0.15).toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}"><title>${day(d)}: ${fmt(vals[i])} hours</title></rect>`;
      if ((days.length - 1 - i) % 7 === 0) g += `<text class="ax" x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${day(d)}</text>`;
    });
    $("chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hours listened each day, ${day(days[0])} to ${day(days[days.length - 1])}; the busiest day was ${day(days[best])} with ${fmt(max)} hours">${g}</svg>`;
    const last7 = vals.slice(-7).reduce((a, b) => a + b, 0), prev7 = vals.slice(-14, -7).reduce((a, b) => a + b, 0);
    $("chartCap").textContent = prev7 > 0 ? `The last 7 days: ${fmt(last7)} hours, ${last7 >= prev7 ? "up" : "down"} ${Math.abs(Math.round((last7 / prev7 - 1) * 100))}% on the 7 days before.` : "";
  }

  async function live() {
    try {
      const r = await fetch(LIVE, { cache: "no-store" });
      const c = (await r.json()).counts || {};
      $("liveNow").textContent = fmt(sum(c));
      list($("liveList"), top(Object.fromEntries(Object.entries(c).filter(([k]) => cols[colOf(k)])), 10, true), (v) => `${v} listening`, { empty: "Nobody at this moment. Be the first: <a href=\"radio.html\">listen now</a>." });
    } catch { $("liveNow").textContent = "–"; $("liveList").innerHTML = '<li class="empty">Couldn\'t reach the live count just now.</li>'; }
  }

  async function main() {
    $("year").textContent = new Date().getFullYear();
    let j;
    try { const r = await fetch("js/station-stats.json", { cache: "no-cache" }); j = await r.json(); }
    catch { $("allHours").textContent = "–"; return; }
    names = j.names || {};
    const perday = j.perday || {};
    // the headline is the same all-time total as the Radio page: the live counter (begun 9 Nov 2026, also fed by older
    // app versions that don't send per-station minutes), or the nightly file if that says more or the counter can't be read
    let allMin = Math.max(sum(j.total), sum(perday));
    $("allHours").textContent = fmt(allMin / 60);
    $("since").textContent = "Since counting began on 9 November 2026.";
    const KEY = (window.FIREBASE_CONFIG || {}).apiKey;
    if (KEY) fetch(`https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents/stats/listening?key=${KEY}`)
      .then((r) => (r.ok ? r.json() : null)).then((d) => {
        const live = +(((d || {}).fields || {}).minutes || {}).integerValue || 0;
        if (live > allMin) { allMin = live; $("allHours").textContent = fmt(allMin / 60); }
      }).catch(() => {});
    const wk = j.week || {};
    $("weekHours").textContent = fmt(sum(wk) / 60);
    const heard = Object.keys(wk).filter((k) => wk[k] > 0 && cols[colOf(k)]);
    $("weekStations").textContent = fmt(heard.length);
    const byLang = {};
    heard.forEach((k) => { const l = langOf(k); byLang[l] = (byLang[l] || 0) + wk[k]; });
    $("weekLangs").textContent = fmt(Object.keys(byLang).length);
    $("loves").textContent = fmt(sum(j.hearts));
    const bestDay = Object.entries(perday).sort((a, b) => b[1] - a[1])[0];
    if (bestDay) { $("best").textContent = fmt(bestDay[1] / 60) + " h"; $("bestDay").textContent = `busiest day, ${day(bestDay[0], { day: "numeric", month: "long" })}`; }
    chart(perday);
    let rw = innerWidth; addEventListener("resize", () => { if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; chart(perday); } });
    const wkTotal = heard.reduce((a, k) => a + wk[k], 0) || 1;
    list($("topWeek"), top(wk, 10), hrs);
    list($("langs"), top(byLang, 10, true), (v) => { const p = v * 100 / wkTotal; return p >= 1 ? `${Math.round(p)}%` : "under 1%"; }, { lang: true });
    list($("loved"), top(j.hearts, 10), (v) => `♥ ${fmt(v)}`);
    list($("topAll"), top(j.total, 10), hrs);
    if (j.updated) $("updated").textContent = `Last added up ${new Date(j.updated.replace("Z", ":00Z")).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.`;
  }
  main(); live(); setInterval(live, 60000);
})();
