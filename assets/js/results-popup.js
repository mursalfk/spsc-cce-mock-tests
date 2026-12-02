/* assets/js/results-popup.js : "Official Results Announcement" popup on the home page.
   Shown once per browser; closing it (button, Esc, backdrop or either link) is remembered.
   The Results link in the header and footer stay available afterwards. */
(function(){
  'use strict';
  var KEY = 'spsc_rs_pop', VER = 'psc-2026-514';   /* change VER to show the popup again */
  var COUNT = '3,251', DATE = '02.12.2026';

  function seen(){ try{ return localStorage.getItem(KEY) === VER; }catch(e){ return false; } }
  function remember(){ try{ localStorage.setItem(KEY, VER); }catch(e){} }

  function build(){
    var d = document.createElement('div');
    d.className = 'spsc-ov rs-pop';
    d.id = 'rs-pop';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'rs-pop-h');
    d.innerHTML =
      '<div class="spsc-box">' +
        '<button class="spsc-x" type="button" data-rs="close" aria-label="Close">×</button>' +
        '<span class="rs-kick">Official announcement</span>' +
        '<h2 id="rs-pop-h">Official Results Announcement</h2>' +
        '<p>The Sindh Public Service Commission has announced the result of the CCE-2026 Screening Test.</p>' +
        '<div class="rs-num"><div><b>' + COUNT + '</b><span>Candidates qualified</span></div><div><b>' + DATE + '</b><span>Public notice date</span></div></div>' +
        '<a class="spsc-btn pri" data-rs="go" href="results.html">View the result</a>' +
        '<a class="spsc-btn" data-rs="go" href="results-search.html">Search by roll number</a>' +
        '<button class="rs-skip" type="button" data-rs="close">Not now</button>' +
        '<p class="rs-fine">Our copy of the list is unofficial. The official result is published on spsc.gov.pk.</p>' +
      '</div>';
    return d;
  }

  function init(){
    if(seen() || document.getElementById('rs-pop')) return;
    var d = build(), prev = document.activeElement;
    document.body.appendChild(d);
    d.hidden = false;
    var first = d.querySelector('a.spsc-btn.pri'); if(first) first.focus();

    function close(){
      remember();
      d.hidden = true;
      document.removeEventListener('keydown', onKey, true);
      if(d.parentNode) d.parentNode.removeChild(d);
      if(prev && prev.focus){ try{ prev.focus(); }catch(e){} }
    }
    function onKey(e){
      if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if(e.key !== 'Tab') return;
      var f = d.querySelectorAll('button, a[href]'), a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    }
    d.addEventListener('mousedown', function(e){ if(e.target === d) close(); });
    d.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-rs]') : null;
      if(!t) return;
      if(t.getAttribute('data-rs') === 'close') close();
      else remember();            /* a link: remember, then let the browser follow it */
    });
    document.addEventListener('keydown', onKey, true);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
