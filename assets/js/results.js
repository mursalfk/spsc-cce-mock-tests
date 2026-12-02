/* assets/js/results.js : in-page viewer for the official result PDF (PDF.js, vendored, no CDN).
   Deep link: results.html#page=29&y=412   (y = row centre in permille of the page height; the row is highlighted). */
import * as pdfjs from './../vendor/pdfjs/pdf.min.mjs';

const PDF_URL = 'data/results/CCE2026-Screening-Result.pdf';
const ROW_H = 15;                 /* row height, permille of page height */
const ZOOMS = [0.75, 1, 1.25, 1.5, 2, 3];   /* phones start at 150% so the rows are readable */
const MAX_PX = 5.5e6;             /* canvas pixel budget per page */
const $ = s => document.querySelector(s);

pdfjs.GlobalWorkerOptions.workerSrc = new URL('./../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;

const host = $('#pages'), bar = $('#bar'), pgIn = $('#pg');
let doc = null, sheets = [], zi = (window.innerWidth < 600 ? 3 : 1), cur = 1, io = null;
const state = new WeakMap();      /* sheet -> {done, task, token} */

function fail(msg){
  host.innerHTML = '<div class="rs-fail"><b>The list could not be shown here.</b>' + msg +
    ' <a href="' + PDF_URL + '">Open the PDF</a> in your browser, or <a href="https://spsc.gov.pk/written-result/Dec2026/Screening_CCE-2026.pdf" target="_blank" rel="noopener">the original on spsc.gov.pk</a>.</div>';
  bar.hidden = true;
}

function hash(){
  const o = {}, h = location.hash.replace(/^#/, '');
  h.split('&').forEach(p => { const k = p.split('='); if(k[0]) o[k[0]] = decodeURIComponent(k[1] || ''); });
  return o;
}

function build(n, ratio){
  host.innerHTML = '';
  sheets = [];
  for(let i = 1; i <= n; i++){
    const s = document.createElement('div');
    s.className = 'rs-sheet'; s.id = 'p' + i; s.dataset.n = i;
    s.style.aspectRatio = '1 / ' + ratio.toFixed(5);
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Page ' + i + ' of ' + n);
    s.innerHTML = '<span class="pn">Page ' + i + ' / ' + n + '</span>';
    host.appendChild(s); sheets.push(s);
  }
  host.style.setProperty('--z', ZOOMS[zi]);
}

async function draw(s){
  const st = state.get(s) || {}, n = +s.dataset.n;
  if(st.done || st.task) return;
  s.classList.add('load');
  try{
    const page = await doc.getPage(n);
    if(!s.isConnected || !s._v){ s.classList.remove('load'); return; }
    const cssW = s.clientWidth || 600;
    const base = page.getViewport({scale: 1});
    let sc = cssW * Math.min(Math.max(window.devicePixelRatio || 1, 2), 3) / base.width;
    const px = base.width * sc * base.height * sc;
    if(px > MAX_PX) sc *= Math.sqrt(MAX_PX / px);
    const vp = page.getViewport({scale: sc});
    const cv = document.createElement('canvas');
    cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
    const task = page.render({canvasContext: cv.getContext('2d', {alpha: false}), viewport: vp});
    state.set(s, {task, done: false});
    await task.promise;
    if(!s.isConnected || state.get(s).task !== task) return;
    const old = s.querySelector('canvas'); if(old) old.remove();
    s.insertBefore(cv, s.firstChild);
    state.set(s, {task: null, done: true, w: cssW});
    page.cleanup();
  }catch(e){
    if(e && e.name === 'RenderingCancelledException'){ state.set(s, {}); return; }
    state.set(s, {});
    if(n === cur && !s.querySelector('canvas')) console.error(e);
  }finally{ s.classList.remove('load'); }
}

function drop(s){
  const st = state.get(s);
  if(st && st.task){ try{ st.task.cancel(); }catch(e){} }
  const cv = s.querySelector('canvas');
  if(cv){ cv.width = cv.height = 0; cv.remove(); }
  state.set(s, {}); s.classList.remove('load');
}

function observe(){
  if(io) io.disconnect();
  io = new IntersectionObserver(es => {
    es.forEach(e => { e.target._v = e.isIntersecting; if(e.isIntersecting) draw(e.target); else drop(e.target); });
  }, {rootMargin: '120% 0px 120% 0px'});
  sheets.forEach(s => io.observe(s));
}

function setCur(n){
  n = Math.min(Math.max(n, 1), sheets.length);
  cur = n; pgIn.value = n;
  $('#prev').disabled = n <= 1; $('#next').disabled = n >= sheets.length;
}

function go(n, smooth){
  n = Math.min(Math.max(n, 1), sheets.length); setCur(n);
  sheets[n - 1].scrollIntoView({block: 'start', behavior: smooth ? 'smooth' : 'auto'});
}

let tick = false;
function onScroll(){
  if(tick) return; tick = true;
  requestAnimationFrame(() => {
    tick = false;
    const mid = innerHeight * 0.4;
    let best = cur, hit = false;
    for(const s of sheets){
      const r = s.getBoundingClientRect();
      if(r.bottom < 0) continue;
      if(r.top > innerHeight) break;
      if(r.top <= mid && r.bottom >= mid){ best = +s.dataset.n; hit = true; break; }
    }
    if(hit && best !== cur) setCur(best);
  });
}

function zoom(d){
  const k = Math.min(Math.max(zi + d, 0), ZOOMS.length - 1);
  if(k === zi) return;
  zi = k; host.style.setProperty('--z', ZOOMS[zi]);
  $('#zl').textContent = Math.round(ZOOMS[zi] * 100) + '%';
  $('#zo').disabled = zi === 0; $('#zi').disabled = zi === ZOOMS.length - 1;
  sheets.forEach(drop);
  observe();
  go(cur, false);
}

function highlight(n, y){
  host.querySelectorAll('.rs-hl').forEach(e => e.remove());
  if(!(y >= 0 && y <= 1000)) return null;
  const h = document.createElement('div');
  h.className = 'rs-hl';
  h.style.top = ((y - ROW_H / 2) / 10) + '%';
  h.style.height = (ROW_H / 10) + '%';
  h.setAttribute('aria-hidden', 'true');
  sheets[n - 1].appendChild(h);
  return h;
}

function fromHash(){
  const o = hash(), n = parseInt(o.page, 10);
  if(!(n >= 1 && n <= sheets.length)) return false;
  setCur(n);
  const y = parseFloat(o.y), h = isFinite(y) ? highlight(n, y) : null;
  if(h) h.scrollIntoView({block: 'center'});
  else go(n, false);
  return true;
}

async function main(){
  try{
    doc = await pdfjs.getDocument({url: PDF_URL}).promise;
    const p1 = await doc.getPage(1), v = p1.getViewport({scale: 1});
    build(doc.numPages, v.height / v.width);
    $('#pn').textContent = doc.numPages;
    bar.hidden = false;
    $('#zl').textContent = Math.round(ZOOMS[zi] * 100) + '%';
    $('#zo').disabled = zi === 0; $('#zi').disabled = zi === ZOOMS.length - 1;
    observe();
    setCur(1);
    if(!fromHash()) window.scrollTo(0, 0);
  }catch(e){
    console.error(e);
    fail('Your browser may be too old, or the file could not be loaded.');
    return;
  }
  $('#prev').onclick = () => go(cur - 1, true);
  $('#next').onclick = () => go(cur + 1, true);
  $('#zi').onclick = () => zoom(1);
  $('#zo').onclick = () => zoom(-1);
  pgIn.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); const n = parseInt(pgIn.value, 10); if(n) go(n, true); pgIn.blur(); } });
  pgIn.addEventListener('focus', () => pgIn.select());
  pgIn.addEventListener('blur', () => { pgIn.value = cur; });
  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('hashchange', fromHash);
}

main();
