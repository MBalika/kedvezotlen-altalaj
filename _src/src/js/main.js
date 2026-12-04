import { $, $$, h, fireTheme, EN } from './util.js';
import { initSoilSVG } from './soil.js';
import { heroCores, compare, clayMicro, criteria, season, storeys, rules, loessMicro, oedometer } from './widgets1.js';
import { sortGame, stats, gas, improve, embank, peatGame, peatBars, settle, timeCurve, bulb, peatTree } from './widgets2.js';
import { quizzes, detective, trueFalse } from './quiz.js';
import { QUIZ, DETECTIVE, TF } from './data.js';
import { initSims } from './sim3d.js';
import { startFormatting } from './guard.js';
import { methodVideos } from './mvids.js';
import { teszt } from './teszt.js';

// Link of the separate "Védekezés a káros süllyedések ellen" page (set when it is deployed)
const VEDEKEZES_URL = window.VEDEKEZES_URL || 'https://vedekezesakarossullyedesekellen.vercel.app';

// angol videók (videok/en/): a magyarral azonos kép, időzítés és zene
const EN_FILES = { 1: '1_Expansive_clays_EN_video.html', 2: '2_Collapsible_soils_EN_video.html', 3: '3_Made_ground_EN_video.html', 4: '4_Organic_soils_EN_video.html', 5: '5_Underpinning_on_expansive_clay_EN_video.html' };

const VIDEOS = {
  1: { file: 'videok/1_Terfogatvaltozo_agyagok_video.html?v=20261120f', poster: 'assets/p1.jpg?v=20261120', dur: '2:56', title: 'Térfogatváltozó agyagok', parts: ['Aszály egy alföldi faluban', 'Mi történik az agyagban?', 'Az épület évszakos mozgása', 'Felismerés és határértékek', 'Tervezési szabályok'] },
  2: { file: 'videok/2_Roskadekony_talajok_video.html?v=20261120f', poster: 'assets/p2.jpg?v=20261120', dur: '3:07', title: 'Roskadékony talajok', parts: ['Löszvidék, pincesor', 'A lösz szemcseszinten', 'A három feltétel', 'Csőtörés és roskadás', 'Ödométer, iᵣ', 'Védekezés és talajjavítás'] },
  3: { file: 'videok/3_Feltoltesek_video.html?v=20261120f', poster: 'assets/p3.jpg?v=20261120', dur: '2:57', title: 'Feltöltések', parts: ['Egy telek története', 'Miből áll a feltöltés?', 'Károk és statisztika', 'Víz és gázok', 'Irányelvek', 'Javítási módszerek'] },
  5: { file: 'videok/5_Alapmegerosites_terfogatvaltozo_agyagon_video.html?v=20261120f', poster: 'assets/p5.jpg?v=20261120', dur: '2:21', title: 'Alapmegerősítés: szakaszos alábetonozás', kicker: 'Animáció · kiegészítő rész', parts: ['Mi történik a ház alatt?', 'Az elv: a teher az aktív zóna alá', 'Ásás, zsaluzás, betonozás', 'Ékelés és injektálás', 'A korlát: fák a ház mellett'] },
  4: { file: 'videok/4_Szerves_talajok_video.html?v=20261120f', poster: 'assets/p4.jpg?v=20261120', dur: '2:51', title: 'Szerves talajok', parts: ['Mi a tőzeg? Vízzel teli, rostos váz', 'Keletkezés', 'Felismerés a laborban', 'Tulajdonságok', 'Károk', 'Alapozás és irányelvek'] },
};

