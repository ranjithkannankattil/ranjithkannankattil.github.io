// radio-admin.html → "Messages to listeners": the owner writes an in-app message for Radio Velvet (title, text, a
// picture from his phone, a button with a link), previews it as the app shows it, and publishes it. Publishing writes
// radio-notes.json in the site's repository through GitHub (his own key, kept only in this browser); a picture is first
// put in media-incoming/ so the Media upload workflow moves it to https://media.ranjithkb.com/. Messages with a later
// start day wait in radio-notes-scheduled.json; the hourly "Scheduled app messages" workflow moves them in on the day.
// Shown only to the owner (radio-admin.js fires "radio:owner" after the sign-in check). His ask, 31 Dec 2026.
(() => {
  const REPO = "ranjithkannankattil/ranjithkannankattil.github.io";
  const API = `https://api.github.com/repos/${REPO}/contents/`;
  const LIVE = "radio-notes.json", LATER = "radio-notes-scheduled.json";
  const CHANNEL = "https://whatsapp.com/channel/0029Vb9lJKUFsn0jlWhPSt3v";
  const PLAY = "https://play.google.com/store/apps/details?id=com.ranjithkb.radio";
  const KEY = "rv-gh-key";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  let files = { live: null, later: null };   // { sha, data }
  let picture = null;                         // { blob, url, name } waiting to be uploaded
  let editing = null;                         // id of the message being edited (null = new)
  let editingFrom = null;                     // "live" | "later"

  // ---------- GitHub (his key) ----------
  const key = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
  const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
  async function gh(path, opts = {}) {
    const r = await fetch(API + path + (opts.method ? "" : `?ref=main&t=${Date.now()}`), {
      ...opts, headers: { Authorization: `Bearer ${key()}`, Accept: "application/vnd.github+json", ...(opts.headers || {}) } });
    if (r.status === 404 && !opts.method) return null;
    if (!r.ok) { const e = new Error(`GitHub said ${r.status}`); e.status = r.status; throw e; }
    return r.json();
  }
  async function readFile(path) {
    const j = await gh(path);
    if (!j) return { sha: null, data: { notes: [] } };
    return { sha: j.sha, data: JSON.parse(unb64(j.content)) };
  }
  async function writeFile(path, change, message) {
    // read, change, write; if a scheduled job wrote in between (409/422), read again and retry once
    for (let i = 0; i < 3; i++) {
      const f = await readFile(path);
      const data = change(structuredClone(f.data));
      const body = { message, branch: "main", content: b64(JSON.stringify(data, null, 1) + "\n") };
      if (f.sha) body.sha = f.sha;
      try { await gh(path, { method: "PUT", body: JSON.stringify(body) }); return data; }
      catch (e) { if (![409, 422].includes(e.status) || i === 2) throw e; }
    }
  }
  async function uploadPicture(name, blob) {
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    await gh(`media-incoming/radio/notes/${name}`, { method: "PUT",
      body: JSON.stringify({ message: `In-app message picture: ${name}`, branch: "main", content: btoa(s) }) });
  }
  // the Media upload workflow takes about a minute; the message goes live only once its picture can be seen
  function waitForPicture(url, ms = 240000) {
    const until = Date.now() + ms;
    return new Promise((res) => {
      const tryOnce = () => {
        const im = new Image();
        im.onload = () => res(true);
        im.onerror = () => (Date.now() > until ? res(false) : setTimeout(tryOnce, 8000));
        im.src = url + "?t=" + Date.now();
      };
      tryOnce();
    });
  }

  // ---------- picture: shrink on the phone before upload ----------
  async function shrink(file) {
    const img = await createImageBitmap(file);
    const w = Math.min(1080, img.width), h = Math.round(img.height * w / img.width);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(img, 0, 0, w, h);
    return new Promise((res) => c.toBlob(res, "image/jpeg", 0.86));
  }

  // ---------- the form ----------
  const F = {};
  function field(id) { return F[id] || (F[id] = $("#nm" + id)); }
  function linkFrom() {
    const kind = field("Kind").value;
    if (kind === "none") return { button: "", link: "" };
    const label = field("Label").value.trim();
    if (kind === "channel") return { button: label || "Follow on WhatsApp", link: CHANNEL };
    if (kind === "play") return { button: label || "Open Google Play", link: PLAY };
    if (kind === "chat") return { button: label || "Message me on WhatsApp", link: "whatsapp:" + (field("Chat").value.trim() || "Hello from Radio Velvet") };
    return { button: label || "Open", link: field("Url").value.trim() };
  }
  function slug(s) {
    const a = s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
    return a || "message";
  }
  function current() {
    const title = field("Title").value.trim(), text = field("Text").value.trim();
    const from = field("From").value || today();
    const n = { id: editing || `${slug(title || text)}-${from}-${Math.random().toString(36).slice(2, 6)}`,
      to: field("To").value, times: Math.max(1, +field("Times").value || 1), until: field("Until").value || addDays(from, 14),
      title, text, ...linkFrom() };
    if (!n.button) { delete n.button; delete n.link; }
    if (from > today()) n.from = from;
    if (n.from && field("Keep").checked) n.keep = true;   // the hourly job keeps the other messages too
    const keepImg = field("Pic").dataset.url;
    if (picture || keepImg) {
      n.image = picture ? `https://media.ranjithkb.com/radio/notes/${picture.name}` : keepImg;
      n.imageAlt = field("Alt").value.trim() || title || "Picture from Radio Velvet";
      if (field("Share").checked) { n.share = true; n.shareText = (title || "Radio Velvet") + " · Radio Velvet"; }
    }
    return n;
  }
  function problems(n) {
    const p = [];
    if (!n.title && !n.text && !n.image) p.push("Write a title or a message, or add a picture.");
    if (n.image && !n.text) p.push("Add a line of text too: app versions before 2.12.2 show only the text.");
    if (n.link && !/^(https:\/\/|whatsapp:)/.test(n.link)) p.push("The button's link must start with https://");
    if (n.until < (n.from || today())) p.push("The end day is before the start day.");
    return p;
  }

  // ---------- preview: drawn like the app's message box ----------
  function preview() {
    const n = current(), box = $("#nmPreview");
    const img = picture ? picture.url : (field("Pic").dataset.url || "");
    box.innerHTML = `<div class="nm-dlg">
      ${img ? `<img src="${esc(img)}" alt="">` : ""}
      ${n.title ? `<h4>${esc(n.title)}</h4>` : ""}
      ${n.text ? `<p>${esc(n.text).replace(/\n/g, "<br>")}</p>` : ""}
      <div class="nm-btns">${n.share ? `<span>Share picture</span>` : ""}
        ${n.button ? `<span>Not now</span><b>${esc(n.button)}</b>` : `<b>OK</b>`}</div></div>
      <p class="ow-note">Shows ${n.times === 1 ? "once" : n.times + " times"} on each phone${n.to === "all" ? "" : n.to === "play" ? " (Google Play app only)" : " (old downloaded app only)"},
      ${n.from ? `from ${n.from}` : "from now"} until ${n.until}. Tapping its button stops it for good.</p>
      ${problems(n).map((x) => `<p class="nm-warn">${esc(x)}</p>`).join("")}`;
  }
  function kindChanged() {
    const k = field("Kind").value;
    $("#nmUrlRow").hidden = k !== "url"; $("#nmChatRow").hidden = k !== "chat"; $("#nmLabelRow").hidden = k === "none";
    field("Label").placeholder = { channel: "Follow on WhatsApp", play: "Open Google Play", chat: "Message me on WhatsApp", url: "Read more" }[k] || "";
    preview();
  }
  function reset() {
    editing = null; editingFrom = null; picture = null;
    ["Title", "Text", "Label", "Url", "Chat", "Alt"].forEach((k) => (field(k).value = ""));
    field("Kind").value = "channel"; field("To").value = "all"; field("Times").value = 1;
    field("From").value = today(); field("Until").value = addDays(today(), 14);
    field("Share").checked = false; field("Pic").value = ""; delete field("Pic").dataset.url;
    $("#nmPicNote").textContent = ""; $("#nmSend").textContent = "Publish"; $("#nmCancel").hidden = true;
    kindChanged();
  }
  function load(n, where) {
    reset(); editing = n.id; editingFrom = where;
    field("Title").value = n.title || ""; field("Text").value = n.text || "";
    field("To").value = n.to || "all"; field("Times").value = n.times || 1;
    field("From").value = n.from || today(); field("Until").value = n.until || addDays(today(), 14);
    const l = n.link || "";
    field("Kind").value = !l ? "none" : l === CHANNEL ? "channel" : l.startsWith(PLAY) ? "play" : l.startsWith("whatsapp:") ? "chat" : "url";
    field("Label").value = n.button || ""; field("Url").value = l.startsWith("https://") ? l : ""; field("Chat").value = l.startsWith("whatsapp:") ? l.slice(9) : "";
    if (n.image) { field("Pic").dataset.url = n.image; $("#nmPicNote").textContent = "Keeps its picture. Choose another to replace it."; }
    field("Alt").value = n.imageAlt || ""; field("Share").checked = !!n.share;
    $("#nmSend").textContent = "Save changes"; $("#nmCancel").hidden = false;
    kindChanged(); $("#nmForm").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- lists of what's showing / waiting ----------
  function row(n, where) {
    const ended = n.until && n.until < today();
    return `<li><div class="nm-row">${n.image ? `<img src="${esc(n.image)}" alt="" loading="lazy">` : ""}
      <div><b>${esc(n.title || n.text?.slice(0, 60) || n.id)}</b>
      <span class="ow-note">${where === "later" ? `starts ${esc(n.from)} · ` : ""}${ended ? "ended" : "until " + esc(n.until || "no end")} ·
        ${n.times === 1 || !n.times ? "once" : n.times + " times"} · ${esc(n.to || "all")}${n.button ? " · button: " + esc(n.button) : ""}</span></div></div>
      <div class="bk-bar"><button class="ad-btn small quiet" data-edit="${esc(n.id)}" data-w="${where}">Edit</button>
      <button class="ad-btn small quiet" data-down="${esc(n.id)}" data-w="${where}">Take down</button></div></li>`;
  }
  function draw() {
    const live = files.live?.data.notes || [], later = files.later?.data.notes || [];
    $("#nmLive").innerHTML = live.length ? live.map((n) => row(n, "live")).join("") : `<li class="ow-note">No messages showing.</li>`;
    $("#nmLater").innerHTML = later.length ? later.map((n) => row(n, "later")).join("") : `<li class="ow-note">Nothing scheduled.</li>`;
  }
  async function refresh() {
    try {
      [files.live, files.later] = await Promise.all([readFile(LIVE), readFile(LATER)]);
      draw();
    } catch (e) { say(e.status === 401 ? "GitHub didn't accept the key. Paste a new one below." : "Couldn't read the messages: " + e.message); }
  }
  const say = (t) => { $("#nmMsg").textContent = t; };

  async function publish() {
    const n = current(), p = problems(n);
    if (p.length) { preview(); say(p[0]); return; }
    if (!key()) { say("Paste your GitHub key first (below)."); $("#nmKey").focus(); return; }
    const btn = $("#nmSend"); btn.disabled = true;
    try {
      if (picture) {
        say("Uploading the picture…");
        await uploadPicture(picture.name, picture.blob);
        say("Picture sent. Waiting for it to reach the media server (about a minute)…");
        if (!(await waitForPicture(n.image))) { say("The picture is taking long to appear. Try Publish again in a few minutes."); return; }
      }
      const target = n.from ? LATER : LIVE;
      say(n.from ? "Scheduling…" : "Publishing…");
      // an edit that moves between "now" and "later" leaves its old place
      if (editing && editingFrom && (editingFrom === "live" ? LIVE : LATER) !== target)
        await writeFile(editingFrom === "live" ? LIVE : LATER, (d) => ({ ...d, notes: (d.notes || []).filter((x) => x.id !== n.id) }), `In-app message moved: ${n.id}`);
      await writeFile(target, (d) => {
        const list = (d.notes || []).filter((x) => x.id !== n.id);
        if (!field("Keep").checked && !n.from && !editing) list.length = 0;     // "only this message" clears the others
        return { ...d, notes: [n, ...list] };
      }, `In-app message ${editing ? "changed" : n.from ? "scheduled" : "published"}: ${n.title || n.id}`);
      say(n.from ? `Scheduled for ${n.from}. It goes live that morning.` : "Published. Phones show it within about 10 minutes.");
      reset(); await refresh();
    } catch (e) {
      say(e.status === 401 || e.status === 403 ? "GitHub didn't accept the key. Check it has Contents: Read and write for this site." : "Couldn't publish: " + e.message);
    } finally { btn.disabled = false; }
  }
  async function takeDown(id, where) {
    if (!confirm("Take this message down? Phones stop showing it within about 10 minutes.")) return;
    try {
      await writeFile(where === "live" ? LIVE : LATER, (d) => ({ ...d, notes: (d.notes || []).filter((x) => x.id !== id) }), `In-app message taken down: ${id}`);
      say("Taken down."); await refresh();
    } catch (e) { say("Couldn't take it down: " + e.message); }
  }

  function init() {
    if (!$("#nmForm")) return;
    reset();
    ["Title", "Text", "Label", "Url", "Chat", "Alt", "Times", "From", "Until", "To", "Share"].forEach((k) => field(k).addEventListener("input", preview));
    field("Kind").addEventListener("change", kindChanged);
    field("Pic").addEventListener("change", async () => {
      const f = field("Pic").files[0]; if (!f) return;
      const blob = await shrink(f);
      picture = { blob, url: URL.createObjectURL(blob), name: `${slug(field("Title").value || f.name.replace(/\.\w+$/, ""))}-${Date.now().toString(36)}.jpg` };
      $("#nmPicNote").textContent = `Ready: ${Math.round(blob.size / 1024)} KB, sent when you publish.`;
      preview();
    });
    $("#nmSend").onclick = publish;
    $("#nmCancel").onclick = reset;
    $("#nmLists").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const where = b.dataset.w, list = (where === "live" ? files.live : files.later)?.data.notes || [];
      if (b.dataset.edit) { const n = list.find((x) => x.id === b.dataset.edit); if (n) load(n, where); }
      if (b.dataset.down) takeDown(b.dataset.down, where);
    });
    $("#nmKeySave").onclick = () => {
      const v = $("#nmKey").value.trim(); if (!v) return;
      try { localStorage.setItem(KEY, v); } catch {}
      $("#nmKey").value = ""; keyState(); refresh();
    };
    $("#nmKeyForget").onclick = () => { try { localStorage.removeItem(KEY); } catch {} keyState(); };
    keyState();
    if (key()) refresh(); else draw();
  }
  function keyState() {
    const has = !!key();
    $("#nmKeyState").textContent = has ? "A GitHub key is saved in this browser." : "No GitHub key yet: publishing needs one (only once per phone).";
    $("#nmKeyForget").hidden = !has; $("#nmKeyBox").open = !has;
  }
  window.addEventListener("radio:owner", init);
})();
