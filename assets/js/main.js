(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = window.fx || null; /* efeitos.js; o site funciona sem ele */

  /* Menu no celular */
  const burger = $('.burger'), nav = $('#menu');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Fechar' : 'Menu'; };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  /* Equipe de agentes da abertura */
  const team = $('#equipe');
  const answers = {
    ia: ['Projetos', 'Experiência', 'Dois assistentes que respondem sobre Power BI, um conector MCP, uma fábrica de filtros com vários agentes e um tutor de exatas.', '#projetos', 'Ver os projetos de IA'],
    dados: ['Painéis', 'Pipelines', 'Sim. Modelos semânticos, DAX, RLS e painéis de metas, com pipelines em PySpark no Microsoft Fabric por trás.', '#automacao', 'Ver o trabalho com dados'],
    orq: ['Construtores', 'Revisão', 'Sim. Na fábrica de filtros, o orquestrador distribui o trabalho e um agente coordenador revisa cada entrega.', '#fabrica', 'Ver a fábrica de filtros']
  };
  let current = 'ia', announce = false;
  const answer = () => {
    const [, , text, href, label] = answers[current];
    if (fx) { fx.responder(team, text, href, label, announce); return; }
    $('[data-answer]', team).textContent = text;
    const link = $('[data-link]', team); link.href = href; link.textContent = label;
  };

  /* Cenas: tocam uma vez quando entram na tela */
  const play = s => {
    s.classList.remove('play'); void s.offsetWidth; s.classList.add('play');
    if (s === team) answer(); else if (fx) fx.cena(s);
  };
  const scenes = $$('.scene');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); }
    }), { threshold: .25 });
    scenes.forEach(s => seen.observe(s));
  } else scenes.forEach(play);
  $$('.again').forEach(b => b.addEventListener('click', () => play(b.closest('.scene'))));

  $$('.chip', team).forEach(c => c.addEventListener('click', () => {
    $$('.chip', team).forEach(x => x.setAttribute('aria-pressed', x === c));
    current = c.dataset.q; announce = true;
    const [a, b] = answers[current];
    $('[data-a]', team).textContent = a; $('[data-b]', team).textContent = b;
    play(team);
  }));

  /* Filme da fábrica: toca só quando visível, com pausa manual */
  const film = $('#filme'), fb = $('#filme-btn');
  let held = calm.matches || !!(fx && fx.parado()), seen = false;
  const sync = () => { fb.textContent = film.paused ? 'Reproduzir' : 'Pausar'; };
  film.addEventListener('play', sync); film.addEventListener('pause', sync);
  fb.addEventListener('click', () => { if (film.paused) { held = false; film.play().catch(sync); } else { held = true; film.pause(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !held) film.play().catch(sync); else if (!seen) film.pause();
  }, { threshold: .35 }).observe(film);
  document.addEventListener('fx:movimento', e => {
    held = e.detail.parado;
    if (held) film.pause(); else if (seen) film.play().catch(sync);
  });
  if (matchMedia('(max-width:760px)').matches) { film.poster = 'assets/video/fabrica-vertical.jpg'; film.width = 1080; film.height = 1350; }

  /* Exercício do tutor */
  const tips = {
    a: ['no', 'Quase lá', 'O primeiro termo está certo. No segundo, a derivada de 3x é uma constante.'],
    b: ['ok', 'Correto', 'Isso mesmo. O expoente desce multiplicando: 3 · 2x² = 6x², e 3x vira 3.'],
    c: ['no', 'Ainda não', 'Revise a regra da potência em 2x³: o expoente 3 multiplica o coeficiente 2.']
  };
  const opts = $$('.opt'), out = $('#quiz-r');
  opts.forEach(o => o.addEventListener('click', () => {
    opts.forEach(x => { delete x.dataset.state; x.lastElementChild.textContent = ''; });
    const [state, tag, text] = tips[o.dataset.v];
    o.dataset.state = state; o.lastElementChild.textContent = tag; out.textContent = text;
    if (fx) { if (state === 'ok') fx.faisca(o); else fx.tremer(o); }
  }));

  /* Terminal */
  const body = $('.shell-body'), input = $('#cmd');
  const say = (text, cls) => {
    const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls;
    body.append(p); body.scrollTop = body.scrollHeight;
    if (fx && cls !== 'you') fx.digitar(p, 9).then(() => { body.scrollTop = body.scrollHeight; });
  };
  const go = id => { $(id).scrollIntoView(); return 'Abrindo...'; };
  const cmds = {
    help: () => 'Comandos: about, skills, projetos, tutor, fabrica, contact, sudo hire-me, sudo hack, reset, clear, reboot',
    about: () => 'Francisco Anderson, Dados & BI. Do pipeline ao assistente de IA.',
    skills: () => 'Power BI, DAX, Microsoft Fabric, PySpark, SQL, Python, MCP, agentes de IA, Godot',
    projetos: () => go('#projetos'), tutor: () => go('#tutor'), fabrica: () => go('#fabrica'),
    contact: () => { location.href = 'mailto:andersondiasss018@gmail.com'; return 'Abrindo o e-mail: andersondiasss018@gmail.com'; },
    'sudo hire-me': () => 'Acesso concedido. O WhatsApp está logo ao lado.',
    'sudo hack': () => { if (fx) fx.alerta(true); else document.documentElement.classList.add('alerta'); return 'Acesso negado. Essa tentativa foi registrada. Digite reset para restaurar.'; },
    reset: () => { if (fx) fx.alerta(false); else document.documentElement.classList.remove('alerta'); return 'Sistema restaurado com sucesso.'; },
    clear: () => { body.replaceChildren(); return ''; },
    reboot: () => {
      const done = () => { body.replaceChildren(); say('Sistema reiniciado com sucesso.'); };
      if (fx) fx.flash(done); else done();
      return '';
    }
  };
  const past = []; let at = 0;
  $('#terminal form').addEventListener('submit', e => {
    e.preventDefault();
    const c = input.value.trim().toLowerCase(); input.value = '';
    if (!c) return;
    past.push(c); at = past.length;
    say('$ ' + c, 'you');
    const r = Object.hasOwn(cmds, c) ? cmds[c]() : `Comando não encontrado: ${c}. Digite help.`;
    if (r) say(r);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && at > 0) { e.preventDefault(); input.value = past[--at]; }
    if (e.key === 'ArrowDown' && at < past.length) { e.preventDefault(); input.value = past[++at] || ''; }
  });
})();
