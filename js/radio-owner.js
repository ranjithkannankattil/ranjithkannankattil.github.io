/* radio-admin.html, owner only: listening numbers from js/station-stats.json (built nightly, nothing about
   people), and the latest requests, feature ideas and thank-you notes. Shown after radio-admin.js has
   confirmed the owner's sign-in. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var S = null, period = "7", names = {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hrs(min) { return min >= 600 ? Math.round(min / 60).toLocaleString("en-GB") + " hrs" : (min / 60).toFixed(1) + " hrs"; }
  function colName(id) { var c = (window.RADIO_COLLECTIONS || []).find(function (x) { return x.id === id; }); return c ? c.name : id; }
  function stName(k) { return names[k] || k.split(":")[1].replace(/-/g, " "); }

  async function loadNames(keys) {
    var cols = {}; keys.forEach(function (k) { cols[k.split(":")[0]] = 1; });
    await Promise.all(Object.keys(cols).map(function (c) {
      return fetch("js/stations/" + c + ".js").then(function (r) { return r.text(); }).then(function (t) {
        var re = /"id"\s*:\s*"([^"]+)"[^}]*?"name"\s*:\s*"([^"]+)"/g, m;
        while ((m = re.exec(t))) names[c + ":" + m[1]] = m[2];
      }).catch(function () {});
    }));
  }

  // bars: [label, minutes] oldest first; a period of N days uses days, 12 months uses months, All uses months
  function series() {
    var pd = S.perday || {}, days = Object.keys(pd).sort(), out = [], prev = 0;
    if (period === "7" || period === "30") {
      var n = +period, t = new Date(); t.setUTCDate(t.getUTCDate() - 1);
      for (var i = n - 1; i >= 0; i--) { var d = new Date(t); d.setUTCDate(t.getUTCDate() - i); var k = d.toISOString().slice(0, 10);
        out.push([n === 7 ? d.toUTCString().slice(0, 2) : (i % 5 === 0 ? String(d.getUTCDate()) : ""), pd[k] || 0]); }
      for (var j = 2 * n - 1; j >= n; j--) { var e = new Date(t); e.setUTCDate(t.getUTCDate() - j); prev += pd[e.toISOString().slice(0, 10)] || 0; }
      return { bars: out, prev: prev };
    }
    var months = {}; days.forEach(function (k) { months[k.slice(0, 7)] = (months[k.slice(0, 7)] || 0) + pd[k]; });
    var ms = Object.keys(months).sort(); if (period === "365") ms = ms.slice(-12);
    return { bars: ms.map(function (m) { return [new Date(m + "-01").toLocaleString("en-GB", { month: "short" }), months[m]]; }), prev: null };
  }

  function chart(bars) {
    var max = Math.max.apply(null, bars.map(function (b) { return b[1]; }).concat([1])), w = 100 / bars.length, svg = "";
    bars.forEach(function (b, i) { var h = 130 * b[1] / max;
      svg += '<rect x="' + (i * w + w * 0.2) + '" y="' + (136 - h) + '" width="' + (w * 0.6) + '" height="' + Math.max(h, b[1] ? 2 : 0) +
        '" rx="2" fill="' + (i === bars.length - 1 ? "var(--gold, #B8913A)" : "var(--accent)") + '"><title>' + Math.round(b[1] / 60) + ' hrs</title></rect>';
    });
    // labels in HTML under the bars (text inside a stretched SVG would be squashed)
    return '<svg viewBox="0 0 100 140" preserveAspectRatio="none" role="img" aria-label="Listening per ' + (period.length < 3 ? "day" : "month") + '">' + svg + "</svg>" +
      '<div class="ow-labs">' + bars.map(function (b) { return "<span>" + esc(b[0]) + "</span>"; }).join("") + "</div>";
  }

  function draw() {
    var s = series(), sum = s.bars.reduce(function (a, b) { return a + b[1]; }, 0);
    if (period === "all") sum = Math.max(sum, Object.values(S.total || {}).reduce(function (a, b) { return a + b; }, 0));
    $("#owHours").textContent = hrs(sum);
    var chg = $("#owChg"); chg.className = "ow-chg";
    if (s.prev) { var pc = Math.round((sum - s.prev) * 100 / s.prev); chg.textContent = (pc >= 0 ? "▲ " : "▼ ") + Math.abs(pc) + "% vs the " + period + " days before"; chg.classList.add(pc >= 0 ? "up" : "down"); }
    else chg.textContent = "";
    $("#owChart").innerHTML = (S.perday && Object.keys(S.perday).length) ? chart(s.bars) : '<p class="ow-note">Day-by-day totals start with the next nightly run.</p>';
    document.querySelectorAll(".ow-pill button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.p === period)); });
  }

  async function run() {
    S = await fetch("js/station-stats.json?d=" + Date.now()).then(function (r) { return r.json(); });
    // the total hours and the chart come first, on their own, so nothing later on the page can stop them (6 Dec 2026:
    // the total showed only "–" and the 7 days / 30 days buttons did nothing)
    try { draw(); } catch (e) { console.warn("listening chart", e); }
    document.querySelectorAll(".ow-pill button").forEach(function (b) { b.onclick = function () { period = b.dataset.p; try { draw(); } catch (e) { console.warn(e); } }; });
    var top = Object.entries(S.total || {}).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
    var rated = Object.entries(S.hearts || {}).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);   // Most loved (hearts)
    await loadNames(top.map(function (e) { return e[0]; }).concat(rated.map(function (e) { return e[0]; })));
    $("#owTop").innerHTML = top.map(function (e) { return "<li>" + esc(stName(e[0])) + " <span>" + hrs(e[1]) + " · " + esc(colName(e[0].split(":")[0])) + "</span></li>"; }).join("");
    var langs = {}, all = 0; Object.entries(S.total || {}).forEach(function (e) { var c = e[0].split(":")[0]; langs[c] = (langs[c] || 0) + e[1]; all += e[1]; });
    $("#owLang").innerHTML = Object.entries(langs).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8)
      .map(function (e) { return "<li>" + esc(colName(e[0])) + " <span>" + Math.round(e[1] * 100 / Math.max(all, 1)) + "% · " + hrs(e[1]) + "</span></li>"; }).join("");
    $("#owRated").innerHTML = rated.map(function (e) { return "<li>" + esc(stName(e[0])) + " <span>♥ " + e[1].toLocaleString("en-GB") + "</span></li>"; }).join("") || "<li><span>No hearts counted yet (they start with app 2.10).</span></li>";
    tagsSection().catch(function (e) { console.warn(e); $("#owTags").innerHTML = "<li>Couldn't read the suggestions.</li>"; });
    bulkSection().catch(function (e) { console.warn(e); $("#bkMsg").textContent = "Couldn't load the bulk tagging."; });
    $("#owUpd").textContent = "Worked out every night from anonymous minutes per station. Last update " + (S.updated || "").replace("T", " ") + " (UTC). It can't count people or countries.";
    try { draw(); } catch (e) { console.warn("listening chart", e); }
    $("#owShare").onclick = function () {
      var t = "Radio Velvet: " + $("#owHours").textContent + " of listening (" + document.querySelector('.ow-pill [aria-pressed="true"]').textContent + ")"
        + (top[0] ? ". Most heard: " + stName(top[0][0]) : "") + ". https://ranjithkb.com/radio.html";
      if (navigator.share) navigator.share({ text: t }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(t);
    };
    try {
      var reqs = await window.RadioRatings.requests(60);
      $("#owReqH").textContent = "Requests, ideas and thanks (" + reqs.length + ")";
      $("#owReq").innerHTML = reqs.map(function (r) {
        var kind = r.name === "Feature request" ? "Feature idea" : r.name === "Thank-you note" ? "Thank you" : "Station";
        var when = r.ts && r.ts.toDate ? r.ts.toDate().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
        var head = kind === "Station" ? esc(r.name) + (r.place ? " · " + esc(r.place) : "") : (r.place ? esc(r.place) : "");
        return '<li><p><span class="ow-kind">' + kind + "</span> " + esc(when) + " · " + esc(r.from || "") + "</p>" +
          (head ? "<p><b>" + head + "</b></p>" : "") + (r.note ? "<p>" + esc(r.note) + "</p>" : "") +
          (r.link && /^https?:\/\//i.test(r.link) ? '<p><a href="' + esc(r.link) + '" rel="noopener">' + esc(r.link) + "</a></p>" : r.link ? "<p>" + esc(r.link) + "</p>" : "") + "</li>";
      }).join("") || "<li>Nothing waiting.</li>";
    } catch (e) { console.warn(e); $("#owReq").innerHTML = "<li>Couldn't read the requests.</li>"; }
  }
  // ---- Moods & eras: one card per station with every tag listeners suggested (and how many times), ticked;
  // new ones (not in that language's list) can also be added to the list.
  var moodList = null;
  async function tagsSection() {
    var R = window.RadioRatings;
    if (!moodList) moodList = await fetch("js/station-moods.json?d=" + Date.now()).then(function (r) { return r.json(); });
    var rows = await R.tagSuggestions(300), by = {};
    rows.forEach(function (r) {
      var g = by[r.key] || (by[r.key] = { ids: [], tags: {}, own: {} });
      g.ids.push(r.id);
      (r.tags || []).forEach(function (t) { g.tags[t] = (g.tags[t] || 0) + 1; });
      if (r.other) g.own[r.other] = (g.own[r.other] || 0) + 1;
    });
    var keys = Object.keys(by);
    $("#owTagH").textContent = "Moods & eras suggestions (" + keys.length + ")";
    await loadNames(keys.map(function (k) { return k.replace("~", ":"); }));
    var ul = $("#owTags"); ul.innerHTML = keys.length ? "" : "<li>Nothing waiting.</li>";
    keys.forEach(function (k) {
      var g = by[k], lang = k.split("~")[0], li = document.createElement("li");
      var known = [].concat(moodList.eras, moodList.moods, (moodList.styles[lang] || moodList.styles["default"] || []), ((S && S.moodsExtra) || {})[lang] || []);
      var box = function (t, n, isNew) {
        return '<label class="ow-tag"><input type="checkbox" data-t="' + esc(t) + '" checked> ' + esc(t) + (n > 1 ? " ×" + n : "") +
          (isNew ? ' <em>new</em> <label class="ow-add"><input type="checkbox" data-add="' + esc(t) + '"> also add to the ' + esc(colName(lang)) + " list</label>" : "") + "</label>";
      };
      li.innerHTML = "<p><b>" + esc(stName(k.replace("~", ":"))) + "</b> · " + esc(colName(lang)) + "</p><p>" +
        Object.keys(g.tags).map(function (t) { return box(t, g.tags[t], known.indexOf(t) < 0); }).join(" ") + " " +
        Object.keys(g.own).map(function (t) { return box(t, g.own[t], known.indexOf(t) < 0); }).join(" ") + "</p>" +
        '<p><button class="ad-btn small" data-do="ok">Approve ticked</button> <button class="ad-link" data-do="no">Reject all</button> <span class="ow-note" data-msg></span></p>';
      li.querySelector('[data-do="ok"]').onclick = async function () {
        var tags = [].slice.call(li.querySelectorAll("input[data-t]:checked")).map(function (i) { return i.dataset.t; });
        var adds = [].slice.call(li.querySelectorAll("input[data-add]:checked")).map(function (i) { return i.dataset.add; });
        li.querySelector("[data-msg]").textContent = "Saving…";
        try {
          if (tags.length) await R.approveTags(k, tags);
          for (var i = 0; i < adds.length; i++) await R.addToMoodList(lang, adds[i]);
          await R.dropSuggestions(g.ids);
          li.innerHTML = "<p><b>" + esc(stName(k.replace("~", ":"))) + "</b>: approved " + esc(tags.join(", ") || "nothing") + (adds.length ? "; added to the list: " + esc(adds.join(", ")) : "") + ".</p>";
        } catch (e) { console.warn(e); li.querySelector("[data-msg]").textContent = "Couldn't save. Try again."; }
      };
      li.querySelector('[data-do="no"]').onclick = async function () {
        try { await R.dropSuggestions(g.ids); li.remove(); } catch (e) { li.querySelector("[data-msg]").textContent = "Couldn't remove. Try again."; }
      };
      ul.append(li);
    });
  }

  // ---- Tag stations in bulk (Dec 2026): approved tags live in tags/<collection~station>; Gemini's suggestions in
  // js/tag-suggestions/<collection>.json (scripts/suggest_station_tags.py) until accepted here.
  var bk = { approved: {}, stations: [], gem: {}, lang: "malayalam" };
  async function bulkSection() {
    var R = window.RadioRatings;
    if (!moodList) moodList = await fetch("js/station-moods.json?d=" + Date.now()).then(function (r) { return r.json(); });
    var sel = $("#bkLang");
    sel.innerHTML = (window.RADIO_COLLECTIONS || []).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; }).join("");
    sel.value = "malayalam";
    bk.approved = await R.allTags();
    sel.onchange = function () { loadLang(sel.value); };
    $("#bkShow").onchange = drawBulk; $("#bkFind").oninput = drawBulk;
    $("#bkAll").onchange = function () { [].forEach.call(document.querySelectorAll("#bkList input"), function (i) { i.checked = $("#bkAll").checked; }); };
    $("#bkAdd").onclick = function () { apply("add"); };
    $("#bkDel").onclick = function () { apply("del"); };
    $("#bkGem").onclick = function () { apply("gem"); };
    await loadLang("malayalam");
  }
  async function loadLang(lang) {
    bk.lang = lang; $("#bkMsg").textContent = "Loading…";
    var t = await fetch("js/stations/" + lang + ".js").then(function (r) { return r.text(); });
    bk.stations = JSON.parse(t.slice(t.indexOf("["), t.lastIndexOf("]") + 1)).filter(function (s) { return !s.hidden; });
    bk.gem = await fetch("js/tag-suggestions/" + lang + ".json?d=" + Date.now()).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { return j.stations || {}; }).catch(function () { return {}; });
    var list = [].concat(moodList.eras, moodList.moods, moodList.styles[lang] || moodList.styles["default"] || [], ((S && S.moodsExtra) || {})[lang] || []);
    $("#bkTags").innerHTML = list.filter(function (x, i) { return list.indexOf(x) === i; }).map(function (x) {
      return '<label><input type="radio" name="bkTag" value="' + esc(x) + '"> ' + esc(x) + "</label>"; }).join("");
    [].forEach.call(document.querySelectorAll('#bkTags input'), function (i) { i.onchange = function () { $("#bkAdd").disabled = $("#bkDel").disabled = false; }; });
    $("#bkMsg").textContent = ""; drawBulk();
  }
  function keyOf(s) { return bk.lang + "~" + s.id; }
  function drawBulk() { // was "draw", which hid the listening chart's draw (6 Dec 2026)
    var q = $("#bkFind").value.trim().toLowerCase(), show = $("#bkShow").value;
    var rows = bk.stations.filter(function (s) {
      var a = bk.approved[keyOf(s)] || [], g = (bk.gem[s.id] || []).filter(function (x) { return a.indexOf(x) < 0; });
      if (q && s.name.toLowerCase().indexOf(q) < 0) return false;
      if (show === "sug" && !g.length) return false;
      if (show === "none" && a.length) return false;
      return true;
    });
    $("#bkH").textContent = "Tag stations in bulk (" + rows.length + " of " + bk.stations.length + ")";
    $("#bkAll").checked = false;
    $("#bkList").innerHTML = rows.map(function (s) {
      var a = bk.approved[keyOf(s)] || [], g = (bk.gem[s.id] || []).filter(function (x) { return a.indexOf(x) < 0; });
      return '<li><input type="checkbox" data-id="' + esc(s.id) + '" aria-label="' + esc(s.name) + '"><div><b>' + esc(s.name) + "</b>" +
        (s.offline ? ' <span class="ow-note">(not working)</span>' : "") + "<br>" +
        a.map(function (x) { return '<span class="bk-t">' + esc(x) + "</span>"; }).join("") +
        g.map(function (x) { return '<span class="bk-t bk-g" title="Gemini suggests">' + esc(x) + "</span>"; }).join("") + "</div></li>";
    }).join("") || "<li>No stations match.</li>";
  }
  async function apply(how) {
    var R = window.RadioRatings, tag = (document.querySelector('#bkTags input:checked') || {}).value;
    var ids = [].map.call(document.querySelectorAll("#bkList input:checked"), function (i) { return i.dataset.id; });
    if (!ids.length) { $("#bkMsg").textContent = "Tick at least one station."; return; }
    if (how !== "gem" && !tag) { $("#bkMsg").textContent = "Choose a mood or era first."; return; }
    $("#bkMsg").textContent = "Saving " + ids.length + "…";
    var done = 0, failed = 0;
    for (var i = 0; i < ids.length; i++) {
      var k = bk.lang + "~" + ids[i], cur = bk.approved[k] || [], next;
      if (how === "add") next = cur.concat([tag]);
      else if (how === "del") next = cur.filter(function (x) { return x !== tag; });
      else next = cur.concat(bk.gem[ids[i]] || []);
      next = next.filter(function (x, j) { return next.indexOf(x) === j; }).slice(0, 12);
      if (next.join("|") === cur.join("|")) { done++; continue; }
      try { await R.setTags(k, next); bk.approved[k] = next; done++; } catch (e) { console.warn(e); failed++; }
    }
    $("#bkMsg").textContent = "Saved " + done + (failed ? ", " + failed + " failed (try again)" : "") + ". The app shows them after tonight's update.";
    drawBulk();
  }

  window.addEventListener("radio:owner", function () { run().catch(function (e) { console.warn(e); $("#owUpd").textContent = "Couldn't load the numbers."; }); });
})();
