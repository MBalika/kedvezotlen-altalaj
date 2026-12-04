import { EN } from './util.js';   // angolul: a, an, the; e.g., i.e., approx.; en-gb elválasztás
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const GUARD = (() => {
  const NB = '\u00A0', WJ = '\u2060', NNB = '\u202F', NBH = '\u2011';
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'svg', 'SVG', 'CANVAS', 'SELECT', 'OPTION']);
  const BLOCK = 'main .q-exp, main p, main li, main .note, main .verdict, main .cap, main .tf-stmt, main figcaption, main .fig span, main td, main h3, main h4, footer p, footer li, .hero .lede';
  const HYPH = 'main .q-head p, main .q-exp, main .sub > p, main .prose p, main .sec-head .lede, main ul.list li, main .note, main .card p, main .det-card p, main .verdict, main .video-info p, main .cap, main .tf-stmt, main .tree-step p, main p.muted, main .widget-body > p, main .sim-side p, footer p, .hero .lede';
  const NOHY = 'sub, sup, code, button, label, output, td, th, .nw, h1, h2, h3, h4, h5, .chip, .mono, .eyebrow, .k, .tag, .pill';
  const TERMS = ['térfogatváltozó agyag', 'térfogatváltozó agyagok', 'térfogatváltozó talaj', 'roskadékony talaj', 'roskadékony lösz', 'roskadékony talajok', 'szerves talaj', 'szerves talajok', 'szerves iszap', 'meteorológiai határmélység', 'duzzadási nyomás', 'plasztikus index', 'plasztikussági index', 'lineáris zsugorodás', 'fajlagos duzzadás', 'roskadási tényező', 'egyenlőtlen süllyedés', 'egyenlőtlen süllyedések', 'kövér agyag', 'teljes alápincézés', 'részleges alápincézés', 'talajvízszint', 'teherbíró réteg', 'mélyalapozás', 'talajcsere', 'előterhelés', 'másodlagos konszolidáció', 'konszolidációs idő', 'nagy víztartalom', 'ellensúlyozó padka', 'Védekezés a káros süllyedések ellen'];
  const termRx = new RegExp('(' + TERMS.sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00A0]')).join('|') + ')', 'giu');
  const MULT_SYM = /^(tg|ctg|sin|cos|tan|exp|ln|log)\b/;
  const NUMW = EN ? /(^|[\s(\u00A0\u2060“])((?:[Tt]wo|[Tt]hree|[Ff]our|[Ff]ive|[Ss]ix|[Ss]even|[Ee]ight|[Nn]ine|[Tt]en|[Ff]ourteen|[Ff]irst|[Ss]econd|[Tt]hird|[Ff]ourth|[Bb]oth|[Aa]ll|[Ss]everal|[Aa] few))(?=\s\S)\s/g : /(^|[\s(\u00A0\u2060„])((?:[Kk]ét|[Hh]árom|[Nn]égy|[Öö]t|[Hh]at|[Hh]ét|[Nn]yolc|[Kk]ilenc|[Tt]íz|[Tt]izennégy|[Ee]lső|[Mm]ásodik|[Hh]armadik|[Nn]egyedik|[Mm]indkét|[Mm]indhárom|[Nn]éhány|[Ee]gyik))(?=\s\S)\s/g;
  function textPass(s) {
    if (!/[ \-–·]/.test(s)) return s;
    s = s.replace(/(^|[^\d,.])(\d{1,3}) (\d{3})(?!\d)/g, '$1$2' + NNB + '$3');
    s = s.replace(/ ([=≤≥≈→←×±<>⇒↔]) /g, NB + '$1' + NB);
    s = s.replace(/([\p{N}\p{L})\]′″°²³]) ([+−]) (?=[\p{N}\p{L}(])/gu, '$1' + NB + '$2' + NB);
    s = s.replace(/(^|[(\[„])([=≤≥≈<>±~]) (?=\S)/g, '$1$2' + NB);
    s = s.replace(/ · (?=(\S+))/g, (m, nxt) => { const w = nxt.replace(/^[(„"]/, ''); if (/^\p{L}{3,}/u.test(w) && !MULT_SYM.test(w)) return m; return NB + '·' + NB; });
    s = s.replace(/(\d)-(\d)/g, '$1' + NBH + '$2');
    s = s.replace(/\b([A-Z]{2,5})-(\d)/g, '$1' + NBH + '$2');
    s = s.replace(/([^\s\u2060])–([^\s\u2060])/g, '$1' + WJ + '–' + WJ + '$2');
    s = s.replace(/(^|[\s(\u00A0])(pl\.|kb\.|ill\.|ún\.|max\.|min\.|Dr\.|e\.g\.|i\.e\.|approx\.|cf\.) (?=\S)/g, '$1$2' + NB);
    s = s.replace(/(^|[\s(\u00A0\u2060~≈≤≥=<>−+])(\d+(?:[,.]\d+)?\.?%?) (?=\S)/g, '$1$2' + NB);
    s = s.replace(/(^|[\s(\u00A0\u2060~≈≤≥=<>−+])(\d+(?:[,.]\d+)?\.?%?) (?=\S)/g, '$1$2' + NB);
    for (let i = 0; i < 2; i++) s = s.replace(EN ? /(^|[\s(\u00A0\u2060“‘])(a|an|the|A|An|The|&) (?=\S)/g : /(^|[\s(\u00A0\u2060„])(a|az|A|Az|s|e|egy|Egy|és|És) (?=\S)/g, '$1$2' + NB);
    s = s.replace(NUMW, '$1$2' + NB);
    s = s.replace(/([\d°′″%)\]\p{Lu}])-(\p{Ll}{1,6})(?=$|[\s.,;:!?)”\u00A0\u2060])/gu, '$1' + NBH + '$2');
    s = s.replace(/(\d[\u00A0 ](?:mm|cm|m|kPa|MPa|kN|m²|m³))-(\p{Ll}{1,7})(?=$|[\s.,;:!?)”\u00A0\u2060])/gu, '$1' + NBH + '$2');
    return s;
  }
  const SHORTEND = EN ? new RegExp('(^|[\\s(\u00A0\u2060“‘])(a|an|the|A|An|The|e\\.g\\.|i\\.e\\.|approx\\.|\\d+(?:[,.]\\d+)?\\.?%?) $') : new RegExp('(^|[\\s(\u00A0\u2060„])(a|az|A|Az|s|e|egy|Egy|és|És|pl\\.|kb\\.|ill\\.|ún\\.|\\d+(?:[,.]\\d+)?\\.?%?) $');
  function crossPass(nodes) { for (let i = 0; i < nodes.length - 1; i++) { const a = nodes[i], b = nodes[i + 1]; const av = a.nodeValue, bv = b.nodeValue; if (!av || !bv) continue;
    if (av.endsWith(' ') && /^\S/.test(bv) && SHORTEND.test(av)) a.nodeValue = av.slice(0, -1) + NB;
    const ms = /^ ([=≤≥≈→←×±<>⇒+−/]) /.exec(b.nodeValue); if (ms && /\S$/.test(a.nodeValue)) b.nodeValue = NB + ms[1] + NB + b.nodeValue.slice(3);
    const me = / ([=≤≥≈→←×±<>⇒+−/]) $/.exec(a.nodeValue); if (me && /^\S/.test(b.nodeValue)) a.nodeValue = a.nodeValue.slice(0, -3) + NB + me[1] + NB; } }
  function bindPositions(full, cpl = 70) {
    const bind = new Set(); const segMax = Math.max(14, Math.min(38, 0.42 * cpl)), parMax = Math.max(10, Math.min(24, 0.30 * cpl));
    const mark = (a, b) => { for (let i = a; i < b; i++) if (full[i] === ' ') bind.add(i); };
    const sepRx = / · |; | – /g; let last = 0, m, lastSep = ''; const segs = [];
    while ((m = sepRx.exec(full))) { segs.push([last, m.index, lastSep, m[0]]); last = m.index + m[0].length; lastSep = m[0]; } segs.push([last, full.length, lastSep, '']);
    if (segs.length > 1) for (const [a, b, before, after] of segs) { const t = full.slice(a, b).replace(/[\u2060\u00AD]/g, '').trim(); const dashOnly = (before === ' – ' || before === '') && (after === ' – ' || after === '') && (before || after); const lim = dashOnly ? Math.min(22, segMax) : segMax; if (t.length > 0 && t.length < lim) mark(a, b); }
    const pr = /\(([^()]{1,30})\)/g; while ((m = pr.exec(full))) { if (m[0].replace(/[\u2060\u00AD]/g, '').length <= parMax) mark(m.index, m.index + m[0].length); }
    termRx.lastIndex = 0; while ((m = termRx.exec(full))) mark(m.index, m.index + m[0].length);
    return bind;
  }
  function textNodes(root) { const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(n) { let p = n.parentNode; while (p && p !== root) { if (SKIP.has(p.nodeName)) return NodeFilter.FILTER_REJECT; p = p.parentNode; } return NodeFilter.FILTER_ACCEPT; } }); let n; while ((n = w.nextNode())) out.push(n); return out; }
  let hyph = null; const done = new WeakMap();
  function processBlock(el) {
    if (!el.isConnected) return; if (el.closest('svg')) return; const cur = el.textContent; if (done.get(el) === cur) return;
    const nodes = textNodes(el); for (const n of nodes) { const v = textPass(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } crossPass(nodes);
    const full = nodes.map(n => n.nodeValue).join(''); const fs = parseFloat(getComputedStyle(el).fontSize) || 16; const cpl = el.clientWidth > 40 ? el.clientWidth / (fs * 0.52) : 70;
    const bind = bindPositions(full, cpl);
    if (bind.size) { let off = 0; for (const n of nodes) { const v = n.nodeValue; let o = '', ch = false; for (let i = 0; i < v.length; i++) { if (v[i] === ' ' && bind.has(off + i)) { o += NB + WJ; ch = true; } else o += v[i]; } off += v.length; if (ch) n.nodeValue = o; } }
    if (hyph && el.matches(HYPH)) { for (const n of textNodes(el)) { const nh = n.parentElement && n.parentElement.closest(NOHY); if (nh && nh !== el && el.contains(nh)) continue; const parts = n.nodeValue.split(/( )/); let ch = false;
      for (let i = 0; i < parts.length; i += 2) { const t = parts[i]; if (!t || !/\p{L}{6,}/u.test(t)) continue; const clean = t.replace(/[\u00AD\u200B]/g, ''); let hh;
        if (t.includes(WJ)) { const vis = clean.replace(/[\u2060]/g, ''); if (vis.length <= 16 || /^\(.*\)[.,;:!?]*$/.test(vis)) continue; const k = Math.max(clean.lastIndexOf('\u00A0'), clean.lastIndexOf(WJ)); const tail = clean.slice(k + 1); if (!/\p{L}{6,}/u.test(tail)) continue; hh = clean.slice(0, k + 1) + hyph(tail); } else hh = hyph(clean);
        hh = hh.replace(/\u200B/g, ''); if (hh !== t) { parts[i] = hh; ch = true; } } if (ch) n.nodeValue = parts.join(''); } }
    done.set(el, el.textContent);
  }
  let obs = null, pend = new Set(), sched = false;
  function observe() { obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  function run(root = document.body) { const set = new Set(); if (root.matches && root.matches(BLOCK)) set.add(root); $$(BLOCK, root).forEach(e => set.add(e)); if (obs) obs.disconnect(); set.forEach(processBlock); if (obs) { obs.takeRecords(); observe(); } }
  function flush() { sched = false; const roots = Array.from(pend); pend.clear(); if (obs) obs.disconnect(); for (const r of roots) { if (!r.isConnected) continue; const blk = r.closest ? r.closest(BLOCK) : null; if (blk) processBlock(blk); if (r.querySelectorAll) $$(BLOCK, r).forEach(processBlock); } if (obs) { obs.takeRecords(); observe(); } }
  function start() { run(); obs = new MutationObserver(recs => { for (const r of recs) { const t = r.type === 'characterData' ? r.target.parentElement : r.target; if (t && !(t.closest && t.closest('svg'))) pend.add(t); } if (pend.size && !sched) { sched = true; requestAnimationFrame(flush); } }); observe();
    const H = window.Hyphenopoly, HK = EN ? 'en-gb' : 'hu'; if (H && H.hyphenators && H.hyphenators[HK]) H.hyphenators[HK].then(fn => { hyph = s => fn(s); $$(HYPH).forEach(e => done.delete(e)); run(); window.__fmtHyphReady = true; }).catch(() => {}); }
  return { start, run };
})();

/* lyukas sorkizárt blokk → balra zárt tartalék (.rag): keskeny dobozban, ha a szóközök túl szélesek */
export const RAG = (() => {
  const SEL = 'main .q-head p, main .q-exp, main .sub > p, main .prose p, main .sec-head .lede, main ul.list li, main .note, main .card p, main .det-card p, main .verdict, main .video-info p, main .cap, main .tf-stmt, main .tree-step p, main p.muted, main .widget-body > p, main .sim-side p, footer p, .hero .lede';
  function holey(el, fs) {
    const all = document.createRange(); all.selectNodeContents(el); const rs = all.getClientRects(); if (rs.length < 2) return false;
    const lastTop = Math.max(...Array.from(rs).map(r => r.top)); let big = 0, mid = 0;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue; for (let i = 0; i < t.length; i++) { if (t[i] !== ' ' && t[i] !== '\u00A0') continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (!b.width || b.top >= lastTop - 2) continue; if (b.width > fs * 1.15) big++; else if (b.width > fs * 1.0) mid++; } }
    return big > 0 || mid >= 2;   /* egy 1,15 em-nél szélesebb vagy két 1 em-nél szélesebb szóköz = lyuk */
  }
  /* 1. lépés: text-wrap: pretty (szép utolsó sor); ha lyukas, 2. lépés: sima tördelés (.twr) – sorkizárt marad;
     csak ha így is lyukas, 3. lépés: balra zárt tartalék (.rag) */
  function check(el) {
    el.classList.remove('rag', 'twr'); const cs = getComputedStyle(el); if (cs.textAlign !== 'justify' || cs.display === 'none') return;
    const fs = parseFloat(cs.fontSize); if (!holey(el, fs)) return;
    el.classList.add('twr'); if (!holey(el, fs)) return;
    el.classList.remove('twr'); el.classList.add('rag');
  }
  const run = () => $$(SEL).forEach(e => { if (e.offsetParent) check(e); });
  let tm = 0; const later = (d) => { clearTimeout(tm); tm = setTimeout(run, d); };
  addEventListener('resize', () => later(250)); document.addEventListener('click', () => later(150)); document.addEventListener('input', () => later(300));
  return { run, later };
})();

export function startFormatting() {
  try { GUARD.start(); } catch (e) { console.error('Formázás-őr hiba', e); }
  setTimeout(() => RAG.run(), 500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => RAG.later(60));   /* a webfont betöltése után a sorok újratördelődnek */
  const iv = setInterval(() => { if (window.__fmtHyphReady) { clearInterval(iv); requestAnimationFrame(() => RAG.run()); } }, 100); setTimeout(() => clearInterval(iv), 10000);
}

/* elválasztó a rácsba zárt rövid címekhez (pl. a hős mintakártyái): a szövegre csak lágy kötőjelek kerülnek, más formázás nem */
export function whenHyph(cb) { const H = window.Hyphenopoly, HK = EN ? 'en-gb' : 'hu'; if (H && H.hyphenators && H.hyphenators[HK]) H.hyphenators[HK].then(cb).catch(() => {}); }

/* fmtjust 2026-12-04: (1) a legalabb haromsoros szovegblokk mindig sorkizart, (2) a relaciojel az ertekehez tapad, (3) a szavak kozotti nyillanc a nyil elott torhet */
(function () {
  if (typeof window === 'undefined' || window.__fmtJust) return; window.__fmtJust = 1;
  var NB = ' ', SHY = '­', doc = document;
  var st = doc.createElement('style');
  st.textContent = 'html body .fj.fj.fj.fj.fj{text-align:justify!important;hyphens:manual;-webkit-hyphens:manual}html body .fj.fj.fj.fj.fj-c{text-align-last:center!important}html body .fj.fj.fj.fj.fj-l{text-align-last:auto!important}html body .fj.fj.fj.fj>.fj-kc{text-align:center!important;text-align-last:center!important}html body .fj.fj.fj.fj>.fj-kl{text-align:left!important;text-align-last:auto!important}';
  (doc.head || doc.documentElement).appendChild(st);
  var SKIP = 'svg,math,.f,script,style,button,select,option,textarea,input,code,pre,table,nav,h1,h2,h3,h4,h5,h6,summary,label,.nojust,[contenteditable]';
  var RE_REL = /(^|[\s( „])([≤≥≈<>~±]) (?=[\p{N}\p{L}(])/gu;
  var RE_ARR = /([\p{L}­]{3}[)”]?)[  ]→[  ](?=[(„]?[\p{L}­]{3})/gu;
  var RE_WORD = /^[(„]?[\p{L}]{6,}[.,;:!?)”]*$/u;
  var hy = null, memo = new WeakMap(), busy = false, dirty = false, timer = 0, lastW = 0;
  function root() { return doc.body; }
  function fixText(n) {
    var s = n.nodeValue, o = s;
    if (/[≤≥≈<>~±] /.test(s)) s = s.replace(RE_REL, '$1$2' + NB);
    if (s.indexOf('→') >= 0) s = s.replace(RE_ARR, '$1 →' + NB);
    if (s !== o) n.nodeValue = s;
  }
  function lines(el, cap) {
    var r = doc.createRange(); r.selectNodeContents(el); var rs = r.getClientRects(), tops = [];
    for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (!q.width || !q.height) continue; var f = false; for (var j = 0; j < tops.length; j++) if (Math.abs(tops[j] - q.top) < q.height * 0.6) { f = true; break; } if (!f) { tops.push(q.top); if (tops.length >= (cap || 3)) return tops.length; } }
    return tops.length;
  }
  function glue(el) {
    var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var s = n.nodeValue, o = s; if (s.indexOf(' ') < 0) continue;
      s = s.replace(/ ([=\u2264\u2265\u2248\u00D7\u00B1<>]) (?=\S)/g, NB + '$1' + NB).replace(/(\d) (?=[a-zA-Z\u00B5\u00B0%\u2030][\p{L}\u00B2\u00B3\/%]{0,4}(?![\p{L}]))/gu, '$1' + NB);
      if (s !== o) n.nodeValue = s; }
  }
  function hyphenate(el) {
    if (!hy || el.textContent.indexOf(SHY) >= 0) return;
    var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var p = n.parentElement; if (!p || p.closest('sub,sup,code,.nb,.nw,.f,.formula') || getComputedStyle(p).whiteSpace.indexOf('nowrap') >= 0) return;
      var parts = n.nodeValue.split(' '), ch = false;
      for (var i = 0; i < parts.length; i++) if (RE_WORD.test(parts[i])) { var h = hy(parts[i]); if (h && h !== parts[i]) { parts[i] = h; ch = true; } }
      if (ch) n.nodeValue = parts.join(' ');
    });
  }
  function check(el) {
    if (el.closest(SKIP) || !el.offsetParent) return;
    if (el.closest('.formula,.eq') && /[=\u2264\u2265\u2248]/.test(el.textContent)) return;   /* keplet: marad kozepen */
    var w = el.clientWidth, len = el.textContent.length, m = memo.get(el);
    if (m && m[0] === w && m[1] === len) return; memo.set(el, [w, len]);
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, lh = parseFloat(cs.lineHeight) || fs * 1.4;
    if (el.offsetHeight < lh * 2.5) { if (el.classList.contains('fj') && lines(el) < 2) el.classList.remove('fj', 'fj-c', 'fj-l'); return; }
    if (el.classList.contains('fj')) return;
    var ta = cs.textAlign; if (ta === 'justify' && !el.classList.contains('rag')) return;
    if (parseInt(cs.fontWeight, 10) >= 600 || fs >= 22 || cs.whiteSpace.indexOf('pre') === 0 || cs.whiteSpace === 'nowrap') return;
    var kids = [], kl = 0;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) { if (c.tagName === 'BR') continue; var kc = getComputedStyle(c), d = kc.display; if (d.indexOf('inline') === 0 || d === 'contents' || d === 'none') continue; if (kc.position === 'absolute' || kc.position === 'fixed') continue; if (d !== 'block' && d !== 'list-item') return; var k = lines(c, 3); if (k >= 3) return; kl += k; kids.push([c, kc.textAlign]); }
    if (kids.length > 3) return;
    if (lines(el, 3 + kl) < 3 + kl) return;
    kids.forEach(function (q) { q[0].classList.add(q[1].indexOf('center') >= 0 ? 'fj-kc' : q[1] === 'justify' ? 'fj-kj' : 'fj-kl'); });
    el.classList.add('fj', ta.indexOf('center') >= 0 ? 'fj-c' : 'fj-l'); glue(el); hyphenate(el);
  }
  function scan() {
    if (busy) { dirty = true; return; } busy = true; dirty = false; window.__fmtJustBusy = 1;
    var W = doc.documentElement.clientWidth;
    if (lastW && W !== lastW) { memo = new WeakMap(); doc.querySelectorAll('.fj').forEach(function (e) { e.classList.remove('fj', 'fj-c', 'fj-l'); }); }
    lastW = W;
    var w = doc.createTreeWalker(root(), NodeFilter.SHOW_TEXT), seen = new Set(), disp = new Map();
    function isInline(e) { var d = disp.get(e); if (d === undefined) { d = getComputedStyle(e).display.indexOf('inline') === 0; disp.set(e, d); } return d; }
    function step() {
      var t0 = performance.now(), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.length > 2 && n.nodeValue.trim()) {
          var el = n.parentElement;
          if (el && !el.closest('svg,script,style,textarea,code,pre')) {
            fixText(n);
            while (el && el !== doc.body && isInline(el)) el = el.parentElement;
            if (el && !seen.has(el)) { seen.add(el); check(el); }
          }
        }
        if (performance.now() - t0 > 10) { setTimeout(step, 0); return; }
      }
      busy = false; window.__fmtJustBusy = 0; if (dirty) later(200);
    }
    step();
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(scan, ms || 250); }
  function start() {
    scan();
    var H = window.Hyphenopoly;
    if (H && H.hyphenators) { var en = (doc.documentElement.lang || 'hu').toLowerCase().indexOf('en') === 0; var pr = H.hyphenators[en ? 'en-gb' : 'hu'] || H.hyphenators[en ? 'en-us' : 'hu']; if (pr && pr.then) pr.then(function (f) { hy = function (s) { return f(s); }; doc.querySelectorAll('.fj').forEach(hyphenate); }).catch(function () {}); }
    try { new MutationObserver(function (recs) {
      var ch = false;
      for (var a = 0; a < recs.length; a++) { var r0 = recs[a]; if (r0.type !== 'attributes') { ch = true; continue; } var t0 = r0.target; if (t0.classList && t0.classList.contains('rag') && !t0.classList.contains('fj')) { memo.delete(t0); check(t0); } }
      if (!ch) return;
      if (busy || recs.length > 40) { later(300); return; }
      var seen = new Set(), k = 0;
      for (var i = 0; i < recs.length; i++) {
        if (recs[i].type === 'attributes') continue; var t = recs[i].target, e = t.nodeType === 1 ? t : t.parentElement; if (!e || !e.isConnected || e.closest('svg,script,style,textarea,code,pre')) continue;
        var w = doc.createTreeWalker(t, NodeFilter.SHOW_TEXT), n = t.nodeType === 3 ? t : w.nextNode();
        while (n) { if (++k > 300) { later(300); return; } if (n.nodeValue.length > 2 && n.nodeValue.trim()) { fixText(n); var el = n.parentElement; while (el && el !== doc.body && getComputedStyle(el).display.indexOf('inline') === 0) el = el.parentElement; if (el && !seen.has(el)) { seen.add(el); check(el); } } n = t.nodeType === 3 ? null : w.nextNode(); }
      }
    }).observe(root(), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    addEventListener('resize', function () { later(250); });
    addEventListener('load', function () { later(300); });
    doc.addEventListener('click', function () { later(450); }, true);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { memo = new WeakMap(); later(100); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
/* /fmtjust */
