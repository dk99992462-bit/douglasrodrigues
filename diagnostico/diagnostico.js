// Template de diagnóstico: carrega /diagnostico/dados/<nome>.json e monta a página.
// Link do cliente: /d/<nome>. Sem nome (/diagnostico/) abre o exemplo.
// Nos textos, **assim** vira negrito.
(async () => {
  const main = document.getElementById('conteudo');
  const root = document.documentElement;
  const nome = (location.pathname.match(/^\/d\/([a-z0-9-]{1,60})\/?$/) || [])[1] || 'exemplo';

  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const txt = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // títulos em duas linhas: a segunda vem em serifa com o degradê da marca
  const titulo = (linhas, cls, tag = 'h2') => {
    const l = Array.isArray(linhas) ? linhas : [linhas];
    return `<${tag} class="${cls} reveal">${l.map((s, i) => (i === l.length - 1 && l.length > 1
      ? `<span class="serif accent">${txt(s)}</span>` : `<span>${txt(s)}</span>`)).join('')}</${tag}>`;
  };
  const paras = (lista, cls = 'dg-lead') => (Array.isArray(lista) ? lista : [lista]).filter(Boolean)
    .map((p) => `<p class="${cls} reveal">${txt(p)}</p>`).join('');
  const linhas = (rows) => `<dl class="dg-rows">${(rows || []).map(([k, v, tom]) =>
    `<div class="dg-row${tom ? ' is-' + esc(tom) : ''}"><dt>${txt(k)}</dt><dd>${txt(v)}</dd></div>`).join('')}</dl>`;
  const tomNota = (n) => (n >= 90 ? 'bom' : n >= 50 ? 'medio' : 'ruim');
  const ordinais = ['um', 'dois', 'três', 'quatro', 'cinco'];

  const dataBR = (iso) => {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  let D;
  try {
    const r = await fetch(`/diagnostico/dados/${nome}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    D = await r.json();
  } catch (e) {
    main.innerHTML = `<section class="dg-hero"><div class="wrap">
      <p class="dg-kicker">Diagnóstico</p>
      <h1 class="dg-h1"><span>Diagnóstico</span><span class="serif accent">não encontrado.</span></h1>
      <p class="dg-lead">Confira o link recebido ou fale comigo pelo WhatsApp.</p></div></section>`;
    document.title = 'Diagnóstico não encontrado — Douglas Rodrigues';
    root.classList.remove('dg-wait');
    return;
  }

  const H = D.hero || {}, HJ = D.hoje || {}, C = D.comecar || {}, R = D.resumo || {};
  let sec = 0;
  const num = () => String(++sec).padStart(2, '0');

  const hero = `
    <section class="dg-hero" aria-label="Resumo do diagnóstico"><div class="wrap">
      <p class="dg-kicker reveal">${txt(H.rotulo || 'Diagnóstico de conversão, prova e velocidade')}</p>
      ${titulo(H.titulo, 'dg-h1', 'h1')}
      ${paras(H.texto)}
      <ul class="dg-metrics">${(H.metricas || []).map((m) => `
        <li class="dg-metric is-${esc(m.tom || 'neutro')} reveal">
          <b>${esc(m.valor)}${m.unidade ? `<small>${esc(m.unidade)}</small>` : ''}</b>
          <p>${txt(m.texto)}</p>
        </li>`).join('')}
      </ul>
    </div></section>`;

  const N = HJ.notas || {};
  const notas = [['desempenho', 'Desempenho'], ['acessibilidade', 'Acessibilidade'], ['praticas', 'Práticas recomendadas'], ['seo', 'Busca no Google']]
    .filter(([k]) => Number.isFinite(N[k]));
  const anel = (v) => {
    const c = 2 * Math.PI * 40;
    return `<svg viewBox="0 0 92 92" aria-hidden="true"><circle class="trilho" cx="46" cy="46" r="40"/>
      <circle class="arco" cx="46" cy="46" r="40" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-alvo="${(c * (1 - v / 100)).toFixed(1)}"/></svg>`;
  };
  const hoje = `
    <section class="dg-sec" aria-labelledby="dg-hoje"><div class="wrap">
      <p class="dg-kicker reveal"><b>${num()}</b> · ${txt(HJ.rotulo || 'Como vocês estão hoje')}</p>
      ${titulo(HJ.titulo, 'dg-h2').replace('<h2 ', '<h2 id="dg-hoje" ')}
      ${paras(HJ.texto)}
      ${notas.length ? `<ul class="dg-scores">${notas.map(([k, rot]) => `
        <li class="dg-score is-${tomNota(N[k])} reveal">
          <span class="dg-score__ring">${anel(N[k])}<b>${N[k]}</b></span><p>${rot}</p>
        </li>`).join('')}</ul>` : ''}
      ${paras(HJ.depois)}
      ${HJ.medicao ? `<div class="dg-box reveal">
        <p class="dg-box__title">Como foi medido</p>
        ${HJ.medicao.texto ? `<p class="dg-box__text">${txt(HJ.medicao.texto)}</p>` : ''}
        ${linhas(HJ.medicao.linhas)}
      </div>` : ''}
    </div></section>`;

  const frentes = (D.frentes || []).map((F, fi) => `
    <section class="dg-sec dg-frente" aria-label="${esc(F.kicker || 'Frente')}"><div class="wrap">
      <p class="dg-kicker reveal"><b>${num()}</b> · Frente ${ordinais[fi] || fi + 1}</p>
      ${F.kicker ? `<p class="dg-kicker dg-kicker--tag reveal">${txt(F.kicker)}</p>` : ''}
      ${titulo(F.titulo, 'dg-h2')}
      ${paras(F.texto)}
      <ol class="dg-findings">${(F.achados || []).map((A, ai) => `
        <li class="dg-find reveal">
          <div>
            <div class="dg-find__head">
              <span class="dg-find__n">${String(ai + 1).padStart(2, '0')}</span>
              <span class="dg-badge is-${esc(A.prioridade || 'media')}">${{ alta: 'Alta', media: 'Média', baixa: 'Baixa' }[A.prioridade] || 'Média'}</span>
            </div>
            <h3>${txt(A.titulo)}</h3>
            ${paras(A.texto, 'dg-find__text').replace(/ reveal/g, '')}
          </div>
          <div>
            ${A.dados && A.dados.length ? linhas(A.dados) : ''}
            ${A.acao ? `<div class="dg-fix"><p>O que eu faço</p><p>${txt(A.acao)}</p></div>` : ''}
          </div>
        </li>`).join('')}
      </ol>
    </div></section>`).join('');

  const comecar = C.titulo ? `
    <section class="dg-sec dg-frente" aria-label="Por onde começar"><div class="wrap">
      <p class="dg-kicker reveal"><b>${num()}</b> · ${txt(C.rotulo || 'Por onde começar')}</p>
      ${titulo(C.titulo, 'dg-h2')}
      ${paras(C.texto)}
      ${C.cartao ? `<div class="dg-plan reveal">
        <p class="dg-plan__tag">${txt(C.cartao.rotulo || 'Frente imediata')}</p>
        <h3>${txt(C.cartao.titulo)}</h3>
        <ol>${(C.cartao.itens || []).map((i) => `<li>${txt(i)}</li>`).join('')}</ol>
        ${C.cartao.nota ? `<p class="dg-plan__note">${txt(C.cartao.nota)}</p>` : ''}
      </div>` : ''}
    </div></section>` : '';

  const whats = D.whatsapp || '5511919386035';
  const msg = `Olá, Douglas! Vi o diagnóstico de ${D.dominio || 'meu site'} e quero conversar sobre o plano.`;
  const resumo = `
    <section class="dg-sec dg-frente dg-end" aria-label="Resumo"><div class="wrap">
      <p class="dg-kicker reveal"><b>${num()}</b> · ${txt(R.rotulo || 'Resumo')}</p>
      ${titulo(R.titulo, 'contact__title')}
      ${paras(R.texto)}
      <div class="dg-end__cta reveal">
        <a class="btn btn--primary" href="https://wa.me/${esc(whats)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">
          <span class="btn__icon btn__icon--whatsapp" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></span>
          ${txt(R.cta || 'Conversar sobre o plano')}
        </a>
      </div>
    </div></section>`;

  main.innerHTML = hero + hoje + frentes + comecar + resumo;

  // dados do topo e do rodapé
  const dataTxt = dataBR(D.data);
  document.querySelectorAll('[data-dg="dominio"]').forEach((el) => { el.textContent = D.dominio || ''; });
  document.querySelectorAll('[data-dg="data"]').forEach((el) => { el.textContent = dataTxt; });
  document.title = `Diagnóstico ${D.dominio || ''} — Douglas Rodrigues`;
  root.classList.remove('dg-wait');

  // entrada suave (o script.js já rodou antes da página ser montada) + anéis das notas
  const itens = main.querySelectorAll('.reveal');
  const mostrar = (el) => {
    el.classList.add('is-in');
    el.querySelectorAll('.arco').forEach((a) => { a.style.strokeDashoffset = a.dataset.alvo; });
  };
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz || !('IntersectionObserver' in window)) itens.forEach(mostrar);
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    itens.forEach((el) => io.observe(el));
  }
})();
