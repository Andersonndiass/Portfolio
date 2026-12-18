(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = window.fx || null; /* efeitos.js; o site funciona sem ele */
  const EN = /^en/i.test(document.documentElement.lang);
  /* Endereços do site a partir deste arquivo, para funcionar em qualquer pasta */
  const RAIZ = new URL('../../', document.currentScript ? document.currentScript.src : location.href);
  const url = p => new URL(p, RAIZ).href;
  const CASE = s => url((EN ? 'projects/' : 'pt/projetos/') + s + '.html');
  const PAG = { projetos: url(EN ? 'projects.html' : 'pt/projetos.html'), exp: url(EN ? 'experience.html' : 'pt/experiencia.html') };

  /* As seções têm nomes diferentes em cada idioma */
  const PT_EN = { inicio: 'home', conteudo: 'content', experiencia: 'experience', sobre: 'about', contato: 'contact', estagio: 'internship', pessoais: 'personal', automacao: 'automation', fabrica: 'factory', 'jogos-e-apps': 'games-and-apps',
    'visao-geral': 'overview', 'como-funciona': 'how-it-works', decisoes: 'decisions', 'ao-vivo': 'live', galeria: 'gallery', proximo: 'next', todos: 'all', outros: 'other',
    resultados: 'results', fases: 'phases', cargos: 'roles', competencias: 'skills', formacao: 'education', trabalhos: 'work' };
  const EN_PT = Object.fromEntries(Object.entries(PT_EN).map(([p, e]) => [e, p]));
  const traduzir = (id, paraEN) => (paraEN ? PT_EN[id] : EN_PT[id]) || id;

  const T = EN ? {
    aba: 'projects.html', exp: 'experience', fab: 'factory', menu: 'Menu', fechar: 'Close', tocar: 'Play', pausar: 'Pause', abrindo: 'Opening...',
    respostas: {
      ia: ['Projects', 'Experience', 'Two assistants that answer questions about Power BI, an MCP connector, a filter factory run by several agents, and a STEM tutor.', url('projects.html') + '#ai', 'See the AI projects'],
      dados: ['Dashboards', 'Pipelines', 'Yes. Semantic models, DAX, RLS and goal dashboards, backed by PySpark pipelines in Microsoft Fabric.', CASE('data-automation'), 'See the data work'],
      orq: ['Builders', 'Review', 'Yes. In the filter factory, the orchestrator hands out the work and a coordinator agent reviews every delivery.', CASE('filter-factory'), 'See the filter factory']
    },
    dicas: {
      a: ['no', 'Almost', 'The first term is right. In the second one, the derivative of 3x is a constant.'],
      b: ['ok', 'Correct', 'That\u2019s it. The exponent comes down and multiplies: 3 · 2x² = 6x², and 3x becomes 3.'],
      c: ['no', 'Not yet', 'Review the power rule on 2x³: the exponent 3 multiplies the coefficient 2.']
    },
    term: {
      help: 'Commands: about, skills, projects, experience, tutor, factory, contact, sudo hire-me, sudo hack, reset, clear, reboot',
      about: 'Francisco Anderson, Data & BI. From the pipeline to the AI assistant.',
      skills: 'Power BI, DAX, Microsoft Fabric, PySpark, SQL, Python, MCP, AI agents, Godot',
      email: 'Opening your e-mail: andersondiasss018@gmail.com',
      hire: 'Access granted. WhatsApp is right next to this terminal.',
      hack: 'Access denied. This attempt has been logged. Type reset to restore.',
      reset: 'System restored successfully.',
      reboot: 'System rebooted successfully.',
      nao: c => `Command not found: ${c}. Type help.`
    }
  } : {
    aba: 'projetos.html', exp: 'experiencia', fab: 'fabrica', menu: 'Menu', fechar: 'Fechar', tocar: 'Reproduzir', pausar: 'Pausar', abrindo: 'Abrindo...',
    respostas: {
      ia: ['Projetos', 'Experiência', 'Dois assistentes que respondem sobre Power BI, um conector MCP, uma fábrica de filtros com vários agentes e um tutor de exatas.', url('pt/projetos.html') + '#ia', 'Ver os projetos de IA'],
      dados: ['Painéis', 'Pipelines', 'Sim. Modelos semânticos, DAX, RLS e painéis de metas, com pipelines em PySpark no Microsoft Fabric por trás.', CASE('data-automation'), 'Ver o trabalho com dados'],
      orq: ['Construtores', 'Revisão', 'Sim. Na fábrica de filtros, o orquestrador distribui o trabalho e um agente coordenador revisa cada entrega.', CASE('filter-factory'), 'Ver a fábrica de filtros']
    },
    dicas: {
      a: ['no', 'Quase lá', 'O primeiro termo está certo. No segundo, a derivada de 3x é uma constante.'],
      b: ['ok', 'Correto', 'Isso mesmo. O expoente desce multiplicando: 3 · 2x² = 6x², e 3x vira 3.'],
      c: ['no', 'Ainda não', 'Revise a regra da potência em 2x³: o expoente 3 multiplica o coeficiente 2.']
    },
    term: {
      help: 'Comandos: about, skills, projetos, experiencia, tutor, fabrica, contact, sudo hire-me, sudo hack, reset, clear, reboot',
      about: 'Francisco Anderson, Dados & BI. Do pipeline ao assistente de IA.',
      skills: 'Power BI, DAX, Microsoft Fabric, PySpark, SQL, Python, MCP, agentes de IA, Godot',
      email: 'Abrindo o e-mail: andersondiasss018@gmail.com',
      hire: 'Acesso concedido. O WhatsApp está logo ao lado.',
      hack: 'Acesso negado. Essa tentativa foi registrada. Digite reset para restaurar.',
      reset: 'Sistema restaurado com sucesso.',
      reboot: 'Sistema reiniciado com sucesso.',
      nao: c => `Comando não encontrado: ${c}. Digite help.`
    }
  };

  /* Links antigos (#projetos, #fabrica...) e seções com o nome da outra língua */
  const CASOS = { whatsapp: 'whatsapp-assistant', 'power-bi': 'power-bi-chat', mcp: 'power-bi-mcp', automacao: 'data-automation', automation: 'data-automation', fabrica: 'filter-factory', factory: 'filter-factory', tutor: 'stem-tutor' };
  const NA_ABA = ['projetos', 'projects', 'jogos-e-apps', 'games-and-apps', 'estagio', 'internship', 'pessoais', 'personal'];
  const FILTRO = ['jogos-e-apps', 'games-and-apps', 'estagio', 'internship', 'pessoais', 'personal', 'ia', 'ai'];
  const antigo = decodeURIComponent(location.hash.slice(1));
  if (antigo && !document.getElementById(antigo) && !(document.getElementById('grid') && FILTRO.includes(antigo))) {
    const id = traduzir(antigo, EN);
    if (document.getElementById(id)) location.replace('#' + id);
    else if (CASOS[antigo]) { location.replace(CASE(CASOS[antigo])); return; }
    else if (NA_ABA.includes(antigo)) { location.replace(PAG.projetos + (/^(projetos|projects)$/.test(antigo) ? '' : '#' + antigo)); return; }
  }

  /* Seletor de idioma: abre a mesma seção na outra língua */
  const secaoAtual = () => {
    if (location.hash) return decodeURIComponent(location.hash.slice(1));
    let atual = '';
    for (const el of $$('main section[id], main .work[id], footer[id]')) if (el.getBoundingClientRect().top < innerHeight * .4) atual = el.id;
    return atual;
  };
  $$('.lang a[hreflang]').forEach(a => a.addEventListener('click', () => {
    const id = secaoAtual(), base = a.getAttribute('href').split('#')[0];
    if (id && !/^(inicio|home)$/.test(id)) a.setAttribute('href', base + '#' + traduzir(id, /^en/i.test(a.hreflang)));
  }));

  /* Menu no celular */
  const burger = $('.burger'), nav = $('#menu');
  if (burger && nav) {
    const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? T.fechar : T.menu; };
    burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  }

  /* Equipe de agentes da abertura */
  const team = $('#equipe');
  let current = 'ia', announce = false;
  const answer = () => {
    const [, , text, href, label] = T.respostas[current];
    if (fx) { fx.responder(team, text, href, label, announce); return; }
    $('[data-answer]', team).textContent = text;
    const link = $('[data-link]', team); link.href = href; link.textContent = label;
  };

  /* Cenas: tocam uma vez quando entram na tela */
  const play = s => {
    s.classList.remove('play'); void s.offsetWidth; s.classList.add('play');
    if (team && s === team) answer(); else if (fx) fx.cena(s);
  };
  const scenes = $$('.scene');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); }
    }), { threshold: .25 });
    scenes.forEach(s => seen.observe(s));
  } else scenes.forEach(play);
  $$('.again').forEach(b => b.addEventListener('click', () => play(b.closest('.scene'))));

  if (team) $$('.chip', team).forEach(c => c.addEventListener('click', () => {
    $$('.chip', team).forEach(x => x.setAttribute('aria-pressed', x === c));
    current = c.dataset.q; announce = true;
    const [a, b] = T.respostas[current];
    $('[data-a]', team).textContent = a; $('[data-b]', team).textContent = b;
    play(team);
  }));

  /* Filme da fábrica: toca só quando visível, com pausa manual */
  const film = $('#filme'), fb = $('#filme-btn');
  if (film && fb) {
    let held = calm.matches, seen = false;
    const sync = () => { fb.textContent = film.paused ? T.tocar : T.pausar; };
    film.addEventListener('play', sync); film.addEventListener('pause', sync);
    fb.addEventListener('click', () => { if (film.paused) { held = false; film.play().catch(sync); } else { held = true; film.pause(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !held) film.play().catch(sync); else if (!seen) film.pause();
    }, { threshold: .35 }).observe(film);
    if (matchMedia('(max-width:760px)').matches && film.dataset.posterV) { film.poster = film.dataset.posterV; film.width = 1080; film.height = 1350; }
  }

  /* Exercício do tutor */
  const opts = $$('.opt'), out = $('#quiz-r');
  opts.forEach(o => o.addEventListener('click', () => {
    opts.forEach(x => { delete x.dataset.state; x.lastElementChild.textContent = ''; });
    const [state, tag, text] = T.dicas[o.dataset.v];
    o.dataset.state = state; o.lastElementChild.textContent = tag; out.textContent = text;
    if (fx) { if (state === 'ok') fx.faisca(o); else fx.tremer(o); }
  }));

  /* Terminal */
  const body = $('.shell-body'), input = $('#cmd');
  if (!body || !input) return;
  const say = (text, cls) => {
    const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls;
    body.append(p); body.scrollTop = body.scrollHeight;
    if (fx && cls !== 'you') fx.digitar(p, 9).then(() => { body.scrollTop = body.scrollHeight; });
  };
  const go = alvo => { const el = alvo.startsWith('#') && $(alvo); if (el) el.scrollIntoView(); else location.href = alvo; return T.abrindo; };
  const projetos = () => go(PAG.projetos), experiencia = () => go(PAG.exp), fabrica = () => go(CASE('filter-factory'));
  const cmds = {
    help: () => T.term.help,
    about: () => T.term.about,
    skills: () => T.term.skills,
    projects: projetos, projetos,
    experience: experiencia, experiencia, 'experiência': experiencia,
    tutor: () => go(CASE('stem-tutor')),
    factory: fabrica, fabrica, 'fábrica': fabrica,
    contact: () => { location.href = 'mailto:andersondiasss018@gmail.com'; return T.term.email; },
    'sudo hire-me': () => T.term.hire,
    'sudo hack': () => { if (fx) fx.alerta(true); else document.documentElement.classList.add('alerta'); return T.term.hack; },
    reset: () => { if (fx) fx.alerta(false); else document.documentElement.classList.remove('alerta'); return T.term.reset; },
    clear: () => { body.replaceChildren(); return ''; },
    reboot: () => {
      const done = () => { body.replaceChildren(); say(T.term.reboot); };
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
    const r = Object.hasOwn(cmds, c) ? cmds[c]() : T.term.nao(c);
    if (r) say(r);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && at > 0) { e.preventDefault(); input.value = past[--at]; }
    if (e.key === 'ArrowDown' && at < past.length) { e.preventDefault(); input.value = past[++at] || ''; }
  });
})();
