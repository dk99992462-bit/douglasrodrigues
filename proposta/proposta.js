// Modelo de proposta: preenche os campos [data-p] com window.PROPOSTA,
// monta os links do WhatsApp e o botão de salvar em PDF.
(async () => {
  const P = Object.assign({
    cliente: 'Nome do Cliente', projeto: 'Identidade Visual', numero: '001/2026',
    emissao: '', validadeDias: 15, whatsapp: '5511919386035'
  }, window.PROPOSTA || {});

  // ?cliente=Nome%20da%20Marca troca o nome do cliente sem editar o arquivo
  const url = new URLSearchParams(location.search);
  if (url.get('cliente')) P.cliente = url.get('cliente');

  // ?d=... vem do gerador (gerar.html): cliente, serviço, datas e de 1 a 3 valores
  // Link curto /p/<id>: os dados vêm do servidor (/api/proposta), gravados pelo gerador
  let planos = null, dados = null, naoEncontrada = false;
  const curto = location.pathname.match(/^\/p\/([a-z2-9]{6})\/?$/);
  if (curto) {
    try {
      const r = await fetch(`/api/proposta?id=${curto[1]}`);
      if (r.ok) dados = await r.json(); else naoEncontrada = true;
    } catch (e) { naoEncontrada = true; }
  } else if (url.get('d')) {
    try {
      const b64 = url.get('d').replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
      dados = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    } catch (e) { /* link incompleto: mantém o modelo padrão */ }
  }
  if (dados) {
    try {
      const d = dados;
      if (d.c) P.cliente = d.c;
      if (d.p) P.projeto = d.p;
      if (d.e) P.emissao = d.e;
      if (d.v) P.validadeDias = d.v;
      if (d.n) P.numero = d.n;
      if (Array.isArray(d.pl) && d.pl.length) planos = d.pl.slice(0, 3);
    } catch (e) { /* dados incompletos: mantém o modelo padrão */ }
  }

  const reais = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lista = document.querySelector('.pp-plans');
  if (planos && lista) {
    const seta = '<span class="btn__icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h12M9 3l5 5-5 5" stroke="currentColor" stroke-width="1.8"/></svg></span>';
    const n = planos.length;
    lista.dataset.n = n;
    lista.innerHTML = planos.map((p) => {
      const hi = n === 1 || p.h;
      const valor = Number(p.v) || 0, x = Math.max(1, Number(p.x) || 1);
      const termos = x > 1 ? `ou ${x}x de R$ ${reais(Math.round(valor / x * 100) / 100)}` : 'pagamento único';
      const botao = hi
        ? `<a class="btn btn--primary" href="#" data-plano="${esc(p.t)}">${seta}${n === 1 ? 'Aprovar proposta' : 'Escolher ' + esc(p.t)}</a>`
        : `<a class="btn btn--line" href="#" data-plano="${esc(p.t)}">Escolher ${esc(p.t)}</a>`;
      return `<li class="pp-plan${hi ? ' pp-plan--hi' : ''} reveal">
        ${hi && n > 1 ? '<p class="pp-plan__badge">Recomendado</p>' : ''}
        <p class="pp-plan__name">${esc(p.t)}</p>
        ${p.d ? `<p class="pp-plan__desc">${esc(p.d)}</p>` : ''}
        <p class="pp-plan__price"><small>R$</small>${reais(valor)}</p>
        <p class="pp-plan__terms">${termos}</p>
        ${(p.i || []).length ? `<ul class="pp-plan__list">${p.i.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>` : '<div class="pp-plan__spacer"></div>'}
        ${botao}
      </li>`;
    }).join('');
    // o observer de entrada já rodou: mostra os cards novos de imediato
    lista.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    if (n === 1) {
      const t = document.getElementById('inv-title');
      if (t) t.innerHTML = 'O investimento <span class="serif accent">para o seu projeto.</span>';
    }
  }

  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ');
  const emissao = P.emissao ? new Date(P.emissao + 'T12:00:00') : new Date();
  const validade = new Date(emissao);
  validade.setDate(validade.getDate() + Number(P.validadeDias || 0));

  const valores = {
    cliente: P.cliente, projeto: P.projeto, numero: P.numero,
    emissao: fmt(emissao), validade: fmt(validade)
  };
  document.querySelectorAll('[data-p]').forEach((el) => {
    const v = valores[el.dataset.p];
    if (v != null) el.textContent = v;
  });
  document.title = `Proposta ${P.numero} · ${P.cliente} — Douglas Rodrigues`;

  if (naoEncontrada) {
    const t = document.getElementById('pp-title');
    if (t) t.innerHTML = 'Proposta <span class="serif accent">não encontrada.</span>';
    document.title = 'Proposta não encontrada — Douglas Rodrigues';
  }
  document.documentElement.classList.remove('pp-wait');

  const whats = (plano) => {
    const msg = `Olá, Douglas! Quero aprovar a proposta ${P.numero} (${P.projeto} para ${P.cliente})` +
      (plano ? ` no plano ${plano}.` : '.');
    return `https://wa.me/${P.whatsapp}?text=${encodeURIComponent(msg)}`;
  };
  document.querySelectorAll('[data-plano], [data-whats]').forEach((a) => {
    a.href = whats(a.dataset.plano);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  const print = document.querySelector('[data-print]');
  if (print) print.addEventListener('click', () => {
    document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; });
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    window.print();
  });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Escopo: abre um item por vez (atributo name nos <details>; aqui o reforço para navegadores antigos)
  document.querySelectorAll('.pp-acc__item').forEach((item, _, todos) => {
    item.addEventListener('toggle', () => {
      if (item.open) todos.forEach((o) => { if (o !== item && o.open) o.open = false; });
    });
  });

  // Carrossel de um projeto por vez (seção do escopo)
  document.querySelectorAll('[data-slider]').forEach((root) => {
    const slides = [...root.querySelectorAll('.pp-slider__slide')];
    const dots = root.querySelector('.pp-slider__dots');
    const n = slides.length, delay = parseInt(root.dataset.autoplay || '0', 10);
    let i = 0, timer = null, startX = null;
    dots.innerHTML = slides.map(() => '<span></span>').join('');
    const render = () => {
      slides.forEach((s, k) => {
        s.style.transform = `translateX(${-i * 100}%)`;
        s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
      });
      [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i));
    };
    const go = (d) => { i = (i + d + n) % n; render(); };
    const stop = () => clearInterval(timer);
    const play = () => { stop(); if (!reduce && delay > 0) timer = setInterval(() => go(1), delay); };
    root.querySelector('[data-prev]').addEventListener('click', () => { go(-1); play(); });
    root.querySelector('[data-next]').addEventListener('click', () => { go(1); play(); });
    const track = root.querySelector('.pp-slider__track');
    track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    track.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); play(); }
    });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    render(); play();
  });

  // Carrossel 3D curvo (modelo carrossel-3d.html): medidas escaladas pela largura do card
  const SLOTS = { 0: { x: 0, z: 0, ry: 0 }, 1: { x: 300, z: 80, ry: -30 }, 2: { x: 572, z: 250, ry: -30 }, 3: { x: 948, z: 240, ry: -30 } };
  document.querySelectorAll('.carrossel').forEach((root) => {
    const cards = [...root.querySelectorAll('.carrossel__card')];
    const n = cards.length, delay = parseInt(root.dataset.autoplay || '3000', 10);
    let active = 0, timer = null, startX = null, arrastou = false;
    const escala = () => cards[0].offsetWidth / 300;
    const render = () => {
      const s = escala(), half = Math.floor(n / 2);
      cards.forEach((card, i) => {
        let off = ((i - active) % n + n) % n; if (off > half) off -= n;
        const abs = Math.abs(off), slot = SLOTS[Math.min(abs, 3)], dir = off < 0 ? -1 : 1;
        let x = slot.x * dir * s; const z = slot.z * s, ry = slot.ry * dir;
        if (abs > 3) x = (slot.x + (abs - 3) * 300) * dir * s;
        const pos = `translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg)`;
        // card que dá a volta: sai pela borda e reaparece do outro lado sem transição
        const ant = card._off, volta = ant !== undefined && Math.abs(off - ant) > 1;
        const pendente = card._t; card._off = off; clearTimeout(card._t); card._t = null;
        if (volta) {
          const fora = SLOTS[3].x * s * (off < 0 ? 1 : -1);
          card.style.transform = `translateX(${fora}px) translateZ(${SLOTS[3].z * s}px) rotateY(${-ry}deg)`;
          card._t = setTimeout(() => {
            card.style.transition = 'none'; card.style.transform = pos; card.style.opacity = 0;
            void card.offsetWidth; card.style.transition = ''; card.style.opacity = abs > 3 ? 0 : 1;
            card._t = null;
          }, 600);
        } else if (pendente) {
          card.style.transition = 'none'; card.style.transform = pos; void card.offsetWidth; card.style.transition = '';
        } else card.style.transform = pos;
        card.style.zIndex = 50 - abs; if (!volta) card.style.opacity = abs > 3 ? 0 : 1;
        card.classList.toggle('is-active', off === 0);
        card.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        card.tabIndex = off === 0 ? 0 : -1;
      });
    };
    const go = (d) => { active = (active + d + n) % n; render(); };
    const stop = () => clearInterval(timer);
    const play = () => { stop(); if (!reduce && delay > 0) timer = setInterval(() => go(1), delay); };
    // clique: card lateral vem para o centro; o card do centro abre o case
    cards.forEach((card, i) => card.addEventListener('click', (e) => {
      if (arrastou || i !== active) { e.preventDefault(); }
      if (!arrastou && i !== active) { active = i; render(); play(); }
    }));
    root.addEventListener('pointerdown', (e) => { startX = e.clientX; arrastou = false; stop(); });
    addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) { arrastou = true; go(dx < 0 ? 1 : -1); }
      play();
    });
    root.addEventListener('dragstart', (e) => e.preventDefault());
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    addEventListener('resize', render);
    render(); play();
  });
})();