function videos() {
  $$('.video[data-video]').forEach(el => {
    const v = VIDEOS[el.dataset.video]; if (!v) return;
    const poster = h('button', { class: 'video-poster', type: 'button', 'aria-label': 'Animáció lejátszása: ' + v.title, style: `background-image:url('${v.poster}')` },
      h('span', { class: 'play', html: '<svg viewBox="0 0 24 24" fill="#111"><path d="M6 4l14 8-14 8z"/></svg>' }), h('span', { class: 'dur' }, v.dur));
    poster.addEventListener('click', () => openVideo(v));
    const info = h('div', { class: 'video-info' }, h('span', { class: 'k' }, v.kicker || (EN ? 'Animation · part ' + el.dataset.video : 'Animáció · ' + el.dataset.video + '. rész')), h('h4', {}, v.title),
      h('p', {}, '3D animációs magyarázó videó narrációs feliratokkal. Teljes képernyőn is nézhető.'), h('ol', {}, ...v.parts.map(p => h('li', {}, p))));
    el.append(poster, info);
  });
}
// videósáv a bevezető alatt: a négy talajtípus animációja egy sorban (keskeny kijelzőn oldalra húzható)
function videoStrip() {
  const row = $('#vstrip'); if (!row) return;
  [1, 2, 3, 4].forEach((n) => { const v = VIDEOS[n];   // a felső sávban csak a négy talajtípus; az alapmegerősítés (5.) a térfogatváltozó agyag fejezetében
    const card = h('button', { class: 'vcard', type: 'button', 'data-ch': String(n), 'aria-label': 'Animáció lejátszása: ' + v.title },
      h('span', { class: 'vthumb', style: `background-image:url('${v.poster}')` }, h('span', { class: 'play', html: '<svg viewBox="0 0 24 24" fill="#111"><path d="M6 4l14 8-14 8z"/></svg>' }), h('span', { class: 'dur' }, v.dur)),
      h('b', {}, v.title));
    card.addEventListener('click', () => openVideo(v)); row.append(card); });
}
function openVideo(v) {
  const close = h('button', { class: 'modal-close', type: 'button', 'aria-label': 'Bezárás' }, '✕');
  const inner = h('div', { class: 'modal-in' });
  const msg = h('div', { class: 'modal-msg' }, 'Animáció betöltése…');
  inner.append(msg);
  const frame = h('iframe', { src: (EN ? v.file.replace(/^videok\/([1-5])_[^?]*/, (m, n) => 'videok/en/' + EN_FILES[n]) : v.file) + '#autoplay', title: v.title, allow: 'fullscreen; autoplay', allowfullscreen: true, webkitallowfullscreen: true });
  frame.addEventListener('load', () => msg.remove());
  inner.append(frame);
  const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': v.title }, inner, close);
  const shut = () => { modal.remove(); document.removeEventListener('keydown', esc); removeEventListener('message', onMsg); };
  const esc = (e) => { if (e.key === 'Escape') shut(); };
  // a videó teljes képernyő gombja: valódi teljes képernyő, vagy (iPhone) a modális ablak tölti ki a képernyőt
  const toggleMax = () => { const fe = document.fullscreenElement || document.webkitFullscreenElement;
    if (fe) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (modal.classList.contains('max')) { modal.classList.remove('max'); return; }
    const req = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (!req) { modal.classList.add('max'); return; }
    try { const pr = req.call(frame); if (pr && pr.catch) pr.catch(() => modal.classList.add('max')); } catch (e) { modal.classList.add('max'); } };
  const onMsg = (e) => { if (e.data === 'ka-close-video') shut(); else if (e.data === 'vfs') toggleMax(); };
  addEventListener('message', onMsg);
  close.addEventListener('click', shut); modal.addEventListener('click', (e) => { if (e.target === modal) shut(); });
  document.addEventListener('keydown', esc);
  document.body.append(modal); close.focus();
}

