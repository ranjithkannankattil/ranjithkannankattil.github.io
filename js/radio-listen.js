// Listening time on the Radio page. Counted only while a station is actually playing.
// Kept in this browser (mr-listen); when signed in, saved per device to the account (js/radio-sync.js)
// so the app and the website add up. Whole minutes also go to one anonymous total that holds
// nothing but the number (Firestore stats/listening), and to anonymous per-station daily counts
// (listens/<day>/s/<collection:station>, minutes only) for "Most heard".
(() => {
  const audio = document.getElementById("audio");
  if (!audio) return;
  // "Listening now": an anonymous id + the station, at most every 8 minutes, to the velvet-live Worker
  // (worker/velvet-live.js, 11 Dec 2026). Nothing else is sent. text/plain avoids a CORS preflight.
  const LIVE = "https://velvet-live.ranjeethkkb.workers.dev";
  const STATION = /^[a-z0-9-]+:[^/~\s]{1,200}$/;
  let beatKey = null, beatAt = 0, counts = null, countsAt = 0;
  const KEY = (window.FIREBASE_CONFIG || {}).apiKey || "";
  const STATS = "https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents/stats/listening";
  const get = () => { try { return JSON.parse(localStorage.getItem("mr-listen")) || {}; } catch { return {}; } };
  const put = (v) => { try { localStorage.setItem("mr-listen", JSON.stringify(v)); } catch {} };
  const weekKey = () => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1);
    return d.getFullYear() + "-" + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };
  let L = get();
  if (!L.device) { L.device = "w" + Math.random().toString(36).slice(2, 12); put(L); }
  let mark = 0, who = null, account = null, everyone = null;

  function add() {
    if (!mark || !who) return;
    const now = Date.now(), ms = Math.min(120000, Math.max(0, now - mark)); mark = now;
    if (!ms) return;
    L = get();
    L.total = (L.total || 0) + ms;
    const wk = weekKey(); L.week = (L.weekKey === wk ? L.week || 0 : 0) + ms; L.weekKey = wk;
    L.top = L.top || {}; const t = L.top[who.key] || { n: who.name, ms: 0 }; t.n = who.name; t.ms += ms; L.top[who.key] = t;
    L.pending = (L.pending || 0) + ms;
    L.sp = L.sp || {}; L.sp[who.key] = (L.sp[who.key] || 0) + ms;     // per station, not yet sent
    put(L);
  }
  const now = () => (window.RadioApp && window.RadioApp.now) ? window.RadioApp.now() : null;
  function beat() {
    if (!mark || !who || !STATION.test(who.key || "")) return;
    const t = Date.now();
    if (who.key === beatKey && t - beatAt < 8 * 60000) return;
    beatKey = who.key; beatAt = t;
    fetch(LIVE + "/beat", { method: "POST", headers: { "content-type": "text/plain" },
      body: JSON.stringify({ id: get().device, key: who.key }) }).catch(() => { beatKey = null; });
  }
  function stopBeat() {
    if (!beatKey) return; beatKey = null; beatAt = 0;
    try { navigator.sendBeacon(LIVE + "/stop", JSON.stringify({ id: get().device })); } catch { /* fine */ }
  }
  async function live() {
    if (counts && Date.now() - countsAt < 5 * 60000) return counts;
    try { const r = await fetch(LIVE + "/counts"); if (r.ok) { counts = (await r.json()).counts || {}; countsAt = Date.now(); } }
    catch { /* not reachable: no row */ }
    return counts || {};
  }
  audio.addEventListener("playing", () => { add(); who = now(); mark = Date.now(); beat(); });
  ["pause", "ended", "emptied", "error"].forEach((ev) => audio.addEventListener(ev, () => { add(); mark = 0; if (ev !== "emptied") stopBeat(); }));
  window.addEventListener("pagehide", stopBeat);
  window.addEventListener("pagehide", add);

  async function flushEveryone() {
    L = get(); const min = Math.floor((L.pending || 0) / 60000);
    if (min < 10 || !KEY) return;
    const n = Math.min(30, min);
    try {
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents:commit?key=${KEY}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ writes: [{ transform: { document: "projects/ranjithkb-radio/databases/(default)/documents/stats/listening",
          fieldTransforms: [{ fieldPath: "minutes", increment: { integerValue: String(n) } }] } }] }) });
      if (r.ok) { L = get(); L.pending = Math.max(0, (L.pending || 0) - n * 60000); put(L); }
    } catch { /* next time */ }
  }
  // Anonymous minutes per station per day (UTC), for "Most heard". Sent once a station has 10+ whole minutes (was 2; fewer database writes, 11 Dec 2026).
  async function flushStations(all) {
    L = get(); const sp = L.sp || {}; if (!KEY) return;
    const day = new Date().toISOString().slice(0, 10);
    const ready = Object.entries(sp).map(([k, ms]) => [k, Math.min(30, Math.floor(ms / 60000))])
      .filter(([k, n]) => n >= (all ? 1 : 10) && /^[a-z0-9-]+:[^/]{1,100}$/i.test(k));
    if (!ready.length) return;
    try {
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents:commit?key=${KEY}`, {
        method: "POST", headers: { "content-type": "application/json" }, keepalive: !!all,
        body: JSON.stringify({ writes: ready.map(([k, n]) => ({ transform: {
          document: `projects/ranjithkb-radio/databases/(default)/documents/listens/${day}/s/${k}`,
          fieldTransforms: [{ fieldPath: "m", increment: { integerValue: String(n) } }] } })) }) });
      if (r.ok) { L = get(); L.sp = L.sp || {}; ready.forEach(([k, n]) => {
        L.sp[k] = Math.max(0, (L.sp[k] || 0) - n * 60000); if (L.sp[k] < 60000 && !mark) delete L.sp[k]; }); put(L); }
    } catch { /* next time */ }
  }
  function save() {
    L = get();
    const top = Object.fromEntries(Object.entries(L.top || {}).sort((a, b) => b[1].ms - a[1].ms).slice(0, 10));
    window.dispatchEvent(new CustomEvent("radio:listen-save", { detail: { device: L.device,
      data: { total: L.total || 0, weekKey: weekKey(), week: L.weekKey === weekKey() ? L.week || 0 : 0, top } } }));
  }
  setInterval(() => { if (mark) { add(); mark = Date.now(); } flushEveryone(); flushStations(false); beat(); }, 60000);
  window.addEventListener("pagehide", () => flushStations(true));
  setInterval(save, 5 * 60000);
  window.addEventListener("radio:listen-account", (e) => { account = e.detail || {}; paint(); });

  const hm = (ms) => { const m = Math.floor(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  async function paint() {
    const $ = (id) => document.getElementById(id);
    if (!$("lsTotal")) return;
    add(); if (mark) mark = Date.now();
    L = get();
    let total = L.total || 0, week = L.weekKey === weekKey() ? L.week || 0 : 0, tops = [L.top || {}], many = false;
    if (account && Object.keys(account).length) {
      many = true; total = 0; week = 0; tops = [];
      const mine = { total: L.total || 0, weekKey: weekKey(), week, top: L.top || {} };
      const all = { ...account, [L.device]: mine };
      for (const d of Object.values(all)) { total += d.total || 0; if (d.weekKey === weekKey()) week += d.week || 0; tops.push(d.top || {}); }
    }
    const sum = {};
    tops.forEach((t) => Object.entries(t).forEach(([k, v]) => { sum[k] = { n: v.n || k, ms: (sum[k] ? sum[k].ms : 0) + (v.ms || 0) }; }));
    $("lsTotal").textContent = total < 60000 ? "Nothing yet — your listening time starts counting now." : `You've listened for ${hm(total)}`;
    $("lsWeek").textContent = total < 60000 ? "" : `This week: ${hm(week)} · ${many ? "all your devices" : "in this browser"}`;
    const ol = $("lsTop"); ol.innerHTML = "";
    Object.values(sum).sort((a, b) => b.ms - a.ms).slice(0, 5).filter((x) => x.ms >= 60000).forEach((x) => {
      const li = document.createElement("li"); li.textContent = `${x.n} · ${hm(x.ms)}`; ol.append(li); });
    if (everyone === null) {
      // the nightly totals file first (no database read: Firebase's free daily allowance runs out in the evenings,
      // which hid this line, 16 Dec 2026); the live database counter only if it says more
      everyone = 0;
      try { const r = await fetch("/js/station-stats.json", { cache: "no-cache" });
        if (r.ok) { const j = await r.json(); const add = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
          everyone = Math.max(add(j.total), add(j.perday)); } } catch { /* offline */ }
      if (KEY) try { const r = await fetch(`${STATS}?key=${KEY}`);
        if (r.ok) { const j = await r.json(); everyone = Math.max(everyone, +(((j.fields || {}).minutes || {}).integerValue || 0)); } } catch { /* offline or allowance used up */ }
    }
    if (everyone) { $("lsAll").hidden = false; $("lsAll").textContent = `Listeners have enjoyed ${Math.floor(everyone / 60).toLocaleString()} hours of radio on Radio Velvet.`; }
  }
  window.RadioListen = { paint, save, live };
})();
