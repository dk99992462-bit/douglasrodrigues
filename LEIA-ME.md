# Portfólio — Douglas Rodrigues

Site estático (HTML + CSS + JS, sem build). Abra `index.html` no navegador ou publique a pasta `site/` em qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger).

## O que falta preencher
- **Contato** (`index.html`, seção 07): preenchido (WhatsApp, e-mail, LinkedIn, Instagram e Behance).
- **Experiência** (seção 05): empresa, cargo e período. Remova a classe `xp__row--todo` das linhas preenchidas.
- **Projetos**: os 6 projetos vêm do Behance (behance.net/drdesigner01). Capas em `assets/projetos/*-capa.jpg`
  e galerias em `assets/projetos/<projeto>/`. Confirme a autorização dos clientes antes de publicar.
- **Estudos de caso** (`cases/*.html`): cada página tem Contexto + galeria + link do Behance. Há blocos
  comentados de Desafio, Meu papel e Resultado para preencher quando tiver informações reais.

## Personalizar
- Cores e fontes: variáveis no topo de `styles.css` (`--grad-a` e `--grad-b` formam o degradê roxo→rosa).
- Para adicionar um projeto: copie um `<li class="project">` em `index.html` e duplique um arquivo em `cases/`.
- Imagem do hero: `assets/hero.jpg`.

## Cursor
- Cursor personalizado (baseado em `hero-cursor-template.html`): criado pelo `script.js` em todas as páginas.
  Só aparece com mouse/trackpad e quando "reduzir movimento" está desligado. Ajuste a suavidade em `SMOOTH` (maior = mais suave).
  Para um elemento que não é link ganhar o efeito de hover, adicione `data-cursor="hover"`.


## Efeito de rolagem do hero
- Baseado em `efeito-rolagem.html`: no desktop o hero fica preso no topo, encolhe, esmaece e arredonda os cantos
  enquanto a faixa de especialidades e os Projetos sobem por cima; o texto do hero sobe a 30% da velocidade.
- Desligado no celular (≤ 860px ou quando o hero é mais alto que a tela) e com "reduzir movimento".
- Ajustes em `script.js`: `ESCALA`, `OPACIDADE`, `PARALLAX` e `RAIO`.

## Sobre mim: mosaico com rolagem
- Baseado em `seção 02 mosaico-scroll.html`: a foto do centro (`assets/sobre.jpg`) começa cobrindo a tela e recua
  até virar um mosaico de 7 imagens; o título acende palavra por palavra e no fim entram o rótulo e o selo "Ver projetos".
- Imagens laterais: projetos do Behance em `assets/projetos/`. Troque os `src` dentro de `.mosaico-midia` em `index.html`.
- Duração da animação: `.mosaico-curso` (200vh) e pausa final: `.mosaico-pausa` (50vh) em `styles.css`.
- No celular só a coluna do meio aparece; com "reduzir movimento" o mosaico fica estático.

## Responsivo (testado em 375, 768, 1024×768, 1280×720, 1440 e 1920)
- Celular (≤ 860px): foto do hero em cima, nome sobre o fim da foto e botões na primeira tela;
  menu "hambúrguer" com todos os links (também nas páginas de case).
- ≤ 480px: a etiqueta "direção de arte" e o texto de apoio do hero ficam ocultos para caber na tela.
- Projetos: 2 colunas no tablet (601–860px) e 1 coluna no celular.
- Mosaico "Sobre": 3 colunas a partir de 600px; abaixo disso só a coluna do meio.
- 861–1200px: a foto do hero é deslocada para o rosto não ficar atrás do texto da direita.

## Proposta comercial (`proposta/`)

Modelo de proposta no visual do portfólio (estrutura inspirada em `ref proposta.png`). Fica em `/proposta/`, com `noindex` para não aparecer no Google.

- **Dados do cliente:** edite o bloco `window.PROPOSTA` no topo de `proposta/index.html` (cliente, projeto, número, data de emissão, validade em dias, WhatsApp). A validade é calculada sozinha.
- **Atalho:** `/proposta/?cliente=Nome%20da%20Marca` troca só o nome do cliente, sem editar o arquivo.
- **Escopo, etapas, planos, condições e FAQ:** edite direto no HTML. Os valores dos planos são exemplos.
- Os botões dos planos e "Aprovar pelo WhatsApp" abrem o WhatsApp com a mensagem pronta (proposta, cliente e plano).
- "Salvar em PDF" abre a impressão do navegador com o FAQ aberto e sem menu.
- **Interações:** a pilha de 5 projetos (seção "O projeto") traz para a frente o card sob o mouse; ao lado do escopo há um carrossel de um projeto por vez (`data-autoplay` em ms); "Marcas que já confiaram" usa o carrossel 3D curvo do modelo `carrossel-3d.html` (clique no card do centro abre o case).
- **Gerador (`proposta/gerar.html`):** formulário com cliente, serviço, data de envio, validade e uma sanfona para escolher 1, 2 ou 3 valores (nome, valor, parcelamento, descrição, itens e qual fica em destaque). "Gerar proposta" cria o link `proposta/?d=...` com os dados embutidos; "Acessar proposta" abre o link. O rascunho fica salvo no navegador.
- **Link curto:** o gerador salva os dados no Vercel Blob (store `propostas`, via `api/proposta.js`) e devolve `douglasrodrigues.vercel.app/p/<código>`; `vercel.json` reescreve `/p/:id` para a página da proposta. Se o servidor falhar, o gerador usa o link longo `?d=`, que continua funcionando.

## Diagnóstico (`diagnostico/`)

Template de diagnóstico para prospecção, no visual do portfólio. Link do cliente: `/d/<nome>`, que carrega `diagnostico/dados/<nome>.json` (sem nome, abre o exemplo).

- **Novo diagnóstico:** copie `diagnostico/dados/exemplo.json`, renomeie (ex.: `clinica-x.json`, só letras minúsculas, números e hífen) e troque as informações. O link fica `/d/clinica-x`.
- **Campos:** empresa, domínio, data, WhatsApp; `hero` (título em 2 linhas, texto e 4 números com `tom` ruim/bom/medio/neutro); `hoje` (texto, notas do PageSpeed 0–100, bloco "Como foi medido"); `frentes` (cada uma com achados: prioridade alta/media/baixa, título, texto, dados `[rótulo, valor, tom]` e "O que eu faço"); `comecar` (lista de prioridades); `resumo` (fechamento e botão do WhatsApp).
- Nos textos, `**assim**` vira negrito. A segunda linha de cada título sai em serifa com o degradê.
