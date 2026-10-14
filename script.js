// Entradas suaves ao rolar + leve parallax no retrato do hero.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pré-carregamento: some quando a página termina de carregar (mín. 0,7 s, máx. 4 s).
  // Aparece só na primeira página da visita (sessionStorage).
  const root = document.documentElement;
  if (!root.classList.contains('is-loaded')) {
    const inicio = performance.now();
    const pronto = () => {
      if (root.classList.contains('is-loaded')) return;
      root.classList.add('is-loaded');
      try { sessionStorage.setItem('dr-loaded', '1'); } catch (e) { /* navegação privada */ }
    };
    const aoCarregar = () => setTimeout(pronto, Math.max(0, 700 - (performance.now() - inicio)));
    if (document.readyState === 'complete') aoCarregar();
    else window.addEventListener('load', aoCarregar, { once: true });
    setTimeout(pronto, 4000);
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }

  // Menu do celular
  const nav = document.querySelector('.nav');
  const toggle = nav && nav.querySelector('.nav__toggle');
  if (toggle) {
    const label = toggle.querySelector('.sr-only');
    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
  }

  // Efeito de rolagem do hero (baseado em efeito-rolagem.html):
  // o hero fica preso no topo, encolhe e esmaece enquanto a próxima seção sobe por cima;
  // o texto do hero sobe a 30% da velocidade da rolagem.
  const stack = document.querySelector('.hero-stack');
  const hero = stack && stack.querySelector('.hero');
  if (hero && !reduce) {
    const layers = hero.querySelectorAll('[data-hero-parallax]');
    const ESCALA = 0.067;   // quanto encolhe ao longo de 1 altura de tela
    const OPACIDADE = 0.356; // quanto esmaece ao longo de 1 altura de tela
    const PARALLAX = 0.3;
    const RAIO = 24;         // arredondamento máximo dos cantos (px)
    let on = false, ticking = false;

    const reset = () => {
      hero.style.transform = hero.style.opacity = hero.style.borderRadius = '';
      layers.forEach((el) => { el.style.translate = ''; });
    };
    const update = () => {
      ticking = false;
      if (!on) return;
      const vh = window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), vh);
      const p = y / vh; // 0 → 1 enquanto a seção seguinte cobre o hero
      hero.style.transform = `scale(${1 - ESCALA * p})`;
      hero.style.opacity = 1 - OPACIDADE * p;
      hero.style.borderRadius = `${RAIO * p}px`;
      layers.forEach((el) => { el.style.translate = `0 ${-y * PARALLAX}px`; });
    };
    // só liga quando o hero cabe na tela (no celular ele é mais alto e ficaria escondido)
    const check = () => {
      const fits = window.innerWidth > 860 && hero.offsetHeight <= window.innerHeight + 1;
      if (fits !== on) {
        on = fits;
        stack.classList.toggle('is-on', on);
        if (!on) reset();
      }
      update();
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', check);
    check();
  }

  // Sobre: mosaico com rolagem (baseado em "seção 02 mosaico-scroll.html")
  const mosaico = document.querySelector('.mosaico');
  if (mosaico && reduce) mosaico.classList.add('mosaico-fim');
  if (mosaico && !reduce) {
    const midia = mosaico.querySelector('.mosaico-midia');
    const dentro = mosaico.querySelector('.mosaico-dentro');
    const escuro = mosaico.querySelector('.mosaico-escuro');
    const curso = mosaico.querySelector('.mosaico-curso');
    const centro = mosaico.querySelector('.mosaico-centro');
    const fotos = [...mosaico.querySelectorAll('.mosaico-selo-fotos img')];
    const limitar = (v) => Math.min(1, Math.max(0, v));

    // miniatura do selo troca de foto enquanto a seção está visível
    let relogio = null, vez = 0;
    new IntersectionObserver((es) => {
      for (const e of es) {
        clearInterval(relogio);
        if (e.isIntersecting && fotos.length > 1) relogio = setInterval(() => {
          fotos[vez].classList.remove('ativa');
          vez = (vez + 1) % fotos.length;
          fotos[vez].classList.add('ativa');
        }, 1700);
      }
    }).observe(mosaico);

    // quebra o título em linhas (que deslizam) e palavras (que acendem)
    const linhas = [], palavras = [];
    for (const l of mosaico.querySelectorAll('.mosaico-linha')) {
      const miolo = document.createElement('span');
      miolo.className = 'mosaico-linha-in';
      while (l.firstChild) miolo.append(l.firstChild);
      l.append(miolo);
      linhas.push(miolo);
      for (const n of [...miolo.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const parte of n.textContent.split(/(\s+)/)) {
            if (!parte) continue;
            if (/^\s+$/.test(parte)) { frag.append(' '); continue; }
            const w = document.createElement('span');
            w.textContent = parte;
            frag.append(w);
            palavras.push(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1) palavras.push(n);
      }
    }

    // linha do tempo: T "segundos" esticados ao longo da rolagem (p de 0 a 1)
    const T = 1.915;
    const passo = palavras.length > 1 ? (T - 0.8 - 0.15) / (palavras.length - 1) : 0;
    const faixaLinha = linhas.map((_, k) => [(0.07 + k * 0.1825) / T, 0.6 / T]);
    const faixaPal = palavras.map((_, i) => [(0.15 + i * passo) / T, 0.8 / T]);

    // escala inicial: o quanto a célula do centro precisa crescer para cobrir o palco
    let s0 = 3;
    const medir = () => {
      s0 = Math.max(dentro.clientWidth / (centro.offsetWidth || 1), dentro.clientHeight / (centro.offsetHeight || 1)) * 1.03;
    };

    let pedido = false;
    const quadro = () => {
      pedido = false;
      const total = curso.offsetHeight || innerHeight * 2;
      const p = limitar(-mosaico.getBoundingClientRect().top / total); // progresso 0 → 1
      midia.style.transform = `scale(${(s0 - (s0 - 1) * p).toFixed(4)})`; // zoom out
      escuro.style.opacity = (0.65 * p).toFixed(3);                       // véu escurece
      linhas.forEach((el, k) => {                                         // linhas deslizam
        const t = limitar((p - faixaLinha[k][0]) / faixaLinha[k][1]);
        const x = 10 * (1 - t * t * t);
        el.style.transform = x ? `translateX(${x.toFixed(2)}%)` : 'none';
      });
      palavras.forEach((el, i) => {                                       // palavras acendem em sequência
        el.style.opacity = limitar((p - faixaPal[i][0]) / faixaPal[i][1]).toFixed(3);
      });
      mosaico.classList.toggle('mosaico-fim', p > 0.75);                 // rótulo e selo entram
    };
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };

    medir(); quadro();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', () => { medir(); pedir(); });
    window.addEventListener('load', () => { medir(); pedir(); });
  }

  // Cursor personalizado: anel com movimento suave + ponto (do modelo hero-cursor-template)
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    const ring = document.createElement('div');
    ring.className = 'cursor';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    document.body.classList.add('has-cursor');

    let mx = innerWidth / 2, my = innerHeight / 2; // posição do mouse
    let rx = mx, ry = my;                          // posição do anel
    let stretch = 0, ang = 0, last = 0;
    // Suavidade: tempo (em segundos) que o anel leva para "alcançar" o mouse.
    // Maior = mais suave/lento. 0.12 a 0.2 fica natural.
    const SMOOTH = 0.15;
    let running = false;

    const loop = (now) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05) || 1 / 60;
      last = now;
      // aproximação exponencial: desliza até o mouse sem passar do ponto,
      // na mesma velocidade em telas de 60 Hz ou 120 Hz
      const k = 1 - Math.exp(-dt / SMOOTH);
      const dx = (mx - rx) * k, dy = (my - ry) * k;
      rx += dx; ry += dy;

      if (ring.classList.contains('is-hover')) {
        // no hover o anel não gira nem estica: a seta fica sempre apontando para a direita
        stretch = 0;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      } else {
        const speed = Math.hypot(dx, dy) / dt;                 // px por segundo
        const target = Math.min(speed / 4000, 0.18);           // leve "esticada" ao mover rápido
        stretch += (target - stretch) * (1 - Math.exp(-dt / 0.08));
        if (speed > 40) ang = Math.atan2(dy, dx) * 180 / Math.PI; // evita tremer quando quase parado
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) rotate(${ang}deg) scale(${1 + stretch}, ${1 - stretch})`;
      }
      // para o loop quando o anel alcança o mouse
      if (Math.abs(mx - rx) < 0.05 && Math.abs(my - ry) < 0.05 && stretch < 0.001) {
        running = false;
        last = 0;
        return;
      }
      requestAnimationFrame(loop);
    };
    const wake = () => { if (!running) { running = true; requestAnimationFrame(loop); } };

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.classList.add('is-visible'); dot.classList.add('is-visible');
      wake();
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
      ring.classList.remove('is-visible'); dot.classList.remove('is-visible');
    });
    window.addEventListener('mousedown', () => ring.classList.add('is-down'));
    window.addEventListener('mouseup', () => ring.classList.remove('is-down'));

    const interactive = 'a, button, [data-cursor="hover"]';
    document.addEventListener('mouseover', (e) => {
      const on = !!e.target.closest(interactive);
      ring.classList.toggle('is-hover', on); dot.classList.toggle('is-hover', on);
      wake();
    });
  }
})();