// nyelvváltó (HU | EN): a választást megjegyezzük, és a másik nyelvű oldalon ugyanannál a fejezetnél folytatjuk
function langSwitch() {
  const sw = $('#langSw'), KEY = 'alap-pos'; const hh = () => { const t = $('.topbar'); return t ? t.offsetHeight : 0; };
  if (sw) sw.addEventListener('click', () => {
    try { localStorage.setItem('alap-lang', EN ? 'hu' : 'en'); } catch (e) {}
    const H0 = hh(); let best = null; document.querySelectorAll('main [id]').forEach((n) => { if (n.closest('svg')) return; const r = n.getBoundingClientRect(); if (r.height && r.top <= H0 + 1 && r.bottom > H0) best = n; });
    try { sessionStorage.setItem(KEY, JSON.stringify({ id: best ? best.id : '', off: best ? H0 - best.getBoundingClientRect().top : 0, y: scrollY, t: Date.now() })); } catch (e) {}
    sw.setAttribute('href', (EN ? './' : 'en') + (best ? '#' + best.id : ''));
  });
  let p = null; try { p = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (p && Date.now() - p.t < 20000) { if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const go = () => { const n = p.id && document.getElementById(p.id); const y = n ? n.getBoundingClientRect().top + scrollY - hh() + p.off : p.y; scrollTo({ top: Math.max(0, y), behavior: 'instant' }); };
    requestAnimationFrame(go); addEventListener('load', () => { go(); setTimeout(go, 600); }, { once: true }); }
}

function theme() {
  const btn = $('#themeBtn'); const root = document.documentElement;
  try { const t = localStorage.getItem('ka-theme'); if (t) root.setAttribute('data-theme', t); } catch (e) {}
  btn.addEventListener('click', () => {
    const cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nx = cur === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', nx);
    try { localStorage.setItem('ka-theme', nx); } catch (e) {}
    fireTheme();
  });
}

function navigation() {
  const links = $$('.navlinks a'); const railLinks = $$('#railLog a');
  const secs = links.map(a => document.getElementById(a.dataset.nav)).filter(Boolean);
  const io = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) { const id = e.target.id; links.forEach(a => a.classList.toggle('on', a.dataset.nav === id)); railLinks.forEach(a => a.classList.toggle('on', a.dataset.rail === id)); } });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => io.observe(s));
  const marker = $('#railMarker'), depth = $('#railDepth'), log = $('#railLog');
  const a = $('#terfogatvaltozo'), b = $('#osszevetes');
  const onScroll = () => {
    if (!a || !b || !marker) return;
    const y = window.scrollY + window.innerHeight * 0.4;
    const t = Math.min(1, Math.max(0, (y - a.offsetTop) / (b.offsetTop - a.offsetTop)));
    marker.style.top = (t * (log.clientHeight - 3)) + 'px';
    { const dt = (t * 20).toFixed(1).replace('.', EN ? '.' : ',') + ' m'; if (depth.__t !== dt) { depth.__t = dt; depth.textContent = dt; } }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

function counts() {
  const nW = $$('.widget').length + $$('.sim').length + $$('.sort, .det, #peatGame').length;
  const nQ = Object.values(QUIZ).reduce((a, q) => a + q.length, 0) + DETECTIVE.length + TF.length + 6 + 1;
  const a = $('#statInter'); if (a) a.textContent = nW;
  const b = $('#statQ'); if (b) b.textContent = nQ;
}

function vedekezes() {
  const a = $('#vedekezesLink'); if (!a) return;
  if (VEDEKEZES_URL) a.href = VEDEKEZES_URL;
  else { a.removeAttribute('target'); a.href = '#tovabb'; const sp = a.querySelector('span'); if (sp) sp.textContent = 'Külön interaktív oldal: hamarosan itt lesz a link'; }
}

function safe(fn, name) { try { fn(); } catch (e) { console.error('widget hiba: ' + name, e); } }

theme();
safe(initSoilSVG, 'soil');
[['cores', heroCores], ['compare', compare], ['videos', videos], ['videoStrip', videoStrip], ['methodVideos', methodVideos], ['clayMicro', clayMicro], ['criteria', criteria], ['season', season], ['storeys', storeys], ['rules', rules],
  ['loessMicro', loessMicro], ['oedometer', oedometer], ['sortGame', sortGame], ['stats', stats], ['gas', gas], ['improve', improve],
  ['embank', embank], ['peatGame', peatGame], ['peatBars', peatBars], ['settle', settle], ['timeCurve', timeCurve], ['bulb', bulb], ['peatTree', peatTree],
  ['quizzes', quizzes], ['detective', detective], ['trueFalse', trueFalse], ['teszt', teszt], ['sims', initSims], ['nav', navigation], ['counts', counts], ['vedekezes', vedekezes], ['lang', langSwitch]].forEach(([n, f]) => safe(f, n));
startFormatting();   // sorkizárás + magyar elválasztás + nem törő egységek (formázás skill)
window.__ready = true;
