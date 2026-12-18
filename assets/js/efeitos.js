/* Efeitos especiais do portfólio
   Rede viva, orb 3D, pulsos entre os agentes, luz que segue o cursor, nome "hacker",
   digitação, números que contam, faíscas e o modo alerta do terminal.
   Tudo pausa fora da tela e descansa no estado final com movimento reduzido.
   O orb adapta o efeito orb-sphere do taste-skill (licença MIT, © 2026 Leonxlnx). */
(() => {
  'use strict';
  const doc = document, root = doc.documentElement;
  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = /^en/i.test(root.lang); /* textos e números no idioma da página */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  const later = (fn, ms) => setTimeout(fn, ms);

  /* Cores lidas do CSS: o modo alerta troca todas de uma vez */
  const rgb = v => { let h = String(v).trim().replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const cor = {};
  const lerCores = () => { const cs = getComputedStyle(root); for (const k of ['peri', 'mint', 'fog', 'blue']) cor[k] = rgb(cs.getPropertyValue('--' + k)); };
  lerCores();

  /* Um só laço de animação para tudo que se move. O botão do cabeçalho pausa o laço inteiro */
  const ativos = new Set(); let raf = 0, antes = 0, parado = false;
  try { parado = localStorage.getItem('fa.movimento') === 'parado'; } catch (e) { /* sem armazenamento: começa em movimento */ }
  if (parado && !calm) root.classList.add('parado');
  const quadro = t => {
    const dt = antes ? Math.min(64, t - antes) : 16; antes = t;
    ativos.forEach(f => f(t, dt));
    if (ativos.size && !parado) raf = requestAnimationFrame(quadro); else { raf = 0; antes = 0; }
  };
  const liga = f => {
    if (calm) return;
    ativos.add(f);
    if (parado) requestAnimationFrame(t => f(t, 16)); /* pausado: um quadro parado */
    else if (!raf) raf = requestAnimationFrame(quadro);
  };
  function movimento(ligar) {
    parado = !ligar;
    root.classList.toggle('parado', parado);
    try { if (parado) localStorage.setItem('fa.movimento', 'parado'); else localStorage.removeItem('fa.movimento'); } catch (e) { /* segue sem lembrar */ }
    if (parado) { cancelAnimationFrame(raf); raf = 0; antes = 0; }
    else if (ativos.size && !raf) raf = requestAnimationFrame(quadro);
    doc.dispatchEvent(new CustomEvent('fx:movimento', { detail: { parado } }));
  }
  const desliga = f => { ativos.delete(f); };
  const visivel = (el, dentro, fora, limiar = 0) => {
    if (!('IntersectionObserver' in window)) { dentro(); return; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) dentro(); else if (fora) fora(); }, { threshold: limiar }).observe(el);
  };
  const medindo = (el, fn) => { if ('ResizeObserver' in window) new ResizeObserver(() => fn()).observe(el); else { fn(); addEventListener('resize', fn); } };

  /* Brilho usado pelos pacotes e pulsos */
  const brilho = () => {
    const s = doc.createElement('canvas'); s.width = s.height = 64;
    const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, rgba(cor.mint, .95)); g.addColorStop(.45, rgba(cor.mint, .28)); g.addColorStop(1, rgba(cor.mint, 0));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s;
  };

  /* 1. Rede viva no fundo da abertura: acende onde o cursor passa */
  function rede() {
    const hero = $('.hero'), cv = hero && $('.rede', hero);
    const ctx = cv && cv.getContext('2d'); if (!ctx) return;
    const D = small ? 96 : 128, R = 200, NB = 6;
    const base = Array.from({ length: NB }, () => []), quente = Array.from({ length: NB }, () => []);
    let W = 0, H = 0, pts = [], pacotes = [], proximo = 0, luz = brilho(), cx = null, cy = null, mx = -1e4, my = -1e4;

    function desenhar(t, dt) {
      const s = dt / 1000;
      for (const p of pts) {
        p.x += p.vx * s; p.y += p.vy * s;
        if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
      }
      if (cx !== null) { const r = cv.getBoundingClientRect(); mx = cx - r.left; my = cy - r.top; } else mx = my = -1e4;
      const perto = mx > -1e3, D2 = D * D;
      ctx.clearRect(0, 0, W, H);
      base.forEach(b => { b.length = 0; }); quente.forEach(b => { b.length = 0; });
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 > D2) continue;
          const f = 1 - Math.sqrt(d2) / D;
          let m = 0;
          if (perto) { const ex = (a.x + b.x) / 2 - mx, ey = (a.y + b.y) / 2 - my; m = 1 - Math.sqrt(ex * ex + ey * ey) / R; }
          if (m > 0) quente[Math.min(NB - 1, (f * m * NB * 1.6) | 0)].push(a.x, a.y, b.x, b.y);
          else base[Math.min(NB - 1, (f * NB) | 0)].push(a.x, a.y, b.x, b.y);
        }
      }
      ctx.lineWidth = 1;
      const traco = (lista, c, amax) => lista.forEach((seg, k) => {
        if (!seg.length) return;
        ctx.strokeStyle = rgba(c, amax * (k + 1) / NB); ctx.beginPath();
        for (let q = 0; q < seg.length; q += 4) { ctx.moveTo(seg[q], seg[q + 1]); ctx.lineTo(seg[q + 2], seg[q + 3]); }
        ctx.stroke();
      });
      traco(base, cor.peri, .22); traco(quente, cor.mint, .8);
      if (perto) {
        ctx.strokeStyle = rgba(cor.mint, .3); ctx.beginPath();
        for (const p of pts) if (Math.hypot(p.x - mx, p.y - my) < 150) { ctx.moveTo(mx, my); ctx.lineTo(p.x, p.y); }
        ctx.stroke();
      }
      ctx.fillStyle = rgba(cor.peri, .55); ctx.beginPath();
      for (const p of pts) { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 6.283); }
      ctx.fill();
      if (perto) {
        ctx.fillStyle = rgba(cor.mint, .95); ctx.beginPath();
        for (const p of pts) { const d = Math.hypot(p.x - mx, p.y - my); if (d < R) { const r = p.r + 1.8 * (1 - d / R); ctx.moveTo(p.x + r, p.y); ctx.arc(p.x, p.y, r, 0, 6.283); } }
        ctx.fill();
      }
      if (calm || !pts.length) return;
      if (t > proximo && pacotes.length < (small ? 4 : 8)) {
        proximo = t + 380 + Math.random() * 520;
        const a = pts[(Math.random() * pts.length) | 0];
        let alvo = null, melhor = D2;
        for (const b of pts) { if (b === a) continue; const d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2; if (d2 < melhor && Math.random() < .55) { melhor = d2; alvo = b; } }
        if (alvo) pacotes.push({ a, b: alvo, t0: t, dur: 700 + Math.random() * 700 });
      }
      ctx.globalCompositeOperation = 'lighter';
      pacotes = pacotes.filter(k => {
        const u = (t - k.t0) / k.dur; if (u >= 1) return false;
        const x = k.a.x + (k.b.x - k.a.x) * u, y = k.a.y + (k.b.y - k.a.y) * u;
        ctx.globalAlpha = Math.sin(u * Math.PI); ctx.drawImage(luz, x - 9, y - 9, 18, 18); return true;
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    const medir = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = Math.max(24, Math.min(small ? 40 : 92, Math.round(W * H / 14000)));
      pts = Array.from({ length: n }, () => { const a = Math.random() * 6.283, v = 5 + Math.random() * 11; return { x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .9 + Math.random() * 1.2 }; });
      pacotes = [];
      if (calm || parado) desenhar(0, 0); /* parado: redesenha o quadro fixo no novo tamanho */
    };
    if (fine && !calm) {
      hero.addEventListener('pointermove', e => { cx = e.clientX; cy = e.clientY; }, { passive: true });
      hero.addEventListener('pointerleave', () => { cx = cy = null; });
    }
    medindo(hero, medir);
    visivel(hero, () => liga(desenhar), () => desliga(desenhar));
    doc.addEventListener('fx:tema', () => { luz = brilho(); if (calm || parado) desenhar(0, 0); });
  }

  /* 2. Pulsos de dados nos fios da equipe de agentes */
  function pulsos() {
    const g = $('#equipe .graph'), cv = g && $('.pulsos', g);
    const ctx = cv && cv.getContext('2d'); if (!ctx) return null;
    const nos = $$('.node i', g);
    const C = { a1: [15, 46, 33, 46, 30, 18, 50, 18], a2: [15, 46, 33, 46, 30, 74, 50, 74], b1: [50, 18, 70, 18, 67, 46, 85, 46], b2: [50, 74, 70, 74, 67, 46, 85, 46] };
    let W = 0, H = 0, fila = [], ocioso = performance.now() + 3600, ocupado = 0, luz = brilho();
    const ponto = (c, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [(a * c[0] + b * c[2] + d * c[4] + e * c[6]) * W / 100, (a * c[1] + b * c[3] + d * c[5] + e * c[7]) * H / 100]; };
    const suave = u => (u < .5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2);
    const acende = (i, forte = true) => { const n = nos[i]; if (!n) return; const c = forte ? 'hit' : 'hit2'; n.classList.add(c); later(() => n.classList.remove(c), forte ? 420 : 300); };
    const envia = (c, atraso, dur, forte, fim) => { fila.push({ c, t0: performance.now() + atraso, dur, forte, fim }); };
    function mensagem() {
      const ida = 620, pausa = 200, volta = 620;
      ocupado = performance.now() + ida + pausa + volta + 1200;
      acende(0);
      envia(C.a1, 0, ida, true, () => acende(1)); envia(C.a2, 0, ida, true, () => acende(2));
      envia(C.b1, ida + pausa, volta, true, () => acende(3)); envia(C.b2, ida + pausa, volta, true, null);
    }
    function desenhar(t) {
      ctx.clearRect(0, 0, W, H);
      if (t > ocupado && t > ocioso) {
        const cima = Math.random() < .5;
        envia(cima ? C.a1 : C.a2, 0, 950, false, () => acende(cima ? 1 : 2, false));
        envia(cima ? C.b1 : C.b2, 1150, 950, false, () => acende(3, false));
        ocioso = t + 3000 + Math.random() * 1600;
      }
      ctx.globalCompositeOperation = 'lighter';
      fila = fila.filter(o => {
        const u = (t - o.t0) / o.dur;
        if (u < 0) return true;
        if (u >= 1) { if (o.fim) o.fim(); return false; }
        for (let k = 7; k >= 0; k--) {
          const v = u - k * .028; if (v < 0) continue;
          const [x, y] = ponto(o.c, suave(v)), s = (o.forte ? 30 : 18) * (1 - k / 9);
          ctx.globalAlpha = (o.forte ? 1 : .55) * (1 - k / 8); ctx.drawImage(luz, x - s / 2, y - s / 2, s, s);
        }
        return true;
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    medindo(g, () => { W = g.clientWidth; H = g.clientHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); });
    visivel(g, () => liga(desenhar), () => desliga(desenhar));
    doc.addEventListener('fx:tema', () => { luz = brilho(); });
    return { mensagem };
  }

  /* 3. Orb 3D no centro da equipe (WebGL, com reserva em CSS) */
  const FRAG = `
uniform vec2 u_res;uniform float u_time,u_dpr,u_pulse,u_R;
uniform vec3 u_deep,u_tone,u_tone2,u_rim,u_star,u_glow;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float nz(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
float a=dot(h3(i),f),b=dot(h3(i+vec3(1.,0.,0.)),f-vec3(1.,0.,0.)),c=dot(h3(i+vec3(0.,1.,0.)),f-vec3(0.,1.,0.)),d=dot(h3(i+vec3(1.,1.,0.)),f-vec3(1.,1.,0.));
float e=dot(h3(i+vec3(0.,0.,1.)),f-vec3(0.,0.,1.)),g=dot(h3(i+vec3(1.,0.,1.)),f-vec3(1.,0.,1.)),h=dot(h3(i+vec3(0.,1.,1.)),f-vec3(0.,1.,1.)),k=dot(h3(i+vec3(1.,1.,1.)),f-vec3(1.,1.,1.));
return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,g,u.x),mix(h,k,u.x),u.y),u.z)*1.6;}
float fbm(vec3 p){return(nz(p)+.5*nz(p*2.03+vec3(1.7,9.2,3.1))+.25*nz(p*4.07+vec3(8.3,2.8,5.4)))/1.75;}
vec3 rot(vec3 n,float a,float t){float ct=cos(t),st=sin(t);n=vec3(n.x,ct*n.y-st*n.z,st*n.y+ct*n.z);float c=cos(a),s=sin(a);return vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);}
float stars(vec3 d,float grid,float thr,float px,float t,float salt){vec3 a=abs(d);vec2 uv;float face;
if(a.x>=a.y&&a.x>=a.z){uv=d.yz/a.x;face=d.x>0.?1.:2.;}else if(a.y>=a.z){uv=d.zx/a.y;face=d.y>0.?3.:4.;}else{uv=d.xy/a.z;face=d.z>0.?5.:6.;}
vec2 g=uv*grid,cell=floor(g),key=cell+vec2(face*53.+salt,face*29.-salt);float h=h1(key);if(h<thr)return 0.;
vec2 pos=.22+.56*h2(key+17.);float dist=length(g-cell-pos)*px;float sz=fract(h*37.);float big=step(.88,sz);
float r=mix(mix(.45,1.05,sz/.88),mix(1.7,2.8,(sz-.88)/.12),big)*u_dpr;float tw=.62+.38*sin(t*(.6+1.4*fract(h*91.))+h*60.);
float b=mix(.22,1.,pow(fract(h*13.),1.7))*mix(1.,.42,big);return exp(-dist*dist/(r*r))*tw*b;}
vec3 tone(vec3 c){vec3 k=max(c-.62,0.);return min(c,vec3(.62))+.38*(1.-exp(-k/.38));}
void main(){float br=u_pulse;vec2 q=(gl_FragCoord.xy-u_res*.5)/(u_R*(1.+.025*br*sin(u_time*4.)));
float r=length(q),px=1./u_R,d=max(r-1.,0.);
float fade=1.-smoothstep(.55,1.,length(gl_FragCoord.xy-u_res*.5)/(u_res.x*.5));
float al=(exp(-d*3.)*.5+exp(-d*9.)*.5)*(.3+.45*br)*fade;vec3 col=u_glow;
if(r<1.+2.*px){float z=sqrt(max(1.-r*r,0.));float ang=u_time*(.22+.3*br);vec3 nr=rot(vec3(q,z),ang,.38);vec3 so=vec3(11.3,4.7,7.9);
float A=fbm(nr*1.55+so),B=fbm(nr*3.3+vec3(A*1.6)+so.zxy);
float neb=smoothstep(-.2,.75,A*.7+B*.55),wisp=smoothstep(.2,.68,B)*neb;
float fres=pow(1.-z,3.),limb=pow(1.-z,10.);
vec3 tn=mix(u_tone,u_tone2,smoothstep(-.35,.45,B-A*.3));
vec3 ins=u_deep*(.6+.8*(1.-z));
ins+=tn*(neb*neb*.42+wisp*wisp*.9)*(.8+.5*br)*mix(.45,1.,1.-z*z);
float pc=u_R/11.*mix(.55,1.,z);
ins+=u_star*(stars(nr,11.,.9,pc,u_time,0.)+.4*stars(rot(vec3(q,-z),ang,.38),11.,.9,pc,u_time,311.)*(1.-.5*neb));
ins+=(tn*fres*.75+u_rim*limb*.9)*.85*(1.+.25*br);
vec2 hq=mat2(.8,-.6,.6,.8)*(q-vec2(-.4,.46))*vec2(1.,2.1);ins+=u_rim*exp(-dot(hq,hq)*30.)*.22;
float e=smoothstep(1.+.75*px,1.-.75*px,r);col=mix(col,ins,e);al=mix(al,1.,e);}
col=pow(tone(col),vec3(1./2.2));gl_FragColor=vec4(col*al,al);}`;

  function orbe() {
    const box = $('#equipe .orb'), nada = { forca() {} };
    if (!box) return nada;
    const cv = $('canvas', box), g = box.parentElement;
    const reserva = () => { box.classList.add('css'); if (cv) cv.remove(); return nada; };
    let gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return reserva();
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    const fs = sh(gl.FRAGMENT_SHADER, 'precision ' + (hp && hp.precision > 0 ? 'highp' : 'mediump') + ' float;' + FRAG);
    if (!vs || !fs) return reserva();
    const pg = gl.createProgram(); gl.attachShader(pg, vs); gl.attachShader(pg, fs); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return reserva();
    gl.useProgram(pg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const n of ['res', 'time', 'dpr', 'pulse', 'R', 'deep', 'tone', 'tone2', 'rim', 'star', 'glow']) U[n] = gl.getUniformLocation(pg, 'u_' + n);
    const lin = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const cores = () => {
      const al = root.classList.contains('alerta');
      gl.uniform3fv(U.deep, lin(rgb(al ? '#3b1216' : '#16224a')));
      gl.uniform3fv(U.tone, lin(cor.peri)); gl.uniform3fv(U.tone2, lin(cor.mint));
      gl.uniform3fv(U.rim, lin(mix([255, 255, 255], cor.peri, .3))); gl.uniform3fv(U.star, lin([243, 247, 255]));
      gl.uniform3fv(U.glow, lin(rgb(al ? '#ff5a4f' : '#6f86ff')));
    };
    cores();
    let alvo = .15, forca = .15, ultimo = 0;
    const t0 = performance.now();
    function desenhar(t, agora) {
      if (!agora && t - ultimo < 33) return;
      ultimo = t; forca += (alvo - forca) * .08;
      gl.uniform1f(U.time, (t - t0) / 1000); gl.uniform1f(U.pulse, forca);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    medindo(g, () => {
      const R = Math.max(58, Math.min(112, g.clientHeight * .31)), s = Math.round(R * 2.9);
      box.style.width = box.style.height = s + 'px';
      cv.width = cv.height = Math.round(s * DPR); gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.R, R * DPR); gl.uniform1f(U.dpr, DPR);
      desenhar(performance.now(), true);
    });
    visivel(g, () => liga(desenhar), () => desliga(desenhar));
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); desliga(desenhar); reserva(); });
    doc.addEventListener('fx:tema', () => { cores(); desenhar(performance.now(), true); });
    return { forca: v => { alvo = v; } };
  }

  /* 4. Digitação: o texto final ocupa o lugar desde o início, então nada pula */
  const marcas = new WeakMap();
  function preparar(el) {
    let st = marcas.get(el); if (st) return st;
    const partes = [];
    const andar = n => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) {
          if (!c.data) continue;
          const on = doc.createElement('span'), off = doc.createElement('span'); off.className = 'tw-off';
          c.replaceWith(on, off); partes.push({ on, off, txt: c.data });
        } else if (c.nodeType === 1) andar(c);
      }
    };
    andar(el);
    st = { partes, total: partes.reduce((s, p) => s + p.txt.length, 0) };
    marcas.set(el, st); mostrar(st, st.total); return st;
  }
  function mostrar(st, k) {
    let resto = k, cur = null;
    for (const p of st.partes) {
      const n = Math.max(0, Math.min(p.txt.length, resto)); resto -= n;
      p.on.textContent = p.txt.slice(0, n); p.off.textContent = p.txt.slice(n);
      p.on.classList.remove('tw-cur'); if (!cur && n < p.txt.length) cur = p;
    }
    if (cur) cur.on.classList.add('tw-cur');
  }
  function digitar(el, ms = 14) {
    const st = preparar(el); clearInterval(el._tw);
    if (calm) { mostrar(st, st.total); return Promise.resolve(); }
    mostrar(st, 0);
    return new Promise(ok => {
      const t0 = performance.now();
      el._tw = setInterval(() => {
        const k = Math.min(st.total, Math.floor((performance.now() - t0) / ms));
        mostrar(st, k); if (k >= st.total) { clearInterval(el._tw); ok(); }
      }, 16);
    });
  }

  /* 5. Números que contam até o valor final */
  const formato = el => {
    const d = el.dataset, dec = +(d.dec || 0);
    const br = (n, c) => n.toLocaleString(EN ? 'en-US' : 'pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
    if (d.fmt === 'brl') return n => 'R$ ' + br(n, 2);
    if (d.fmt === 'mil') return n => 'R$ ' + br(n, dec) + (EN ? 'k' : ' mil');
    if (d.fmt === 'pct') return n => Math.round(n) + '%';
    if (d.fmt === 'de') return n => Math.round(n) + (EN ? ' of ' : ' de ') + d.of;
    return n => String(Math.round(n));
  };
  function travar(el) {
    if (el.dataset.final) return;
    el.dataset.final = el.textContent;
    el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px';
  }
  function contar(el) {
    travar(el); cancelAnimationFrame(el._raf);
    if (calm) { el.textContent = el.dataset.final; return; }
    const f = formato(el), alvo = +el.dataset.count, dur = (+el.dataset.dur || 1.1) * 1000, t0 = performance.now();
    const passo = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      el.textContent = p < 1 ? f(alvo * (1 - (1 - p) ** 3)) : el.dataset.final;
      if (p < 1) el._raf = requestAnimationFrame(passo);
    };
    el._raf = requestAnimationFrame(passo);
  }

  /* 6. Cenas: contadores e digitação no tempo de cada uma */
  function cena(s) {
    (s._t || []).forEach(clearTimeout); s._t = [];
    if (calm) return;
    for (const el of $$('[data-count]', s)) {
      travar(el); cancelAnimationFrame(el._raf); el.textContent = formato(el)(0);
      s._t.push(later(() => contar(el), (+el.dataset.at || 0) * 1000));
    }
    for (const el of $$('[data-type]', s)) {
      mostrar(preparar(el), 0); clearInterval(el._tw);
      s._t.push(later(() => digitar(el, +el.dataset.speed || 12), (+el.dataset.at || 0) * 1000));
    }
  }

  /* 7. Resposta da equipe: os agentes trabalham antes do texto aparecer */
  let rp = null, ob = nadaOrb();
  function nadaOrb() { return { forca() {} }; }
  function responder(card, texto, href, rotulo, anunciar) {
    const out = $('[data-answer]', card), link = $('[data-link]', card), st = $('.status', card), sr = $('[data-sr]', card), box = $('.answer', card);
    (card._r || []).forEach(clearTimeout); card._r = []; clearInterval(out._tw);
    out.textContent = texto; marcas.delete(out); link.href = href; link.textContent = rotulo;
    if (anunciar && sr) sr.textContent = texto;
    if (calm) { box.classList.remove('working', 'writing'); return; }
    const em = (ms, fn) => card._r.push(later(fn, ms));
    box.classList.remove('writing'); box.classList.add('working'); ob.forca(1);
    mostrar(preparar(out), 0);
    const S = EN ? ['Coordinator splitting the question', 'Agents searching the portfolio', 'Writer drafting the answer'] : ['Coordenador dividindo a pergunta', 'Agentes consultando o portfólio', 'Redator escrevendo a resposta'];
    st.textContent = S[0];
    em(1650, () => { st.textContent = S[1]; if (rp) rp.mensagem(); });
    em(2470, () => { st.textContent = S[2]; });
    em(3100, () => { box.classList.add('writing'); });
    em(3320, () => { /* o status já sumiu: o texto não nasce por cima dele */
      digitar(out, 11).then(() => { box.classList.remove('working', 'writing'); ob.forca(.15); });
    });
  }

  /* 8. Nome "hacker": letras embaralham e se resolvem */
  const MAI = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', MIN = 'abcdefghijklmnopqrstuvwxyz', SIM = '0123456789#%&*<>/';
  const sorteio = ch => (/[A-ZÀ-Ý]/.test(ch) ? MAI[(Math.random() * 26) | 0] : /[a-zà-ÿ]/.test(ch) ? MIN[(Math.random() * 26) | 0] : /[0-9]/.test(ch) ? SIM[(Math.random() * SIM.length) | 0] : ch);
  function decifrar(el, dur = 800) {
    if (calm || !el || el._dec) return;
    el._dec = 1;
    const html = el.innerHTML, antes = el.getAttribute('aria-label'), palavras = [];
    const rotular = antes === null && /^H[1-6]$/.test(el.tagName);
    if (rotular) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const andar = n => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) {
          const frag = doc.createDocumentFragment();
          for (const w of c.data.split(/(\s+)/)) {
            if (!w) continue;
            if (/^\s+$/.test(w)) { frag.append(w); continue; }
            const s = doc.createElement('span'); s.className = 'dw'; s.setAttribute('aria-hidden', 'true'); s.textContent = w; frag.append(s); palavras.push({ s, w });
          }
          c.replaceWith(frag);
        } else if (c.nodeType === 1) andar(c);
      }
    };
    andar(el);
    for (const p of palavras) p.s.style.width = p.s.getBoundingClientRect().width + 'px';
    const total = palavras.reduce((a, p) => a + p.w.length, 0), t0 = performance.now();
    let troca = 0;
    const passo = t => {
      const p = Math.min(1, (t - t0) / dur);
      if (p >= 1) { el.innerHTML = html; if (rotular) el.removeAttribute('aria-label'); el._dec = 0; return; }
      if (t - troca > 45) {
        troca = t;
        const prontas = Math.floor(total * Math.max(0, (p - .12) / .88)); let k = 0;
        for (const o of palavras) { let s = ''; for (const ch of o.w) { s += k < prontas ? ch : sorteio(ch); k++; } o.s.textContent = s; }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  /* 9. Faíscas no acerto e tremida no erro */
  function faisca(el) {
    if (calm || !el || !el.animate) return;
    const host = el.closest('.panel') || el.parentElement, hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    const x = r.right - hr.left - 48, y = r.top - hr.top + r.height / 2, cs = getComputedStyle(root);
    const cores = ['--mint', '--peri', '--fog', '--blue'].map(k => cs.getPropertyValue(k).trim());
    for (let i = 0; i < 28; i++) {
      const p = doc.createElement('i'); p.className = 'faisca';
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = cores[i % cores.length];
      host.append(p);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 95, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 30;
      p.animate([
        { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9) rotate(120deg)`, opacity: 1, offset: .55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 50}px)) scale(0) rotate(220deg)`, opacity: 0 }
      ], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
    }
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  }
  function tremer(el) {
    if (calm || !el || !el.animate) return;
    el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 380, easing: 'ease-out' });
  }

  /* 10. Flash e modo alerta do terminal */
  function flash(depois) {
    const f = $('#flash');
    if (calm || !f || !f.animate) { if (depois) depois(); return; }
    f.animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 460, easing: 'ease-out' });
    if (depois) later(depois, 190);
  }
  function alerta(ligar) {
    flash(() => { root.classList.toggle('alerta', ligar); lerCores(); doc.dispatchEvent(new Event('fx:tema')); });
    const t = $('#terminal');
    if (ligar && t && t.animate && !calm) t.animate([{ transform: 'translate(0)' }, { transform: 'translate(-5px,2px)' }, { transform: 'translate(4px,-2px)' }, { transform: 'translate(-3px,1px)' }, { transform: 'translate(2px,0)' }, { transform: 'translate(0)' }], { duration: 420, easing: 'steps(5)' });
  }

  /* 11. Luz que segue o cursor (áreas escuras e painéis) */
  function luz(el, kx, ky) {
    let pend = 0, ex = 0, ey = 0;
    el.addEventListener('pointermove', e => {
      ex = e.clientX; ey = e.clientY;
      if (!pend) pend = requestAnimationFrame(() => { pend = 0; const r = el.getBoundingClientRect(); el.style.setProperty(kx, (ex - r.left) + 'px'); el.style.setProperty(ky, (ey - r.top) + 'px'); });
    }, { passive: true });
    el.addEventListener('pointerenter', () => el.classList.add('lit'));
    el.addEventListener('pointerleave', () => el.classList.remove('lit'));
  }

  /* 12. Foto que inclina, com reflexo */
  function inclinar(el) {
    let pend = 0, ex = 0, ey = 0;
    el.addEventListener('pointermove', e => {
      ex = e.clientX; ey = e.clientY; el.classList.add('move');
      if (!pend) pend = requestAnimationFrame(() => {
        pend = 0; const r = el.getBoundingClientRect(), x = (ex - r.left) / r.width, y = (ey - r.top) / r.height;
        el.style.setProperty('--ry', ((x - .5) * 20).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 20).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    }, { passive: true });
    el.addEventListener('pointerleave', () => { el.classList.remove('move'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  }

  /* 13. Barra de leitura e link da seção atual */
  function leitura() {
    const top = $('.top'); if (!top) return;
    let pend = 0;
    const calc = () => { pend = 0; const h = root.scrollHeight - innerHeight; top.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : '0'); };
    addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(calc); }, { passive: true });
    calc();
    const links = $$('#menu a[href^="#"]');
    if (!links.length || $('#menu [aria-current="page"]')) return; /* na aba Projetos o item da página já fica marcado */
    const alvos = [$('.hero'), ...links.map(a => $(a.getAttribute('href')))].filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      for (const a of links) { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    alvos.forEach(s => io.observe(s));
  }

  /* Liga tudo */
  rede();
  rp = pulsos();
  ob = orbe();
  leitura();
  if (!calm) {
    const bt = $('.movimento');
    if (bt) {
      const rotulo = () => { const t = parado ? (EN ? 'Resume animations' : 'Retomar animações') : (EN ? 'Pause animations' : 'Pausar animações'); bt.setAttribute('aria-label', t); bt.title = t; bt.classList.toggle('off', parado); };
      rotulo();
      bt.addEventListener('click', () => { movimento(parado); rotulo(); });
    }
    if (fine) {
      $$('.night').forEach(el => luz(el, '--mx', '--my'));
      $$('.panel').forEach(el => luz(el, '--px', '--py'));
      const foto = $('.foto'); if (foto) inclinar(foto);
      const logo = $('.logo'); if (logo) logo.addEventListener('pointerenter', () => decifrar(logo, 500));
    }
    const foto = $('.foto'); if (foto) visivel(foto, () => foto.classList.add('vivo'), () => foto.classList.remove('vivo'));
    const nome = $('.nome');
    if (nome) { later(() => decifrar(nome, 900), 1100); nome.addEventListener('pointerenter', () => decifrar(nome, 700)); }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { decifrar(e.target, 750); io.unobserve(e.target); } }), { threshold: .6 });
      $$('main h2, .contact h2').forEach(h => io.observe(h));
    }
    const corpo = $('.shell-body');
    if (corpo) {
      const linhas = $$('p', corpo);
      linhas.forEach(p => mostrar(preparar(p), 0));
      let feito = 0;
      visivel(corpo, async () => { if (feito) return; feito = 1; for (const p of linhas) await digitar(p, 26); }, null, .5);
    }
  }

  window.fx = { cena, responder, digitar, decifrar, faisca, tremer, alerta, flash, movimento, parado: () => parado };
})();
