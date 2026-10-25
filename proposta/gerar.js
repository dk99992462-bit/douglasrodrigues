// Gerador de propostas: lê o formulário, monta os dados e gera o link
// proposta/?d=<dados em base64>, que o proposta.js usa para preencher a página.
(() => {
  const form = document.getElementById('gp-form');
  const plansBox = document.getElementById('gp-plans');
  const tpl = document.getElementById('gp-plan-tpl');
  const qtdAcc = document.getElementById('gp-qtd');
  const qtdLabel = qtdAcc.querySelector('[data-qtd-label]');
  const erro = document.getElementById('gp-error');
  const result = document.getElementById('gp-result');
  const linkInput = document.getElementById('gp-link');
  const RASCUNHO = 'dr-proposta-rascunho';
  const CONTADOR = 'dr-proposta-numero';

  // Sugestões para cada posição de valor (podem ser editadas no formulário)
  const PADRAO = [
    { nome: 'Essencial', desc: 'Para quem precisa de uma base sólida para começar.', valor: '', parcelas: '3',
      itens: 'Imersão e diagnóstico\n1 rota criativa\nArquivos finais' },
    { nome: 'Completo', desc: 'O projeto completo, pronto para lançar.', valor: '', parcelas: '3',
      itens: 'Tudo do Essencial\n2 rotas criativas\nAplicações e templates\nManual de uso' },
    { nome: 'Premium', desc: 'Projeto completo com campanha e acompanhamento.', valor: '', parcelas: '4',
      itens: 'Tudo do Completo\nCampanha de lançamento\n30 dias de suporte criativo' }
  ];

  const ler = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navegação privada */ } };

  // "3.000", "3000", "3.000,50" ou "R$ 2.500" -> número
  const numero = (txt) => {
    let t = String(txt || '').replace(/[^\d.,]/g, '');
    if (!t) return NaN;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return Number(t);
  };
  const reais = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

  const qtd = () => Number(form.querySelector('input[name="qtd"]:checked').value);

  // monta os blocos de valor conforme a quantidade escolhida, preservando o que já foi digitado
  const montarPlanos = (dados) => {
    const atuais = dados || lerPlanos();
    const n = qtd();
    plansBox.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const base = Object.assign({}, PADRAO[i], atuais[i] || {});
      // nome automático acompanha a quantidade (1 valor = "Investimento"; vários = nomes dos planos)
      if (n === 1 && (!atuais[0] || PADRAO.some((p) => p.nome === base.nome))) base.nome = 'Investimento';
      if (n > 1 && base.nome === 'Investimento') base.nome = PADRAO[i].nome;
      const el = tpl.content.firstElementChild.cloneNode(true);
      el.querySelector('.gp-plan__n').textContent = i + 1;
      el.querySelectorAll('[data-k]').forEach((f) => {
        const k = f.dataset.k;
        if (k === 'destaque') f.checked = base.destaque != null ? !!base.destaque : (n === 3 ? i === 1 : n === 2 && i === 1);
        else f.value = Array.isArray(base[k]) ? base[k].join('\n') : (base[k] ?? '');
      });
      if (n === 1) el.querySelector('[data-k="destaque"]').closest('label').hidden = true;
      plansBox.append(el);
      resumo(el);
    }
    qtdLabel.textContent = n === 1 ? '1 valor' : `${n} valores`;
  };

  const resumo = (el) => {
    const nome = el.querySelector('[data-k="nome"]').value.trim();
    const v = numero(el.querySelector('[data-k="valor"]').value);
    el.querySelector('.gp-plan__title').textContent = nome || 'Sem nome';
    el.querySelector('.gp-plan__price').textContent = Number.isFinite(v) ? `R$ ${reais(v)}` : '';
  };

  const lerPlanos = () => [...plansBox.querySelectorAll('.gp-plan')].map((el) => {
    const g = (k) => el.querySelector(`[data-k="${k}"]`);
    return {
      nome: g('nome').value.trim(), desc: g('desc').value.trim(), valor: g('valor').value.trim(),
      parcelas: g('parcelas').value, destaque: g('destaque').checked, itens: g('itens').value
    };
  });

  const coletar = () => {
    const f = new FormData(form);
    return {
      cliente: String(f.get('cliente') || '').trim(),
      projeto: String(f.get('projeto') || '').trim(),
      emissao: String(f.get('emissao') || ''),
      validadeDias: Number(f.get('validadeDias') || 0),
      qtd: qtd(),
      planos: lerPlanos()
    };
  };

  const salvarRascunho = () => gravar(RASCUNHO, JSON.stringify(coletar()));

  const validar = (d) => {
    const faltando = [];
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const marcar = (el, nome) => { el.setAttribute('aria-invalid', 'true'); faltando.push(nome); };
    if (!d.cliente) marcar(form.elements.cliente, 'nome do cliente');
    if (!d.projeto) marcar(form.elements.projeto, 'serviço');
    if (!d.emissao) marcar(form.elements.emissao, 'data de envio');
    plansBox.querySelectorAll('.gp-plan').forEach((el, i) => {
      const v = el.querySelector('[data-k="valor"]');
      if (!(numero(v.value) > 0)) { marcar(v, `valor ${i + 1}`); el.open = true; }
    });
    erro.hidden = !faltando.length;
    erro.textContent = faltando.length ? `Preencha: ${faltando.join(', ')}.` : '';
    return !faltando.length;
  };

  // dados -> link curto: os dados ficam guardados no servidor (/api/proposta) e o link vira /p/<id>.
  // Se o servidor não responder, cai no link longo com os dados embutidos (?d=), que também funciona.
  const linkLongo = (dados) => {
    const bytes = new TextEncoder().encode(JSON.stringify(dados));
    let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = new URL('./', location.href);
    url.searchParams.set('d', b64);
    return url.href;
  };

  const gerarLink = async () => {
    const d = coletar();
    if (!validar(d)) return null;
    // número automático (001/2026, 002/2026...), contado neste navegador
    const n = Number(ler(CONTADOR) || 1);
    d.numero = `${String(n).padStart(3, '0')}/${d.emissao.slice(0, 4)}`;
    gravar(CONTADOR, String(n + 1));
    const dados = {
      c: d.cliente, p: d.projeto, e: d.emissao, v: d.validadeDias, n: d.numero,
      pl: d.planos.map((p) => ({
        t: p.nome, d: p.desc, v: numero(p.valor), x: Number(p.parcelas), h: d.qtd > 1 && p.destaque ? 1 : 0,
        i: p.itens.split('\n').map((s) => s.trim()).filter(Boolean)
      }))
    };
    salvarRascunho();
    try {
      const r = await fetch('/api/proposta', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dados })
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const { id } = await r.json();
      return `${location.origin}/p/${id}`;
    } catch (e) {
      return linkLongo(dados);
    }
  };

  // evita gerar duas vezes ao mesmo tempo e mostra que está salvando
  const botaoGerar = form.querySelector('[type="submit"]');
  let gerando = null;
  const obterLink = async () => {
    if (linkInput.value) return linkInput.value;
    if (gerando) return gerando;
    botaoGerar.disabled = true; botaoGerar.textContent = 'Gerando…';
    gerando = gerarLink().finally(() => { botaoGerar.disabled = false; botaoGerar.textContent = 'Gerar proposta'; gerando = null; });
    const link = await gerando;
    if (link) { linkInput.value = link; result.hidden = false; }
    return link;
  };

  // eventos
  form.addEventListener('change', (e) => {
    if (e.target.name === 'qtd') { montarPlanos(); qtdAcc.open = false; }
    salvarRascunho();
  });
  form.addEventListener('input', (e) => {
    const plano = e.target.closest('.gp-plan');
    if (plano) resumo(plano);
    if (e.target.hasAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid');
    salvarRascunho();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (await obterLink()) linkInput.select();
  });
  document.getElementById('gp-open').addEventListener('click', async () => {
    // abre a aba já no clique (senão o navegador bloqueia como pop-up) e carrega o link quando ficar pronto
    const aba = linkInput.value ? null : window.open('', '_blank');
    const link = await obterLink();
    if (!link) { if (aba) aba.close(); return; }
    if (aba) aba.location.href = link; else window.open(link, '_blank', 'noopener');
  });
  document.getElementById('gp-copy').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(linkInput.value); }
    catch (err) { linkInput.select(); document.execCommand('copy'); }
    e.target.textContent = 'Copiado!';
    setTimeout(() => { e.target.textContent = 'Copiar'; }, 1600);
  });
  // qualquer edição invalida o link já gerado
  form.addEventListener('input', () => { result.hidden = true; linkInput.value = ''; });
  form.addEventListener('change', () => { result.hidden = true; linkInput.value = ''; });

  // estado inicial: rascunho salvo ou valores padrão
  let r = null;
  try { r = JSON.parse(ler(RASCUNHO) || 'null'); } catch (e) { r = null; }
  if (r) {
    ['cliente', 'projeto', 'emissao', 'validadeDias'].forEach((k) => { if (r[k] != null) form.elements[k].value = r[k]; });
    const radio = form.querySelector(`input[name="qtd"][value="${r.qtd}"]`);
    if (radio) radio.checked = true;
  }
  if (!form.elements.emissao.value) {
    const h = new Date();
    form.elements.emissao.value = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  }
  montarPlanos(r ? r.planos : []);
})();
