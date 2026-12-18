/* ============================================================
   TOOL — Nursing jobs abroad  (productivity/nursing.html)
   Shows js/nursing-jobs.json, which the "Check nursing jobs
   abroad" GitHub workflow rebuilds twice a week from government
   recruiters' notices. Malayalam first, with an English switch.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_ML = ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മെയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'];
  var SRC = { norka: 'NORKA Roots', odepc: 'ODEPC', omcl: 'OMCL', nhs: 'NHS Jobs (UK)', jobbank: 'Job Bank (Canada)', seha: 'SEHA (Abu Dhabi)' };
  var T = {
    ml: { all: 'എല്ലാം', allC: 'എല്ലാ രാജ്യങ്ങളും', allS: 'എല്ലാ ഏജൻസികളും', allK: 'എല്ലാ ജോലികളും', nurse: 'നഴ്സ്', care: 'കെയർഗിവർ', where: 'സ്ഥലം', why: 'വിദേശികൾക്ക് അപേക്ഷിക്കാമോ', sponsor: 'ഈ തൊഴിലുടമ വിസ സ്പോൺസർഷിപ്പ് (Skilled Worker visa) ആവശ്യമുള്ളവരുടെ അപേക്ഷകൾ സ്വാഗതം ചെയ്യുന്നു. യുകെയിൽ നഴ്സായി ജോലി ചെയ്യാൻ NMC രജിസ്ട്രേഷൻ വേണം.', lmia: 'കാനഡയിലെ വർക്ക് പെർമിറ്റ് ഇല്ലാത്തവർക്കും അപേക്ഷിക്കാമെന്ന് പരസ്യത്തിൽ പറയുന്നു; വിദേശ തൊഴിലാളിയെ നിയമിക്കാനുള്ള അനുമതിയായ LMIA-യ്ക്ക് തൊഴിലുടമ അപേക്ഷിച്ചിട്ടുണ്ട്.', lmiaN: ' കാനഡയിൽ നഴ്സായി ജോലി ചെയ്യാൻ ആ പ്രവിശ്യയിലെ രജിസ്ട്രേഷൻ വേണം.', check: 'അബുദാബി സർക്കാരിന്റെ ആരോഗ്യ സേവനമാണ് SEHA. വിദേശത്തുനിന്ന് അപേക്ഷിക്കാമോ എന്ന് പരസ്യത്തിൽ പറയുന്നില്ല; അപേക്ഷിക്കുന്നതിന് മുൻപ് ഉറപ്പാക്കുക. അബുദാബിയിൽ നഴ്സായി ജോലി ചെയ്യാൻ DOH ലൈസൻസ് വേണം.', direct: 'ഔദ്യോഗിക പരസ്യത്തിൽ തൊഴിലുടമയ്ക്ക് നേരിട്ട് അപേക്ഷിക്കുക. അപേക്ഷിക്കാൻ ആർക്കും പണം നൽകരുത്.', abroadNote: 'വിദേശ സർക്കാരുകളുടെ ഔദ്യോഗിക ജോലി സൈറ്റുകൾ', jobs: ' ഒഴിവുകൾ', job: ' ഒഴിവ്', who: 'ആർക്കൊക്കെ', pay: 'ശമ്പളം', how: 'എങ്ങനെ അപേക്ഷിക്കാം', fee: 'ഫീസ്', last: 'അവസാന തീയതി', left: ' ദിവസം കൂടി', today: 'ഇന്ന് അവസാനിക്കും', nodate: 'തീയതി അറിയിപ്പിൽ നോക്കുക', free: 'സൗജന്യ റിക്രൂട്ട്മെന്റ്', vac: ' ഒഴിവുകൾ', notice: 'ഔദ്യോഗിക അറിയിപ്പ്', ph: 'ജോലി, രാജ്യം, സ്ഥാപനം', note: 'NORKA Roots, ODEPC, OMCL, NHS Jobs, Canada Job Bank, SEHA സൈറ്റുകൾ എല്ലാ തിങ്കളും വ്യാഴവും പരിശോധിക്കുന്നു. അവസാനം പരിശോധിച്ചത്: ', down: ' ഈ തവണ വായിക്കാനായില്ല; മുൻപത്തെ വിവരങ്ങൾ കാണിക്കുന്നു.', mistake: ' തെറ്റ് കണ്ടാൽ എഴുതുക: ', share: 'പങ്കിടുക', copied: 'ലിങ്ക് കോപ്പി ചെയ്തു' },
    en: { all: 'All', allC: 'All countries', allS: 'All recruiters', allK: 'All jobs', nurse: 'Nurse', care: 'Caregiver', where: 'Where', why: 'Open to overseas applicants?', sponsor: 'This employer welcomes applicants who need Skilled Worker visa sponsorship. Nurses need NMC registration to work in the UK.', lmia: 'The advert says people without a Canadian work permit can apply, and the employer has asked for an LMIA, the permit to hire a foreign worker.', lmiaN: ' Nurses need registration in that province to work in Canada.', check: 'SEHA is Abu Dhabi’s government health service. The advert doesn’t say whether overseas applicants are accepted, so check before you apply. Nurses need a DOH Abu Dhabi licence to work there.', direct: 'Apply directly to the employer through the official advert. Never pay anyone to apply.', abroadNote: 'Overseas governments’ official job sites', jobs: ' vacancies', job: ' vacancy', who: 'Who can apply', pay: 'Pay', how: 'How to apply', fee: 'Fee', last: 'Last date', left: ' days left', today: 'Closes today', nodate: 'See the notice for dates', free: 'Free recruitment', vac: ' vacancies', notice: 'Official notice', ph: 'Job, country, employer', note: 'NORKA Roots, ODEPC, OMCL, NHS Jobs, Canada’s Job Bank and SEHA are checked every Monday and Thursday. Last checked: ', down: ' could not be read this time, so earlier details are shown.', mistake: ' Spotted a mistake? Write to ', share: 'Share', copied: 'Link copied' }
  };

  var lang = 'ml';
  try { lang = localStorage.getItem('nj-lang') || 'ml'; } catch (e) { /* private mode */ }
  var q = new URLSearchParams(location.search);
  if (q.get('lang') === 'en' || q.get('lang') === 'ml') lang = q.get('lang');
  var DATA = { jobs: [], sources: [] };
  var state = { q: '', country: '', source: '', kind: '' };

  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  function day(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function pretty(iso) {
    var d = day(iso);
    return lang === 'ml' ? d.getFullYear() + ' ' + MONTHS_ML[d.getMonth()] + ' ' + d.getDate() : d.getDate() + ' ' + MONTHS_EN[d.getMonth()] + ' ' + d.getFullYear();
  }
  function tx(o) { return o ? (lang === 'ml' && o.ml ? o.ml : o.en) : ''; }
  function t(k) { return T[lang][k]; }

  function setLang(l) {
    lang = l;
    document.documentElement.setAttribute('lang', l);
    document.documentElement.setAttribute('data-lang', l);
    try { localStorage.setItem('nj-lang', l); } catch (e) { /* ignore */ }
    document.querySelectorAll('.nj-lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    $('njQ').placeholder = t('ph');
    drawFilters(); render();
  }

  function drawFilters() {
    var cs = {};
    DATA.jobs.forEach(function (j) { cs[j.country.en] = tx(j.country); });
    var names = Object.keys(cs).sort(function (a, b) { return cs[a].localeCompare(cs[b]); });
    if (names.indexOf(state.country) < 0) state.country = '';
    $('njCountry').innerHTML = '<option value="">' + esc(t('allC')) + '</option>' + names.map(function (c) {
      return '<option value="' + esc(c) + '">' + esc(cs[c]) + '</option>';
    }).join('');
    $('njCountry').value = state.country;
    $('njSource').innerHTML = '<option value="">' + esc(t('allS')) + '</option>' + Object.keys(SRC).map(function (s) {
      return '<option value="' + s + '">' + SRC[s] + '</option>';
    }).join('');
    $('njSource').value = state.source;
    $('njKind').innerHTML = '<option value="">' + esc(t('allK')) + '</option><option value="nurse">' + esc(t('nurse')) + '</option><option value="care">' + esc(t('care')) + '</option>';
    $('njKind').value = state.kind;
  }

  function match(j) {
    if (state.country && j.country.en !== state.country) return false;
    if (state.source && j.source !== state.source) return false;
    if (state.kind && (j.kind || 'nurse') !== state.kind) return false;
    if (state.q) {
      var hay = [j.title, j.country, j.employer, j.who, j.pay].map(function (o) { return o ? (o.en || '') + ' ' + (o.ml || '') : ''; }).join(' ').toLowerCase();
      if (!state.q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; })) return false;
    }
    return true;
  }

  function row(k, o) { return o && tx(o) ? '<dt>' + esc(t(k)) + '</dt><dd>' + esc(tx(o)) + '</dd>' : ''; }
  function line(k, s) { return s ? '<dt>' + esc(t(k)) + '</dt><dd>' + esc(s) + '</dd>' : ''; }
  function why(j) {
    if (j.flag === 'sponsor') return t('sponsor');
    if (j.flag === 'check') return t('check');
    if (j.flag === 'lmia') return t('lmia') + ((j.kind || 'nurse') === 'nurse' ? t('lmiaN') : '');
    return '';
  }

  function card(j) {
    var when;
    if (j.closes) {
      var n = Math.round((day(j.closes) - today) / 864e5);
      when = '<span class="nj-when' + (n <= 7 ? ' soon' : '') + '">' + esc(t('last')) + ': ' + esc(pretty(j.closes)) + (n === 0 ? ' · ' + esc(t('today')) : n > 0 ? ' · ' + n + esc(t('left')) : '') + '</span>';
    } else {
      when = '<span class="nj-when none">' + esc(t('nodate')) + '</span>';
    }
    return '<li class="nj-card" id="j-' + esc(j.id) + '">' +
      '<div class="nj-top"><span class="nj-country">' + esc(tx(j.country)) + ' · ' + esc(t(j.kind === 'care' ? 'care' : 'nurse')) + '</span><span class="nj-src">' + esc(SRC[j.source] || j.source) + '</span></div>' +
      '<h3>' + esc(tx(j.title)) + '</h3>' +
      (j.employer ? '<p class="nj-emp">' + esc(tx(j.employer)) + '</p>' : '') +
      '<p class="nj-tags">' + when +
      (j.free === true ? '<span class="nj-free">' + esc(t('free')) + '</span>' : '') +
      (j.vacancies ? '<span class="nj-vac">' + j.vacancies + esc(t('vac')) + '</span>' : '') + '</p>' +
      '<dl>' + line('where', j.place) + line('why', why(j)) + row('who', j.who) + row('pay', j.pay) + (j.flag ? line('how', t('direct')) : row('how', j.how)) + (j.free !== true ? row('fee', j.fee) : '') + '</dl>' +
      '<div class="nj-acts"><a class="nj-go" href="' + esc(j.url) + '" target="_blank" rel="noopener">' + esc(t('notice')) + ' ↗</a>' +
      '<button class="nj-share" type="button" data-share="' + esc(j.id) + '">' + esc(t('share')) + '</button></div>' +
      '</li>';
  }

  function render() {
    var list = DATA.jobs.filter(match);
    $('njList').innerHTML = list.map(card).join('');
    $('njNone').hidden = list.length > 0;
    $('njCount').textContent = list.length + (list.length === 1 ? t('job') : t('jobs'));
    var down = DATA.sources.filter(function (s) { return !s.ok; }).map(function (s) { return s.name; });
    $('njNote').innerHTML = (DATA.updated ? esc(t('note') + pretty(DATA.updated) + '.') : '') +
      (down.length ? ' ' + esc(down.join(', ') + t('down')) : '') +
      esc(t('mistake')) + '<a href="mailto:hello@ranjithkb.com">hello@ranjithkb.com</a>.';
  }

  // ---------- wire up ----------
  document.querySelectorAll('.nj-lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });
  $('njQ').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });
  $('njCountry').addEventListener('change', function (e) { state.country = e.target.value; render(); });
  $('njSource').addEventListener('change', function (e) { state.source = e.target.value; render(); });
  $('njKind').addEventListener('change', function (e) { state.kind = e.target.value; render(); });
  $('njReset').addEventListener('click', function () {
    state = { q: '', country: '', source: '', kind: '' }; $('njQ').value = ''; drawFilters(); render();
  });
  $('njList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-share]');
    if (!b) return;
    var url = location.origin + location.pathname + '?lang=' + lang + '#j-' + b.getAttribute('data-share');
    var title = b.closest('.nj-card').querySelector('h3').textContent;
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { b.textContent = t('copied'); });
  });

  setLang(lang);
  fetch('../js/nursing-jobs.json?d=' + now.toISOString().slice(0, 10))
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (d) {
      DATA = { jobs: (d.jobs || []).filter(function (j) { return !j.closes || day(j.closes) >= today; }), sources: d.sources || [], updated: d.updated };
      drawFilters(); render();
      if (location.hash) { var el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
    })
    .catch(function () { render(); });
})();
