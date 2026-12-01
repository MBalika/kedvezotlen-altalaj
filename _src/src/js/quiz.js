import { $, $$, h } from './util.js';
import { QUIZ, DETECTIVE, TF } from './data.js';

export function quizzes() { $$('.quiz[data-quiz]').forEach(buildQuiz); }
function buildQuiz(box) {
  const qs = QUIZ[box.dataset.quiz]; if (!qs) return;
  box.innerHTML = '';
  let right = 0, done = 0;
  const score = h('div', { class: 'quiz-score' });
  qs.forEach(([q, opts, ans, exp], i) => {
    const exEl = h('p', { class: 'q-exp' });
    const optBox = h('div', { class: 'q-opts' });
    const card = h('div', { class: 'q' }, h('div', { class: 'q-head' }, h('span', { class: 'n' }, String(i + 1).padStart(2, '0')), h('p', {}, q)), optBox, exEl);
    const btns = opts.map((o, k) => { const b = h('button', { type: 'button' }, o); b.addEventListener('click', () => {
      if (card.dataset.done) return; card.dataset.done = '1'; done++;
      btns.forEach(x => x.disabled = true);
      if (k === ans) { b.classList.add('right'); right++; } else { b.classList.add('wrong'); btns[ans].classList.add('right'); }
      exEl.innerHTML = ''; exEl.append(h('b', {}, k === ans ? 'Helyes. ' : 'Nem egészen. '), exp); upd();
    }); optBox.append(b); return b; });
    box.append(card);
  });
  const reset = h('button', { class: 'btn small', type: 'button' }, 'Újrakezdés');
  reset.addEventListener('click', () => buildQuiz(box));
  function upd() { score.innerHTML = ''; score.append(h('span', {}, `${right} / ${qs.length} helyes${done === qs.length && right === qs.length ? ' · Hibátlan!' : ''}`), h('div', { class: 'bar' }, h('i', { style: `width:${right / qs.length * 100}%` })), ...(done === qs.length ? [reset] : [])); }
  upd(); box.append(score);
}

export function detective() {
  const box = $('#detGame'); if (!box) return;
  const names = ['Térfogatváltozó agyag', 'Roskadékony talaj', 'Feltöltés', 'Szerves talaj'];
  let right = 0;
  DETECTIVE.forEach(([t, ans, exp], i) => {
    const fb = h('p', { class: 'small muted' });
    const opts = h('div', { class: 'det-opts' });
    const card = h('div', { class: 'det-card' }, h('p', {}, h('b', { class: 'mono', style: 'color:var(--muted);margin-right:8px' }, '#' + (i + 1)), t), opts, fb);
    const bs = names.map((n, k) => { const b = h('button', { type: 'button' }, n); b.addEventListener('click', () => {
      if (card.dataset.done) return; card.dataset.done = '1';
      if (k === ans) { b.classList.add('right'); right++; } else { b.classList.add('wrong'); bs[ans].classList.add('right'); }
      fb.textContent = exp; score();
    }); opts.append(b); return b; });
    box.append(card);
  });
  function score() { const el = $('#detScore'); el.innerHTML = ''; el.append(h('span', {}, `${right} / ${DETECTIVE.length} eset megoldva`), h('div', { class: 'bar' }, h('i', { style: `width:${right / DETECTIVE.length * 100}%` }))); }
  score();
}

export function trueFalse() {
  const box = $('#tfGame'); if (!box) return;
  // negyven állítás egy listában, a fejezetek sorrendjében; ragadós eredménysáv (megválaszolva, helyes, Újrakezdés)
  let done, ok;
  const score = h('span', { class: 'tf-score' });
  const bar = h('i', {});
  const reset = h('button', { class: 'btn small', type: 'button' }, 'Újrakezdés');
  const head = h('div', { class: 'tf-bar' }, h('div', { class: 'tf-sc' }, score, h('div', { class: 'bar' }, bar)), reset);
  const grid = h('div', { class: 'tf-grid' });
  box.innerHTML = ''; box.append(head, grid);
  const upd = () => {
    const pct = done ? Math.round(ok / done * 100) : 0;
    score.innerHTML = `<b>${ok}</b> helyes a megválaszolt <b>${done}</b>-ből (összesen ${TF.length})` + (done === TF.length ? ` · ${pct >= 90 ? 'kiváló!' : pct >= 70 ? 'jó eredmény.' : 'érdemes átnézni a fejezeteket.'}` : '');
    bar.style.width = (done / TF.length * 100) + '%';
  };
  const build = () => {
    done = 0; ok = 0; grid.innerHTML = '';
    TF.forEach(([stmt, val, exp], i) => {
      const fb = h('p', { class: 'tf-x' });
      const bt = h('button', { type: 'button', class: 't' }, 'Igaz'), bf = h('button', { type: 'button', class: 'f' }, 'Hamis');
      const card = h('div', { class: 'tf-item' }, h('p', { class: 'tf-s' }, h('span', { class: 'n mono' }, String(i + 1).padStart(2, '0')), stmt), h('div', { class: 'tf-btns' }, bt, bf), fb);
      const answer = (v) => {
        if (card.dataset.done) return; card.dataset.done = '1'; done++; const right = v === val; if (right) ok++;
        card.classList.add(right ? 'ok' : 'no'); (val ? bt : bf).classList.add('right'); if (!right) (v ? bt : bf).classList.add('wrong'); bt.disabled = bf.disabled = true;
        fb.innerHTML = ''; fb.append(h('b', {}, (right ? 'Helyes. ' : 'Nem egészen. ') + (val ? 'Igaz. ' : 'Hamis. ')), exp); upd();
      };
      bt.addEventListener('click', () => answer(true)); bf.addEventListener('click', () => answer(false));
      grid.append(card);
    });
    upd();
  };
  reset.addEventListener('click', build);
  build();
}
