/* assets/js/results-search.js : roll-number lookup in the CCE-2026 Screening Test result.
   Data: data/results/cce2026-screening.json -> {meta:{...}, rows:[[sr, roll, name, dom, marks, page, y], ...]}
   Deep link: results-search.html?roll=403020 */
(function(){
  'use strict';
  var DATA = 'data/results/cce2026-screening.json';
  var TOTAL = 200;                                   /* paper is 200 questions, 1 mark each */
  var $ = function(s){ return document.querySelector(s); };
  var f = $('#f'), q = $('#q'), st = $('#st'), out = $('#out');
  var byRoll = null, meta = null, loading = null;

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dom(d){ return d === 'R' ? 'Rural' : d === 'U' ? 'Urban' : '—'; }
  function marks(m){ return m == null ? '—' : (m % 1 ? m.toFixed(2).replace(/0$/, '') : String(m)); }

  function load(){
    if(loading) return loading;
    loading = fetch(DATA, {cache: 'no-cache'}).then(function(r){
      if(!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function(j){
      meta = j.meta || {}; byRoll = new Map();
      j.rows.forEach(function(r){ byRoll.set(r[1], r); });
      return byRoll;
    });
    return loading;
  }

  function show(html){ out.innerHTML = html; }

  function found(r){
    var sr = r[0], roll = r[1], name = r[2], d = r[3], mk = r[4], pg = r[5], y = r[6];
    var link = 'results.html#page=' + pg + (y != null ? '&y=' + y : '');
    show(
      '<div class="card rs-card">' +
        '<div class="top"><div><span class="chip ok">Qualified in the Screening Test</span>' +
        '<div class="nm">' + esc(name) + '</div></div>' +
        '<div class="mk"><b>' + esc(marks(mk)) + '</b><span>Marks obtained, out of ' + TOTAL + '</span></div></div>' +
        '<dl class="rs-dl">' +
          '<div><dt>Serial No.</dt><dd>' + esc(sr) + '</dd></div>' +
          '<div><dt>Roll No.</dt><dd>' + esc(roll) + '</dd></div>' +
          '<div><dt>Domicile</dt><dd>' + esc(dom(d)) + '</dd></div>' +
          '<div><dt>Page in PDF</dt><dd>' + esc(pg) + '</dd></div>' +
        '</dl>' +
        '<div class="cta actions"><a class="b sm" href="' + link + '">See this row in the PDF</a><button class="again" type="button" id="again">Search another roll number</button></div>' +
      '</div>');
    var a = $('#again'); if(a) a.onclick = function(){ q.value = ''; show(''); st.textContent = ''; q.focus(); setUrl(''); };
  }

  function missing(roll){
    show(
      '<div class="card rs-nf"><b>Roll number ' + esc(roll) + ' is not in the list.</b>' +
      '<p class="rs-fine">The result lists only the ' + esc(num(meta.count || 3251)) + ' candidates who qualified in the Screening Test. Check the digits once more. If they are right, open <a href="results.html">the PDF</a> and look for the roll number there, and see <a href="https://www.spsc.gov.pk" target="_blank" rel="noopener">www.spsc.gov.pk</a>.</p></div>');
  }

  function setUrl(roll){
    try{ history.replaceState(null, '', roll ? '?roll=' + roll : location.pathname); }catch(e){}
  }

  function run(){
    var v = q.value.replace(/\D/g, '');
    q.value = v;
    if(!v){ st.textContent = ''; show(''); return; }
    if(v.length < 6){ st.textContent = 'Roll numbers have six digits.'; show(''); return; }
    st.textContent = 'Searching…';
    load().then(function(m){
      if(q.value !== v) return;                       /* the box changed while loading */
      st.textContent = '';
      setUrl(v);
      var r = m.get(+v);
      if(r) found(r); else missing(v);
    }).catch(function(){
      st.textContent = '';
      show('<div class="card rs-nf"><b>The list could not be loaded.</b><p class="rs-fine">Check your connection and try again, or search the <a href="results.html">PDF</a> directly.</p></div>');
    });
  }

  f.addEventListener('submit', function(e){ e.preventDefault(); run(); });
  q.addEventListener('input', function(){
    var v = q.value.replace(/\D/g, '');
    if(v !== q.value) q.value = v;
    if(v.length === 6) run();
    else if(v.length < 6){ st.textContent = ''; show(''); }
  });

  var m = /[?&]roll=(\d{1,6})/.exec(location.search);
  if(m){ q.value = m[1]; run(); }
  else load().catch(function(){});                   /* warm the file while the person types */
})();
