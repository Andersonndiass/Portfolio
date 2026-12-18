/* Páginas separadas: filtro de projetos, capítulos da experiência e inventário de skills.
   Sem JavaScript, tudo aparece em lista. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EN = /^en/i.test(document.documentElement.lang);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sem = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* ---------------------------------------------------------------- aba Projetos */
  const grid = $('#grid');
  if (grid) {
    const cards = $$('.pcard', grid), chips = $$('.filtros .fchip'), q = $('.busca input'), cont = $('.contagem'), vazio = $('.vazio');
    const texto = new Map(cards.map(c => [c, sem(c.textContent + ' ' + c.dataset.tags)]));
    let f = 'all';
    const conta = n => EN ? `${n} project${n === 1 ? '' : 's'}` : `${n} projeto${n === 1 ? '' : 's'}`;
    const aplica = () => {
      const busca = sem(q.value.trim());
      let n = 0;
      for (const c of cards) {
        const ok = (f === 'all' || c.dataset.tags.split(' ').includes(f)) && (!busca || texto.get(c).includes(busca));
        c.hidden = !ok; if (ok) n++;
      }
      cont.textContent = conta(n);
      vazio.hidden = n > 0;
      chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
    };
    chips.forEach(b => b.addEventListener('click', () => { f = b.dataset.f; aplica(); }));
    q.addEventListener('input', aplica);
    $('button', vazio).addEventListener('click', () => { f = 'all'; q.value = ''; aplica(); q.focus(); });
    /* Links antigos do tipo projects.html#internship abrem com o filtro ligado */
    const H = { internship: 'internship', estagio: 'internship', personal: 'personal', pessoais: 'personal', 'games-and-apps': 'games', 'jogos-e-apps': 'games', ai: 'ai', ia: 'ai' };
    const h = H[decodeURIComponent(location.hash.slice(1))];
    if (h) { f = h; aplica(); }
  }

  /* ---------------------------------------------------------------- ilustrações dos capítulos */
  const COR = { mint: '#72e9ce', peri: '#9cb2ff', blue: '#5a72ff', ouro: '#ffd28a', fog: '#f1f6ff', linha: '#34435a' };
  const ARTE = {
    /* Jogos: um mapa de fases com um jogador percorrendo o caminho */
    jogos(c, w, h, t) {
      const pts = [[.14, .72], [.3, .42], [.48, .64], [.64, .3], [.82, .52]].map(([x, y]) => [x * w, y * h]);
      c.strokeStyle = COR.linha; c.lineWidth = 2; c.setLineDash([5, 7]);
      c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      const k = (t / 1600) % (pts.length - 1), i = Math.floor(k), f = k - i;
      const px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      pts.forEach(([x, y], j) => {
        const feito = j <= i;
        c.fillStyle = feito ? '#1d3a3a' : '#1a2540'; c.strokeStyle = feito ? COR.mint : COR.linha; c.lineWidth = 2;
        c.beginPath(); c.roundRect(x - 20, y - 20, 40, 40, 10); c.fill(); c.stroke();
        c.fillStyle = feito ? COR.mint : '#7f90ad'; c.font = '600 13px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(j + 1).padStart(2, '0'), x, y);
      });
      [[.3, .42], [.82, .52]].forEach(([x, y]) => { c.fillStyle = COR.ouro; c.font = '16px system-ui'; c.fillText('★', x * w, y * h - 34); });
      c.shadowColor = COR.mint; c.shadowBlur = 18; c.fillStyle = '#fff';
      c.beginPath(); c.arc(px, py - 30, 6, 0, 7); c.fill(); c.shadowBlur = 0;
    },
    /* Dados e BI: Bronze, Silver e Gold com dados correndo até um gráfico */
    pipeline(c, w, h, t) {
      const camadas = [['Bronze', '#c98a56'], ['Silver', '#b9c4d6'], ['Gold', '#ffd28a']];
      const y = h * .42, x0 = w * .1, x1 = w * .9, passo = (x1 - x0) / 3;
      c.strokeStyle = COR.linha; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let i = 0; i < 14; i++) {
        const p = ((t / 2600) + i / 14) % 1, x = x0 + (x1 - x0) * p;
        const cor = p < 1 / 3 ? camadas[0][1] : p < 2 / 3 ? camadas[1][1] : camadas[2][1];
        c.fillStyle = cor; c.globalAlpha = .9; c.fillRect(x - 3, y - 3 + Math.sin(i * 3 + t / 300) * 2, 6, 6);
      }
      c.globalAlpha = 1;
      camadas.forEach(([nome, cor], i) => {
        const cx = x0 + passo * (i + .5);
        c.fillStyle = '#131c2e'; c.strokeStyle = cor; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(cx - 44, y - 22, 88, 44, 10); c.fill(); c.stroke();
        c.fillStyle = cor; c.font = '600 13px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nome, cx, y);
      });
      const base = h * .88, bw = w * .05, alt = [.3, .5, .42, .66, .58, .8];
      alt.forEach((a, i) => {
        const cresce = calm ? 1 : Math.min(1, Math.max(0, (t / 900) - i * .15));
        const bh = h * .26 * a * cresce, x = w * .5 - (alt.length * bw * 1.6) / 2 + i * bw * 1.6;
        c.fillStyle = i === alt.length - 1 ? COR.mint : COR.peri; c.globalAlpha = i === alt.length - 1 ? 1 : .55;
        c.beginPath(); c.roundRect(x, base - bh, bw, bh, 3); c.fill();
      });
      c.globalAlpha = 1;
    },
    /* IA: grafo de agentes com pulsos, como o console da abertura */
    agentes(c, w, h, t) {
      const nos = [[.5, .2, 'LLM'], [.2, .55, 'DAX'], [.8, .55, 'MCP'], [.35, .86, 'RLS'], [.65, .86, '✓']].map(([x, y, s]) => [x * w, y * h, s]);
      const arestas = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [1, 2]];
      c.lineWidth = 2;
      arestas.forEach(([a, b], i) => {
        const [ax, ay] = nos[a], [bx, by] = nos[b];
        c.strokeStyle = COR.linha; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
        const p = ((t / 1400) + i * .19) % 1;
        c.fillStyle = COR.mint; c.shadowColor = COR.mint; c.shadowBlur = 12;
        c.beginPath(); c.arc(ax + (bx - ax) * p, ay + (by - ay) * p, 3.2, 0, 7); c.fill(); c.shadowBlur = 0;
      });
      nos.forEach(([x, y, s], i) => {
        const brilho = .5 + .5 * Math.sin(t / 500 + i);
        c.fillStyle = '#1a2645'; c.strokeStyle = i === 4 ? COR.mint : `rgba(156,178,255,${.5 + brilho * .5})`; c.lineWidth = 2;
        c.beginPath(); c.roundRect(x - 26, y - 20, 52, 40, 12); c.fill(); c.stroke();
        c.fillStyle = i === 4 ? COR.mint : COR.fog; c.font = '600 13px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
      });
    },
    /* Produtos: linha de produção com cartões passando por revisão e um gráfico subindo */
    produtos(c, w, h, t) {
      const y = h * .38, etapas = EN ? ['queue', 'build', 'review', 'ready'] : ['fila', 'construção', 'revisão', 'pronto'], x0 = w * .1, x1 = w * .9;
      etapas.forEach((e, i) => {
        const x = x0 + (x1 - x0) * i / 3;
        c.fillStyle = '#7f90ad'; c.font = '500 12px ui-monospace,monospace'; c.textAlign = 'center'; c.fillText(e, x, y - 34);
        c.strokeStyle = COR.linha; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 5, 0, 7); c.stroke();
      });
      for (let i = 0; i < 4; i++) {
        const p = ((t / 3200) + i / 4) % 1, x = x0 + (x1 - x0) * p;
        const pronto = p > .82;
        c.fillStyle = pronto ? '#1d3a3a' : '#1a2645'; c.strokeStyle = pronto ? COR.mint : COR.peri; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(x - 16, y - 12, 32, 24, 6); c.fill(); c.stroke();
      }
      const pts = [.2, .28, .26, .4, .46, .44, .6, .72], base = h * .9, alto = h * .32;
      const xy = pts.map((v, i) => [w * .14 + i * (w * .72 / (pts.length - 1)), base - v * alto]);
      c.strokeStyle = COR.linha; c.lineWidth = 1; c.beginPath(); c.moveTo(w * .14, base); c.lineTo(w * .86, base); c.stroke();
      const area = c.createLinearGradient(0, base - alto, 0, base); area.addColorStop(0, '#72e9ce33'); area.addColorStop(1, '#72e9ce00');
      c.fillStyle = area; c.beginPath(); c.moveTo(xy[0][0], base); xy.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(xy[xy.length - 1][0], base); c.fill();
      c.strokeStyle = '#72e9ce55'; c.lineWidth = 2; c.beginPath(); xy.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      const n = calm ? xy.length : 1 + Math.floor((t / 450) % (xy.length + 3));
      c.strokeStyle = COR.mint; c.lineWidth = 2.5; c.beginPath(); xy.slice(0, n).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      const [lx, ly] = xy[Math.min(n, xy.length) - 1]; c.fillStyle = '#fff'; c.shadowColor = COR.mint; c.shadowBlur = 14; c.beginPath(); c.arc(lx, ly, 4.5, 0, 7); c.fill(); c.shadowBlur = 0;
    }
  };
  const telas = $$('.cap-art canvas');
  const vivas = new Set();
  const desenha = (cv, t) => {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
    ARTE[cv.dataset.art] && ARTE[cv.dataset.art](c, r.width, r.height, t);
  };
  if (telas.length && CanvasRenderingContext2D.prototype.roundRect) {
    const t0 = performance.now();
    if (calm) { const tudo = () => telas.forEach(cv => desenha(cv, 6000)); tudo(); addEventListener('resize', tudo); }
    else {
      const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vivas.add(e.target) : vivas.delete(e.target))) : null;
      telas.forEach(cv => io ? io.observe(cv) : vivas.add(cv));
      const loop = now => { if (!document.hidden) vivas.forEach(cv => desenha(cv, now - t0)); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  /* ---------------------------------------------------------------- capítulos */
  const caps = $('[data-caps]');
  if (caps) {
    const bar = $('.caps-bar', caps), tabs = $$('.cap-tab', caps), arts = $$('.cap', caps);
    const prev = $('.caps-prev', caps), next = $('.caps-next', caps), cont = $('.caps-count', caps);
    const lista = $('.cap-tabs', caps);
    bar.hidden = false;
    lista.setAttribute('role', 'tablist');
    tabs.forEach((b, i) => { b.setAttribute('role', 'tab'); arts[i].setAttribute('role', 'tabpanel'); arts[i].setAttribute('aria-labelledby', b.id); });
    let atual = 0;
    const vai = (i, foco) => {
      atual = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === atual); b.tabIndex = j === atual ? 0 : -1; });
      arts.forEach((a, j) => { a.hidden = j !== atual; a.classList.toggle('entra', j === atual); });
      prev.disabled = atual === 0; next.disabled = atual === tabs.length - 1;
      cont.textContent = `${String(atual + 1).padStart(2, '0')} / ${String(tabs.length).padStart(2, '0')}`;
      tabs[atual].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
      if (foco) tabs[atual].focus({ preventScroll: true });
      if (calm) $$('canvas', arts[atual]).forEach(cv => desenha(cv, 6000));
    };
    tabs.forEach((b, i) => b.addEventListener('click', () => vai(i)));
    lista.addEventListener('keydown', e => {
      const m = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 }[e.key];
      if (m === undefined) return; e.preventDefault();
      vai(Math.abs(m) === 99 ? (m < 0 ? 0 : tabs.length - 1) : atual + m, true);
    });
    prev.addEventListener('click', () => vai(atual - 1));
    next.addEventListener('click', () => vai(atual + 1));
    vai(0);
  }

  /* ---------------------------------------------------------------- inventário */
  const inv = $('[data-inv]');
  if (inv) {
    const info = $('.inv-info', inv), slots = $$('.slot', inv), cats = $('.inv-cats', inv), chips = $$('.fchip', cats);
    info.hidden = false; cats.hidden = false;
    let fixo = null;
    const escolhe = (s, rolar) => {
      fixo = s; slots.forEach(x => $('.slot-btn', x).setAttribute('aria-pressed', x === s)); mostra(s);
      if (rolar && matchMedia('(max-width:1020px)').matches) info.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    };
    const mostra = slot => {
      info.replaceChildren(...$('.slot-info', slot).cloneNode(true).childNodes);
      info.classList.remove('troca'); void info.offsetWidth; info.classList.add('troca');
    };
    slots.forEach(s => {
      const b = $('.slot-btn', s);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => escolhe(s, true));
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mostra(s); });
      b.addEventListener('focus', () => mostra(s));
    });
    $('.inv-grid', inv).addEventListener('pointerleave', () => { if (fixo) mostra(fixo); });
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.setAttribute('aria-pressed', x === c));
      slots.forEach(s => { s.hidden = c.dataset.c !== 'all' && s.dataset.cat !== c.dataset.c; });
    }));
    escolhe(slots[0], false);
  }
})();
