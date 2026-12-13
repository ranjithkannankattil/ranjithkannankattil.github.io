/* ============================================================
   TOOL — Global energy projects monitor (productivity/energy.html)
   Data: js/energy-data.json (projects, outlooks, source list).
   Weekly check results: js/energy-status.json (optional).
   Everything shown links back to its public source.
   ============================================================ */
(function () {
  const VIEW = document.getElementById('enView');
  const TABS = document.getElementById('enTabs');
  const CHECKED = document.getElementById('enChecked');
  const DISCLAIM = 'Based on publicly available information at the linked sources. Use at your own risk.';

  const TAB_LIST = [
    { id: 'overview', label: 'Overview' },
    { id: 'lng', label: 'LNG' },
    { id: 'flng', label: 'Floating LNG' },
    { id: 'fpso', label: 'FPSO & floaters' },
    { id: 'oil', label: 'Oil' },
    { id: 'shale', label: 'Shale' },
    { id: 'coal', label: 'Coal' },
    { id: 'power', label: 'Electricity' },
    { id: 'dc', label: 'Data centres' },
    { id: 'sources', label: 'Sources' }
  ];
  // Stage order: from idea to running. Drives sorting and the stage filter.
  const STAGES = ['Pre-FID', 'FID / early works', 'Under construction', 'Commissioning', 'Partly operating', 'Operating', 'Delayed / sanctions'];
  const SANCTIONED = (s) => s !== 'Pre-FID';

  let D = null, STATUS = null, NUM = {};
  const state = {}; // per-dashboard filters, kept while switching tabs

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, dp = 1) => n == null ? '—' : Number(n).toLocaleString('en-GB', { maximumFractionDigits: dp, minimumFractionDigits: 0 });
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');

  // "Saipem, McDermott, Chiyoda (CCS JV)" -> ["Saipem", "McDermott", "Chiyoda"]
  function tokens(text) {
    if (!text) return [];
    return text.replace(/\([^)]*\)/g, '').split(/[,;]/).map((t) => t.trim()).filter(Boolean);
  }
  const DIMS = {
    country: { label: 'Country', get: (r) => r.country ? [r.country] : [] },
    client: { label: 'Owner / client', get: (r) => tokens(r.client) },
    contractor: { label: 'Contractor', get: (r) => tokens(r.contractor) },
    yard: { label: 'Yard', get: (r) => r.yards || [] },
    stage: { label: 'Stage', get: (r) => [r.stage] },
    type: { label: 'Type', get: (r) => r.type ? [r.type] : [] }
  };

  // Source links: numbered in the order of the source list
  function cite(ids) {
    return (ids || []).map((id) => {
      const s = D.sources[id];
      if (!s) return '';
      const bad = STATUS && STATUS.sources && STATUS.sources[id] && STATUS.sources[id].ok === false;
      return `<a class="en-cite${bad ? ' bad' : ''}" href="${esc(s.u)}" target="_blank" rel="noopener" title="${esc(s.t)}${bad ? ' — this link failed at the last weekly check' : ''}">[${NUM[id]}]</a>`;
    }).join('');
  }
  const foot = () => `<p class="en-foot">${DISCLAIM} Numbers in brackets open the source.</p>`;

  /* ---------------- dataset configs ---------------- */
  function cfg(id) {
    if (id === 'lng') return { id, rows: D.lng, title: 'LNG liquefaction projects (onshore and floating)', cap: 'mtpa', unit: 'Mtpa', capLabel: 'Capacity', dims: ['country', 'client', 'contractor', 'yard', 'stage', 'type'], timeline: 'New LNG capacity by expected first LNG' };
    if (id === 'flng') return { id, rows: D.lng.filter((r) => /FLNG/.test(r.type)), title: 'Floating LNG (FLNG) projects', cap: 'mtpa', unit: 'Mtpa', capLabel: 'Capacity', dims: ['country', 'client', 'contractor', 'yard', 'stage'], timeline: 'FLNG capacity by expected first LNG' };
    if (id === 'fpso') return { id, rows: D.fpso, title: 'FPSO, FSO and FPU projects', cap: 'kbd', unit: 'kb/d oil', capLabel: 'Oil capacity', dims: ['country', 'client', 'contractor', 'yard', 'stage', 'type'], timeline: 'FPSO oil capacity by expected first oil' };
    if (id === 'dc') return { id, rows: D.datacentres, title: 'Largest AI data-centre campuses', cap: 'mw', unit: 'MW IT', capLabel: 'Planned IT power', dims: ['country', 'client', 'contractor', 'stage'], timeline: 'Planned IT power by expected completion' };
  }

  /* ---------------- shared chart pieces ---------------- */
  // Horizontal bars; each bar is a button that drills down into that value.
  function hbars(items, unit, dim) {
    const max = Math.max(...items.map((i) => i.v), 1);
    return `<ol class="en-hbars">${items.map((i) => `
      <li><${dim ? 'button type="button"' : 'div'} class="en-hbar${dim ? ' drill' : ''}" ${dim ? `data-drill="${esc(dim)}" data-val="${esc(i.k)}"` : ''} title="${esc(i.k)}: ${fmt(i.v)} ${esc(unit)}${i.n != null ? ` · ${i.n} project${i.n === 1 ? '' : 's'}` : ''}">
        <span class="en-hbar-k">${esc(i.k)}</span>
        <span class="en-hbar-track"><span class="en-hbar-fill${i.alt ? ' alt' : ''}" style="width:${(i.v / max * 100).toFixed(1)}%"></span></span>
        <span class="en-hbar-v">${fmt(i.v)}${i.n != null ? `<small> · ${i.n}</small>` : ''}</span>
      </${dim ? 'button' : 'div'}></li>`).join('')}</ol>`;
  }
  // Vertical columns by year; solid = sanctioned, hatched = pre-FID
  function columns(years, unit) {
    const max = Math.max(...years.map((y) => y.a + y.b), 1);
    return `<div class="en-cols" role="img" aria-label="${esc(unit)} by year">${years.map((y) => `
      <div class="en-col" title="${esc(y.k)}: ${fmt(y.a)} ${esc(unit)} sanctioned${y.b ? `, ${fmt(y.b)} pre-FID` : ''}">
        <div class="en-col-v">${fmt(y.a + y.b)}</div>
        <div class="en-col-stack">
          ${y.b ? `<span class="en-col-b" style="height:${(y.b / max * 100).toFixed(1)}%"></span>` : ''}
          <span class="en-col-a" style="height:${(y.a / max * 100).toFixed(1)}%"></span>
        </div>
        <div class="en-col-k">${esc(y.k)}</div>
        ${y.c != null ? `<div class="en-col-c">Σ ${fmt(y.c)}</div>` : ''}
      </div>`).join('')}</div>
      <p class="en-legend"><span class="sw a"></span>FID taken (building or running) <span class="sw b"></span>Pre-FID (not yet sanctioned)${years.some((y) => y.c != null) ? '<span class="en-sig"> · Σ = running total</span>' : ''}${years.some((y) => y.k === 'TBC') ? ' · TBC = year not stated' : ''}</p>`;
  }
  const tile = (label, value, unit, src) => `<div class="en-tile"><div class="en-tile-l">${esc(label)}</div><div class="en-tile-v">${value}<small>${unit ? ' ' + esc(unit) : ''}</small></div>${src ? `<div class="en-tile-s">${cite(src)}</div>` : ''}</div>`;
  const WORLD_SEC = { lng: ['lng'], flng: ['lng'], fpso: ['fpso'], oil: ['oil'], shale: ['shale'], coal: ['coal'], power: ['power'], dc: ['dc'] };
  function world(id, title) {
    const secs = id === 'overview' ? null : WORLD_SEC[id];
    const list = (D.outlook.world || []).filter((w) => !secs || secs.includes(w.sec));
    if (!list.length) return '';
    const noted = list.filter((w) => w.note);
    return `<section class="en-world"><h3>${esc(title || 'The world today')}</h3>
      <div class="en-tiles">${list.map((w) => tile(w.label, esc(w.value), w.unit, w.src)).join('')}</div>
      ${noted.length ? `<ul class="en-notes">${noted.map((w) => `<li><b>${esc(w.label)}:</b> ${esc(w.note)}</li>`).join('')}</ul>` : ''}</section>`;
  }
  const notes = (list) => `<ul class="en-notes">${list.map((n) => `<li>${esc(n.text)} ${cite(n.src)}</li>`).join('')}</ul>`;

  /* ---------------- project dashboards ---------------- */
  function filtered(c, f) {
    const q = (f.q || '').toLowerCase();
    return c.rows.filter((r) => {
      for (const d of c.dims) if (f[d] && !DIMS[d].get(r).includes(f[d])) return false;
      if (q && !JSON.stringify([r.name, r.country, r.client, r.contractor, r.yard, r.note, r.place]).toLowerCase().includes(q)) return false;
      return true;
    });
  }
  function byYear(rows, capKey) {
    const m = new Map();
    for (const r of rows) {
      const k = r.start || 'TBC';
      const o = m.get(k) || { k, a: 0, b: 0 };
      (SANCTIONED(r.stage) ? (o.a += r[capKey] || 0) : (o.b += r[capKey] || 0));
      m.set(k, o);
    }
    const arr = [...m.values()].sort((x, y) => (x.k === 'TBC') - (y.k === 'TBC') || x.k - y.k);
    let run = 0;
    arr.forEach((y) => { if (y.k !== 'TBC') { run += y.a + y.b; y.c = run; } });
    return arr;
  }
  function groupBy(rows, dim, capKey) {
    const m = new Map();
    for (const r of rows) for (const k of DIMS[dim].get(r)) {
      const o = m.get(k) || { k, v: 0, n: 0 };
      o.v += r[capKey] || 0; o.n += 1; m.set(k, o);
    }
    let arr = [...m.values()];
    if (dim === 'stage') arr.sort((a, b) => STAGES.indexOf(a.k) - STAGES.indexOf(b.k));
    else arr.sort((a, b) => b.v - a.v || b.n - a.n);
    return arr.slice(0, 14);
  }

  function renderProjects(id) {
    const c = cfg(id);
    const f = state[id] = state[id] || { group: c.dims.includes('contractor') ? 'country' : 'country', sort: 'start', dir: 1 };
    const rows = filtered(c, f);
    const cap = c.cap;
    const total = rows.reduce((s, r) => s + (r[cap] || 0), 0);
    const sanctioned = rows.filter((r) => SANCTIONED(r.stage) && r.stage !== 'Operating').reduce((s, r) => s + (r[cap] || 0), 0);
    const pre = rows.filter((r) => r.stage === 'Pre-FID');
    const countries = new Set(rows.map((r) => r.country)).size;

    const options = (d) => {
      const vals = [...new Set(c.rows.flatMap((r) => DIMS[d].get(r)))];
      vals.sort((a, b) => d === 'stage' ? STAGES.indexOf(a) - STAGES.indexOf(b) : a.localeCompare(b));
      return `<option value="">All</option>` + vals.map((v) => `<option${f[d] === v ? ' selected' : ''}>${esc(v)}</option>`).join('');
    };
    const active = c.dims.filter((d) => f[d]);

    const sorted = rows.slice().sort((a, b) => {
      const k = f.sort;
      let x = a[k], y = b[k];
      if (k === 'stage') { x = STAGES.indexOf(a.stage); y = STAGES.indexOf(b.stage); }
      if (k === 'cap') { x = a[cap]; y = b[cap]; }
      if (x == null) return 1; if (y == null) return -1;
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * f.dir;
    });
    const th = (k, label) => `<th scope="col"><button type="button" data-sort="${k}" aria-sort="${f.sort === k ? (f.dir > 0 ? 'ascending' : 'descending') : 'none'}">${label}${f.sort === k ? (f.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
    const changed = (r) => (r.src || []).some((s) => STATUS && STATUS.sources && STATUS.sources[s] && STATUS.sources[s].changed);

    VIEW.innerHTML = `
      <h2 class="en-h2">${esc(c.title)}</h2>
      ${world(id)}
      <h3 class="en-h3">Projects</h3>
      <div class="en-filters">
        <label class="en-q"><span>Search</span><input type="search" data-f="q" value="${esc(f.q || '')}" placeholder="Project, company, yard…" autocomplete="off"></label>
        ${c.dims.map((d) => `<label><span>${DIMS[d].label}</span><select data-f="${d}">${options(d)}</select></label>`).join('')}
      </div>
      <div class="en-bar">
        <div class="en-count" role="status">${rows.length} of ${c.rows.length} projects${active.length ? ' · ' + active.map((d) => `<button type="button" class="en-chip" data-clear="${d}" title="Remove this filter">${esc(f[d])} ✕</button>`).join(' ') : ''}</div>
        <div class="en-bar-r"><button type="button" class="en-btn" data-csv>Download CSV</button><button type="button" class="en-reset" data-reset>Clear</button></div>
      </div>

      <div class="en-tiles">
        ${tile('Projects shown', rows.length, '')}
        ${tile(`Total ${c.capLabel.toLowerCase()}`, fmt(total), c.unit)}
        ${tile('Sanctioned, not yet running fully', fmt(sanctioned), c.unit)}
        ${tile('Pre-FID projects', pre.length, '')}
        ${tile('Countries', countries, '')}
      </div>

      <div class="en-grid2">
        <section class="en-card">
          <div class="en-card-h"><h3>${esc(c.capLabel)} by</h3>
            <select data-group aria-label="Group by">${c.dims.map((d) => `<option value="${d}"${f.group === d ? ' selected' : ''}>${DIMS[d].label}</option>`).join('')}</select></div>
          ${hbars(groupBy(rows, f.group, cap), c.unit, f.group)}
          <p class="en-small">Tap a bar to filter to it. A project with several partners counts once for each. Bars show ${esc(c.unit)} · number of projects.</p>
        </section>
        <section class="en-card">
          <div class="en-card-h"><h3>${esc(c.timeline)}</h3></div>
          ${columns(byYear(rows, cap), c.unit)}
          <p class="en-small">${id === 'dc' ? 'Year the campus is expected to reach its planned size.' : 'Year of first production as stated by the source; full output usually follows over the next months as trains or wells ramp up.'}</p>
        </section>
      </div>

      <div class="en-tablewrap">
        <table class="en-table">
          <thead><tr>
            ${th('name', 'Project')}${th('country', 'Country')}${th('client', id === 'dc' ? 'Owner' : 'Owner / client')}${th('contractor', 'Contractor')}
            ${c.dims.includes('yard') ? th('yard', 'Yard') : ''}${th('cap', esc(c.unit))}${id === 'dc' ? '' : th('fid', 'FID')}${th('start', id === 'dc' ? 'Complete' : 'First output')}${th('stage', 'Stage')}<th scope="col">Sources</th>
          </tr></thead>
          <tbody>${sorted.map((r) => `
            <tr>
              <td data-l="Project"><div class="en-td"><b>${esc(r.name)}</b>${r.type && id !== 'flng' ? `<span class="en-type">${esc(r.type)}</span>` : ''}${r.note ? `<span class="en-note">${esc(r.note)}</span>` : ''}${changed(r) ? '<span class="en-flag">A source page changed since this was written — check it.</span>' : ''}</div></td>
              <td data-l="Country"><div class="en-td">${esc(r.country)}${r.place ? `<span class="en-note">${esc(r.place)}</span>` : ''}</div></td>
              <td data-l="Owner"><div class="en-td">${esc(r.client) || '—'}</div></td>
              <td data-l="Contractor"><div class="en-td">${esc(r.contractor) || '<span class="en-dim">Not in sources</span>'}</div></td>
              ${c.dims.includes('yard') ? `<td data-l="Yard"><div class="en-td">${esc(r.yard) || '—'}</div></td>` : ''}
              <td data-l="${esc(c.unit)}" class="num"><div class="en-td">${fmt(r[cap])}${r.gas ? `<span class="en-note">${esc(r.gas)}</span>` : ''}</div></td>
              ${id === 'dc' ? '' : `<td data-l="FID" class="num"><div class="en-td">${r.fid || (r.stage === 'Pre-FID' ? 'Not yet' : '—')}</div></td>`}
              <td data-l="${id === 'dc' ? 'Complete' : 'First output'}" class="num"><div class="en-td">${r.start || 'Not stated'}</div></td>
              <td data-l="Stage"><div class="en-td"><span class="en-stage s-${slug(r.stage)}">${esc(r.stage)}</span></div></td>
              <td data-l="Sources" class="en-src"><div class="en-td">${cite(r.src)}</div></td>
            </tr>`).join('')}</tbody>
        </table>
        ${rows.length ? '' : '<p class="en-none">Nothing matches those filters. Clear one to see more.</p>'}
      </div>
      ${foot()}`;
  }

  /* ---------------- outlook dashboards ---------------- */
  function renderOverview() {
    const lng = D.lng, fp = D.fpso;
    const sum = (rows, k, test) => rows.filter(test).reduce((s, r) => s + (r[k] || 0), 0);
    const building = sum(lng, 'mtpa', (r) => ['Under construction', 'Commissioning', 'FID / early works', 'Partly operating'].includes(r.stage));
    const preFid = sum(lng, 'mtpa', (r) => r.stage === 'Pre-FID');
    const oil = D.outlook.oil.series;
    const bn = (mbd) => (mbd * 365 / 1000);
    const yrs = byYear(lng, 'mtpa').filter((y) => y.k === 'TBC' || (y.k >= 2025 && y.k <= 2031));
    VIEW.innerHTML = `
      <h2 class="en-h2">At a glance</h2>
      ${world('overview', 'The world today — capacity and output')}
      <h3 class="en-h3">Projects and outlook</h3>
      <div class="en-tiles">
        ${tile('LNG capacity being built or commissioned', fmt(building), 'Mtpa', ['iea_lng'])}
        ${tile('LNG capacity still before FID (tracked)', fmt(preFid), 'Mtpa')}
        ${tile('FPSO / floaters tracked', fp.length, '')}
        ${tile(`World oil supply ${oil[1].year}`, fmt(bn(oil[1].mbd)), 'bn bbl', D.outlook.oil.src.slice(0, 1))}
        ${tile(`World oil supply ${oil[2].year}`, fmt(bn(oil[2].mbd)), 'bn bbl', ['engine_dec'])}
        ${tile('Coal demand 2026', fmt(D.outlook.coal.demand[1].bt, 2), 'bn t', ['iea_coal_ov'])}
        ${tile('Renewables share of power, 2025', '33.8', '%', ['ember_ger'])}
        ${tile('Data-centre power 2030', fmt(950, 0), 'TWh', ['iea_ai26'])}
      </div>
      <div class="en-grid2">
        <section class="en-card">
          <div class="en-card-h"><h3>When new LNG reaches the market</h3></div>
          ${columns(yrs, 'Mtpa')}
          <p class="en-small">Nameplate capacity of the tracked projects by the year their first LNG is expected. <a href="#lng">Open the LNG dashboard →</a></p>
        </section>
        <section class="en-card">
          <div class="en-card-h"><h3>What matters now</h3></div>
          ${notes(D.outlook.lng_notes.slice(0, 3).concat(D.outlook.oil.notes.slice(1, 2)))}
        </section>
      </div>
      <div class="en-tree">
        ${TAB_LIST.filter((t) => !['overview', 'sources'].includes(t.id)).map((t) => `<a href="#${t.id}" class="en-tree-a"><b>${esc(t.label)}</b><span>${esc(treeBlurb(t.id))}</span></a>`).join('')}
      </div>
      ${foot()}`;
  }
  function treeBlurb(id) {
    return {
      lng: `${D.lng.length} projects · owner, EPC, FID, start-up, supply by year`,
      flng: `${D.lng.filter((r) => /FLNG/.test(r.type)).length} floating units · builders and yards`,
      fpso: `${D.fpso.length} floaters · contractor, yard, first oil`,
      oil: 'World liquids supply, mb/d and billion barrels a year',
      shale: 'US tight oil by play',
      coal: 'World coal demand and production',
      power: 'World electricity by source, 2025',
      dc: `Data-centre power use and ${D.datacentres.length} largest campuses`
    }[id];
  }

  function renderOil() {
    const o = D.outlook.oil;
    const items = o.series.map((s) => ({ k: `${s.year}${s.kind === 'derived' ? ' (derived)' : s.kind === 'forecast' ? ' (forecast)' : ''}`, v: +(s.mbd * 365 / 1000).toFixed(2) }));
    const kbd = groupBy(D.fpso.filter((r) => r.kbd), 'country', 'kbd');
    VIEW.innerHTML = `
      <h2 class="en-h2">Oil — how much reaches the market each year</h2>
      ${world('oil')}
      <div class="en-tiles">${o.series.map((s) => tile(`EIA all liquids ${s.year} (${s.kind})`, fmt(s.mbd, 2), "mb/d")).join('')}</div>
      <div class="en-grid2">
        <section class="en-card"><div class="en-card-h"><h3>World liquids supply, billion barrels a year</h3></div>
          ${hbars(items, 'bn bbl', null)}
          <p class="en-small">Billion barrels = million barrels a day × 365 ÷ 1,000. ${esc(o.series[0].note)}. ${cite(o.src)}</p></section>
        <section class="en-card"><div class="en-card-h"><h3>New FPSO oil capacity by country (tracked)</h3></div>
          ${hbars(kbd, 'kb/d', 'country')}
          <p class="en-small">From the FPSO dashboard. Tap a country to open it there.</p></section>
      </div>
      <section class="en-card"><div class="en-card-h"><h3>Notes</h3></div>${notes(o.notes)}</section>
      ${foot()}`;
    VIEW.querySelectorAll('[data-drill]').forEach((b) => b.addEventListener('click', () => { state.fpso = Object.assign(state.fpso || { group: 'country', sort: 'start', dir: 1 }, { country: b.dataset.val }); location.hash = 'fpso'; }));
  }
  function renderShale() {
    const s = D.outlook.shale;
    VIEW.innerHTML = `
      <h2 class="en-h2">Shale and tight oil</h2>
      ${world('shale')}
      <div class="en-tiles">${s.tiles.map((t) => tile(t.label, t.value, t.unit, t.src)).join('')}</div>
      <section class="en-card"><div class="en-card-h"><h3>Tight oil by play, million barrels a day</h3></div>
        ${hbars(s.plays.map((p) => ({ k: `${p.name} — ${p.when}`, v: p.mbd })), 'mb/d', null)}
        <p class="en-small">The periods differ, as each source gives them. ${s.plays.map((p) => cite(p.src)).join(' ')}</p></section>
      ${foot()}`;
  }
  function renderCoal() {
    const c = D.outlook.coal;
    VIEW.innerHTML = `
      <h2 class="en-h2">Coal</h2>
      ${world('coal')}
      <div class="en-tiles">${c.demand.map((d) => tile(`Demand ${d.year} (${d.kind})`, fmt(d.bt, 2), 'bn t', c.src)).join('')}</div>
      <section class="en-card"><div class="en-card-h"><h3>World coal demand, billion tonnes</h3></div>
        ${hbars(c.demand.map((d) => ({ k: `${d.year} ${d.kind}`, v: d.bt })), 'bn t', null)}
        <p class="en-small">${c.demand.filter((d) => d.note).map((d) => `${d.year}: ${esc(d.note)}.`).join(' ')} ${cite(c.src)}</p></section>
      <section class="en-card"><div class="en-card-h"><h3>Notes</h3></div>${notes(c.notes)}</section>
      ${foot()}`;
  }
  function renderPower() {
    const e = D.outlook.electricity;
    VIEW.innerHTML = `
      <h2 class="en-h2">Electricity — all sources, ${e.year}</h2>
      ${world('power')}
      <div class="en-tiles">
        ${tile('World generation (derived)', fmt(e.total_twh, 0), 'TWh', ['ember_ger'])}
        ${tile('Renewables', '33.8', '%', ['ember_ger'])}
        ${tile('Low-carbon (incl. nuclear)', '43', '%', ['ember_world'])}
        ${tile('Coal', '33.0', '%', ['ember_ger'])}
      </div>
      <section class="en-card"><div class="en-card-h"><h3>Share of world electricity by source, % (TWh)</h3></div>
        ${hbars(e.mix.map((m) => ({ k: `${m.name} — ${fmt(m.share * e.total_twh / 100, 0)} TWh`, v: m.share })), '%', null)}
        <p class="en-small">${cite([...new Set(e.mix.flatMap((m) => m.src))])} Shares from Ember; TWh worked out here from those shares.</p></section>
      <section class="en-card"><div class="en-card-h"><h3>Notes</h3></div>${notes(e.notes)}</section>
      ${foot()}`;
  }

  function renderDC() {
    renderProjects('dc');
    const d = D.outlook.dc;
    const top = `<section class="en-card"><div class="en-card-h"><h3>World data-centre electricity use, TWh</h3></div>
      ${hbars(d.series.map((s) => ({ k: `${s.year} ${s.kind}`, v: s.twh })), 'TWh', null)}
      <p class="en-small">${d.series.map((s) => `${s.year} ${cite(s.src)}`).join(' · ')}</p>${notes(d.notes)}</section>`;
    VIEW.querySelector('.en-filters').insertAdjacentHTML('beforebegin', top);
  }

  function renderSources() {
    const used = {};
    const mark = (ids, where) => (ids || []).forEach((i) => { (used[i] = used[i] || new Set()).add(where); });
    D.lng.forEach((r) => mark(r.src, /FLNG/.test(r.type) ? 'Floating LNG' : 'LNG'));
    D.fpso.forEach((r) => mark(r.src, 'FPSO'));
    D.datacentres.forEach((r) => mark(r.src, 'Data centres'));
    const o = D.outlook;
    o.lng_notes.forEach((n) => mark(n.src, 'LNG outlook'));
    mark(o.oil.src, 'Oil'); o.oil.notes.forEach((n) => mark(n.src, 'Oil'));
    o.shale.tiles.forEach((n) => mark(n.src, 'Shale')); o.shale.plays.forEach((n) => mark(n.src, 'Shale'));
    mark(o.coal.src, 'Coal'); o.coal.notes.forEach((n) => mark(n.src, 'Coal'));
    o.electricity.mix.forEach((n) => mark(n.src, 'Electricity')); o.electricity.notes.forEach((n) => mark(n.src, 'Electricity'));
    (o.world || []).forEach((n) => mark(n.src, 'World today'));
    o.dc.series.forEach((n) => mark(n.src, 'Data centres')); o.dc.notes.forEach((n) => mark(n.src, 'Data centres'));
    const st = (id) => STATUS && STATUS.sources && STATUS.sources[id];
    VIEW.innerHTML = `
      <h2 class="en-h2">Source repository</h2>
      ${STATUS && STATUS.updates && STATUS.updates.length ? `<section class="en-card"><div class="en-card-h"><h3>Changes made by the weekly check</h3></div><ul class="en-notes">${STATUS.updates.slice(0, 12).map((u) => `<li>${esc(u.on)} · ${esc(u.name)}: ${Object.keys(u.to).map((k) => `${esc(k)} ${esc(u.from[k] == null ? '—' : u.from[k])} → ${esc(u.to[k])}`).join(', ')} ${D.sources[u.source] ? cite([u.source]) : ''}</li>`).join('')}</ul></section>` : ''}
      <p class="en-small">Every page used on this dashboard, with the date of the information. Figures belong to their publishers; follow the links for the full context.</p>
      <ol class="en-sources">${Object.entries(D.sources).map(([id, s]) => `
        <li id="src-${esc(id)}" value="${NUM[id]}"><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>
          <span class="en-src-meta">${esc(s.d || '')}${used[id] ? ' · used in ' + [...used[id]].join(', ') : ''}${st(id) ? ` · checked ${esc(st(id).read || '')}${st(id).ok === false ? ' · <b>link failed</b>' : ''}${st(id).changed ? ' · <b>page changed</b>' : ''}` : ''}</span></li>`).join('')}</ol>
      ${foot()}`;
  }

  /* ---------------- routing and events ---------------- */
  function current() {
    const h = location.hash.replace('#', '');
    return TAB_LIST.some((t) => t.id === h) ? h : 'overview';
  }
  function render() {
    const id = current();
    TABS.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === id));
    ({ overview: renderOverview, lng: () => renderProjects('lng'), flng: () => renderProjects('flng'), fpso: () => renderProjects('fpso'), oil: renderOil, shale: renderShale, coal: renderCoal, power: renderPower, dc: renderDC, sources: renderSources })[id]();
  }
  function rerenderKeepFocus(sel) {
    render();
    if (sel) { const el = VIEW.querySelector(sel); if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); } }
  }

  VIEW.addEventListener('change', (e) => {
    const id = current(), f = state[id]; if (!f) return;
    const t = e.target;
    if (t.dataset.f) { f[t.dataset.f] = t.value; rerenderKeepFocus(`[data-f="${t.dataset.f}"]`); }
    if (t.hasAttribute('data-group')) { f.group = t.value; rerenderKeepFocus('[data-group]'); }
  });
  let qTimer;
  VIEW.addEventListener('input', (e) => {
    if (e.target.dataset.f !== 'q') return;
    const id = current(); clearTimeout(qTimer);
    qTimer = setTimeout(() => { state[id].q = e.target.value; rerenderKeepFocus('[data-f="q"]'); }, 200);
  });
  VIEW.addEventListener('click', (e) => {
    const id = current(), f = state[id];
    const b = e.target.closest('button'); if (!b || !f) return;
    if (b.dataset.drill) { f[b.dataset.drill] = b.dataset.val; render(); VIEW.querySelector('.en-bar').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (b.dataset.clear) { f[b.dataset.clear] = ''; render(); }
    else if (b.hasAttribute('data-reset')) { state[id] = { group: f.group, sort: 'start', dir: 1 }; render(); }
    else if (b.dataset.sort) { if (f.sort === b.dataset.sort) f.dir *= -1; else { f.sort = b.dataset.sort; f.dir = 1; } rerenderKeepFocus(`[data-sort="${b.dataset.sort}"]`); }
    else if (b.hasAttribute('data-csv')) downloadCsv(id);
  });

  function downloadCsv(id) {
    const c = cfg(id), rows = filtered(c, state[id]);
    const head = ['Project', 'Type', 'Country', 'Owner/client', 'Contractor', 'Yard', c.unit, 'FID', 'First output', 'Stage', 'Note', 'Sources'];
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [head.map(q).join(',')].concat(rows.map((r) => [r.name, r.type, r.country, r.client, r.contractor, r.yard, r[c.cap], r.fid, r.start, r.stage, r.note, (r.src || []).map((s) => D.sources[s].u).join(' ')].map(q).join(',')));
    lines.push('', q(DISCLAIM + ' Data as of ' + D.updated + ', ranjithkb.com/productivity/energy.html'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }));
    a.download = `energy-${id}-${D.updated}.csv`;
    document.body.append(a); a.click(); a.remove();
  }

  TABS.innerHTML = TAB_LIST.map((t) => `<button type="button" data-tab="${t.id}" aria-pressed="false">${esc(t.label)}</button>`).join('');
  TABS.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) location.hash = b.dataset.tab; });
  window.addEventListener('hashchange', () => { if (D) { render(); TABS.scrollIntoView({ block: 'nearest' }); } });

  Promise.all([
    fetch('../js/energy-data.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('../js/energy-status.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : null).catch(() => null)
  ]).then(([data, status]) => {
    D = data; STATUS = status;
    Object.keys(D.sources).forEach((id, i) => { NUM[id] = i + 1; });
    const when = (s) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    CHECKED.textContent = `Data as of ${when(D.updated)}` + (STATUS && STATUS.checked ? ` · sources last re-read ${when(STATUS.checked)}` : '') + ` · ${Object.keys(D.sources).length} public sources`;
    render();
  }).catch(() => { VIEW.innerHTML = '<p class="en-none">The data could not be loaded. Please reload the page.</p>'; });
})();
