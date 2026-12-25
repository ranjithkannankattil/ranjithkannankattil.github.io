/* ============================================================
   MOVIES — new releases: #/new?l=ml&t=cinema&c=all
   Malayalam and English films with cinema and OTT dates and platforms in
   India, the UK, Italy and China. The list is rebuilt daily by
   .github/workflows/build-releases.yml and read from the releases-data branch.
   ============================================================ */
(function () {
  'use strict';
  var DATA = window.MOVIES_RELEASES || 'https://raw.githubusercontent.com/ranjithkannankattil/ranjithkannankattil.github.io/releases-data/releases.json';
  var PLACES = [['IN', 'India'], ['GB', 'UK'], ['IT', 'Italy'], ['CN', 'China']];
  var LANG = [['ml', 'Malayalam'], ['en', 'English'], ['all', 'Both']];
  var TABS = [['cinema', 'In cinemas'], ['ott', 'On OTT'], ['soon', 'Coming soon']];
  var RECENT = 75; // days a film stays on the first two lists
  var data = null;

  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var shift = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };
  function day(d) {
    var o = { day: 'numeric', month: 'short' };
    if (d.slice(0, 4) !== iso(new Date()).slice(0, 4)) o.year = 'numeric';
    return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', o);
  }
  function load() {
    if (!data) {
      data = fetch(DATA, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status === 404 ? 'notyet' : 'HTTP ' + r.status); return r.json(); });
      data.catch(function () { data = null; });
    }
    return data;
  }

  // the date that puts a film on a list, for the chosen country (or the latest / soonest of all four)
  function keyDate(f, tab, c, today) {
    var ds = [];
    PLACES.forEach(function (p) {
      var w = (f.r || {})[p[0]];
      if (!w || (c !== 'all' && c !== p[0])) return;
      if (tab !== 'ott' && w.cinema) ds.push(w.cinema);
      if (tab !== 'cinema' && w.ott) ds.push(w.ott);
    });
    // TMDB gives some films one date and no country
    if (c === 'all' && tab !== 'ott' && f.d && !PLACES.some(function (p) { var w = (f.r || {})[p[0]]; return w && (w.cinema || w.ott); })) ds.push(f.d);
    if (tab === 'soon') return ds.filter(function (d) { return d > today; }).sort()[0] || null;
    var low = shift(-RECENT);
    return ds.filter(function (d) { return d <= today && d >= low; }).sort().pop() || null;
  }
  // streaming now, but nobody recorded since when
  function undated(f, c) {
    var w = PLACES.filter(function (p) { return c === 'all' || c === p[0]; }).map(function (p) { return (f.r || {})[p[0]]; }).filter(Boolean);
    return w.some(function (x) { return x.on && !x.ott; }) && !w.some(function (x) { return x.ott; });
  }
  function bucket(d, tab) {
    if (tab === 'soon') {
      if (d <= shift(7)) return 'In the next 7 days';
      if (d <= shift(14)) return 'The week after';
    } else {
      if (d > shift(-7)) return 'Last 7 days';
      if (d > shift(-14)) return 'The week before';
    }
    return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  function cell(f, code, name, today, esc) {
    var w = (f.r || {})[code] || {}, h = '';
    if (w.cinema) h += '<p><span>' + (w.cinema > today ? 'Cinemas from' : 'Cinemas') + '</span> <b>' + day(w.cinema) + '</b></p>';
    var where = w.on ? w.on.slice(0, 3).join(', ') : (w.note || '');
    if (w.ott || where) {
      h += '<p class="ott"><span>' + (w.ott > today ? 'OTT from' : 'OTT') + '</span> ' + (w.ott ? '<b>' + day(w.ott) + '</b>' + (w.how === 'seen' ? '<abbr title="First day this site saw it on the platform">*</abbr>' : '') : '') +
        (where ? '<em>' + esc(where) + '</em>' : '') + '</p>';
    }
    if (w.rent && !w.on) h += '<p class="rent"><span>Rent or buy</span> ' + esc(w.rent.slice(0, 2).join(', ')) + '</p>';
    if (code === 'CN') h += '<a href="https://search.douban.com/movie/subject_search?search_text=' + encodeURIComponent(f.ot && f.l === 'en' ? f.ot : f.t) + '" target="_blank" rel="noopener" aria-label="Look for ' + esc(f.t) + ' on Douban">Look on Douban ↗</a>';
    return '<div class="mv-rel-c' + (w.cinema || w.ott || where || w.rent ? '' : ' none') + '"><h4>' + name + '</h4>' + (h || '<p>No date yet</p>') + '</div>';
  }
  var compact = function (n, cur) { try { return new Intl.NumberFormat('en', cur ? { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 } : { notation: 'compact', maximumFractionDigits: 1 }).format(n); } catch (e) { return (cur ? '$' : '') + n; } };
  function ratings(f, e) {
    var x = f.x || {}, r = [];
    var add = function (name, v, title) { r.push('<span title="' + e(title) + '">' + name + ' <b>' + v + '</b></span>'); };
    if (x.imdb) add('IMDb', x.imdb.v.toFixed(1), 'IMDb users, out of 10' + (x.imdb.n ? ', ' + compact(x.imdb.n) + ' votes' : ''));
    if (x.rt != null) add('Rotten Tomatoes', x.rt + '%', 'Tomatometer: share of critics who liked it');
    if (x.mc != null) add('Metacritic', x.mc, 'Critics’ average, out of 100');
    if (f.v && !x.imdb) add('TMDB', f.v.toFixed(1), 'TMDB users, out of 10');
    return r.length ? '<div class="mv-rel-r">' + r.join('') + '</div>' : '';
  }
  // box office: Wikipedia's figure first (it has the rupee ones), then TMDB worldwide, then the US total
  function money(x) {
    var out = [];
    if (x.gross) out.push(['Box office', x.gross]); else if (x.rev) out.push(['Box office, worldwide', compact(x.rev, true)]);
    if (x.us) out.push(['Box office, US', x.us]);
    if (x.wbud) out.push(['Budget', x.wbud]); else if (x.bud) out.push(['Budget', compact(x.bud, true)]);
    return out;
  }
  function more(f, today, e) {
    var x = f.x; if (!x) return '';
    var rows = [], m = money(x), names = function (label, l) { if (l) rows.push([label, l.join(', ')]); };
    names('Director', x.dir); names('Cast', x.cast); names('Written by', x.wri); names('Music', x.mus);
    if (x.min) rows.push(['Length', (x.min >= 60 ? Math.floor(x.min / 60) + ' h ' : '') + (x.min % 60 ? x.min % 60 + ' min' : '')]);
    names('Themes', x.kw);
    if (!(x.gross || x.rev || x.us) && f.d <= today) m.unshift(['Box office', 'No figure published yet']);
    rows = rows.concat(m);
    if (x.aw) rows.push(['Awards', x.aw]);
    var link = function (u, t) { return u && /^https:\/\//.test(u) ? '<a href="' + e(u) + '" target="_blank" rel="noopener">' + t + ' ↗</a>' : ''; };
    return '<details class="mv-rel-d"><summary>Story, cast and box office</summary>' +
      (x.tag ? '<p class="tag">' + e(x.tag) + '</p>' : '') + '<p>' + (x.plot ? e(x.plot) : 'No story summary yet.') + '</p>' +
      '<dl>' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + e(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="mv-rel-x"><a href="#/m/' + f.id + '">Full film page</a>' + link(x.tr, 'Trailer') + (/^tt\d+$/.test(x.tt || '') ? link('https://www.imdb.com/title/' + x.tt + '/', 'IMDb') : '') + link(x.wiki, 'Wikipedia') + '</div></details>';
  }
  function film(f, c, today, A) {
    var e = A.esc;
    return '<li class="mv-rel-f"><a class="mv-rel-p" href="#/m/' + f.id + '" tabindex="-1" aria-hidden="true">' + (f.p ? '<img loading="lazy" src="' + e(A.img(f.p, 'w185')) + '" alt="">' : '') + '</a>' +
      '<div class="mv-rel-t"><h3><a href="#/m/' + f.id + '">' + e(f.t) + '</a></h3><p>' +
      [A.langName(f.l), ((f.x || {}).g || f.g || []).join(', ')].filter(Boolean).map(e).join(' · ') +
      (!Object.keys(f.r || {}).some(function (k) { return f.r[k].cinema || f.r[k].ott; }) && f.d ? ' · ' + (f.d > today ? 'due ' : 'released ') + day(f.d) + ', country not given' : '') + '</p>' +
      ((f.x || {}).dir ? '<p class="who">Directed by <b>' + e(f.x.dir.join(', ')) + '</b></p>' : '') +
      ((f.x || {}).cast ? '<p class="who">With ' + e(f.x.cast.slice(0, 3).join(', ')) + '</p>' : '') + ratings(f, e) + '</div>' +
      '<div class="mv-rel-w">' + PLACES.filter(function (p) { return c === 'all' || p[0] === c; }).map(function (p) { return cell(f, p[0], p[1], today, e); }).join('') + '</div>' + more(f, today, e) + '</li>';
  }

  function render(view, qs) {
    var A = window.MoviesApp, P = new URLSearchParams(qs || ''), saved = A.store.get('new', {});
    var pick = function (list, v, d) { return list.some(function (x) { return x[0] === v; }) ? v : d; };
    var places = [['all', 'All four']].concat(PLACES);
    var st = { l: pick(LANG, P.get('l') || saved.l, 'ml'), t: pick(TABS, P.get('t'), 'cinema'), c: pick(places, P.get('c') || saved.c, 'all') };
    var here = view.appendChild(document.createElement('div'));
    var group = function (k, label, list) {
      return '<div class="mv-rel-g" role="group" aria-label="' + label + '">' + list.map(function (x) { return '<button type="button" data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (st[k] === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    };
    here.className = 'mv-rel';
    here.innerHTML = '<h1 class="mv-h1">New releases</h1><p class="mv-meta" id="relWhen">Malayalam and English films, in cinemas and on OTT</p>' +
      '<div class="mv-rel-tabs">' + group('t', 'List', TABS) + '</div><div class="mv-rel-opts">' + group('l', 'Language', LANG) + group('c', 'Country', places) + '</div>' +
      '<div id="relList">' + A.loading + '</div>' +
      '<p class="mv-rel-note">* the first day this site saw the film on the platform; the real start may be a day or so earlier. Dates come from TMDB, platforms from JustWatch. JustWatch doesn’t cover China, so only dates are shown there: the Douban link is the place to check Tencent Video, iQIYI or Youku. IMDb, Rotten Tomatoes and Metacritic scores come through OMDb. Box office and budget figures come from Wikipedia, TMDB or OMDb and are often estimates.</p>';
    var box = here.querySelector('#relList');

    function draw(d) {
      var today = shift(0);
      var films = d.films.filter(function (f) { return st.l === 'all' || f.l === st.l; });
      var list = films.map(function (f) { return { f: f, d: keyDate(f, st.t, st.c, today) }; }).filter(function (x) { return x.d; });
      list.sort(function (a, b) { return (st.t === 'soon' ? 1 : -1) * a.d.localeCompare(b.d) || a.f.t.localeCompare(b.f.t); });
      var html = '', last = null;
      list.forEach(function (x) {
        var b = bucket(x.d, st.t);
        if (b !== last) { html += (last ? '</ul>' : '') + '<h2 class="mv-rel-h">' + b + '</h2><ul class="mv-rel-l">'; last = b; }
        html += film(x.f, st.c, today, A);
      });
      if (last) html += '</ul>';
      if (st.t === 'ott') {
        var more = films.filter(function (f) { return undated(f, st.c); }).sort(function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); });
        if (more.length) html += '<h2 class="mv-rel-h">Also streaming, start date not known</h2><ul class="mv-rel-l">' + more.map(function (f) { return film(f, st.c, today, A); }).join('') + '</ul>';
      }
      box.innerHTML = html || '<p class="mv-none">Nothing listed here' + (st.c === 'all' ? '' : ' for ' + places.filter(function (p) { return p[0] === st.c; })[0][1]) + ' at the moment.</p>';
      here.querySelector('#relWhen').textContent = 'Malayalam and English films, in cinemas and on OTT. Updated ' + new Date(d.updated).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.';
    }
    function show() {
      load().then(function (d) { if (here.isConnected) draw(d); }).catch(function (e) {
        if (here.isConnected) box.innerHTML = '<p class="mv-none">' + (e.message === 'notyet' ? 'The first list is still being put together. Check back tomorrow.' : 'Couldn’t load the list. Try again in a moment.') + '</p>';
      });
    }
    here.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      st[b.dataset.k] = b.dataset.v;
      here.querySelectorAll('button[data-k="' + b.dataset.k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      A.store.set('new', { l: st.l, c: st.c });
      history.replaceState(null, '', '#/new?l=' + st.l + '&t=' + st.t + '&c=' + st.c);
      show();
    });
    show();
  }
  window.MoviesNew = { render: render };
})();
