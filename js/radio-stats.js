/* Radio Velvet in numbers (radio-stats.html). Reads only the nightly totals file (js/station-stats.json: anonymous
   minutes per station per day, favourites counts, station names) and the live "listening now" counts from the
   velvet-live Worker. No Firestore reads, so the page costs nothing however many people open it. */
(() => {
  const $ = (id) => document.getElementById(id);
  const LIVE = "https://live.ranjithkb.com/counts";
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
  const S = { allMin: 0, live: null, perday: {}, top: [], langs: [], loved: [] };   // the figures, for the share card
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

  // station-names.json (nightly) only knows stations that already have minutes or hearts; one heard for the first time
  // since then showed its id ("kjyesudas" -> "Kjyesudas"). Read the real name from its language's station list instead.
  const fetched = {};
  async function namesFor(keys) {
    const want = [...new Set(keys.map(colOf))].filter((c) => !fetched[c]);
    await Promise.all(want.map(async (c) => {
      fetched[c] = true;
      try {
        const t = await (await fetch(`js/stations/${c}.js`)).text();
        const a = t.indexOf("["), b = t.indexOf("];", a);
        JSON.parse(t.slice(a, b + 1)).forEach((st) => { if (st && st.id && st.name && !names[`${c}:${st.id}`]) names[`${c}:${st.id}`] = st.name; });
      } catch { /* keep the tidied id */ }
    }));
  }

  async function live() {
    try {
      const r = await fetch(LIVE, { cache: "no-store" });
      const c = (await r.json()).counts || {};
      await namesFor(Object.keys(c).filter((k) => cols[colOf(k)] && !names[k]));
      $("liveNow").textContent = fmt(sum(c)); S.live = sum(c);
      list($("liveList"), top(Object.fromEntries(Object.entries(c).filter(([k]) => cols[colOf(k)])), 10, true), (v) => `${v} listening`, { empty: "Nobody at this moment. Be the first: <a href=\"radio.html\">listen now</a>." });
    } catch { $("liveNow").textContent = "–"; $("liveList").innerHTML = '<li class="empty">Couldn\'t reach the live count just now.</li>'; }
  }

  async function main() {
    $("year").textContent = new Date().getFullYear();
    let j;
    try {
      const [r, n] = await Promise.all([fetch("js/station-stats.json", { cache: "no-cache" }),
        fetch("js/station-names.json", { cache: "no-cache" }).catch(() => null)]);
      j = await r.json();
      names = (n && n.ok ? await n.json().catch(() => null) : null) || j.names || {};   // j.names: files built before the split
    }
    catch { $("allHours").textContent = "–"; return; }
    const perday = j.perday || {};
    // the headline is the same all-time total as the Radio page: the live counter (begun 9 Nov 2026, also fed by older
    // app versions that don't send per-station minutes), or the nightly file if that says more or the counter can't be read
    let allMin = Math.max(sum(j.total), sum(perday));
    $("allHours").textContent = fmt(allMin / 60); S.allMin = allMin;
    $("since").textContent = "Since counting began on 9 November 2026.";
    const KEY = (window.FIREBASE_CONFIG || {}).apiKey;
    if (KEY) fetch(`https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents/stats/listening?key=${KEY}`)
      .then((r) => (r.ok ? r.json() : null)).then((d) => {
        const live = +(((d || {}).fields || {}).minutes || {}).integerValue || 0;
        if (live > allMin) { allMin = live; S.allMin = live; $("allHours").textContent = fmt(allMin / 60); }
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
    Object.assign(S, { perday, weekMin: sum(wk), stations: heard.length, langCount: Object.keys(byLang).length, loves: sum(j.hearts),
      best: bestDay, top: top(wk, 5), loved: top(j.hearts, 3),
      langs: top(byLang, 5, true).map(([l, v]) => [l, v * 100 / wkTotal]) });
    $("shareCard").disabled = false;
    list($("langs"), top(byLang, 10, true), (v) => { const p = v * 100 / wkTotal; return p >= 1 ? `${Math.round(p)}%` : "under 1%"; }, { lang: true });
    list($("loved"), top(j.hearts, 10), (v) => `♥ ${fmt(v)}`);
    list($("topAll"), top(j.total, 10), hrs);
    if (j.updated) $("updated").textContent = `Last added up ${new Date(j.updated.replace("Z", ":00Z")).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.`;
  }

  // ---- The share card: one portrait picture (1080 × 1350, fits WhatsApp, Instagram and Facebook) packed with the
  // page's numbers, in the light poster style (cream, plum, gold). Drawn in the browser from the figures above.
  const C = { bg: "#F6F1E7", card: "#FFFDF8", plum: "#6B2D5C", plumSoft: "#EDE1E8", gold: "#B8893A", goldSoft: "#E9D9B8", ink: "#2A1F28", soft: "#7A6C74" };
  // Playfair Display (an elegant high-contrast serif with even figures) for the card's numbers and titles, with the site's own fonts
  // numbers in Bodoni Moda (even "lining" figures; Playfair's old-style ones dip below the line)
  const F = { num: '"Bodoni Moda", "Playfair Display", Georgia, serif', play: '"Playfair Display", Georgia, serif', disp: '"Space Grotesk", Manjari, sans-serif', serif: '"Source Serif 4", Manjari, Georgia, serif', mono: '"IBM Plex Mono", monospace' };
  let playfair = null;
  function loadPlayfair() {
    if (!playfair) playfair = new Promise((ok) => {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.onload = l.onerror = () => ok();
      l.href = "https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,400;1,500&display=swap";
      document.head.appendChild(l);
    });
    return playfair;
  }
  function fit(x, t, w) { if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + "…").width > w) t = t.slice(0, -1); return t.trimEnd() + "…"; }
  function diamond(x, cx, cy, r, col) { x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.fill(); }
  function rule(x, y, label) {
    x.strokeStyle = C.goldSoft; x.lineWidth = 2; x.beginPath(); x.moveTo(72, y); x.lineTo(1008, y); x.stroke();
    if (label) {
      x.font = `600 22px ${F.disp}`; x.letterSpacing = "4px"; const w = x.measureText(label).width + 52;
      x.fillStyle = C.bg; x.fillRect(64, y - 16, w + 8, 32); diamond(x, 80, y, 7, C.gold);
      x.fillStyle = C.plum; x.textBaseline = "middle"; x.fillText(label, 98, y + 1); x.letterSpacing = "0px";
    }
  }
  async function drawCard() {
    await loadPlayfair();
    await Promise.all([`800 200px ${F.num}`, `700 40px ${F.num}`, `800 200px ${F.play}`, `700 40px ${F.play}`, `600 40px ${F.play}`, `italic 500 30px ${F.play}`, `italic 400 30px ${F.play}`,
      `600 22px ${F.disp}`, `400 30px ${F.serif}`, `600 30px ${F.serif}`, `400 20px ${F.mono}`, `500 20px ${F.mono}`]
      .map((f) => document.fonts.load(f, "0123456789,≈ Radio Velvet").catch(() => {})));
    const logo = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "assets/icons/radio-velvet-192.png"; });
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350;
    const x = cv.getContext("2d"); x.textBaseline = "alphabetic";
    x.fillStyle = C.bg; x.fillRect(0, 0, 1080, 1350);
    // a fine gold frame
    x.strokeStyle = C.gold; x.lineWidth = 3; x.strokeRect(28, 28, 1024, 1294); x.lineWidth = 1; x.strokeRect(38, 38, 1004, 1274);
    // header: logo, name, date
    if (logo) x.drawImage(logo, 72, 70, 92, 92);
    x.fillStyle = C.plum; x.font = `700 56px ${F.play}`; x.fillText("Radio Velvet", 186, 118);
    x.fillStyle = C.gold; x.font = `italic 500 34px ${F.play}`; x.fillText("in numbers", 188, 160);
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase();
    x.textAlign = "right"; x.fillStyle = C.soft; x.font = `400 22px ${F.mono}`; x.fillText(today, 1008, 118);
    x.fillText(S.live != null ? `${S.live} LISTENING NOW` : "", 1008, 154); x.textAlign = "left";
    if (S.live) diamond(x, 1008 - x.measureText(`${S.live} LISTENING NOW`).width - 22, 147, 7, C.gold);
    rule(x, 196);
    // the big number
    const big = fmt(S.allMin / 60);
    x.fillStyle = C.plum; let sz = 224; x.font = `800 ${sz}px ${F.num}`;
    while (x.measureText(big).width > 640 && sz > 120) { sz -= 6; x.font = `800 ${sz}px ${F.num}`; }
    x.letterSpacing = "-2px"; x.fillText(big, 62, 386); const bigW = x.measureText(big).width; x.letterSpacing = "0px";
    // what that means: days of radio playing without a break
    if (bigW < 680) {
      x.textAlign = "right"; x.fillStyle = C.gold; x.font = `700 70px ${F.num}`; x.fillText("≈ " + fmt(S.allMin / 60 / 24), 1008, 300);
      x.fillStyle = C.ink; x.font = `italic 400 29px ${F.play}`; x.fillText("days of radio,", 1008, 342); x.fillText("playing non-stop", 1008, 376);
      x.textAlign = "left";
    }
    x.fillStyle = C.ink; x.font = `italic 400 42px ${F.play}`; x.fillText("hours of radio, listened together", 70, 466);
    x.fillStyle = C.soft; x.font = `400 20px ${F.mono}`; x.fillText("SINCE 9 NOV 2026 · COUNTED ANONYMOUSLY · NO ADS, ALWAYS FREE", 74, 502);
    // six figures
    const best = S.best ? [fmt(S.best[1] / 60) + " h", "busiest day, " + day(S.best[0], { day: "numeric", month: "short" })] : ["–", "busiest day"];
    const tiles = [[fmt((S.weekMin || 0) / 60) + " h", "listened this week"], [fmt(S.stations || 0), "stations heard this week"],
      [fmt(S.langCount || 0), "languages this week"], [fmt(S.loves || 0), "favourites saved"], best,
      [S.loved[0] ? nameOf(S.loved[0][0]) : "–", "most loved station"]];
    const tx = [72, 386, 700], ty = [534, 646];
    tiles.forEach(([v, l], i) => {
      const X = tx[i % 3], Y = ty[Math.floor(i / 3)];
      x.fillStyle = C.card; x.fillRect(X, Y, 300, 98); x.strokeStyle = C.goldSoft; x.lineWidth = 1.5; x.strokeRect(X, Y, 300, 98);
      x.fillStyle = i === 5 ? C.plum : C.ink; x.font = i === 5 ? `700 32px ${F.play}` : `700 46px ${F.num}`; x.fillText(fit(x, v, 270), X + 18, Y + (i === 5 ? 50 : 56));
      x.fillStyle = C.soft; x.font = `400 22px ${F.serif}`; x.fillText(l, X + 18, Y + 84);
    });
    // hours per day, the last four weeks
    rule(x, 790, "HOURS EACH DAY · LAST 4 WEEKS");
    const days = Object.keys(S.perday).sort().slice(-28), vals = days.map((d) => S.perday[d] / 60);
    const mx = Math.max(1, ...vals), bw = 936 / Math.max(days.length, 1), base = 946;
    vals.forEach((v, i) => {
      const h = 124 * v / mx; x.fillStyle = v === mx ? C.gold : C.plum; x.globalAlpha = v === mx ? 1 : 0.82;
      x.fillRect(72 + i * bw + bw * 0.16, base - h, bw * 0.68, h);
    });
    x.globalAlpha = 1; x.fillStyle = C.soft; x.font = `400 18px ${F.mono}`;
    if (days.length) { x.fillText(day(days[0]).toUpperCase(), 72, base + 28); x.textAlign = "right"; x.fillText(day(days[days.length - 1]).toUpperCase(), 1008, base + 28); x.textAlign = "left"; }
    // two lists: most heard this week, languages this week
    rule(x, 1018, "MOST HEARD THIS WEEK");
    x.fillStyle = C.bg; x.fillRect(560, 1002, 460, 32); diamond(x, 576, 1018, 7, C.gold);
    x.font = `600 22px ${F.disp}`; x.letterSpacing = "4px"; x.fillStyle = C.plum; x.textBaseline = "middle"; x.fillText("LANGUAGES", 594, 1019);
    x.letterSpacing = "0px"; x.textBaseline = "alphabetic";
    S.top.slice(0, 5).forEach(([k, v], i) => {
      const y = 1066 + i * 40;
      x.fillStyle = C.gold; x.font = `700 26px ${F.num}`; x.fillText(String(i + 1), 72, y);
      x.fillStyle = C.ink; x.font = `600 27px ${F.serif}`; x.fillText(fit(x, nameOf(k), 330), 104, y);
      x.textAlign = "right"; x.fillStyle = C.soft; x.font = `400 20px ${F.mono}`; x.fillText(hrs(v), 528, y); x.textAlign = "left";
    });
    S.langs.slice(0, 5).forEach(([l, p], i) => {
      const y = 1066 + i * 40;
      x.fillStyle = C.ink; x.font = `600 26px ${F.serif}`; x.fillText(fit(x, l, 170), 576, y);
      x.fillStyle = C.plumSoft; x.fillRect(760, y - 16, 180, 14);
      x.fillStyle = C.plum; x.fillRect(760, y - 16, Math.max(4, 180 * Math.min(p, 100) / 100), 14);
      x.textAlign = "right"; x.fillStyle = C.soft; x.font = `400 20px ${F.mono}`; x.fillText(p >= 1 ? Math.round(p) + "%" : "<1%", 1008, y); x.textAlign = "left";
    });
    // footer
    x.strokeStyle = C.goldSoft; x.lineWidth = 2; x.beginPath(); x.moveTo(72, 1252); x.lineTo(1008, 1252); x.stroke();
    x.fillStyle = C.plum; x.font = `italic 500 30px ${F.play}`; x.fillText("Elegant sounds, always free", 72, 1291);
    x.textAlign = "right"; x.fillStyle = C.ink; x.font = `400 22px ${F.mono}`; x.fillText("ranjithkb.com/radio · Google Play", 1008, 1290); x.textAlign = "left";
    return cv;
  }
  let cardBlob = null;
  async function openCard() {
    const dlg = $("cardDlg"); $("cardImg").removeAttribute("src"); dlg.showModal();
    const cv = await drawCard();
    cardBlob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
    $("cardImg").src = URL.createObjectURL(cardBlob);
    const file = new File([cardBlob], "radio-velvet-in-numbers.png", { type: "image/png" });
    $("cardShare").hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
  }
  function saveCard() {
    if (!cardBlob) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(cardBlob);
    a.download = `radio-velvet-in-numbers-${new Date().toISOString().slice(0, 10)}.png`; document.body.appendChild(a); a.click(); a.remove();
  }
  async function shareCard() {
    if (!cardBlob) return;
    const file = new File([cardBlob], "radio-velvet-in-numbers.png", { type: "image/png" });
    try { await navigator.share({ files: [file], title: "Radio Velvet in numbers", text: "Radio Velvet in numbers: https://ranjithkb.com/radio-stats.html" }); } catch { }
  }
  $("shareCard").addEventListener("click", openCard);
  $("cardSave").addEventListener("click", saveCard);
  $("cardShare").addEventListener("click", shareCard);
  $("cardClose").addEventListener("click", () => $("cardDlg").close());
  $("cardDlg").addEventListener("click", (e) => { if (e.target === $("cardDlg")) $("cardDlg").close(); });

  main(); live(); setInterval(live, 60000);
})();
