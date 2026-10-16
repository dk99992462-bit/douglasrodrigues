// Modelo de proposta: preenche os campos [data-p] com window.PROPOSTA,
// monta os links do WhatsApp e o botão de salvar em PDF.
(() => {
  const P = Object.assign({
    cliente: 'Nome do Cliente', projeto: 'Identidade Visual', numero: '001/2026',
    emissao: '', validadeDias: 15, whatsapp: '5511919386035'
  }, window.PROPOSTA || {});

  // ?cliente=Nome%20da%20Marca troca o nome do cliente sem editar o arquivo
  const url = new URLSearchParams(location.search);
  if (url.get('cliente')) P.cliente = url.get('cliente');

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
    document.querySelectorAll('details').forEach((d) => { d.open = true; });
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    window.print();
  });
})();
