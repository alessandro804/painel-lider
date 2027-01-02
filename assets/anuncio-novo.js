// ═══════════════════════════════════════════════════════════════════════════
// CRIAR ANÚNCIO — TELA NOVA (v33k.2199, Ondas 3 e 4)
// ───────────────────────────────────────────────────────────────────────────
// Mora FORA do index.html, carregada sob demanda. Decisão do Alessandro em
// 31/08, e ela tem um preço que está pago junto: a REGRA DE OURO passa a valer
// para dois arquivos. O `qa_sintaxe_painel` parseia este arquivo também, e
// FALHA se ele não estiver ao lado do painel. Checagem que pode ser pulada em
// silêncio é como o painel morreu em 30/08.
//
// POR QUE FORA: o painel estava em 6,77 MB com teto de 7 MB, ou seja 237 KB de
// folga. Uma tela de sete etapas com matriz de variações e galeria por
// variação não cabe nisso com margem para melhorar depois.
//
// ★ O RASCUNHO É A MÁQUINA DE ESTADOS, ESTA TELA É UMA VISTA DELE. Nada aqui
//   guarda estado que não esteja no banco. Sem localStorage: o estado é do
//   rascunho (v33k.2196), e duas abas abertas na mesma conta não podem ter
//   duas verdades.
//
// ★ ONDAS 3 e 4 (esta): produto, variações, fotos e embalagem, com autosave.
//   Destinos e ficha por canal são a Onda 5, IA é a 6, envio é a 7. As etapas
//   que ainda não existem NÃO aparecem como aba vazia: a tela termina em
//   "Salvar rascunho" e diz o que vem depois.
//
// ★ REGRAS DA CASA: sem emoji, sem travessão no texto da tela, sem ícone de
//   interrogação, sem confirm/alert/prompt do navegador.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  // ★★★★★ v33k.2800: ESTE ARQUIVO DIZ DE QUE LEVA ELE É.
  // ─────────────────────────────────────────────────────────────────────────
  // O BUG DE 11/10 NASCEU AQUI, e não no código: o painel pede este arquivo
  // com `?v=` + a versão dele (cache-busting desde sempre), mas o `?v=` só
  // engana o cache do NAVEGADOR. Se os bytes no servidor são velhos, o
  // GitHub Pages serve os velhos e o painel não tem como saber.
  //
  // Foi o que aconteceu: o painel estava na v33k.2799 e este arquivo, no ar,
  // era de ANTES da v33k.2768. Sem a v33k.2768 não existe
  // `editandoProdutoId`, então "editar" abria em modo CRIAÇÃO, o botão dizia
  // "Disponibilizar para os dropers" e salvar fazia POST: produto DUPLICADO
  // na vitrine do Drop Vip, com o original intacto do lado. Nenhum erro na
  // tela, nenhum erro no log. Um dia inteiro de caça para achar um arquivo
  // que não subiu.
  //
  // ★ O SELO NÃO CONSERTA O ESQUECIMENTO, ELE O TORNA VISÍVEL. O painel
  //   compara o que PEDIU com o que RECEBEU e avisa. Divergência de selo é
  //   sintoma, não diagnóstico: pode ser arquivo velho no servidor (o caso
  //   dele) ou deploy no meio do caminho (painel novo, assets ainda não).
  //   Nos dois a conduta é a mesma, subir este arquivo.
  //
  // ★★ E A EDIÇÃO DO DROP PASSA A SER BARRADA quando este arquivo é velho
  //   demais para ela, lá no painel (`_dropEditarProduto`). O aviso avisa; o
  //   que impede a duplicação é a trava. Ver o comentário de lá.
  // ★★★★ v33k.2850: O SELO ESTAVA PARADO NA 2832, dezoito levas atras, e a
  //   `qa_selo_do_arquivo_solto` (S2) estava VERMELHA por isso ANTES desta leva
  //   — conferido rodando a suite contra o zip intocado. O selo so quer dizer
  //   "de que leva e o arquivo que o servidor esta servindo", e este arquivo
  //   viaja em TODA entrega: declarar a leva atual e verdade, nao enfeite.
  //   ★ Nada mais mudou aqui. Se ele subir o painel e esquecer este arquivo, o
  //     banner do superadmin volta a aparecer — que e exatamente o servico dele.
  // ★★★★★ v33k.2860: O SELO FICOU PARADO NA 2854 DE NOVO, e por CINCO levas
  //   (2855 a 2859, a frente inteira de e-mail e login). Eu carimbei os sete
  //   lugares que a minha lista dizia e este nao estava nela — a conta certa e
  //   OITO, e o oitavo e este arquivo. A `qa_selo_do_arquivo_solto` (S2)
  //   reprovou e foi ela que contou; o zip intocado da 2854 passava porque la
  //   painel e arquivo solto estavam na MESMA leva, que e justamente o que S2
  //   cobra. ★ A comparacao no painel e de string exata contra
  //   `_DIAG_VERSAO_PAINEL`, entao "quase igual" nao existe: ou e a mesma
  //   leva, ou o superadmin ve a tarja.
  // ★★★★★ v33k.3038: E FICOU PARADO DE NOVO, pela TERCEIRA vez, agora por SEIS
  //   levas (3033 a 3037). A `qa_selo_do_arquivo_solto` (S2) estava VERMELHA no
  //   zip entregue, conferido rodando a suite contra ele intocado:
  //   `solto=3032 painel=3037`. Os dois avisos acima dizem exatamente isto, e
  //   mesmo assim aconteceu — o que significa que o problema nao e falta de
  //   aviso, e que o `qa_carimbos_coerentes` confere SETE carimbos e este e o
  //   OITAVO, fora da lista dele. Enquanto a lista nao for oito, so a S2 pega,
  //   e so quando alguem a roda.
  var LEVA = 'v33k.4351-o-sistema-menor-no-computador';
  window.LC_ANUNCIO_NOVO_LEVA = LEVA;

  var API = '/api/anuncio-rascunhos';
  var ETAPAS = [
    // ★★ v33k.2210: VARIAÇÕES DEIXOU DE SER ETAPA. Pedido de 31/08: a escolha
    //   "com variações" ou "sem variação" e a montagem delas passam para a
    //   PRIMEIRA etapa, ANTES da descrição. O motivo não é arrumação: a IA
    //   escrevia guia de tamanhos em centímetros para um pneu, porque gerava a
    //   descrição sem saber se o produto tem variação. O dado precisa existir
    //   antes de a descrição ser gerada.
    { id: 'produto', titulo: 'Produto' },
    // ★ v33k.2205: DESTINOS VEM ANTES DE FOTOS, e não é preferência de ordem.
    //   As regras de foto dependem do canal: o Mercado Livre publica foto por
    //   variação e não usa foto geral; a Shopee usa foto geral e aceita
    //   exatamente UMA por variação, que é a capa. Pedir as fotos antes de
    //   saber para onde vai é pedir para a pessoa subir o que não serve.
    { id: 'destinos', titulo: 'Destinos' },
    { id: 'fotos', titulo: 'Fotos' },
    { id: 'embalagem', titulo: 'Embalagem' },
    { id: 'ficha', titulo: 'Ficha por canal' },
    // ═══════════════════════════════════════════════════════════════════
    // ★★★★★ v33k.3560: PREÇOS VEM DEPOIS DA FICHA, e a ordem é o pedido.
    // ───────────────────────────────────────────────────────────────────
    // Ele disse em 22/11: *"puxa da categoria, logo devido a isso deve ficar
    // após a aba de categoria e atributos"*. O motivo é o Mercado Livre: a
    // comissão de lá depende da CATEGORIA, e categoria é o que a etapa
    // anterior resolve. Preço antes da categoria seria preço com a comissão
    // de outra coisa.
    //
    // ★★★★ E DEPOIS DE DESTINOS pelo mesmo tipo de razão: cada canal tem a
    //   taxa dele, e sem saber para onde o anúncio vai não há quantos preços
    //   calcular. Era o que ele queria dizer com *"colocar as tabelas de
    //   preços depois da seleção do Marketplace que vai vender"*.
    { id: 'precos', titulo: 'Preços' },
    { id: 'conferencia', titulo: 'Conferência e envio' },
  ];
  // ★★ v33k.2637: O MODO DROP. O fornecedor cria o produto do catalogo do
  //   Dropshipping por ESTA tela (pedido do Alessandro em 20/09: "abra o mesmo
  //   modal e siga o mesmo fluxo de criacao de anuncio novo"). Sem Destinos,
  //   Embalagem e Ficha: produto do Drop nao e anuncio de canal nenhum; quem
  //   escolhe o canal e o droper, depois. A ultima etapa vira Disponibilizar.
  //   O modo mora em `dados.modoDrop`, entao o rascunho reaberto continua Drop.
  var ETAPAS_DROP = [
    { id: 'produto', titulo: 'Produto' },
    { id: 'fotos', titulo: 'Fotos' },
    { id: 'drop', titulo: 'Disponibilizar' },
  ];
  // ═══════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3564: AS LOJAS SE ESCOLHEM UMA VEZ POR FILA.
  // ───────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 22/11: *"no primeiro anúncio selecionei Shopee, Mercado
  // Livre, Shein e Tik Tok em lojas que iria exportar, ao chegar no produto
  // número 2 deveria já estar pré selecionado as mesmas lojas anteriores,
  // melhor, na verdade poderia sumir essa subpágina, aparecer apenas no
  // anúncio número 1, as lojas que selecionar aqui já fica padrão para os
  // demais anúncios"*.
  //
  // ★★★★★ E ERA PIOR QUE REPETICAO: no print dele o segundo anuncio tinha SO
  //   a Shopee, porque a escolha do primeiro nao atravessava. Ele acertava as
  //   quatro lojas, os precos e a ficha dos quatro canais no produto 1, e o
  //   produto 2 comecava do zero com uma loja so. A mesma queixa de 22/11 ja
  //   tinha sido feita sobre o modal do fim do fluxo (*"fica bagunça
  //   selecionarmos algumas lojas e definirmos os preços e depois no modal
  //   pedir para selecionar lojas novamente"*), e a v33k.3558 consertou la.
  //   Esta e a mesma regra, um passo antes.
  //
  // ★★★★ A ETAPA SOME, E NAO E UMA PORTA TRANCADA: a escolha dele de 22/11 foi
  //   *"um link para reabrir"*, entao a linha herdada tras um "Trocar lojas"
  //   que devolve a etapa, so naquele anuncio.
  //
  // ★★★ `_destinosHerdados()` e o unico lugar que decide: etapas, linha da
  //   tela e aplicacao leem daqui. Tres leitores com tres contas seria a
  //   divergencia que esta frente ja pagou caro.
  // ═══════════════════════════════════════════════════════════════════════
  function _filaAtual() {
    return (typeof window !== 'undefined') ? window.lcAnuncioNovoFila : null;
  }
  function _destinosHerdados() {
    var f = _filaAtual();
    if (!f || !(f.n > 1)) return null;
    var d = f.destinosPadrao;
    return (Array.isArray(d) && d.length) ? d : null;
  }
  function _escondeDestinos() {
    return !!_destinosHerdados() && !estado._mostrarDestinos;
  }
  function etapas() {
    if (estado && estado.dados && estado.dados.modoDrop) return ETAPAS_DROP;
    if (!_escondeDestinos()) return ETAPAS;
    return ETAPAS.filter(function (e) { return e.id !== 'destinos'; });
  }
  // A que falta, declarada para a tela poder dizer o que vem, sem fingir aba
  // que não funciona.
  // Todas as etapas existem agora. A lista fica vazia de propósito, e o
  // rodapé some quando ela está vazia: rodapé prometendo o que já chegou é
  // pior que rodapé nenhum.
  var ETAPAS_FUTURAS = [];

  // Cache das lojas e das fichas, por sessão da tela. Buscar de novo a cada
  // desenho faria uma chamada por tecla digitada.
  var cacheLojas = null;
  var cacheFichas = {};
  var buscandoFicha = false;

  var estado = {
    rascunhoId: null,
    etapa: 'produto',
    dados: {},
    destinos: [],
    sugestoes: {},
    // v33k.2488: o que a IA NAO conseguiu, por campo
    recusados: {},
    // v33k.3561: a estimativa de peso e medidas roda UMA vez por rascunho, e
    //   sozinha. Declaradas aqui porque `undefined` funcionaria por acidente
    //   e quem le o estado nao saberia que elas existem.
    estimouEmbalagem: false,
    estimandoEmbalagem: false,
    enviando: false,
    envioErro: null,
    salvando: false,
    sujo: false,
    erro: null,
  };
  var timerSalvar = null;

  // ── infraestrutura mínima, sempre sob typeof: esta tela não pode derrubar
  //    o painel se um helper mudar de nome lá dentro.
  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }
  function avisar(msg) {
    if (typeof window.lcAlert === 'function') window.lcAlert(msg);
    else toast(msg);
  }
  function confirmar(msg) {
    if (typeof window.lcConfirm === 'function') return window.lcConfirm(msg);
    return Promise.resolve(true);
  }
  function icones(el) {
    if (typeof window.lcHydrateIcons === 'function') window.lcHydrateIcons(el);
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function base() {
    return (typeof window.BACKEND_URL === 'string' && window.BACKEND_URL) ? window.BACKEND_URL : '';
  }
  function cabecalhos() {
    var h = { 'Content-Type': 'application/json' };
    if (typeof window.getApiToken === 'function') h['x-api-token'] = window.getApiToken();
    try {
      var t = localStorage.getItem('lider_token_login');
      if (t) h['Authorization'] = 'Bearer ' + t;
    } catch (e) { /* navegador sem storage: segue com o token de api */ }
    return h;
  }

  async function chamar(caminho, opcoes) {
    var o = opcoes || {};
    var r = await fetch(base() + API + (caminho || ''), {
      method: o.metodo || 'GET',
      headers: cabecalhos(),
      body: o.corpo ? JSON.stringify(o.corpo) : undefined,
    });
    var j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    // ★ Erro do servidor NÃO vira objeto vazio. Foi assim que exportação
    //   recusada virou "sumiu" para o usuário em 31/08.
    if (!r.ok || !j || j.ok !== true) {
      var erro = (j && j.erro) || ('O servidor respondeu ' + r.status + '.');
      throw new Error(erro);
    }
    return j;
  }

  // ═════════════════════════════════════════════════════════════════════════
  // AUTOSAVE
  // O relógio das 72 horas conta da última edição, então salvar é também o que
  // mantém o rascunho vivo.
  // ═════════════════════════════════════════════════════════════════════════
  function marcarSujo() {
    estado.sujo = true;
    pintarStatus();
    if (timerSalvar) clearTimeout(timerSalvar);
    timerSalvar = setTimeout(function () { salvar(); }, 1200);
  }

  async function salvar(opts) {
    var o = opts || {};
    if (estado.salvando) return;
    if (!estado.sujo && !o.forcar) return;
    estado.salvando = true;
    estado.erro = null;
    pintarStatus();
    try {
      var corpo = { dados: estado.dados, etapa: estado.etapa, destinos: estado.destinos };
      if (Array.isArray(estado.dados.fotosStorage)) corpo.fotosStorage = estado.dados.fotosStorage;
      if (!estado.rascunhoId) {
        var criado = await chamar('', { metodo: 'POST', corpo: corpo });
        estado.rascunhoId = criado.rascunho.id;
      } else {
        await chamar('/' + estado.rascunhoId, { metodo: 'PUT', corpo: corpo });
      }
      estado.sujo = false;
    } catch (e) {
      // ★ Falha de gravação NÃO é silenciosa e NÃO limpa o sujo: o que a
      //   pessoa digitou continua na tela e continua pendente de salvar.
      estado.erro = e.message;
    }
    estado.salvando = false;
    pintarStatus();
  }

  function pintarStatus() {
    var el = document.getElementById('lcAnStatus');
    if (!el) return;
    if (estado.erro) {
      el.textContent = 'Não consegui salvar: ' + estado.erro;
      el.style.color = 'var(--lc-danger)';
      return;
    }
    if (estado.salvando) { el.textContent = 'Salvando...'; el.style.color = 'var(--lc-muted-2)'; return; }
    if (estado.sujo) { el.textContent = 'Alterações pendentes'; el.style.color = 'var(--lc-muted-2)'; return; }
    el.textContent = estado.rascunhoId ? 'Rascunho salvo' : 'Rascunho ainda não iniciado';
    el.style.color = 'var(--lc-primary)';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // VARIAÇÕES: nome e valores LIVRES, digitados por quem cria.
  // Nada de cor e tamanho fixos: a tela precisa servir para qualquer nicho.
  // ═════════════════════════════════════════════════════════════════════════
  function variacoes() {
    if (!Array.isArray(estado.dados.variacoes)) estado.dados.variacoes = [];
    return estado.dados.variacoes;
  }

  function combinacoes() {
    // ★ Produto marcado como SEM variação não tem matriz, mesmo que sobrem
    //   dimensões montadas antes da troca. Senão o anúncio sairia com
    //   variações que a pessoa disse não ter.
    if (estado.dados.temVariacoes === false) return [];
    var vs = variacoes().filter(function (v) { return v.nome && (v.valores || []).length; });
    if (!vs.length) return [];
    var saida = [[]];
    vs.forEach(function (v) {
      var proxima = [];
      saida.forEach(function (linha) {
        v.valores.forEach(function (valor) {
          proxima.push(linha.concat([{ nome: v.nome, valor: valor }]));
        });
      });
      saida = proxima;
    });
    return saida;
  }

  function rotuloCombinacao(c) {
    return c.map(function (x) { return x.valor; }).join(' / ');
  }

  // ═════════════════════════════════════════════════════════════════════════
  // ★★ A MATRIZ PRECISA EXISTIR NO RASCUNHO, NÃO SÓ NA TELA.
  // ───────────────────────────────────────────────────────────────────────
  // ACHADO ANDANDO PELA TELA, antes do teste em produção: a matriz era
  // desenhada na hora a partir das dimensões, e `dados.combinacoes` só ganhava
  // chave quando a pessoa DIGITAVA um SKU ou estoque naquela linha.
  //
  // Efeito: um produto com 4 combinações onde a pessoa preencheu o SKU de uma
  // ia para o marketplace com UMA variação. As outras três não existiam para
  // ninguém, nem na conferência (que contava 1) nem na exportação. Sem erro,
  // sem aviso: o anúncio subia menor do que a tela mostrava.
  //
  // Agora a matriz é materializada no rascunho a cada mudança de dimensão, e
  // as chaves que deixaram de existir são PODADAS: tirar uma variação não pode
  // deixar combinação fantasma que ninguém vê e o marketplace publica.
  // ═════════════════════════════════════════════════════════════════════════
  // ═════════════════════════════════════════════════════════════════════════
  // SKU E ESTOQUE EM MASSA (Onda 10)
  // ───────────────────────────────────────────────────────────────────────
  // Mesma normalização do gerador que o painel já usa (`gerarSkusEansProduto`):
  // sem acento, maiúscula, hífen entre os pedaços, e desempate por sufixo
  // numérico quando o SKU repetiria.
  //
  // ★ A DIFERENÇA: o do painel monta `SKU-COR-TAMANHO`, porque nasceu para
  //   calçado. Este monta `PREFIXO-<valor de cada dimensão>`, qualquer que
  //   seja o nome delas. Em "Voltagem / Potência" sai `AQ-110V-1500W`, e não
  //   um SKU com dois campos vazios.
  //
  // ★ NÃO SOBRESCREVE O QUE JÁ ESTÁ PREENCHIDO, igual ao do painel: quem
  //   digitou um SKU à mão tem motivo, e o botão é de preencher o que falta.
  function _pedacoSku(v) {
    return String(v == null ? '' : v)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toUpperCase().replace(/[^A-Z0-9\s.\-\/]/g, '').trim().replace(/[\s-]+/g, '-');
  }

  function skusEmMassa(prefixo, combos, jaPreenchidos) {
    var base = String(prefixo == null ? '' : prefixo).replace(/^[.,;\s-]+|[.,;\s-]+$/g, '').trim();
    var usados = {};
    (jaPreenchidos || []).forEach(function (x) { if (x) usados[String(x).trim()] = true; });
    var saida = {};
    (combos || []).forEach(function (chave) {
      var pedacos = String(chave).split(' / ').map(_pedacoSku).filter(Boolean);
      var sku = [base].concat(pedacos).filter(Boolean).join('-');
      if (!sku) return;
      if (usados[sku]) {
        var n = 2;
        while (usados[sku + '-' + n]) n++;
        sku = sku + '-' + n;
      }
      usados[sku] = true;
      saida[chave] = sku;
    });
    return saida;
  }

  // ★★ v33k.2219: PREÇO, EAN E PROMOCIONAL VIVEM NA VARIAÇÃO.
  //   Pedido de 01/09. Antes o preço era um campo só, no nível do produto, o
  //   que só serve para catálogo onde toda variação custa igual. Chuteira 34 e
  //   44 não custam igual, e promoção quase nunca é a mesma em toda a grade.
  function _celulaCombo(chave, campo, valor, largura, dica) {
    return '<td style="padding:7px 10px;border-top:1px solid #f1f5f9">'
      + '<input class="lc-an-combo" data-chave="' + esc(chave) + '" data-campo="' + campo + '" '
      + 'value="' + esc(valor == null ? '' : valor) + '"'
      + (dica ? ' placeholder="' + esc(dica) + '"' : '')
      + ' style="width:' + largura + ';padding:5px 7px;border:1px solid var(--lc-border);border-radius:6px"></td>';
  }

  // Vírgula, ponto e vírgula e quebra de linha. Os três aparecem em colagem de
  // planilha, e nenhum deles é nome de valor de variação.
  var SEPARADOR = /[,;\n\r\t]/;

  // Guarda o que estiver escrito, separando pelos separadores acima. Devolve o
  // foco à MESMA linha depois do redesenho, a menos que o disparo tenha sido a
  // saída do campo (aí roubar o foco de volta impediria o próximo clique).
  function guardarValores(indice, texto, opts) {
    var v = variacoes()[indice];
    if (!v) return;
    var atuais = (v.valores || []).slice();
    var novos = [];
    var repetidos = [];
    String(texto == null ? '' : texto).split(SEPARADOR).forEach(function (pedaco) {
      var valor = pedaco.trim();
      if (!valor) return;
      // Repetido tanto contra o que já estava quanto contra o próprio lote: a
      // pessoa cola "P, M, G, M" e o segundo M não pode virar chip.
      if (atuais.indexOf(valor) >= 0 || novos.indexOf(valor) >= 0) {
        if (repetidos.indexOf(valor) < 0) repetidos.push(valor);
        return;
      }
      novos.push(valor);
    });

    if (!novos.length && !repetidos.length) return;   // só espaço: nada a fazer
    if (novos.length) {
      v.valores = atuais.concat(novos);
      marcarSujo();
    }
    if (repetidos.length) {
      toast(repetidos.length === 1
        ? ('"' + repetidos[0] + '" já está na lista.')
        : (repetidos.length + ' valores já estavam na lista: ' + repetidos.join(', ')));
    }

    var campo = document.querySelector('.lc-an-novo-valor[data-var="' + indice + '"]');
    if (campo) campo.value = '';
    desenharEtapa();
    if (opts && opts.semFoco) return;
    // ★ Depois do redesenho o elemento é OUTRO: procurar de novo pelo
    //   `data-var` é o que devolve o cursor à linha certa. `desenharEtapa` é
    //   síncrono nesta etapa, então o novo campo já existe aqui.
    var depois = document.querySelector('.lc-an-novo-valor[data-var="' + indice + '"]');
    if (depois) depois.focus();
  }

  // ★★ A ORDEM DOS VALORES É A ORDEM DA GRADE: `combinacoes()` anda por
  //   `valores`, e é ela que o produto grava. O SKU, o preço, o estoque e as
  //   fotos são guardados pelo NOME do valor, então mudar a ordem não troca
  //   dado de linha nenhuma.
  function moverValor(indice, de, para) {
    var v = variacoes()[indice];
    var vals = v && v.valores;
    if (!vals || de === para || !(de in vals) || !(para in vals)) return false;
    vals.splice(para, 0, vals.splice(de, 1)[0]);
    marcarSujo();
    return true;
  }

  // ★ `pointer` e não `dragstart`: o arrastar nativo do navegador não funciona no
  //   dedo. O balão anda na tela enquanto é arrastado, e a etapa só é
  //   redesenhada ao soltar, porque redesenhar no meio mata o arrasto.
  function ligarArrasteDosChips() {
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-chip'), function (chip) {
      chip.addEventListener('pointerdown', function (ev) {
        if (ev.button || (ev.target.closest && ev.target.closest('.lc-an-tirar-valor'))) return;
        ev.preventDefault();
        // o campo de valor com texto pendente se guarda (e redesenha a etapa) ao
        // perder o foco. Ele sai do foco ANTES de o arrasto começar.
        var foco = document.activeElement;
        if (foco && foco.classList && foco.classList.contains('lc-an-novo-valor') && foco.value.trim()) { foco.blur(); return; }
        var caixa = chip.parentNode;
        var de = Number(chip.dataset.valor);
        chip.style.opacity = '.55';
        chip.style.cursor = 'grabbing';
        var mover = function (e) {
          if (e.pointerId !== ev.pointerId) return;
          var alvo = document.elementFromPoint(e.clientX, e.clientY);
          alvo = alvo && alvo.closest ? alvo.closest('.lc-an-chip') : null;
          if (!alvo || alvo === chip || alvo.parentNode !== caixa) return;
          // só passa do meio do vizinho em diante: sem isso, dois balões de
          // larguras diferentes ficam trocando de lugar sem parar
          var r = alvo.getBoundingClientRect();
          var depois = !!(chip.compareDocumentPosition(alvo) & 4);
          var passou = depois ? e.clientX > r.left + r.width / 2 : e.clientX < r.left + r.width / 2;
          if (passou) caixa.insertBefore(chip, depois ? alvo.nextSibling : alvo);
        };
        var soltar = function (e) {
          if (e.pointerId !== ev.pointerId) return;
          document.removeEventListener('pointermove', mover);
          document.removeEventListener('pointerup', soltar);
          document.removeEventListener('pointercancel', soltar);
          var para = Array.prototype.indexOf.call(caixa.querySelectorAll('.lc-an-chip'), chip);
          if (e.type === 'pointerup') moverValor(Number(chip.dataset.var), de, para);
          desenharEtapa();
        };
        document.addEventListener('pointermove', mover);
        document.addEventListener('pointerup', soltar);
        document.addEventListener('pointercancel', soltar);
      });
    });
  }

  function sincronizarCombinacoes() {
    var atuais = combinacoes().map(rotuloCombinacao);
    if (!estado.dados.combinacoes || typeof estado.dados.combinacoes !== 'object') {
      estado.dados.combinacoes = {};
    }
    var mapa = estado.dados.combinacoes;
    var mudou = false;
    atuais.forEach(function (chave) {
      if (!mapa[chave]) { mapa[chave] = {}; mudou = true; }
    });
    Object.keys(mapa).forEach(function (chave) {
      if (atuais.indexOf(chave) < 0) { delete mapa[chave]; mudou = true; }
    });
    return mudou;
  }

  // ═════════════════════════════════════════════════════════════════════════
  // DESENHO
  // ═════════════════════════════════════════════════════════════════════════
  // A ação de IA fica NO CAMPO que ela preenche, ao lado do rótulo. Barra de
  // botões no topo da etapa obriga a pessoa a adivinhar qual botão mexe em
  // qual campo.
  function campo(rotulo, id, valor, tipo, dica, acao) {
    return '<label style="display:block;margin-bottom:14px">'
      + '<span style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:5px">'
      + '<span>' + esc(rotulo) + '</span>' + (acao || '') + '</span>'
      + '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + esc(valor || '') + '" '
      + 'style="width:100%;padding:9px 11px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:14px">'
      + (dica ? '<span style="display:block;font-size:11px;color:var(--lc-muted-2);margin-top:4px">' + esc(dica) + '</span>' : '')
      + '</label>';
  }

  function etapaProduto() {
    var d = estado.dados;
    var comVar = d.temVariacoes === true;
    var escolheu = d.temVariacoes === true || d.temVariacoes === false;

    // ★★ A ESCOLHA VEM ANTES DE TUDO QUE A IA ESCREVE. Sem ela, a descrição
    //   saía com guia de tamanhos em centímetros para um pneu: a IA não tinha
    //   como saber que aquele produto não tem grade.
    var escolha = '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px;margin-bottom:16px">'
      + '<div style="font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:8px">Este anúncio tem variações?</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + ['sim', 'nao'].map(function (op) {
        var ativo = (op === 'sim') === comVar && escolheu;
        return '<button class="lc-an-temvar" data-op="' + op + '" style="border:1px solid '
          + (ativo ? 'var(--lc-primary)' : 'var(--lc-border-2)') + ';background:'
          + (ativo ? 'var(--lc-primary)' : '#fff') + ';color:' + (ativo ? '#fff' : 'var(--lc-ink-2)')
          + ';border-radius:8px;padding:9px 16px;cursor:pointer;font-size:13px;font-weight:700">'
          + (op === 'sim' ? 'Anúncio com variações' : 'Anúncio sem variação') + '</button>';
      }).join('')
      + '</div>'
      + (escolheu ? '' : '<div style="font-size:12px;color:var(--lc-muted-2);margin-top:8px">'
        + 'Escolha para liberar a descrição. A IA precisa saber disso antes de escrever.</div>')
      + '</div>';

    var identificacao = campo('Nome do anúncio', 'lcAnNome', d.nome, 'text', 'É o título que o comprador vê.', botaoIA('titulo'))
      + sugestaoDoCampo('titulo')
      + campo('SKU pai', 'lcAnSku', d.sku)
      + campo('Marca', 'lcAnMarca', d.marca)
      + campo('EAN ou GTIN', 'lcAnEan', d.ean, 'text', 'Deixe vazio se o produto não tiver código de barras.');

    var blocoVar = comVar ? blocoVariacoes() : '';

    // ★ Termos de busca ANTES da descrição, e eles entram no fim dela quando
    //   a descrição é gerada: é o que ajuda o comprador a achar o anúncio.
    var termos = campo('Termos de busca', 'lcAnPalavras', d.palavrasChave, 'text',
      'Separados por vírgula. Quando você gerar a descrição, eles entram no fim dela.',
      botaoIA('palavrasChave'))
      + sugestaoDoCampo('palavrasChave');

    var descricao = '<label style="display:block;margin-bottom:14px">'
      + '<span style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:5px">'
      + 'Descrição' + (escolheu ? botaoIA('descricao') : '') + '</span>'
      + '<textarea id="lcAnDescricao" rows="7" style="width:100%;padding:9px 11px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:14px;resize:vertical">'
      + esc(d.descricao || '') + '</textarea>'
      + '</label>'
      + sugestaoDoCampo('descricao');

    // O que veio da extensão: o que conferir antes de publicar, e a ficha lida na página.
    var rf = d.referencia && d.referencia.titulo ? d.referencia : null;
    var ref = rf ? '<div id="lcAnReferencia" style="border:1px solid var(--lc-border);border-radius:10px;padding:12px 14px;margin-bottom:16px;font-size:13px;line-height:1.5;color:var(--lc-ink-2);overflow-wrap:anywhere">'
      + '<b>Preenchido a partir de:</b> ' + esc(rf.titulo)
      + (typeof rf.preco === 'number' ? '<br>Preço dele: R$ ' + esc(rf.preco.toFixed(2).replace('.', ',')) : '')
      + (rf.vendidos ? '<br>Vendidos, como o canal mostra: ' + esc(rf.vendidos) : '')
      + '<br>Falta o seu estoque. Para não repetir o anúncio dele, use o botão da IA no nome e na descrição, e troque as fotos que não forem suas.'
      + ((rf.ficha || []).length ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">Ficha técnica lida (' + rf.ficha.length + ')</summary>'
        + rf.ficha.map(function (x) { return '<div style="margin-top:4px">' + esc(x.nome) + ': ' + esc(x.valor) + '</div>'; }).join('') + '</details>' : '')
      + '</div>' : '';
    identificacao = ref + identificacao;

    return '<div class="lc-an-etapa">'
      + identificacao + escolha + blocoVar + termos + descricao
      // ★ Sem variação, preço e estoque continuam aqui, porque não há linha
      //   onde colocá-los. COM variação, eles saem: dois lugares para o mesmo
      //   número é a pessoa preencher um e o outro valer.
      + (comVar ? ''
        // ★★★ v33k.3660: sem variacao, os dois precos ficam aqui, pelo mesmo
        //   motivo de sempre: nao ha linha onde coloca-los. O "Obrigatorio" saiu
        //   do com nota porque desde esta leva ele NAO e: um fornecedor que so
        //   vende sem nota preenche so o de baixo. O que e obrigatorio e ter
        //   UM dos dois, e quem cobra isso e a validacao da ultima etapa.
        : campo('Preço com nota', 'lcAnPreco', d.preco, 'text',
            'O que você recebe por peça quando o pedido sai com a sua nota fiscal.')
          + campo('Preço sem nota', 'lcAnPrecoSemNf', d.precoSemNf, 'text',
            'Opcional, e precisa ser menor que o de cima. Deixe vazio para vender só com nota.')
          + campo('Estoque', 'lcAnEstoque', d.estoque))
      + '</div>';
  }

  function blocoVariacoes() {
    var vs = variacoes();
    if (sincronizarCombinacoes()) marcarSujo();
    var linhas = vs.map(function (v, i) {
      var chips = (v.valores || []).map(function (valor, k) {
        return '<span class="lc-an-chip" data-var="' + i + '" data-valor="' + k + '" title="Arraste para mudar a ordem" style="display:inline-flex;align-items:center;gap:6px;background:#f1f5f9;border-radius:999px;padding:4px 10px;font-size:13px;margin:0 6px 6px 0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none">'
          + esc(valor)
          + '<button data-var="' + i + '" data-valor="' + k + '" class="lc-an-tirar-valor" style="border:0;background:transparent;cursor:pointer;color:var(--lc-muted-2);font-size:14px;line-height:1">x</button>'
          + '</span>';
      }).join('');
      return '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px;margin-bottom:12px">'
        + '<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">'
        + '<input class="lc-an-nome-var" data-var="' + i + '" value="' + esc(v.nome || '') + '" placeholder="Nome da variação, por exemplo Cor" '
        + 'style="flex:1;padding:8px 10px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:14px">'
        + '<button class="lc-an-tirar-var" data-var="' + i + '" style="border:1px solid var(--lc-danger-soft);background:#fff;color:var(--lc-danger);border-radius:8px;padding:8px 12px;cursor:pointer;font-size:13px">Remover</button>'
        + '</div>'
        + '<div class="lc-an-chips">' + chips + '</div>'
        + ((v.valores || []).length > 1
          ? '<div style="font-size:11.5px;color:var(--lc-muted-2);margin:0 0 2px">Arraste os valores para colocar na ordem certa. É a ordem em que eles aparecem no anúncio.</div>'
          : '')
        + '<input class="lc-an-novo-valor" data-var="' + i + '" placeholder="Digite os valores separados por vírgula, ou um por vez com Enter" '
        + 'style="width:100%;padding:8px 10px;border:1px dashed var(--lc-border-2);border-radius:8px;font-size:13px;margin-top:6px">'
        + '</div>';
    }).join('');

    var combos = combinacoes();
    var tabela = '';
    if (combos.length) {
      tabela = '<div style="margin-top:18px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px">'
        + '<span style="font-size:12px;font-weight:700;color:var(--lc-ink-2)">' + combos.length + ' combinação(ões)</span>'
        + '<span style="display:flex;gap:6px;flex-wrap:wrap">'
        + '<button id="lcAnSkuMassa" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
        + 'border-radius:8px;padding:6px 11px;cursor:pointer;font-size:12px">Montar SKUs</button>'
        + '<button id="lcAnEanMassa" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
        + 'border-radius:8px;padding:6px 11px;cursor:pointer;font-size:12px">Gerar EANs</button>'
        // ═══════════════════════════════════════════════════════════════
        // ★★★★★ v33k.3564: O PRECO SAIU DAQUI, E COM ELE OS DOIS BOTOES.
        // ───────────────────────────────────────────────────────────────
        // PEDIDO DELE EM 22/11: *"aqui ainda está com a coluna de preço sem
        // necessidade"*, olhando esta tabela.
        //
        // ★★★★★ E ELE ESTA CERTO POR CONSTRUCAO: desde a v33k.3560 o preco de
        //   venda nasce na etapa Precos, por CANAL, a partir do custo e da
        //   margem. Na resposta 4 dele daquele pedido: *"Por variação, todas
        //   as variações ficam com o mesmo valor"*. Duas telas para o mesmo
        //   numero e a pessoa preencher uma e a outra valer — que e a frase
        //   que este arquivo ja usou para tirar o `lcAnPreco` do ramo com
        //   variacao.
        //
        // ★★★★ O DROP CONTINUA COM AS DUAS COLUNAS DELE ("Voce recebe" e
        //   "Droper paga"), porque la nao ha etapa de Precos: o preco do Drop
        //   sai do fator do fornecedor, e aquelas colunas mostram as duas
        //   pontas do mesmo numero. Nao e preco de venda por variacao.
        // ═══════════════════════════════════════════════════════════════
        + (estado.dados.modoDrop
          ? '<button id="lcAnPrecoMassa" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
            + 'border-radius:8px;padding:6px 11px;cursor:pointer;font-size:12px">Preço com nota para todas</button>'
            // ★ v33k.3660: um botao por coluna. Um botao so que preenchesse as
            //   duas obrigaria a pessoa a limpar uma delas depois, e preencher
            //   as duas com o MESMO numero e justamente o que nao faz sentido:
            //   se os dois precos fossem iguais nao haveria dois modos.
            + '<button id="lcAnPrecoSemNfMassa" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
            + 'border-radius:8px;padding:6px 11px;cursor:pointer;font-size:12px">Preço sem nota para todas</button>'
          : '')
        + '<button id="lcAnEstoqueMassa" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
        + 'border-radius:8px;padding:6px 11px;cursor:pointer;font-size:12px">Estoque para todas</button>'
        + '</span></div>'
        + '<div style="max-height:260px;overflow:auto;border:1px solid var(--lc-border);border-radius:10px">'
        + '<table style="width:100%;border-collapse:collapse;font-size:13px">'
        + '<thead><tr style="background:#f8fafc"><th style="text-align:left;padding:8px 10px">Variação</th>'
        + '<th style="text-align:left;padding:8px 10px">SKU</th>'
        + '<th style="text-align:left;padding:8px 10px">Código de barras (EAN)</th>'
        // ★★★★★ v33k.3660: OS DOIS PRECOS MORAM AQUI, na linha da variacao.
        //   Pedido dele em 27/11, olhando a tela: *"Deve ficar aqui o preço
        //   com NF e sem NF"*. Na 3659 o preco sem nota era um campo unico na
        //   ultima etapa; ele viu a tela e disse onde ele pertence. Faz
        //   sentido: o preco ja era por variacao, e o segundo preco e preco.
        //   ★★ "Droper paga" continua sendo UMA coluna, com as duas pontas
        //     dentro. Uma coluna por modo levaria a tabela a sete colunas e
        //     ela ja rola na horizontal no celular.
        + (estado.dados.modoDrop
          ? '<th style="text-align:left;padding:8px 10px">Você recebe<br><span style="font-weight:400;color:var(--lc-muted);font-size:11px">com nota</span></th>'
            + '<th style="text-align:left;padding:8px 10px">Você recebe<br><span style="font-weight:400;color:var(--lc-muted);font-size:11px">sem nota</span></th>'
            + '<th style="text-align:left;padding:8px 10px">Droper paga</th>'
          : '')
        + '<th style="text-align:left;padding:8px 10px">Estoque</th></tr></thead><tbody>'
        + combos.map(function (c) {
          var chave = rotuloCombinacao(c);
          var linha = (estado.dados.combinacoes || {})[chave] || {};
          return '<tr><td style="padding:7px 10px;border-top:1px solid #f1f5f9">' + esc(chave) + '</td>'
            + _celulaCombo(chave, 'sku', linha.sku, '100%')
            + _celulaCombo(chave, 'ean', linha.ean, '150px')
            // ★ v33k.3564: so o Drop tem preco por variacao aqui. Fora dele o
            //   numero vem da etapa Precos, por canal.
            + (estado.dados.modoDrop
              ? _celulaCombo(chave, 'preco', linha.preco, '90px')
                + _celulaCombo(chave, 'precoSemNf', linha.precoSemNf, '90px')
                + _celulaDroper(chave, linha.preco, linha.precoSemNf)
              : '')
            + _celulaCombo(chave, 'estoque', linha.estoque, '80px')
            + '</tr>';
        }).join('')
        + '</tbody></table></div></div>';
    }

    return '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px;margin-bottom:16px">'
      + '<p style="font-size:13px;color:var(--lc-muted);margin:0 0 14px">Você decide quais variações existem, '
      + 'e com que nome. Nada aqui é fixo em cor ou tamanho.</p>'
      + linhas
      + '<button id="lcAnAddVar" style="border:1px solid var(--lc-primary);background:#fff;color:var(--lc-primary);border-radius:8px;padding:9px 14px;cursor:pointer;font-size:13px;font-weight:700">Adicionar variação</button>'
      + tabela
      + '</div>';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // FOTOS (Onda 10)
  // ───────────────────────────────────────────────────────────────────────
  // ★ AS REGRAS SAEM DOS DESTINOS, não de um padrão fixo:
  //     só Mercado Livre     foto geral BLOQUEADA (ele não usa), até 10 por variação
  //     só Shopee ou TikTok  geral até 9, e EXATAMENTE 1 por variação, que é a capa
  //     misturado            geral até 9, até 10 por variação, e a PRIMEIRA de
  //                          cada variação é a capa que a Shopee e o TikTok usam
  //
  //   Por que o teto por variação é o MAIOR e não o menor no caso misturado: a
  //   exportação já corta as fotos por marketplace (`prepararProdutoParaExport`).
  //   Limitar a 1 aqui obrigaria a pessoa a subir de novo para o ML depois.
  //
  // ★ ARQUIVO, NÃO URL. Sobe pelo `/api/upload-foto`, que já existe e já
  //   recusa acima de 2 MB no servidor. A checagem também é feita aqui, antes
  //   de mandar, para a pessoa saber na hora qual arquivo passou do limite.
  var LIMITE_ARQUIVO = 2 * 1024 * 1024;

  function regrasDeFoto() {
    // ★ v33k.2637: no Drop nao ha destino, e a regra e a do pedido dele: foto
    //   geral E foto por variacao, as duas ligadas por padrao, "pois
    //   independentemente de onde o Droper for vender seus produtos estara ok".
    //   12 e o teto que o catalogo do Drop guarda, nas duas.
    //   Sob typeof: a qa_tela_anuncio_novo roda esta funcao recortada, sem o
    //   `estado` do modulo (a mesma regra de "sempre sob typeof" do topo).
    if (typeof estado !== 'undefined' && estado.dados && estado.dados.modoDrop) {
      var tv = combinacoes().length > 0;
      return { geralBloqueada: false, geralMax: 12, porVariacaoMax: tv ? 12 : 0, capaUnica: false, temVariacao: tv, canais: [], drop: true };
    }
    var canais = canaisDosDestinos();
    if (!canais.length) return null;
    // ★★ SEM VARIAÇÃO, O MERCADO LIVRE USA A FOTO GERAL. Relato de 31/08:
    //   "se o anúncio no Mercado Livre não tiver variação as fotos são
    //   gerais". A regra "só ML, geral desligada" nasceu certa e incompleta:
    //   ela vale porque o ML publica a foto DA VARIAÇÃO. Num produto simples
    //   não existe variação para carregar foto, e a tela bloqueava o único
    //   lugar que havia, deixando o anúncio sem imagem nenhuma.
    var temVariacao = combinacoes().length > 0;
    var soML = canais.length === 1 && canais[0] === 'mercadolivre' && temVariacao;
    var TETO_VAR = { mercadolivre: 10, shopee: 1, tiktok: 9, shein: 9 };
    var maiorPorVariacao = 1;
    canais.forEach(function (c) { maiorPorVariacao = Math.max(maiorPorVariacao, TETO_VAR[c] || 1); });
    // ★ Quem aceita EXATAMENTE UMA por variação é a Shopee. O TikTok aceita
    //   nove. Dizer "Shopee e TikTok" na tela seria informação errada, e é o
    //   tipo de erro que faz a pessoa subir de menos por precaução.
    var capaUnica = canais.indexOf('shopee') >= 0;
    return {
      geralBloqueada: soML,
      geralMax: soML ? 0 : 9,
      porVariacaoMax: maiorPorVariacao,
      capaUnica: capaUnica,
      temVariacao: temVariacao,
      canais: canais,
    };
  }

  function textoDasRegras(r) {
    if (r.drop) {
      return r.temVariacao
        ? 'Fotos gerais (até 12) e fotos de cada variação (até 12 cada). O droper escolhe depois o que cada canal usa.'
        : 'Produto sem variação: as fotos são gerais. Até 12.';
    }
    if (r.geralBloqueada) {
      return 'Só Mercado Livre nos destinos, e o produto tem variações: ele publica a foto de cada '
        + 'variação, então a foto geral fica desligada. Até ' + r.porVariacaoMax + ' por variação.';
    }
    if (!r.temVariacao) {
      return 'Produto sem variação: as fotos são gerais. Até ' + r.geralMax + '.';
    }
    if (r.porVariacaoMax === 1) {
      return 'Até ' + r.geralMax + ' fotos gerais, e exatamente 1 por variação, que é a capa dela.';
    }
    return 'Até ' + r.geralMax + ' fotos gerais e até ' + r.porVariacaoMax + ' por variação. '
      + (r.capaUnica ? 'A Shopee usa só a PRIMEIRA de cada variação, que é a capa dela.' : '');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ★★★ v33k.2769: O CORTE ACONTECE NA SELEÇÃO, ANTES DE SUBIR
  // ─────────────────────────────────────────────────────────────────────
  // REGRA DELE EM 09/10: "caso ultrapasse o limite permitido de fotos mostra
  // um aviso que apenas X fotos podem ser anexadas e deixe apenas a quantidade
  // permitida ... se pode subir 9 fotos e o usuário sobe 20, você precisará
  // pegar apenas as primeiras 9 fotos selecionadas e subir e as 11 demais
  // ignorar".
  //
  // ★ O CORTE VEM PRIMEIRO, E É DA SELEÇÃO. A versão anterior subia uma a uma
  //   até encher, então um arquivo de 3 MB no meio das nove liberava a décima
  //   para entrar no lugar dele: a vaga era preenchida por uma foto que ele
  //   não tinha escolhido para estar ali. Agora as primeiras N selecionadas
  //   são as candidatas, e só; se uma delas passa de 2 MB, ela é recusada com
  //   nome e tamanho, e a vaga NÃO é remendada com a décima primeira.
  //
  // ★★ E O AVISO NÃO PODE SER UM TOAST. Toast de três segundos para explicar
  //   que 11 fotos ficaram de fora é o mesmo que não avisar. Esta função
  //   DEVOLVE o que aconteceu e quem chamou mostra na tela, onde fica.
  //
  // devolve { urls, cortadas, recusados, limite, vagas }
  // ═══════════════════════════════════════════════════════════════════════
  async function subirArquivos(arquivos, limite, atuais) {
    var vagas = limite - (atuais || []).length;
    var todos = Array.prototype.slice.call(arquivos || []);
    if (vagas <= 0) return { urls: [], cortadas: todos.length, recusados: [], limite: limite, vagas: 0 };
    var candidatos = todos.slice(0, vagas);
    var cortadas = todos.length - candidatos.length;
    var urls = [];
    var recusados = [];
    for (var i = 0; i < candidatos.length; i++) {
      var f = candidatos[i];
      if (f.size > LIMITE_ARQUIVO) {
        recusados.push(f.name + ' (' + (f.size / 1048576).toFixed(1) + ' MB)');
        continue;
      }
      var dataUrl = await new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res(fr.result); };
        fr.onerror = function () { rej(new Error('Não consegui ler ' + f.name)); };
        fr.readAsDataURL(f);
      });
      var r = await fetch(base() + '/api/upload-foto', {
        method: 'POST', headers: cabecalhos(), body: JSON.stringify({ dataUrl: dataUrl }),
      });
      var j = await r.json();
      if (!j || !j.ok || !j.url) throw new Error((j && j.erro) || ('Falha ao subir ' + f.name));
      urls.push(j.url);
    }
    return { urls: urls, cortadas: cortadas, recusados: recusados, limite: limite, vagas: vagas };
  }

  // O aviso em palavras, a partir do que a subida devolveu. Fica numa função
  // só porque os dois blocos (geral e variação) e a escolha de foto dizem a
  // mesma coisa, e três textos parecidos divergem na primeira correção.
  function textoDoCorte(r) {
    if (!r) return '';
    var p = [];
    if (r.cortadas > 0) {
      p.push(r.vagas > 0
        ? ('Só ' + r.vagas + (r.vagas === 1 ? ' foto pode' : ' fotos podem') + ' ser anexada'
          + (r.vagas === 1 ? '' : 's') + ' aqui, porque o limite do bloco é ' + r.limite + '. '
          + 'Subi ' + (r.vagas === 1 ? 'a primeira' : 'as ' + r.vagas + ' primeiras') + ' que você escolheu e ignorei '
          + r.cortadas + (r.cortadas === 1 ? ' foto.' : ' fotos.'))
        : ('Este bloco já está no limite de ' + r.limite + ' fotos. Nenhuma das '
          + r.cortadas + ' que você escolheu foi anexada.'));
    }
    if (r.recusados && r.recusados.length) {
      p.push('Acima de 2 MB, não subiram: ' + r.recusados.join(', ') + '. Reduza e tente de novo.');
    }
    return p.join(' ');
  }

  // ★★ O PAINEL ESCONDE TODO `input[type=file]` NO CSS GLOBAL (linha 14024:
  //   `input[type="file"] { display: none; }`). O resto do sistema convive com
  //   isso porque usa um BOTÃO visível que clica no input escondido.
  //
  //   A primeira versão desta tela desenhou o input cru: ele estava lá, no DOM,
  //   e simplesmente não aparecia. Relato de 31/08 com print: "não apareceu o
  //   local de subir as fotos". Não era render, era CSS de casa que eu não
  //   conhecia. Agora segue o mesmo padrão dos outros.
  function botaoArquivo(alvo, varias, rotulo) {
    var id = 'lcAnArq_' + String(alvo).replace(/[^A-Za-z0-9]/g, '_');
    return '<label for="' + id + '" '
      + 'style="display:inline-flex;align-items:center;gap:6px;border:1px dashed var(--lc-primary);'
      + 'color:var(--lc-primary);background:#fff;border-radius:8px;padding:8px 14px;cursor:pointer;'
      + 'font-size:13px;font-weight:700;margin-top:6px">'
      + esc(rotulo || 'Escolher arquivos') + '</label>'
      + '<input id="' + id + '" type="file" class="lc-an-arquivo" data-alvo="' + esc(alvo) + '" '
      + 'accept="image/*"' + (varias ? ' multiple' : '') + '>';
  }

  function tirasDeFoto(urls, alvo) {
    if (!urls.length) return '<div style="font-size:12px;color:var(--lc-muted-2);padding:6px 0">Nenhuma foto ainda.</div>';
    return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0">'
      + urls.map(function (u, i) {
        return '<div style="position:relative;width:64px;height:64px;border:1px solid var(--lc-border);border-radius:8px;overflow:hidden">'
          + '<img src="' + esc(u) + '" style="width:100%;height:100%;object-fit:cover">'
          + (i === 0 ? '<span style="position:absolute;left:0;bottom:0;background:var(--lc-primary);color:var(--lc-primary-text);font-size:9px;padding:1px 4px">capa</span>' : '')
          + '<button class="lc-an-tirar-foto" data-alvo="' + esc(alvo) + '" data-i="' + i + '" '
          + 'style="position:absolute;top:2px;right:2px;border:0;background:rgba(255,255,255,.9);color:var(--lc-danger);'
          + 'border-radius:6px;width:18px;height:18px;cursor:pointer;font-size:12px;line-height:1">x</button>'
          // ★ v33k.2219: SETAS DE ORDEM. Relato de 01/09: "subi as fotos, mas
          //   não teve as setinhas para eu poder mudar as posições". A ordem
          //   não é estética: a PRIMEIRA é a capa, e é ela que a Shopee usa e
          //   que aparece na busca. Sem reordenar, a única saída era apagar
          //   tudo e subir de novo na ordem certa.
          + '<div style="position:absolute;left:0;top:2px;display:flex;gap:1px">'
          + (i > 0 ? '<button class="lc-an-mover-foto" data-alvo="' + esc(alvo) + '" data-i="' + i + '" data-dir="-1" '
            + 'style="border:0;background:rgba(255,255,255,.9);color:var(--lc-ink-2);border-radius:4px;'
            + 'width:16px;height:18px;cursor:pointer;font-size:11px;line-height:1" title="mover para a esquerda">&#8249;</button>' : '')
          + (i < urls.length - 1 ? '<button class="lc-an-mover-foto" data-alvo="' + esc(alvo) + '" data-i="' + i + '" data-dir="1" '
            + 'style="border:0;background:rgba(255,255,255,.9);color:var(--lc-ink-2);border-radius:4px;'
            + 'width:16px;height:18px;cursor:pointer;font-size:11px;line-height:1" title="mover para a direita">&#8250;</button>' : '')
          + '</div>'
          + '</div>';
      }).join('') + '</div>';
  }


  // ═════════════════════════════════════════════════════════════════════════
  // ★★★ v33k.2768: ADICIONAR FOTO PERGUNTA PRIMEIRO
  // ───────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 09/10: "ao clicar em adicionar deverá aparecer as fotos que
  // já temos atualmente para escolher uma e também poder subir uma a mais".
  //
  // O caminho antigo era um só: abrir o seletor de arquivos do computador. Num
  // produto que chega PRONTO ao modal (produto do ERP, ou produto do Drop em
  // edição) as fotos já estão todas ali dentro, e a pessoa tinha que achar o
  // arquivo original no disco para repetir uma imagem que o cadastro já tem.
  //
  // ★ O ACERVO É O PRÓPRIO RASCUNHO: as fotos gerais e as de cada grupo de
  //   variação. Nada de rede, nada de upload repetido: a URL já está no
  //   storage, reaproveitar é apontar para a mesma.
  // ★★ A FOTO QUE JÁ ESTÁ NESTE BLOCO NÃO APARECE para escolher. Ela não
  //   acrescentaria nada e ainda gastaria uma vaga do limite do bloco.
  function nomeDaPrimeiraDimensao() {
    var p = (variacoes().filter(function (v) { return v.nome && (v.valores || []).length; }))[0];
    return p ? p.nome : 'Variação';
  }

  function rotuloDoAlvo(alvo) {
    return alvo === 'geral' ? 'Fotos do anúncio' : (nomeDaPrimeiraDimensao() + ': ' + alvo);
  }

  // A lista de fotos de um bloco, criando-a no rascunho se ainda não existe.
  // Era local ao `ligarCampos`; subiu para o módulo porque a escolha de foto
  // existente precisa da MESMA lista, e duas funções que calculam "onde mora a
  // foto deste bloco" é como a foto vai para o lugar errado.
  function listaDoAlvo(alvo) {
    if (alvo === 'geral') {
      if (!Array.isArray(estado.dados.fotos)) estado.dados.fotos = [];
      return estado.dados.fotos;
    }
    // As fotos por variação moram em `fotosPorGrupo`, indexadas pelo VALOR
    // da primeira dimensão ("Preto", "Azul"), e não pela combinação.
    if (!estado.dados.fotosPorGrupo) estado.dados.fotosPorGrupo = {};
    if (!Array.isArray(estado.dados.fotosPorGrupo[alvo])) estado.dados.fotosPorGrupo[alvo] = [];
    return estado.dados.fotosPorGrupo[alvo];
  }

  function limiteDoAlvo(alvo, r) {
    return alvo === 'geral' ? r.geralMax : r.porVariacaoMax;
  }

  // Toda foto que este cadastro já tem, de onde ela vem, sem repetir URL e sem
  // as que já estão no bloco de destino.
  function fotosJaNoModal(alvo) {
    var d = estado.dados || {};
    var vistos = {}, saida = [];
    var por = d.fotosPorGrupo || {};
    var junta = function (urls, de) {
      (Array.isArray(urls) ? urls : []).forEach(function (u) {
        if (!u || vistos[u]) return;
        vistos[u] = 1;
        saida.push({ url: u, de: de });
      });
    };
    junta(d.fotos, 'Fotos do anúncio');
    Object.keys(por).forEach(function (g) { junta(por[g], nomeDaPrimeiraDimensao() + ': ' + g); });
    var atuais = listaDoAlvo(alvo);
    return saida.filter(function (f) { return atuais.indexOf(f.url) < 0; });
  }

  // O upload, num lugar só: o seletor de arquivos do bloco e o da escolha
  // chamam esta função. O registro em `fotosStorage` é o que a faxina de 72h
  // usa para apagar foto de rascunho abandonado, e esquecer isso num dos dois
  // caminhos deixaria lixo no storage para sempre.
  async function adicionarArquivos(alvo, arquivos) {
    var r = regrasDeFoto();
    if (!r) return null;
    var atuais = listaDoAlvo(alvo);
    var res = await subirArquivos(arquivos, limiteDoAlvo(alvo, r), atuais);
    if (res.urls.length) {
      Array.prototype.push.apply(atuais, res.urls);
      if (!Array.isArray(estado.dados.fotosStorage)) estado.dados.fotosStorage = [];
      Array.prototype.push.apply(estado.dados.fotosStorage, res.urls);
      marcarSujo();
    }
    return res;
  }

  function fecharEscolhaDeFoto() {
    var o = document.getElementById('lcAnEscolhaFoto');
    if (o && o.parentNode) o.parentNode.removeChild(o);
  }

  // ★ z-index 9100: o modal do anúncio está em 9000. Overlay de escolha por
  //   baixo do modal que o abriu é overlay invisível.
  function abrirEscolhaDeFoto(alvo) {
    var r = regrasDeFoto();
    if (!r) return;
    var limite = limiteDoAlvo(alvo, r);
    var atuais = listaDoAlvo(alvo);
    if (atuais.length >= limite) { avisar('Este bloco já está no limite de ' + limite + ' fotos.'); return; }
    avisoEscolha = '';   // v33k.2769: aviso de uma abertura nao vaza para a outra
    fecharEscolhaDeFoto();
    var div = document.createElement('div');
    div.innerHTML = moldeEscolhaDeFoto(alvo, limite);
    document.body.appendChild(div.firstChild);
    ligarEscolhaDeFoto(alvo);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ★★★ v33k.2775: O ACERVO SAI AGRUPADO POR ORIGEM, AS GERAIS NA FRENTE.
  // ─────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 09/10: *"ao colocar uma foto de variação precisamos que
  // apareça a opção de colocar uma foto já existente das fotos gerais, para
  // sermos econômicos nessa questão"*.
  //
  // ★ A OPÇÃO JÁ EXISTIA (v33k.2768) e as gerais já entravam no acervo. O que
  //   faltava era ELA SE ANUNCIAR: a grade era uma parede única de miniaturas
  //   com uma legenda de 10px embaixo de cada. Num produto com 12 gerais e
  //   três cores são 48 quadradinhos indistinguíveis, e "pegar uma das
  //   gerais" não é uma ação visível ali — é uma caça.
  //
  // ★★ E o que o impediu de VER a opção foi outro defeito, consertado na mesma
  //   leva: o produto do ERP chegava sem foto nenhuma (a foto mora na COR, e
  //   o montador lia `v.fotos`), então a escolha abria dizendo "este cadastro
  //   ainda não tem outra foto para reaproveitar". Prateleira vazia.
  //
  // ★ A ORDEM DOS BOTÕES NÃO MUDA (gerais primeiro, depois cada cor, como o
  //   `fotosJaNoModal` já devolve): a `qa_foto_existente_no_modal` mede essa
  //   ordem, e mudá-la seria trocar um pedido de clareza por uma regressão.
  //
  // ★ "USAR TODAS" é a economia de clique, e só aparece quando ela existe:
  //   grupo com mais de uma foto E mais de uma vaga. O corte é pelas vagas,
  //   não pelo tamanho do grupo — encher além do limite é o que o
  //   `subirArquivos` já se recusa a fazer do outro lado.
  // ═══════════════════════════════════════════════════════════════════════
  function gruposDoAcervo(alvo) {
    var ordem = [], porDe = {};
    fotosJaNoModal(alvo).forEach(function (f) {
      if (!porDe[f.de]) { porDe[f.de] = []; ordem.push(f.de); }
      porDe[f.de].push(f.url);
    });
    return ordem.map(function (de) { return { de: de, urls: porDe[de] }; });
  }

  function moldeEscolhaDeFoto(alvo, limite) {
    var atuais = listaDoAlvo(alvo);
    var grupos = gruposDoAcervo(alvo);
    var cabem = limite - atuais.length;
    var grade = grupos.length
      ? grupos.map(function (g) {
        var podeTodas = g.urls.length > 1 && cabem > 1;
        var quantas = Math.min(g.urls.length, cabem);
        return '<div style="margin-bottom:14px">'
          + '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px">'
          + '<span style="font-size:12px;font-weight:800;color:var(--lc-ink-2)">' + esc(g.de) + '</span>'
          + '<span style="font-size:11px;color:var(--lc-muted-2)">' + g.urls.length + ' foto(s)</span>'
          + (podeTodas
            ? '<button type="button" class="lc-an-usar-grupo" data-de="' + esc(g.de) + '" '
              + 'style="margin-left:auto;border:1px solid var(--lc-primary);background:#fff;color:var(--lc-primary);'
              + 'border-radius:7px;padding:4px 10px;cursor:pointer;font-size:12px;font-weight:700">'
              + 'Usar as ' + quantas + '</button>'
            : '')
          + '</div>'
          + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
          + g.urls.map(function (u) {
            return '<button type="button" class="lc-an-usar-foto" data-url="' + esc(u) + '" '
              + 'style="width:96px;border:1px solid var(--lc-border-2);background:#fff;border-radius:10px;'
              + 'padding:6px;cursor:pointer;text-align:left" title="usar esta foto">'
              + '<img src="' + esc(u) + '" style="width:100%;height:82px;object-fit:cover;border-radius:6px;display:block">'
              + '</button>';
          }).join('')
          + '</div></div>';
      }).join('')
      : '<div style="border:1px dashed var(--lc-border-2);border-radius:10px;padding:14px;font-size:13px;color:var(--lc-muted-2)">'
        + 'Este cadastro ainda não tem outra foto para reaproveitar. Suba um arquivo abaixo.</div>';

    return '<div id="lcAnEscolhaFoto" style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9100;'
      + 'display:flex;align-items:flex-start;justify-content:center;padding:26px;overflow:auto">'
      + '<div style="background:#fff;border-radius:14px;width:min(620px,100%);box-shadow:0 20px 50px rgba(15,23,42,.3)">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid var(--lc-border)">'
      + '<div><div style="font-size:16px;font-weight:800;color:var(--lc-ink)">Adicionar foto</div>'
      + '<div id="lcAnEscolhaConta" style="font-size:12px;color:var(--lc-muted-2);margin-top:2px">'
      + esc(rotuloDoAlvo(alvo)) + ', ' + atuais.length + ' de ' + limite + '. Cabem mais ' + cabem + '.</div></div>'
      + '<button id="lcAnEscolhaFechar" style="border:1px solid var(--lc-border-2);background:#fff;border-radius:8px;'
      + 'padding:8px 14px;cursor:pointer;font-size:13px">Pronto</button>'
      + '</div>'
      + '<div id="lcAnEscolhaCorpo" style="padding:18px 20px;max-height:52vh;overflow:auto">'
      + avisoDaEscolha()
      + '<p style="margin:0 0 10px;font-size:13px;color:var(--lc-muted)">Clique numa foto que este cadastro já tem para usá-la aqui também, '
      + 'ou suba arquivos novos. A mesma foto pode servir a mais de um bloco.</p>'
      + grade
      + '</div>'
      + '<div style="padding:14px 20px;border-top:1px solid var(--lc-border);display:flex;align-items:center;gap:12px;flex-wrap:wrap">'
      // ★★ v33k.2769: `multiple` SEMPRE. Era `limite - atuais.length > 1`, e
      //   com uma vaga livre o seletor abria em modo de um arquivo: ele pedia
      //   para subir em massa e o navegador nem deixava marcar o segundo. Agora
      //   marca quantas quiser, e quem corta é o `subirArquivos`, pela regra
      //   dele: as primeiras que couberem sobem, o resto fica de fora com aviso.
      + botaoArquivo('escolha_' + alvo, true, 'Subir arquivos do computador')
      + '<span style="font-size:12px;color:var(--lc-muted-2)">Dá para marcar várias de uma vez. Cada arquivo até 2 MB.</span>'
      + '</div>'
      + '</div></div>';
  }

  // ★ O aviso do corte mora no estado e é desenhado DENTRO da escolha, que é
  //   onde a pessoa está olhando quando ele acontece. Some no próximo clique
  //   que não tem nada a avisar.
  var avisoEscolha = '';
  function avisoDaEscolha() {
    if (!avisoEscolha) return '';
    return '<div id="lcAnEscolhaAviso" style="background:var(--lc-warn-soft,#fffbeb);'
      + 'border:1px solid var(--lc-warn-border,#fde68a);color:var(--lc-warn-text,#92400e);'
      + 'border-radius:10px;padding:11px 13px;margin-bottom:12px;font-size:13px;line-height:1.45">'
      + esc(avisoEscolha) + '</div>';
  }

  function redesenharEscolhaDeFoto(alvo) {
    var r = regrasDeFoto();
    if (!r) { fecharEscolhaDeFoto(); return; }
    var limite = limiteDoAlvo(alvo, r);
    // Encheu o bloco: a escolha fecha sozinha, em vez de ficar aberta sem nada
    // que a pessoa possa clicar.
    if (listaDoAlvo(alvo).length >= limite) {
      // ★ v33k.2769: encheu COM aviso para dar (fotos cortadas, arquivo
      //   recusado) nao fecha calado: o aviso e a razao de a pessoa estar
      //   olhando. Ela fecha no Pronto quando tiver lido.
      if (avisoEscolha) { desenharEtapa(); redesenharCorpoDaEscolha(alvo, limite); return; }
      fecharEscolhaDeFoto();
      toast('Bloco completo, ' + limite + ' de ' + limite + '.');
      desenharEtapa();
      return;
    }
    redesenharCorpoDaEscolha(alvo, limite);
    desenharEtapa();   // a tira do bloco, atrás, acompanha
  }

  function redesenharCorpoDaEscolha(alvo, limite) {
    var o = document.getElementById('lcAnEscolhaFoto');
    if (!o) return;
    var div = document.createElement('div');
    div.innerHTML = moldeEscolhaDeFoto(alvo, limite);
    o.parentNode.replaceChild(div.firstChild, o);
    ligarEscolhaDeFoto(alvo);
  }

  function ligarEscolhaDeFoto(alvo) {
    var fechar = document.getElementById('lcAnEscolhaFechar');
    if (fechar) fechar.addEventListener('click', function () { fecharEscolhaDeFoto(); desenharEtapa(); });

    Array.prototype.forEach.call(document.querySelectorAll('#lcAnEscolhaFoto .lc-an-usar-foto'), function (b) {
      b.addEventListener('click', function () {
        var url = b.getAttribute('data-url');
        var lista = listaDoAlvo(alvo);
        // ★ Reaproveitar NÃO entra em `fotosStorage`: o arquivo não é novo, e
        //   registrar de novo faria a faxina apagar uma foto que outro bloco
        //   (ou o produto já salvo) ainda usa.
        if (url && lista.indexOf(url) < 0) { lista.push(url); marcarSujo(); }
        avisoEscolha = '';
        redesenharEscolhaDeFoto(alvo);
      });
    });

    // ★ v33k.2775: o grupo inteiro, até onde cabe. O corte é pelas VAGAS do
    //   bloco e o aviso diz quantas ficaram de fora — a mesma regra dele de
    //   09/10 para o upload (v33k.2769): leva as primeiras que couberem e diz
    //   o que não foi, em vez de encher além do limite ou recusar tudo.
    Array.prototype.forEach.call(document.querySelectorAll('#lcAnEscolhaFoto .lc-an-usar-grupo'), function (b) {
      b.addEventListener('click', function () {
        var r = regrasDeFoto();
        if (!r) return;
        var de = b.getAttribute('data-de');
        var grupo = (gruposDoAcervo(alvo).filter(function (g) { return g.de === de; })[0] || {}).urls || [];
        var lista = listaDoAlvo(alvo);
        var vagas = limiteDoAlvo(alvo, r) - lista.length;
        var entraram = 0;
        grupo.forEach(function (u) {
          if (entraram >= vagas) return;
          if (!u || lista.indexOf(u) >= 0) return;
          lista.push(u); entraram++;
        });
        var sobraram = grupo.length - entraram;
        avisoEscolha = sobraram > 0
          ? ('Entraram ' + entraram + ' de ' + grupo.length + ' foto(s) de "' + de + '". '
            + 'As outras ' + sobraram + ' não couberam no limite de ' + limiteDoAlvo(alvo, r) + ' deste bloco.')
          : '';
        if (entraram) marcarSujo();
        redesenharEscolhaDeFoto(alvo);
      });
    });

    var inp = document.querySelector('#lcAnEscolhaFoto .lc-an-arquivo');
    if (inp) {
      inp.addEventListener('change', async function () {
        var arquivos = Array.prototype.slice.call(inp.files || []);
        if (!arquivos.length) return;
        inp.disabled = true;
        avisoEscolha = '';
        if (arquivos.length > 1) toast('Subindo ' + arquivos.length + ' imagens\u2026');
        try {
          var res = await adicionarArquivos(alvo, arquivos);
          avisoEscolha = textoDoCorte(res);   // v33k.2769: o corte fica escrito na tela
        } catch (e) { avisoEscolha = e.message; }
        inp.disabled = false;
        redesenharEscolhaDeFoto(alvo);
      });
    }
  }

  // O botão que abre a escolha. Fica no lugar do seletor de arquivos cru: a
  // subida de arquivo não saiu, mudou de porta (e agora é a segunda opção, não
  // a única).
  function botaoAdicionarFoto(alvo, temAlguma) {
    return '<button type="button" class="lc-an-add-foto" data-alvo="' + esc(alvo) + '" '
      + 'style="display:inline-flex;align-items:center;gap:6px;border:1px dashed var(--lc-primary);'
      + 'color:var(--lc-primary);background:#fff;border-radius:8px;padding:8px 14px;cursor:pointer;'
      + 'font-size:13px;font-weight:700;margin-top:6px">'
      + (temAlguma ? 'Adicionar mais' : 'Adicionar foto') + '</button>';
  }

  function etapaFotos() {
    var r = regrasDeFoto();
    if (!r) {
      return '<div class="lc-an-etapa"><p style="font-size:13px;color:var(--lc-muted)">'
        + 'Escolha os destinos primeiro. As regras de foto mudam conforme o canal: '
        + 'o Mercado Livre usa foto por variação, a Shopee usa foto geral e uma capa por variação.</p></div>';
    }
    var d = estado.dados;
    var geral = Array.isArray(d.fotos) ? d.fotos : [];
    var combos = combinacoes().map(rotuloCombinacao);

    var blocoGeral = r.geralBloqueada
      ? '<div style="border:1px dashed var(--lc-border-2);border-radius:10px;padding:14px;color:var(--lc-muted-2);font-size:13px">'
        + 'Foto geral desligada para este destino.</div>'
      : '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px">'
        + '<div style="font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:6px">'
        + 'Fotos do anúncio (' + geral.length + ' de ' + r.geralMax + ')</div>'
        + tirasDeFoto(geral, 'geral')
        + botaoAdicionarFoto('geral', geral.length > 0)   // v33k.2768
        + '</div>';

    // ★★ v33k.2219: FOTO É POR VALOR DA PRIMEIRA DIMENSÃO, NÃO POR COMBINAÇÃO.
    //   Relato de 01/09: "as fotos por variações é apenas para a variação 1 e
    //   não para variação 1 + variação 2. No meu exemplo a variação 1 = Cor,
    //   então deveria aparecer apenas 1 com o nome Cor".
    //
    //   E é assim que os marketplaces funcionam: a foto é da COR, não do par
    //   cor+tamanho. Uma chuteira preta 34 e uma preta 44 usam a mesma foto.
    //   Pedir uma por combinação era pedir 11 vezes a mesma imagem, e foi o
    //   que a tela fazia.
    var primeira = (variacoes().filter(function (v) { return v.nome && (v.valores || []).length; }))[0];
    var gruposFoto = primeira ? primeira.valores.slice() : [];
    var blocoVars = '';
    if (gruposFoto.length) {
      blocoVars = '<div style="margin-top:16px">'
        + '<div style="font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:8px">'
        + 'Fotos por ' + esc(primeira.nome) + ' (até ' + r.porVariacaoMax + ' em cada)</div>'
        + gruposFoto.map(function (c) {
          var fv = ((d.fotosPorGrupo || {})[c]) || [];
          return '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:12px;margin-bottom:8px">'
            + '<div style="font-size:13px;font-weight:600;color:var(--lc-ink);margin-bottom:4px">'
            + esc(primeira.nome) + ': ' + esc(c)
            + ' <span style="font-weight:400;color:var(--lc-muted-2)">(' + fv.length + ' de ' + r.porVariacaoMax + ')</span></div>'
            + tirasDeFoto(fv, c)
            + botaoAdicionarFoto(c, fv.length > 0)   // v33k.2768
            + '</div>';
        }).join('') + '</div>';
    }

    return '<div class="lc-an-etapa">'
      + '<p style="font-size:13px;color:var(--lc-muted);margin:0 0 12px">' + esc(textoDasRegras(r)) + '</p>'
      + '<p style="font-size:12px;color:var(--lc-muted-2);margin:0 0 12px">Em Adicionar você escolhe uma foto que o cadastro já tem ou sobe um arquivo novo, de até 2 MB.</p>'
      + blocoGeral + blocoVars + '</div>';
  }

  function etapaEmbalagem() {
    var d = estado.dados;
    return '<div class="lc-an-etapa">'
      + '<p style="font-size:13px;color:var(--lc-muted);margin:0 0 14px">Peso e medidas da caixa fechada. '
      + 'Nenhum marketplace pede isso como atributo de categoria, e é o dado que mais falta no catálogo hoje.</p>'
      // ★★★★★ v33k.3561: SEM BOTAO AQUI TAMBEM. Ele disse *"nao quero que
      //   exista nenhum botão de gerar atributos, peso, tamanho também"*. A
      //   estimativa roda sozinha ao entrar na etapa e entra nos campos
      //   vazios; o que ele digitou fica.
      // ★★★ E ela vale DUAS vezes: o peso e as medidas sao o dado que mais
      //   falta no catalogo, e a partir desta leva eles tambem preenchem os
      //   campos de medida da ficha de cada canal, em vez de a IA ser
      //   proibida de chutar e o campo ficar vazio.
      + (estado.estimandoEmbalagem
        ? '<p style="font-size:12px;color:var(--lc-muted-2);margin:0 0 10px">Estimando o peso e as medidas...</p>'
        : '')
      // ═══════════════════════════════════════════════════════════════════
      // ★★★★★ O AVISO DO RISCO DO PESO FICA, e agora ele e MAIS necessario.
      // ───────────────────────────────────────────────────────────────────
      //   Este aviso vivia na caixa de sugestao, e a caixa saiu nesta leva.
      //   Mas ele nao e enfeite da caixa: e aviso de DINHEIRO. Peso declarado
      //   a menos faz o frete ser cobrado a menos em TODA venda daquele
      //   anuncio, e quem paga a diferenca e ele.
      //
      // ★★★★★ E COM A ESTIMATIVA ENTRANDO SOZINHA O RISCO SUBIU, nao desceu:
      //   antes a pessoa clicava em "Usar esta estimativa" e lia o aviso no
      //   caminho; agora o numero aparece no campo sem ela ter pedido. Tirar
      //   o aviso junto com a caixa seria trocar um clique informado por um
      //   numero silencioso.
      //
      // ★★★ E ELE SO APARECE QUANDO HOUVE ESTIMATIVA. Aviso que aparece
      //   sempre deixa de ser lido, e quem digitou o peso da balanca nao tem
      //   o que conferir.
      + (estado.estimouEmbalagem && !estado.estimandoEmbalagem
        ? '<div style="background:var(--lc-amber-bg,#fffbeb);border:1px solid var(--lc-amber-border,#fde68a);'
          + 'border-radius:10px;padding:10px 12px;margin:0 0 14px;font-size:12px;color:var(--lc-amber-ink,#92400e)">'
          + 'Estimativa automática. Peso a menos faz o frete ser cobrado a menos em toda venda, '
          + 'então confira na balança antes de publicar.</div>'
        : '')
      // ★ v33k.2231: PESO EM QUILOS, como o marketplace pede.
      //   A tela pedia gramas e a exportação manda o número direto para o
      //   campo "Peso do Pacote (kg)": 500 g viravam 500 kg na conferência.
      + campo('Peso (kg)', 'lcAnPeso', d.peso, 'text', 'ex.: 0,500 para 500 g')
      + campo('Comprimento em cm', 'lcAnComprimento', d.comprimento)
      + campo('Largura em cm', 'lcAnLargura', d.largura)
      + campo('Altura em cm', 'lcAnAltura', d.altura)
      + '</div>';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // DESTINOS (Onda 5)
  // A unidade é a LOJA, nunca o marketplace. A tela agrupa por canal só para
  // ficar legível, que é a invariante da casa desde o começo: token, sync,
  // exportação e status são todos por loja.
  // Uma criação publica em várias lojas de uma vez (decisão de 31/08).
  // ═════════════════════════════════════════════════════════════════════════
  async function carregarLojas() {
    if (cacheLojas) return cacheLojas;
    var r = await fetch(base() + '/api/marketplaces/lojas', { headers: cabecalhos() });
    var j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.erro) || 'Não consegui carregar suas lojas.');
    // Só entra loja que publica anúncio (`lcLojaPublica`): balcão, Drop, a loja dos
    // pedidos da API e a loja virtual própria não têm para onde exportar.
    cacheLojas = (j.lojas || []).filter(window.lcLojaPublica);
    return cacheLojas;
  }

  function marcado(lojaId) {
    return estado.destinos.some(function (d) { return String(d.lojaId) === String(lojaId); });
  }

  function alternarDestino(loja) {
    var id = loja.lojaId || loja.idBanco || loja.id;
    if (marcado(id)) {
      estado.destinos = estado.destinos.filter(function (d) { return String(d.lojaId) !== String(id); });
    } else {
      estado.destinos = estado.destinos.concat([{
        lojaId: Number(id),
        canal: String(loja.marketplace || '').toLowerCase(),
        nome: loja.nome || 'Loja sem nome',
        resultado: 'pendente',
      }]);
    }
    // Trocar de destino muda quais fichas existem: o cache velho responderia
    // por um canal que saiu.
    cacheFichas = {};
    marcarSujo();
  }

  function etapaDestinos() {
    var lojas = cacheLojas;
    if (!lojas) return '<div class="lc-an-etapa"><p style="color:var(--lc-muted)">Carregando suas lojas...</p></div>';
    if (!lojas.length) {
      return '<div class="lc-an-etapa"><p style="color:var(--lc-muted)">'
        + 'Nenhuma loja conectada ainda. Conecte uma loja em Integrações para poder publicar.</p></div>';
    }
    var porCanal = {};
    lojas.forEach(function (l) {
      var c = String(l.marketplace || '').toLowerCase();
      if (!porCanal[c]) porCanal[c] = [];
      porCanal[c].push(l);
    });
    var NOMES = { shopee: 'Shopee', mercadolivre: 'Mercado Livre', tiktok: 'TikTok Shop', shein: 'Shein', temu: 'Temu', magalu: 'Magalu', nuvemshop: 'Nuvemshop' };
    // ★ v33k.2219: as logos que o painel já usa, no mesmo caminho. Pedido de
    //   01/09: "em destino preciso que tenha a logo de cada marketplace na
    //   frente do nome e uma barra de pesquisa".
    var LOGOS = { shopee: 'mkt-shopee.png', mercadolivre: 'mkt-ml.png',
      tiktok: 'mkt-tiktok.png', shein: 'mkt-shein.png', temu: 'mkt-temu.png', magalu: 'mkt-magalu.png', nuvemshop: 'mkt-nuvemshop.png' };
    var termo = String(estado.buscaLoja || '').trim().toLowerCase();
    var blocos = Object.keys(porCanal).sort().map(function (c) {
      // Ordem alfabética dentro do canal, e não a ordem de integração.
      var doCanal = porCanal[c].slice().sort(function (a, b) {
        return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
      });
      // A busca filtra por nome da loja E pelo nome do canal, porque quem
      // digita "shopee" quer ver as lojas dela, não uma loja chamada shopee.
      if (termo) {
        doCanal = doCanal.filter(function (l) {
          return String(l.nome || '').toLowerCase().indexOf(termo) >= 0
            || String(NOMES[c] || c).toLowerCase().indexOf(termo) >= 0;
        });
      }
      if (!doCanal.length) return '';
      return '<div style="margin-bottom:16px">'
        + '<div style="display:flex;align-items:center;gap:7px;margin-bottom:8px">'
        + (LOGOS[c] ? '<img src="../assets/' + LOGOS[c] + '" alt="" style="width:18px;height:18px;object-fit:contain">' : '')
        + '<span style="font-size:12px;font-weight:800;color:var(--lc-ink-2)">' + esc(NOMES[c] || c) + '</span></div>'
        + doCanal.map(function (l) {
          var id = l.lojaId || l.idBanco || l.id;
          return '<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--lc-border);border-radius:8px;margin-bottom:6px;cursor:pointer">'
            + '<input type="checkbox" class="lc-an-destino" data-loja="' + esc(id) + '"'
            + (marcado(id) ? ' checked' : '') + '>'
            + (LOGOS[c] ? '<img src="../assets/' + LOGOS[c] + '" alt="" style="width:16px;height:16px;object-fit:contain">' : '')
            + '<span style="font-size:14px;color:var(--lc-ink)">' + esc(l.nome || 'Loja sem nome') + '</span>'
            + '</label>';
        }).join('')
        + '</div>';
    }).join('');

    var vazioPorBusca = termo && !blocos.replace(/\s/g, '');
    return '<div class="lc-an-etapa">'
      + '<p style="font-size:13px;color:var(--lc-muted);margin:0 0 12px">'
      + 'Escolha todas as lojas de uma vez.</p>'
      + '<input id="lcAnBuscaLoja" value="' + esc(estado.buscaLoja || '') + '" '
      + 'placeholder="Buscar loja pelo nome ou pelo canal" '
      + 'style="width:100%;padding:9px 11px;border:1px solid var(--lc-border-2);border-radius:8px;'
      + 'font-size:13px;margin-bottom:14px">'
      + (vazioPorBusca
        ? '<p style="font-size:13px;color:var(--lc-muted-2)">Nenhuma loja com esse nome.</p>'
        : blocos)
      + '<div style="font-size:12px;color:var(--lc-muted-2);margin-top:6px">'
      + estado.destinos.length + ' loja(s) escolhida(s).</div></div>';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // FICHA POR CANAL (Onda 5)
  // ★ A ficha NÃO é montada aqui. Ela vem do mesmo pré-voo que a conferência
  //   da exportação usa, em modo memória, montada pelo `util/prevoo-fichas`.
  //   Uma segunda montagem seria a segunda verdade que esta tela existe para
  //   não criar.
  // ═════════════════════════════════════════════════════════════════════════
  function canaisDosDestinos() {
    var out = [];
    estado.destinos.forEach(function (d) {
      if (d.canal && out.indexOf(d.canal) < 0) out.push(d.canal);
    });
    return out;
  }

  // Uma tentativa de sugestao automatica por canal. `{buscando}` enquanto vai,
  // `{motivo}` se nao deu, e some do caminho quando deu (a categoria fica
  // gravada em `dados.categoriasPorCanal` e o ramo nem e alcancado).
  var catAuto = {};
  // ════════════════════════════════════════════════════════════════════════
  // ★★ v33k.2774: A CATEGORIA SE DIZ PELO NOME, NAO PELO CODIGO.
  // ──────────────────────────────────────────────────────────────────────
  // RELATO DELE EM 09/10: *"quando a categoria do produto e vinculado
  // automaticamente com IA esta mostrando o codigo da categoria para a
  // Shopee, e precisa de mostrar o nome"*.
  //
  // ★ A CAUSA: `dados.categoriasPorCanal` guarda o ID, que e o que a
  //   exportacao precisa, e a tela imprimia esse mesmo ID. O NOME existia nas
  //   duas pontas e era jogado fora nas duas: a sugestao automatica recebia
  //   `{id, nome, caminho}` e guardava so o id; a escolha a mao desenhava a
  //   trilha no botao e mandava so o `data-cat` adiante.
  //
  // ★ O ID CONTINUA SENDO A VERDADE. `categoriaNomePorCanal` e ROTULO: entra
  //   junto quando se conhece, e some junto quando a categoria troca. Quem
  //   exporta nunca le daqui — se lesse, um rotulo velho viraria categoria
  //   errada no marketplace.
  //
  // ★ RASCUNHO ANTIGO (e qualquer categoria que chegou por outro caminho) tem
  //   o id e nao tem o rotulo. Para esses, `/categorias/nomes?ids=` resolve —
  //   a MESMA rota que a conferencia da exportacao usa desde a v33k.1872, em
  //   vez de uma segunda montagem de caminho. Uma tentativa por canal, e
  //   falha aberta: sem nome, a tela volta a mostrar o codigo, que e o que
  //   mostrava antes.
  // ════════════════════════════════════════════════════════════════════════
  var catNomeBusca = {};

  // O rotulo de uma categoria vinda da busca: a trilha inteira quando existe,
  // senao a folha. A trilha e o que distingue cinco categorias chamadas "Tenis".
  function rotuloDeCategoria(c) {
    if (!c) return '';
    var folha = String(c.nome || c.name || c.folha || '').trim();
    var trilha = String(c.caminho || '').trim();
    if (!trilha) return folha;
    if (!folha) return trilha;
    // o caminho do ML pode ser so o dominio, sem a folha no fim
    return trilha === folha || trilha.slice(-folha.length) === folha
      ? trilha : (trilha + ' > ' + folha);
  }

  function guardarNomeDaCategoria(canal, rotulo) {
    if (!canal) return;
    estado.dados.categoriaNomePorCanal = estado.dados.categoriaNomePorCanal || {};
    if (rotulo) estado.dados.categoriaNomePorCanal[canal] = String(rotulo).slice(0, 240);
    else delete estado.dados.categoriaNomePorCanal[canal];
  }

  function nomeDaCategoria(canal) {
    return (estado.dados.categoriaNomePorCanal || {})[canal] || '';
  }

  // Resolve pelo id, uma vez por canal+id. Chamada de dentro do desenho: nao
  // bloqueia, grava o rotulo e redesenha quando chega.
  function resolverNomeDaCategoria(canal) {
    var id = (estado.dados.categoriasPorCanal || {})[canal];
    if (!id || nomeDaCategoria(canal)) return;
    var chave = canal + ':' + id;
    if (catNomeBusca[chave]) return;
    catNomeBusca[chave] = true;
    var lojaId = lojaDoCanal(canal);
    if (!lojaId) return;
    setTimeout(async function () {
      try {
        var r = await fetch(base() + '/api/marketplaces/loja/' + lojaId
          + '/categorias/nomes?ids=' + encodeURIComponent(id), { headers: cabecalhos() });
        var j = await r.json();
        var achado = (j && j.nomes) ? j.nomes[String(id)] : null;
        var rotulo = achado ? rotuloDeCategoria(achado) : '';
        if (!rotulo) return;                       // falha aberta: segue o codigo
        guardarNomeDaCategoria(canal, rotulo);
        marcarSujo();
        desenharEtapa();
      } catch (_) { /* rotulo e enfeite: nunca derruba a etapa */ }
    }, 0);
  }

  // O que a tela mostra: o nome na frente e o codigo discreto atras. O codigo
  // fica porque ele o usa para conferir na Shopee, e tirar dado que ele usa
  // para resolver um pedido de clareza seria trocar um incomodo por outro.
  function textoDaCategoria(canal) {
    var id = (estado.dados.categoriasPorCanal || {})[canal] || '';
    if (!id) return '';
    var nome = nomeDaCategoria(canal);
    return nome ? (nome + ' (' + id + ')') : String(id);
  }
  // ════════════════════════════════════════════════════════════════
  // ★★ v33k.2491: O INTERRUPTOR DA IA AUTOMATICA, E ONDE ELE MORA.
  //   Ele pediu automatico em 15/09 e, quando perguntei onde guardar o
  //   liga-desliga, escolheu preferencia de verdade por pessoa:
  //   *"serve para as proximas tambem"*. Tabela `usuario_preferencias`.
  //
  //   ★ NASCE DESLIGADO PARA TODO MUNDO. Regra dele de 13/09: usuario novo
  //     nao nasce com IA por padrao, porque isto GASTA TOKEN por canal e por
  //     produto. Sem linha na tabela = padrao do codigo = off.
  //
  //   ★ `iaAuto` marca "ja rodei neste canal". Sem ela, cada redesenho da
  //     etapa dispararia outra chamada paga — o mesmo cuidado da 2489 com a
  //     categoria, e la o mutante provou que e necessario.
  // ════════════════════════════════════════════════════════════════
  var prefs = {};
  var iaAuto = {};

  async function carregarPrefs() {
    try {
      var r = await fetch(base() + '/api/preferencias', { headers: cabecalhos() });
      var j = await r.json();
      prefs = (j && j.preferencias) || {};
    } catch (_) { prefs = {}; }   // falha aberta: sem preferencia, tudo desligado
  }

  async function gravarPref(chave, valor) {
    prefs[chave] = valor;
    try {
      var r = await fetch(base() + '/api/preferencias', {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, cabecalhos()),
        body: JSON.stringify({ chave: chave, valor: valor }),
      });
      var j = await r.json();
      // ★ gravacao recusada NAO vira silencio, e o motivo e de hoje: foi
      //   escrita recusada com cara de sucesso que escondeu o apagao do ML
      //   por um dia inteiro (v33k.2481).
      if (!j || !j.ok) { avisar((j && j.erro) || 'Não consegui salvar a preferência.'); await carregarPrefs(); }
    } catch (e) { avisar(e.message); await carregarPrefs(); }
  }

  // ════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3269: OS VALORES ENTRAM SOZINHOS, NOS CAMPOS VAZIOS.
  // ────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 04/11: *"a categoria e atributos automaticamente sem
  // precisar de clicar no botao para gerar"*.
  //
  // ★★★★★ A CATEGORIA JA ERA AUTOMATICA (2489) e os CAMPOS dela tambem
  //   (2219, quando ele disse *"nao precisa de existir esse botao"*). O que
  //   sobrou foram os VALORES: mesmo com o interruptor ligado, o automatico
  //   so enchia a CAIXA DE SUGESTAO, e ainda pedia "Usar estes valores". Ou
  //   seja: o botao que a 2219 tirou de um lugar continuou no outro.
  //
  // ★★★★ SO OS VAZIOS, NUNCA POR CIMA. Esta e a diferenca entre o automatico
  //   e o botao: o botao e um pedido explicito e sobrescreve; o automatico
  //   entra por baixo. Automatico que apaga o que a pessoa digitou nao e
  //   ajuda, e perda de trabalho, e ela so descobre no anuncio publicado.
  //
  // ★★★ E A FUNCAO E UMA SO, usada pelos dois caminhos. Enquanto fossem duas,
  //   a proxima correcao entraria num e nao no outro.
  // ════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3561: O QUE UM CANAL JA RESPONDEU VIRA CONTEXTO NO SEGUINTE.
  // ───────────────────────────────────────────────────────────────────────
  //   Com o preenchimento automatico em todo canal, um anuncio em quatro
  //   marketplaces sao quatro chamadas. Ele aprovou o custo disso em 22/11,
  //   mas custo aprovado nao e motivo para desperdicio.
  //
  // ★★★★★ E O GANHO AQUI NAO E ECONOMIA, E ACERTO. O cabecalho do
  //   `anuncio-ia.js` traz o caso medido em 16/10, no MESMO anuncio:
  //
  //       Salto            = Chunky     (veio do texto)
  //       Altura do salto  = Plano      (veio da IA)    <- contradiz
  //
  //   A IA recebia so os campos que FALTAVAM e nunca os que as camadas
  //   anteriores ja tinham resolvido. Pedir que alguem complete metade de uma
  //   ficha sem ver a outra metade e depois cobrar coerencia e defeito do
  //   pedido, nao de quem responde.
  //
  // ★★★★ AQUI A OUTRA METADE SAO OS OUTROS CANAIS. "Material: Trancado"
  //   respondido na Shopee e verdade sobre o produto quando a vez e da Shein,
  //   e mandar junto faz a segunda resposta nascer coerente com a primeira.
  //
  // ★★★ TETO DE 25 e valores curtos, como o backend ja corta: e contexto,
  //   nao pode virar o prompt.
  // ═══════════════════════════════════════════════════════════════════════
  function jaPreenchidosDosOutrosCanais(canalAtual) {
    var saida = [];
    var vistos = {};
    var porCanal = estado.dados.atributosPorCanal || {};
    Object.keys(porCanal).forEach(function (canal) {
      if (canal === canalAtual) return;
      var ficha = cacheFichas[canal];
      var nomeDe = {};
      ((ficha && ficha.campos) || []).forEach(function (c) { nomeDe[String(c.id)] = c.nome || c.id; });
      Object.keys(porCanal[canal] || {}).forEach(function (id) {
        var valor = porCanal[canal][id];
        if (valor == null || String(valor).trim() === '') return;
        var nome = nomeDe[String(id)] || String(id);
        var chave = String(nome).toLowerCase();
        if (vistos[chave]) return;
        vistos[chave] = true;
        saida.push({ nome: String(nome).slice(0, 60), valor: String(valor).slice(0, 60) });
      });
    });
    // A ficha lida na página pela extensão é fato sobre o produto: a IA usa para preencher os campos do canal.
    ((estado.dados.referencia || {}).ficha || []).forEach(function (x) {
      var chave = String((x && x.nome) || '').toLowerCase();
      if (!chave || !x.valor || vistos[chave]) return;
      vistos[chave] = true;
      saida.push({ nome: String(x.nome).slice(0, 60), valor: String(x.valor).slice(0, 60) });
    });
    return saida.slice(0, 25);
  }

  function aplicarSugestaoAtributos(opts) {
    var soVazios = !!(opts && opts.soVazios);
    var vals = (estado.sugestoes.atributos || {}).valores || {};
    var ids = Object.keys(vals);
    if (!ids.length) { delete estado.sugestoes.atributos; return 0; }
    if (!estado.dados.atributosPorCanal) estado.dados.atributosPorCanal = {};
    var canal = estado.canalAba;
    if (!estado.dados.atributosPorCanal[canal]) estado.dados.atributosPorCanal[canal] = {};
    var alvo = estado.dados.atributosPorCanal[canal];
    var postos = 0;
    ids.forEach(function (id) {
      if (soVazios) {
        var atual = alvo[id];
        if (atual != null && String(atual).trim() !== '') return;   // dele, fica
      }
      alvo[id] = vals[id];
      postos++;
    });
    delete estado.sugestoes.atributos;
    if (postos) marcarSujo();
    return postos;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3561: A ESTIMATIVA DE EMBALAGEM ENTRA SOZINHA.
  // ───────────────────────────────────────────────────────────────────────
  //   Era um botao que enchia uma caixa e um segundo botao para aplicar. Ele
  //   mandou os dois sairem em 22/11. Esta funcao e o que o segundo botao
  //   fazia, agora chamada direto pelo automatico.
  //
  // ★★★★ `soVazios` E A DIFERENCA entre automatico e botao, e e a mesma
  //   regra dos atributos: o botao era pedido explicito e sobrescrevia; o
  //   automatico entra por baixo. Automatico que apaga o que a pessoa digitou
  //   nao e ajuda, e ela so descobre no anuncio publicado.
  //
  // ★★★ v33k.2248 CONTINUA VALENDO AQUI: a IA estima em GRAMAS, onde ela erra
  //   menos, e a conversao e do backend, uma vez so, em `pesoKg`. Converter
  //   de novo aqui foi o defeito que mandou 650 g de petisco como 650 kg para
  //   a Shopee.
  // ═══════════════════════════════════════════════════════════════════════
  function aplicarEmbalagem(opts) {
    var soVazios = !!(opts && opts.soVazios);
    var e = estado.sugestoes.embalagem || {};
    var por = function (chave, valor) {
      if (valor == null || valor === '') return;
      if (soVazios && numBR(estado.dados[chave])) return;   // dele, fica
      estado.dados[chave] = String(valor).replace('.', ',');
    };
    por('peso', e.pesoKg);
    por('comprimento', e.comprimento);
    por('largura', e.largura);
    por('altura', e.altura);
    delete estado.sugestoes.embalagem;
    marcarSujo();
  }

  async function sugerirCategoriaAuto(canal) {
    var lojaId = lojaDoCanal(canal);
    var titulo = String(estado.dados.nome || '').trim();
    if (!lojaId || !titulo) { catAuto[canal] = { motivo: null }; return; }
    try {
      // ★★★ v33k.3563: a descricao vai junto. Onde o canal recomenda por
      //   titulo (TikTok), um titulo de marketplace e adjetivo de busca em
      //   volta de uma palavra util, e a descricao diz o que o produto e.
      var desc = String(estado.dados.descricao || '').replace(/<[^>]*>/g, ' ').trim().slice(0, 600);
      var r = await fetch(base() + '/api/marketplaces/loja/' + lojaId
        + '/categorias/buscar?titulo=' + encodeURIComponent(titulo)
        + (desc ? '&descricao=' + encodeURIComponent(desc) : ''), { headers: cabecalhos() });
      var j = await r.json();
      var primeira = ((j && j.categorias) || [])[0];
      if (!primeira) {
        // ★ o motivo do canal, quando existe, vale mais que "nao achei": desde
        //   a v33k.2479 ele diz coisas acionaveis, como loja nao conectada.
        catAuto[canal] = { motivo: (j && j.motivo) || 'Não foi possível sugerir uma categoria pelo título deste produto.' };
        return;
      }
      estado.dados.categoriasPorCanal = estado.dados.categoriasPorCanal || {};
      estado.dados.categoriasPorCanal[canal] = String(primeira.id || primeira.category_id || primeira.categoryId);
      // v33k.2774: o nome vem na MESMA resposta. Guardar so o id era jogar
      // fora o rotulo e depois imprimir o codigo na tela dele.
      guardarNomeDaCategoria(canal, rotuloDeCategoria(primeira));
      // ★★★★ v33k.3563: as ALTERNATIVAS viajam junto, e o aviso de quando a
      //   sugestao do canal nao bate com o titulo. Ver `confirmadaPeloTexto`
      //   no `categoria-busca`: com a lista de uma categoria so, a tela nao
      //   tinha o que oferecer quando o canal errava, e foi o print de 22/11
      //   (Chinelo de Dedo classificado como Aneis no TikTok).
      catAuto[canal] = {
        sugerida: primeira,
        outras: ((j && j.categorias) || []).slice(1, 6),
        // ★★★★★ v33k.3807: TRÊS ESTADOS, E ANTES ERAM DOIS. Esta linha era
        //   `j.confirmadaPeloTexto !== false`, e o backend devolve TRÊS
        //   coisas: `true` (o título leva à categoria), `false` (não leva) e
        //   AUSENTE (não deu para conferir, porque a busca por texto não
        //   achou folha nenhuma).
        //
        // ★★★★ O `!== false` transformava "não sei" em "confere", que é a
        //   afirmação mais forte das três, exatamente onde se sabe menos. A
        //   tela ficava verde por falta de informação.
        //
        // ★★★ E O BACKEND NUNCA DISSE ISSO: o comentário dele diz *"sem folha
        //   nenhuma casando, não há divergência: há silêncio, e silêncio não
        //   é prova contra a sugestão do canal"*. Silêncio também não é prova
        //   A FAVOR. Quem inventou a confirmação foi esta linha.
        conferenciaDoTitulo: (j && j.confirmadaPeloTexto === true) ? 'confere'
          : ((j && j.confirmadaPeloTexto === false) ? 'nao-confere' : 'nao-deu'),
      };
      marcarSujo();
    } catch (e) {
      catAuto[canal] = { motivo: e.message };
    }
  }

  function lojaDoCanal(canal) {
    var d = estado.destinos.filter(function (x) { return x.canal === canal; })[0];
    return d ? d.lojaId : null;
  }

  async function buscarFicha(canal) {
    if (cacheFichas[canal]) return cacheFichas[canal];
    var lojaId = lojaDoCanal(canal);
    if (!lojaId) throw new Error('Escolha uma loja deste canal antes.');
    // Salva primeiro: o produto que vai para o pré-voo é lido do rascunho.
    await salvar({ forcar: true });
    if (!estado.rascunhoId) throw new Error('Não consegui salvar o rascunho antes de montar a ficha.');

    var pf = await chamar('/' + estado.rascunhoId + '/produto-para-ficha');
    var r = await fetch(base() + '/api/marketplaces/loja/' + lojaId + '/pre-voo', {
      method: 'POST', headers: cabecalhos(),
      body: JSON.stringify({ produtos: [pf.produto] }),
    });
    var j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.erro) || 'Não consegui montar a ficha deste canal.');
    cacheFichas[canal] = (j.fichas && j.fichas[0]) || null;
    return cacheFichas[canal];
  }

  function etapaFicha() {
    var canais = canaisDosDestinos();
    if (!canais.length) {
      return '<div class="lc-an-etapa"><p style="color:var(--lc-muted)">'
        + 'Escolha os destinos primeiro. A ficha depende de quais canais você vai publicar.</p></div>';
    }
    var NOMES = { shopee: 'Shopee', mercadolivre: 'Mercado Livre', tiktok: 'TikTok Shop', shein: 'Shein', temu: 'Temu', magalu: 'Magalu', nuvemshop: 'Nuvemshop' };
    var atual = estado.canalAba && canais.indexOf(estado.canalAba) >= 0 ? estado.canalAba : canais[0];
    estado.canalAba = atual;

    var abas = canais.map(function (c) {
      var ativo = c === atual;
      return '<button class="lc-an-aba" data-canal="' + c + '" style="border:1px solid '
        + (ativo ? 'var(--lc-primary)' : 'var(--lc-border-2)') + ';background:'
        + (ativo ? 'var(--lc-primary)' : '#fff') + ';color:'
        + (ativo ? 'var(--lc-primary-text)' : 'var(--lc-ink-2)')
        + ';border-radius:8px;padding:7px 13px;cursor:pointer;font-size:13px;font-weight:700;margin:0 6px 8px 0">'
        + esc(NOMES[c] || c) + '</button>';
    }).join('');

    var cat = (estado.dados.categoriasPorCanal || {})[atual] || '';
    // v33k.2774: categoria com id e sem rotulo (rascunho de antes desta leva,
    // ou categoria que chegou por outro caminho) pede o nome uma vez.
    if (cat) resolverNomeDaCategoria(atual);
    var busca = '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px;margin-bottom:14px">'
      + '<div style="font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:6px">Categoria neste canal</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<input id="lcAnBuscaCat" placeholder="Digite parte do nome e pressione Enter" value="" '
      + 'style="flex:1;min-width:220px;padding:8px 10px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:13px">'
      + '<button id="lcAnUsarTitulo" style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);border-radius:8px;padding:8px 12px;cursor:pointer;font-size:13px">Sugerir pelo título</button>'
      + '</div>'
      + '<div id="lcAnResultCat" style="margin-top:8px"></div>'
      + '<div style="font-size:12px;color:' + (cat ? 'var(--lc-primary)' : 'var(--lc-muted-2)') + ';margin-top:8px">'
      + (cat ? ((catAuto[atual] && catAuto[atual].sugerida) ? 'Categoria sugerida (pode trocar acima): ' : 'Categoria escolhida: ') + esc(textoDaCategoria(atual)) : 'Sem categoria escolhida. Sem ela não existe lista de campos para conferir.')
      + '</div>'
      // ═══════════════════════════════════════════════════════════════════
      // ★★★★★ v33k.3563: QUANDO A SUGESTAO DO CANAL NAO BATE COM O TITULO.
      // ───────────────────────────────────────────────────────────────────
      // PRINT DELE DE 22/11: *"Chinelo de Dedo Feminino Bico Quadrado Macio
      // Confortável Premium Original Com Detalhes"* foi para **Anéis** no
      // TikTok. Nos outros tres canais saiu certo.
      //
      // ★★★★★ QUEM ERROU FOI O CANAL, e o palpite e deles. O que estava na
      //   nossa mao e nao era feito: DIZER que o palpite nao bate com o
      //   titulo, e deixar as alternativas a um clique. Ate esta leva a lista
      //   chegava aqui com UM item — o erro — porque a busca retornava cedo
      //   quando havia sugestao do canal.
      //
      // ★★★★ AVISO AMBAR, NAO VERMELHO. A regra dele de 02/11 e de 21/11: o
      //   que nao e falha nunca sai em vermelho, e isto pode ser legitimo
      //   (titulo que nao casa com nome de categoria nenhuma). O anuncio
      //   segue; ele decide.
      // ═══════════════════════════════════════════════════════════════════
      + (function () {
        var ca = catAuto[atual];
        if (!cat || !ca || !ca.sugerida) return '';
        // ★★ v33k.3807: o estado "não deu para conferir" também fala, e com
        //   texto próprio. Dizer "as palavras do título não levam a ela"
        //   quando ninguém conferiu seria trocar uma afirmação sem base por
        //   outra. São coisas diferentes e se corrigem igual: olhando.
        var _est = ca.conferenciaDoTitulo;
        if (_est !== 'nao-confere' && _est !== 'nao-deu') return '';
        var _frase = (_est === 'nao-confere')
          ? 'Esta categoria veio do próprio canal, e as palavras do título não levam a ela. '
            + 'Vale conferir antes de seguir.'
          : 'Esta categoria veio do próprio canal e não foi possível conferir se as palavras '
            + 'do título levam a ela. Vale olhar antes de seguir.';
        var outras = (ca.outras || []).slice(0, 4);
        return '<div data-lc="cat-nao-bate" style="margin-top:10px;background:var(--lc-amber-bg,#fffbeb);'
          + 'border:1px solid var(--lc-amber-border,#fde68a);border-radius:10px;padding:10px 12px;'
          + 'font-size:12px;color:var(--lc-amber-ink,#92400e)">'
          + _frase
          + (outras.length
            ? '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">'
              + outras.map(function (o) {
                var _cheio = rotuloDeCategoria(o);
                var _curto = String(o.nome || o.name || _cheio);
                return '<button class="lc-an-escolher-cat" data-cat="' + esc(String(o.id))
                  + '" data-cat-nome="' + esc(_cheio) + '" title="' + esc(_cheio) + '" '
                  + 'style="border:1px solid var(--lc-amber-border,#fde68a);background:#fff;'
                  + 'color:var(--lc-ink-2);border-radius:8px;padding:5px 10px;cursor:pointer;'
                  + 'font-size:12px">' + esc(_curto) + '</button>';
              }).join('')
              + '</div>'
            : '')
          + '</div>';
      })()
      + '</div>';

    var ficha = cacheFichas[atual];
    var corpo;
    if (!cat) {
      // ══════════════════════════════════════════════════════════════
      // ★★ v33k.2489: A CATEGORIA SE SUGERE SOZINHA, E JA FICA ESCOLHIDA.
      // ───────────────────────────────────────────────────────────═
      // Pedido dele em 15/09: *"quero que sugira automaticamente a categoria e
      // ja deixe por padrao selecionado"*. E a mesma regra que ele deu em
      // 01/09 sobre os campos, escrita logo abaixo: botao que so tem um
      // caminho e e obrigatorio para seguir nao e escolha, e um passo a mais.
      //
      // ★ NAO GASTA TOKEN, e por isso e automatico sem ressalva. Quem sugere
      //   e o proprio marketplace: preditor do ML, `recomendarCategoria` do
      //   TikTok, casamento na arvore da Shopee. A regra dele de 13/09 (o
      //   padrao nunca e o caminho que gasta token) nao e tocada aqui.
      //
      // ★ UMA TENTATIVA POR CANAL, e a falha fica registrada. Sem isso, canal
      //   que nao responde viraria laco de redesenho pedindo de novo.
      //
      // ★ E A ESCOLHA CONTINUA DELE: a tela diz que foi sugerida e a busca
      //   segue ali em cima para trocar.
      // ════════════════════════════════════════════════════════════════
      var tentativa = catAuto[atual];
      if (!tentativa && String(estado.dados.nome || '').trim()) {
        catAuto[atual] = { buscando: true };
        corpo = '<p style="font-size:13px;color:var(--lc-muted)">Procurando a categoria deste canal...</p>';
        setTimeout(function () {
          sugerirCategoriaAuto(atual).then(function () { desenharEtapa(); });
        }, 0);
      } else if (tentativa && tentativa.buscando) {
        corpo = '<p style="font-size:13px;color:var(--lc-muted)">Procurando a categoria deste canal...</p>';
      } else if (tentativa && tentativa.motivo) {
        corpo = '<p style="font-size:13px;color:var(--lc-warn, #b45309)">' + esc(tentativa.motivo)
          + '</p><p style="font-size:13px;color:var(--lc-muted)">Escolha a categoria acima para ver os campos deste canal.</p>';
      } else {
        corpo = '<p style="font-size:13px;color:var(--lc-muted)">Escolha a categoria para ver os campos deste canal.</p>';
      }
    } else if (buscandoFicha) {
      corpo = '<p style="font-size:13px;color:var(--lc-muted)">Carregando os campos...</p>';
    } else if (!ficha) {
      // ★★ v33k.2219: CARREGA SOZINHA. Pedido de 01/09: "após selecionar uma
      //   categoria preciso que carregue automaticamente os atributos e não
      //   precisa de existir esse botão". Um botão que só tem um caminho e é
      //   obrigatório para seguir não é escolha, é um passo a mais.
      corpo = '<p style="font-size:13px;color:var(--lc-muted)">Carregando os campos...</p>';
      if (!buscandoFicha) {
        buscandoFicha = true;
        setTimeout(function () {
          buscarFicha(atual)
            .catch(function (e) { avisar(e.message); })
            .then(function () { buscandoFicha = false; desenharEtapa(); });
        }, 0);
      }
    } else if (ficha.motivo && !(ficha.campos || []).length) {
      corpo = '<p style="font-size:13px;color:var(--lc-danger)">' + esc(ficha.motivo) + '</p>';
    } else {
      var campos = ficha.campos || [];
      var pendentes = campos.filter(function (c) { return c.pendente; }).length;
      // ═══════════════════════════════════════════════════════════════
      // A HISTORIA DESTE GATILHO, QUE JA MUDOU TRES VEZES
      // ───────────────────────────────────────────────────────────────
      //   v33k.2491: nasceu atras de um interruptor, desligado por padrao,
      //     porque GASTA TOKEN por canal e por produto (regra dele de 13/09:
      //     *"o padrao e sempre o caminho que nao gasta token"*).
      //   v33k.3269: ele pediu em 04/11 *"sem precisar de clicar no botao
      //     para gerar"*, e o padrao virou ligado. Para nao brigar com a
      //     regra dele de 30/10 (*"otimizar para nao gastar tanto"*), o
      //     gatilho apertou: so disparava com campo OBRIGATORIO em branco.
      //   v33k.3561 (esta): o aperto era o defeito. No print dele de 22/11 a
      //     ficha dizia *"Nenhum campo obrigatorio em branco neste canal"* e
      //     tinha tres campos vazios; com `pendentes` em zero, o automatico
      //     nunca ia rodar. Ele pediu entao *"100% automatico"*, e o gatilho
      //     passou a ser QUALQUER campo em branco.
      //
      // ★★★ O QUE SOBROU DE ECONOMIA, e nao e pouco: uma chamada por canal,
      //   uma vez so (`iaAuto[atual]`), e nenhuma quando a ficha esta cheia.
      //   Ficha cheia nao tem campo em branco.
      // ═══════════════════════════════════════════════════════════════
      var _emBranco = campos.filter(function (c) {
        var v = ((estado.dados.atributosPorCanal || {})[atual] || {})[c.id];
        if (v == null) v = c.valor;
        return v == null || String(v).trim() === '';
      }).length;
      if (_emBranco > 0 && !iaAuto[atual]) {
        iaAuto[atual] = true;
        setTimeout(function () {
          sugerir('atributos', { campos: campos, jaPreenchidos: jaPreenchidosDosOutrosCanais(atual) })
            .catch(function (e) { avisar(e.message); })
            .then(function () {
              // ★★★ ENTRA DIRETO, e so nos vazios. O que ele digitou fica.
              //   Automatico que apaga o que a pessoa escreveu nao e ajuda.
              try { aplicarSugestaoAtributos({ soVazios: true }); } catch (e) {}
              desenharEtapa();
            });
        }, 0);
      }
      corpo = ''
        // ★ v33k.3561: a lista do que a IA nao conseguiu continua, fora da
        //   caixa que saiu. Ela e informacao util ("Vidro recusado num campo
        //   cuja lista tem Sintetico, Couro" ensina a corrigir em dois
        //   segundos), e some junto com a caixa seria perder o que a 2488
        //   acrescentou de proposito.
        + (function () {
          var _r = listaRecusadosIA(campos);
          return _r ? '<div style="margin-bottom:12px">' + _r + '</div>' : '';
        })()
        + '<div style="font-size:12px;color:' + (pendentes ? 'var(--lc-danger)' : 'var(--lc-primary)') + ';margin-bottom:10px">'
        + (pendentes
          ? pendentes + ' campo(s) que o marketplace exige ainda em branco. Você pode enviar assim, e a recusa fica registrada no rascunho.'
          : 'Nenhum campo obrigatório em branco neste canal.')
        + '</div>'
        + campos.map(function (c) {
          var valor = ((estado.dados.atributosPorCanal || {})[atual] || {})[c.id];
          if (valor == null) valor = c.valor || '';
          var lista = (c.valores || []).length
            ? '<select class="lc-an-attr" data-id="' + esc(c.id) + '" style="width:100%;padding:8px 10px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:13px">'
              + '<option value="">Escolha</option>'
              + c.valores.map(function (v) {
                return '<option value="' + esc(v.nome) + '"' + (String(valor) === String(v.nome) ? ' selected' : '') + '>' + esc(v.nome) + '</option>';
              }).join('') + '</select>'
            : '<input class="lc-an-attr" data-id="' + esc(c.id) + '" value="' + esc(valor) + '" style="width:100%;padding:8px 10px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:13px">';
          return '<label style="display:block;margin-bottom:12px">'
            + '<span style="display:block;font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-bottom:4px">'
            + esc(c.nome)
            + (c.obrigatorio ? '<span style="color:var(--lc-danger);font-weight:800"> exigido pelo canal</span>' : '')
            + '</span>' + lista + '</label>';
        }).join('');
    }

    return '<div class="lc-an-etapa"><div>' + abas + '</div>' + busca + corpo + '</div>';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // CONFERÊNCIA E ENVIO (Onda 7)
  // ───────────────────────────────────────────────────────────────────────
  // ★ O ENVIO NÃO É ATÔMICO, E ISSO É ASSUMIDO. Uma loja recusar não pode
  //   derrubar as outras: o laço segue, cada resultado é gravado no rascunho
  //   assim que chega, e o estado vira `parcial`. Quem parasse no primeiro
  //   erro transformaria uma recusa em cinco anúncios não publicados.
  //
  // ★ CADA RESULTADO É GRAVADO NA HORA, não no fim. Fechar a aba no meio do
  //   envio deixa o que já foi publicado registrado, e o resto retomável. Foi
  //   exatamente o que faltou em 31/08.
  //
  // ★ O PRODUTO INTERNO NASCE PELA ROTA DE SEMPRE. `POST /api/produtos` valida,
  //   deduz o que dá (v33k.1871) e carimba o dono pelo escopo. Insert direto
  //   daqui pularia os três.
  // ═════════════════════════════════════════════════════════════════════════
  // ═════════════════════════════════════════════════════════════════════════
  // A ETAPA DE PREÇOS (v33k.3560)
  // ───────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 22/11: *"preciso que tenha um local para a gente preencher
  // o custo do produto e assim automaticamente gerar o valor de venda com base
  // no custo ... o usuário poder colocar o percentual ou arrastar a bolinha na
  // reta ... o percentual de 20% deverá ser padrão, e deverá preencher o campo
  // em promoção e somar um valor acima para o preço de venda em 30%"*, e
  // *"cada marketplace selecionado gera seus valores de venda e promoção com
  // base na calculadora. Uma tabela de preço por canal, mais simplificado e
  // fácil de entendimento e organizado"*.
  //
  // ★★★★★ UM CUSTO, VÁRIOS PREÇOS. É esta a forma da tela, e ela vem da
  //   resposta dele: o custo é *"por variação, todas as variações ficam com o
  //   mesmo valor"*, e o preço é por canal. Então em cima fica UM campo de
  //   custo e UMA barra de margem; embaixo, uma linha por canal, cada uma com
  //   a taxa dela e o preço que sai dela.
  //
  // ★★★★ A CONTA NÃO MORA AQUI. Ela é `window.lcPrecoDoCanal`, no painel, e
  //   tem uma irmã idêntica no backend que a `qa_a_conta_do_preco_e_a_mesma_
  //   nos_dois_lados` confere centavo a centavo. Esta função desenha e lê
  //   campo; quem calcula é uma só.
  // ═════════════════════════════════════════════════════════════════════════
  function canaisDosDestinos() {
    var vistos = {};
    var saida = [];
    (estado.destinos || []).forEach(function (d) {
      var c = String(d.canal || '').toLowerCase();
      if (!c || vistos[c]) return;
      vistos[c] = true;
      saida.push(c);
    });
    return saida;
  }

  async function carregarTabelaDePreco() {
    try {
      var r = await fetch(base() + '/api/preco-de-venda/tabela', { headers: cabecalhos() });
      var j = await r.json();
      if (j && j.ok) {
        window.lcPrecoGuardarTabela(j.canais || null);
        // ★ a configuração gravada entra no rascunho só se ele ainda não tem
        //   uma: rascunho reaberto manda sobre o padrão da conta.
        if (!estado.dados.precoConfig) estado.dados.precoConfig = j.config || null;
      }
    } catch (e) { /* a etapa mostra o aviso de tabela não carregada */ }
  }

  function precoConfigAtual() {
    var c = estado.dados.precoConfig || {};
    // a margem vive à parte, porque é o que a barra mexe o tempo todo
    if (estado.dados.precoMargem != null) c = Object.assign({}, c, { margem: estado.dados.precoMargem });
    return c;
  }

  function custoAtual() {
    // ★★★ NO DROP O CUSTO JÁ VEM PREENCHIDO. Escolha dele em 22/11:
    //   *"editável, já vem preenchido com o preço, mas podemos deixar o
    //   usuário editar também se ele quiser"*. O que o droper paga ao
    //   fornecedor É o custo dele.
    if (estado.dados.custoProduto != null && String(estado.dados.custoProduto) !== '') {
      return numBR(estado.dados.custoProduto);
    }
    return 0;
  }

  function _precoLinhaCanal(canal, r) {
    var logo = (typeof window.LC_MKT_TAG === 'function') ? window.LC_MKT_TAG(canal, { nome: false }) : '';
    var nome = (typeof window.lcMarketplaceRotulo === 'function') ? window.lcMarketplaceRotulo(canal) : canal;
    var cfg = precoConfigAtual();
    var taxa = ((cfg.taxas || {})[canal]) || {};
    // ═══════════════════════════════════════════════════════════════════
    // ★★★★★ v33k.3567: DEIXOU DE SER TABELA, PORQUE NO CELULAR ELA SUMIA.
    // ───────────────────────────────────────────────────────────────────
    // PRINT DELE DE 22/11, no celular: a etapa Preços mostrava CANAL e TAXA
    // DO CANAL e mais nada. *"no front do mobile não ficou mostrando o valor
    // de venda e o valor promocional"*.
    //
    // ★★★★★ E ERAM O MOTIVO DA ETAPA EXISTIR. Eram cinco colunas de `<table>`
    //   dentro de um contêiner com `overflow:hidden`. Os dois campos de taxa
    //   têm largura fixa e não encolhem, então as três colunas de dinheiro
    //   eram empurradas para fora e cortadas. Não havia nem rolagem lateral:
    //   elas simplesmente não estavam na tela.
    //
    // ★★★★ AGORA É UM GRID, e o celular o empilha (ver `.lc-anp-*` no CSS do
    //   painel): cada canal vira um bloco com os três números lado a lado e
    //   rótulo em cima de cada um. Rolagem lateral seria o conserto errado —
    //   arrastar para ver o preço é pior do que não ter a tabela.
    // ═══════════════════════════════════════════════════════════════════
    var campo = function (qual, valor, sufixo) {
      return '<input class="lc-an-taxa" data-canal="' + esc(canal) + '" data-qual="' + qual + '" '
        + 'inputmode="decimal" value="' + esc(valor == null ? '' : valor) + '" placeholder="' + esc(sufixo) + '">';
    };
    var cabecaDoCanal = '<div><span class="lc-anp-canal">' + logo + esc(nome) + '</span>'
      + (r && r.ok && r.taxaDaPessoa ? '<div class="lc-anp-nota">taxa que você informou</div>' : '')
      + '</div>';
    if (!r || !r.ok) {
      // ★ regra dele de 21/11: o que É falha sai em vermelho, e sozinho na
      //   sua caixa, para não ser lido como instrução.
      return '<div class="lc-anp-linha">' + cabecaDoCanal
        + '<div class="lc-anp-erro">' + esc((r && r.motivo) || 'Sem preço para este canal.') + '</div></div>';
    }
    return '<div class="lc-anp-linha">'
      + cabecaDoCanal
      + '<div class="lc-anp-taxa">'
      +   campo('pct', taxa.pct, String(r.faixaPct))
      +   '<span style="font-size:12px;color:var(--lc-muted-2)">%</span>'
      +   '<span style="font-size:12px;color:var(--lc-muted-2)">+</span>'
      +   campo('fixo', taxa.fixo, String(r.faixaFixo))
      + '</div>'
      // ★ `.lc-anp-nums` e os rótulos só viram bloco no celular; no desktop o
      //   `display:contents` devolve os três para as colunas da grade, e os
      //   rótulos somem porque o cabeçalho os cobre.
      + '<div class="lc-anp-nums">'
      +   '<div><span class="lc-anp-rot">PREÇO DE VENDA</span>'
      +     '<div class="lc-anp-num lc-anp-venda">' + _brl(r.precoCheio) + '</div></div>'
      +   '<div><span class="lc-anp-rot">EM PROMOÇÃO</span>'
      +     '<div class="lc-anp-num lc-anp-promo">' + _brl(r.precoPromo) + '</div></div>'
      +   '<div><span class="lc-anp-rot">SOBRA</span>'
      +     '<div class="lc-anp-sobra" style="color:' + (r.lucro >= 0 ? 'var(--lc-primary-text)' : 'var(--lc-danger)') + '">'
      +       _brl(r.lucro) + ' <span style="color:var(--lc-muted-2);font-weight:400">('
      +       String(r.margemReal).replace('.', ',') + '%)</span></div></div>'
      + '</div>'
      + '</div>';
  }

  // ═════════════════════════════════════════════════════════════════════════
  // ONDE OS PREÇOS CALCULADOS FICAM, E POR QUE NÃO NA MATRIZ DE VARIAÇÕES
  // ───────────────────────────────────────────────────────────────────────
  // ★★★★★ A MATRIZ TEM UM PREÇO POR VARIAÇÃO; AGORA SÃO VÁRIOS, UM POR CANAL.
  //   Guardar o preço de cinco canais dentro de uma coluna que cabe um não é
  //   possível, e escolher um deles para a matriz seria escolher qual canal
  //   mente. Então os preços calculados moram em `dados.precosPorCanal`, e a
  //   matriz continua sendo o que sempre foi: o preço de quem não usa a
  //   calculadora.
  //
  // ★★★★ QUEM GANHA QUANDO OS DOIS EXISTEM: o preço por canal. É o que ele
  //   pediu (*"cada marketplace selecionado gera seus valores de venda e
  //   promoção"*), e quem informou um custo está dizendo que quer a conta. A
  //   matriz volta a mandar no momento em que o custo é apagado.
  //
  // ★★★ E O CUSTO VAI JUNTO, por variação, com todas no mesmo valor, que foi
  //   a resposta dele. É esse custo que o backend grava no custo da variação
  //   interna, para a tela de Lucro parar de ter venda sem custo.
  // ═════════════════════════════════════════════════════════════════════════
  function guardarPrecosCalculados(precos) {
    var mapa = {};
    Object.keys(precos || {}).forEach(function (canal) {
      var r = precos[canal];
      if (!r || !r.ok) return;
      mapa[canal] = {
        preco: r.precoCheio,
        precoPromo: r.precoPromo,
        margemReal: r.margemReal,
        taxaPct: r.faixaPct,
        taxaFixo: r.faixaFixo,
        lucro: r.lucro,
      };
    });
    estado.dados.precosPorCanal = Object.keys(mapa).length ? mapa : null;
    estado.dados.custoCalculado = custoAtual() || null;
  }

  // ★★★ A CONFIGURAÇÃO VAI PARA A CONTA DELE, e não só para o rascunho.
  //   Pedido de 22/11: *"digitamos uma vez e deixamos como padrão sempre para
  //   aquele usuário"*. O rascunho guarda o que vale NESTE anúncio; a
  //   preferência guarda o que vale no PRÓXIMO.
  // ★★ Com atraso, porque cada tecla digitada dispararia uma gravação. E sem
  //   travar nada: se a gravação falhar, o anúncio corrente segue com os
  //   números certos e o próximo é que começa com os antigos.
  // ★★★ v33k.3561: PELO `gravarPref`, e não por um `fetch` próprio.
  //   A v33k.3560 escreveu a chamada à mão aqui, e com isso havia duas
  //   gravações de preferência no arquivo: uma que avisa quando o banco
  //   recusa e outra que engole. A que engole é a que a v33k.2481 proibiu,
  //   com motivo medido: escrita recusada com cara de sucesso escondeu um
  //   apagão do Mercado Livre por um dia inteiro.
  //   ★ O `gravarPref` tinha ficado órfão quando o interruptor da IA saiu da
  //     tela nesta leva. Usar o que já existe resolve as duas coisas.
  var _gravarCfgTimer = null;
  function gravarConfigDePreco() {
    if (_gravarCfgTimer) clearTimeout(_gravarCfgTimer);
    _gravarCfgTimer = setTimeout(function () {
      _gravarCfgTimer = null;
      var cfg = Object.assign({}, estado.dados.precoConfig || {});
      if (estado.dados.precoMargem != null) cfg.margem = estado.dados.precoMargem;
      gravarPref('preco.config', cfg);
    }, 900);
  }

  function etapaPrecos() {
    var canais = canaisDosDestinos();
    if (!canais.length) {
      return '<div class="lc-an-etapa"><p style="font-size:13px;color:var(--lc-muted)">'
        + 'Escolha pelo menos uma loja na etapa Destinos para ver os preços de cada canal.</p></div>';
    }
    if (typeof window.lcPrecoTabelaCarregada !== 'function' || !window.lcPrecoTabelaCarregada()) {
      return '<div class="lc-an-etapa"><p style="font-size:13px;color:var(--lc-muted)">'
        + 'Carregando as taxas de cada canal...</p></div>';
    }
    var cfg = precoConfigAtual();
    // ══════════════════════════════════════════════════════════════
    // ★★★★ v33k.3808: NO DROPSHIPPING O CUSTO FIXO SAI, E SAI DA CONTA JUNTO.
    //   Pedido dele em 09/12: *"Tirar o custo fixo apenas da exportação de
    //   dropshipping. Das demais anúncio normal pode continuar"*.
    //
    // ★★★ TIRAR SÓ O CAMPO SERIA PIOR QUE DEIXAR: o motor soma
    //   `custo + frete + custoFixo` (`lcPrecosPorCanal`), então um valor
    //   gravado de outro dia seguiria entrando no preço sem ninguém poder
    //   ver nem corrigir. Campo escondido com efeito é número invisível, e
    //   número invisível foi o que custou a 2110 e a 3803.
    //
    // ★★ E NÃO MEXE NO PADRÃO GRAVADO DELE: o valor continua lá para o
    //   anúncio normal e para a calculadora. O que muda é esta conta.
    // ══════════════════════════════════════════════════════════════
    var ehDrop = !!(estado.dados && estado.dados.modoDrop);
    if (ehDrop) cfg = Object.assign({}, cfg, { custoFixo: 0 });
    var custo = custoAtual();
    var margem = (cfg.margem == null) ? 20 : Number(cfg.margem);
    var precos = window.lcPrecosPorCanal(canais, { custo: custo, margem: margem, config: cfg });

    var linhas = canais.map(function (c) { return _precoLinhaCanal(c, precos[c]); }).join('');

    var temCusto = custo > 0;
    return '<div class="lc-an-etapa">'
      // ── o custo e a margem ──────────────────────────────────────────
      + '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:14px;margin-bottom:16px">'
      +   '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end">'
      +     '<label style="flex:1;min-width:170px;font-size:12px;font-weight:700;color:var(--lc-ink-2)">'
      +       'Quanto este produto custa para você'
      +       '<input id="lcAnCusto" inputmode="decimal" value="' + esc(estado.dados.custoProduto == null ? '' : estado.dados.custoProduto) + '" '
      +       'placeholder="0,00" style="display:block;width:100%;margin-top:5px;padding:10px;'
      +       'border:1px solid var(--lc-border-2);border-radius:8px;font-size:15px;font-weight:700;box-sizing:border-box">'
      +     '</label>'
      +     '<label style="width:120px;font-size:12px;font-weight:700;color:var(--lc-ink-2)">Margem'
      +       '<input id="lcAnMargem" inputmode="decimal" value="' + esc(String(margem).replace('.', ',')) + '" '
      +       'style="display:block;width:100%;margin-top:5px;padding:10px;border:1px solid var(--lc-border-2);'
      +       'border-radius:8px;font-size:15px;font-weight:700;box-sizing:border-box;text-align:right">'
      +     '</label>'
      +   '</div>'
      +   '<input id="lcAnMargemBarra" type="range" min="' + window.LC_PRECO_MARGEM_MIN + '" max="' + window.LC_PRECO_MARGEM_MAX + '" '
      +   'step="0.5" value="' + esc(String(margem)) + '" style="width:100%;margin-top:14px;accent-color:var(--lc-primary)">'
      +   '<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--lc-muted-2);margin-top:2px">'
      +     '<span>' + window.LC_PRECO_MARGEM_MIN + '%</span><span>0%</span><span>+' + window.LC_PRECO_MARGEM_MAX + '%</span></div>'
      +   '<div style="font-size:12px;color:var(--lc-muted-2);margin-top:10px">'
      +     'A margem é o que sobra depois da taxa do canal e do imposto, sobre o preço em promoção. '
      +     'O preço de venda sai ' + esc(String(cfg.acrescimoCheio == null ? 30 : cfg.acrescimoCheio)) + '% acima dele.'
      +   '</div>'
      + '</div>'
      // ── a tabela por canal ──────────────────────────────────────────
      + (temCusto
        ? '<div class="lc-anp-tab">'
          + '<div class="lc-anp-cab"><span>CANAL</span><span>TAXA DO CANAL</span>'
          +   '<span>PREÇO DE VENDA</span><span>EM PROMOÇÃO</span><span>SOBRA</span></div>'
          + '<div id="lcAnPrecoCorpo">' + linhas + '</div></div>'
        : '<div style="border:1px dashed var(--lc-border-2);border-radius:10px;padding:16px;margin-bottom:16px;'
          + 'font-size:13px;color:var(--lc-muted)">Informe o custo acima e os preços de cada canal aparecem aqui.</div>')
      // ── os números que ficam gravados ───────────────────────────────
      + _blocoNumerosDaConta(cfg, ehDrop)
      + '</div>';
  }

  // ★★★ Imposto, frete, custo fixo e arredondamento: ele digita uma vez e o
  //   sistema guarda como padrão dele (*"digitamos uma vez e deixamos como
  //   padrão sempre para aquele usuário e ele edita se necessário"*). Ficam
  //   num bloco recolhido porque são números que não se mexe todo dia.
  // ══════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3808: OS DOIS QUE PESAM FICAM EM CIMA, E O BLOCO NÃO SE
  //   RECOLHE MAIS.
  // ──────────────────────────────────────────────────────────────────
  // Pedido dele em 09/12, com o print da aba: *"Só quero que esteja em cima
  // mas claro e visível para o usuário, tanto o custo fixo quanto o imposto.
  // As demais informações podem ficar embaixo mesmo mas não precisa de ficar
  // recolhido, pode ficar normal"*.
  //
  // ★★★★ ERAM OS DOIS QUE MAIS MEXEM NA CONTA E OS DOIS QUE MENOS APARECIAM:
  //   imposto e custo fixo entram direto no `custoTotal`, e estavam atrás de
  //   um clique, no meio de quatro campos iguais. Quem não abre o bloco
  //   publica o preço sem saber com que alíquota ele foi calculado.
  //
  // ★★★ O RECOLHIDO NASCEU DE UMA RAZÃO QUE NÃO SE SUSTENTOU: *"são números
  //   que não se mexe todo dia"*. Verdade para o arredondamento; falso para
  //   a alíquota de quem vende em mais de um regime.
  // ══════════════════════════════════════════════════════════════════
  function _blocoNumerosDaConta(cfg, ehDrop) {
    var n = function (id, rotulo, valor, dica) {
      return '<label style="flex:1;min-width:140px;font-size:12px;color:var(--lc-ink-2)">' + rotulo
        + '<input id="' + id + '" class="lc-an-preco-cfg" inputmode="decimal" value="' + esc(valor == null ? '' : String(valor).replace('.', ',')) + '" '
        + 'style="display:block;width:100%;margin-top:4px;padding:8px 10px;border:1px solid var(--lc-border-2);'
        + 'border-radius:8px;font-size:13px;box-sizing:border-box">'
        + (dica ? '<span style="display:block;font-size:11px;color:var(--lc-muted-2);margin-top:3px">' + dica + '</span>' : '')
        + '</label>';
    };
    // ★ o mesmo campo, com o destaque de quem decide o preço: rótulo maior,
    //   caixa maior e o fundo claro que o resto da tela já usa para o que
    //   pede atenção.
    var dest = function (id, rotulo, valor, dica) {
      return '<label style="flex:1;min-width:190px;font-size:13px;font-weight:700;color:var(--lc-ink)">' + rotulo
        + '<input id="' + id + '" class="lc-an-preco-cfg" inputmode="decimal" value="' + esc(valor == null ? '' : String(valor).replace('.', ',')) + '" '
        + 'style="display:block;width:100%;margin-top:5px;padding:11px 12px;border:1px solid var(--lc-border-2);'
        + 'border-radius:8px;font-size:16px;font-weight:700;box-sizing:border-box;background:#fff">'
        + (dica ? '<span style="display:block;font-size:11.5px;font-weight:400;color:var(--lc-muted-2);margin-top:4px">' + dica + '</span>' : '')
        + '</label>';
    };
    return '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:0 14px">'
      + '<div style="padding:12px 0;font-size:12px;font-weight:800;color:var(--lc-ink-2)">'
      + 'OS SEUS NÚMEROS, QUE VALEM PARA TODOS OS ANÚNCIOS</div>'
      // ★★ EM CIMA, e com destaque: são os que entram direto no custo.
      + '<div style="display:flex;gap:12px;flex-wrap:wrap;padding-bottom:14px">'
      +   dest('lcAnImposto', 'Imposto (%)', cfg.imposto, 'Sua alíquota. No Simples costuma ficar entre 4% e 12%.')
      +   (ehDrop ? '' : dest('lcAnCustoFixo', 'Custo fixo por venda (R$)', cfg.custoFixo, 'Embalagem, deslocamento, o que for por pedido.'))
      + '</div>'
      // ★ embaixo, no tamanho de sempre
      + '<div style="display:flex;gap:12px;flex-wrap:wrap;padding-bottom:14px">'
      +   n('lcAnFrete', 'Frete por venda (R$)', cfg.frete, 'O que sobra para você pagar do envio.')
      +   n('lcAnAcrescimo', 'Preço de venda acima da promoção (%)', cfg.acrescimoCheio, 'O padrão é 30%.')
      + '</div>'
      + '<div style="padding-bottom:14px">'
      +   '<label style="font-size:12px;color:var(--lc-ink-2)">Arredondamento'
      +     '<select id="lcAnArredondar" style="display:block;margin-top:4px;padding:8px 10px;'
      +     'border:1px solid var(--lc-border-2);border-radius:8px;font-size:13px">'
      +     '<option value="noventa"' + (cfg.arredondar === 'nenhum' ? '' : ' selected') + '>Terminar em ,90, sempre para cima</option>'
      +     '<option value="nenhum"' + (cfg.arredondar === 'nenhum' ? ' selected' : '') + '>Não arredondar</option>'
      +     '</select></label>'
      + '</div>'
      + '<div style="font-size:11.5px;color:var(--lc-muted-2);padding-bottom:14px">'
      + 'Estes números ficam guardados e já vêm preenchidos no próximo anúncio.</div>'
      + '</div>';
  }

  function etapaConferencia() {
    var d = estado.dados;
    var linha = function (rot, val) {
      return '<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--lc-border);font-size:13px">'
        + '<span style="color:var(--lc-muted)">' + esc(rot) + '</span>'
        + '<span style="color:var(--lc-ink);font-weight:600;text-align:right">' + esc(val || 'em branco') + '</span></div>';
    };
    // Conta pela MATRIZ, não pelo que foi digitado: era daqui que saía o
    // "1 combinação" numa tela que mostrava quatro.
    sincronizarCombinacoes();
    var combos = combinacoes().map(rotuloCombinacao);
    var resumo = linha('Nome', d.nome) + linha('SKU pai', d.sku) + linha('Marca', d.marca)
      + linha('Preço', d.preco) + linha('Estoque', d.estoque)
      + linha('Fotos', (Array.isArray(d.fotos) ? d.fotos.length : 0) + ' imagem(ns)')
      + linha('Variações', combos.length ? combos.length + ' combinação(ões)' : 'produto simples')
      + linha('Peso e medidas', [d.peso ? d.peso + ' kg' : '', [d.comprimento, d.largura, d.altura].filter(Boolean).join(' x ')].filter(Boolean).join(' · '));

    var destinos = estado.destinos.map(function (dd) {
      var cor = dd.resultado === 'publicado' ? 'var(--lc-primary)'
        : (dd.resultado === 'recusado' ? 'var(--lc-danger)' : 'var(--lc-muted-2)');
      var texto = dd.resultado === 'publicado' ? 'publicado'
        : (dd.resultado === 'recusado' ? ('recusado: ' + (dd.motivo || 'sem motivo informado')) : 'ainda não enviado');
      var cat = (d.categoriasPorCanal || {})[dd.canal];
      // v33k.2774: aqui tambem era o codigo cru
      var catTexto = cat ? textoDaCategoria(dd.canal) : '';
      return '<div style="border:1px solid var(--lc-border);border-radius:8px;padding:10px 12px;margin-bottom:8px">'
        + '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">'
        + '<span style="font-size:13px;font-weight:700;color:var(--lc-ink)">' + esc(dd.nome) + '</span>'
        + '<span style="font-size:12px;color:' + cor + '">' + esc(texto) + '</span></div>'
        + '<div style="font-size:11px;color:var(--lc-muted-2);margin-top:3px">'
        + (cat ? 'categoria ' + esc(catTexto) : 'sem categoria escolhida neste canal') + '</div></div>';
    }).join('');

    if (!estado.destinos.length) {
      destinos = '<p style="font-size:13px;color:var(--lc-muted)">Nenhum destino escolhido. Volte em Destinos.</p>';
    }

    var podeEnviar = estado.destinos.length && d.nome && !estado.enviando;
    return '<div class="lc-an-etapa">'
      + '<div style="font-size:12px;font-weight:800;color:var(--lc-ink-2);margin-bottom:8px">O ANÚNCIO</div>'
      + resumo
      + '<div style="font-size:12px;font-weight:800;color:var(--lc-ink-2);margin:18px 0 8px">PARA ONDE VAI</div>'
      + destinos
      // ═════════════════════════════════════════════════════════════════
      // ★★★★★ v33k.3558: QUANTIDADE, VARIAÇÕES E ADS SAÍRAM DAQUI.
      // ─────────────────────────────────────────────────────────────────
      // PEDIDO DELE EM 22/11: *"não precisa de ter a opção de Quantos
      // anúncios em cada loja, Variações automáticas, Depois de publicar
      // ativar nos Ads, já que esses dados são perguntados no modal do
      // final"*.
      //
      // ★★★★★ E ELE ESTÁ CERTO SOBRE O ESTADO DE HOJE: as três perguntas
      //   existiam NOS DOIS lugares. A v33k.2221 as trouxe para cá em
      //   01/09 justamente para não perguntar duas vezes, mas o modal
      //   continuou perguntando, e quem passa por aqui respondia tudo
      //   duas vezes, com a segunda resposta valendo.
      //
      // ★★★★ A CASA DELAS PASSA A SER O MODAL, e por um motivo que a etapa
      //   não tem como atender: o modal é o único ponto por onde passam OS
      //   DOIS caminhos, o de um produto e o do lote. Pergunta que mora só
      //   aqui não alcança o lote; pergunta que mora nos dois diverge.
      //
      // ★★★ O QUE ESTA ETAPA CONTINUA FAZENDO: conferir o que foi
      //   cadastrado e para onde vai. Ela confere, o modal decide quantos.
      // ═════════════════════════════════════════════════════════════════
      + (estado.envioErro
        ? '<div style="border:1px solid var(--lc-danger-soft);background:#fff;border-radius:8px;padding:10px 12px;margin:10px 0;font-size:13px;color:var(--lc-danger)">'
          + esc(estado.envioErro) + '</div>'
        : '')
      + '<button id="lcAnEnviar"' + (podeEnviar ? '' : ' disabled')
      + ' style="margin-top:14px;border:0;background:' + (podeEnviar ? 'var(--lc-primary)' : 'var(--lc-border-2)')
      + ';color:var(--lc-primary-text);border-radius:8px;padding:11px 20px;'
      + (podeEnviar ? 'cursor:pointer' : 'cursor:not-allowed') + ';font-size:14px;font-weight:700">'
      + (estado.enviando ? 'Preparando...' : _rotuloAcaoFinal()) + '</button>'
      // ★★★★ v33k.3515: a segunda saida, do lado da primeira. Ela NAO aparece
      //   no meio de uma fila: num lote, a decisao de exportar ou nao e uma so,
      //   no fim, e oferece-la em cada produto faria o lote sair metade
      //   exportado e metade nao, sem ninguem ter pedido isso.
      // ★★★ Dentro de uma FILA este botão não aparece em momento nenhum, nem no
      //   último: num lote a decisão de exportar ou não é uma só, tomada no fim,
      //   e oferecê-la por produto faria o lote sair metade exportado e metade
      //   não, sem ninguém ter pedido isso.
      + ((typeof window !== 'undefined' && window.lcAnuncioNovoFila)
        ? ''
        // ★★★★★ 28/12: ESTE NÃO PEDE DESTINO. Ele nascia travado sem uma loja escolhida, justamente na saída de quem não quer
        //   loja nenhuma, e sem dizer por quê (vídeo de uma cliente: "eu já criei umas três vezes, mas não tá ficando salvo").
        //   Faltou o nome ou o preço, o toque responde o que falta, em vez de não fazer nada.
        : '<button id="lcAnSoSalvar"' + (estado.enviando ? ' disabled' : '')
          + ' style="margin-top:14px;margin-left:10px;border:1px solid var(--lc-border-2);background:#fff;'
          + 'color:var(--lc-ink-2);border-radius:8px;padding:11px 20px;cursor:pointer;font-size:14px;font-weight:700">'
          + 'Salvar só no sistema</button>')
      + '<div style="font-size:11px;color:var(--lc-muted-2);margin-top:8px">'
      + (_rotuloAcaoFinal() === 'Próximo produto'
          ? 'Esta tela não publica. Ela guarda este produto e abre o próximo da sua lista. '
            + 'A exportação acontece no fim, com todos juntos.'
          : 'Esta tela não publica. <b>Continuar para a exportação</b> cria o produto e leva você para a '
            + 'tela de exportação de sempre, onde você confere anúncio por anúncio antes de qualquer coisa '
            + 'sair daqui. <b>Salvar só no sistema</b> guarda o produto aqui e para por aí, sem anúncio '
            + 'em canal nenhum: é o caminho de quem vende na loja física ou em site próprio.')
      + '</div></div>';
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3558: `OPCOES_AUTO`, `adsLigado`, `_blocoAds` e
  //   `_blocoVariacaoAutomatica` SAÍRAM INTEIROS.
  // ───────────────────────────────────────────────────────────────────────
  //   Com os três blocos fora da etapa de conferência (ver o comentário lá),
  //   estas quatro peças ficaram sem quem as chamasse. Deixar função órfã no
  //   arquivo é deixar a próxima pessoa achar que a tela ainda pergunta isso.
  //
  // ★★★★ `estado.dados.opcoesAuto` CONTINUA NO RASCUNHO e não foi apagado de
  //   propósito: rascunho salvo antes desta leva não pode virar erro de
  //   leitura. Ele simplesmente deixa de ser lido na entrega.
  // ═══════════════════════════════════════════════════════════════════════

  async function garantirProdutoInterno() {
    if (estado.dados.produtoIdCriado) return estado.dados.produtoIdCriado;
    var pc = await chamar('/' + estado.rascunhoId + '/produto-para-criacao');
    var r = await fetch(base() + '/api/produtos', {
      method: 'POST', headers: cabecalhos(), body: JSON.stringify(pc.produto),
    });
    var j = await r.json();
    if (!j || !j.ok || !j.produto) {
      var det = (j && j.detalhes) ? ' ' + j.detalhes.join(' ') : '';
      throw new Error(((j && j.erro) || 'Não consegui criar o produto interno.') + det);
    }
    estado.dados.produtoIdCriado = j.produto.id;
    // ═══════════════════════════════════════════════════════════════════════
    // ★★★★★ v33k.3560: O CUSTO NASCE JUNTO COM O PRODUTO.
    // ───────────────────────────────────────────────────────────────────────
    //   Pedido dele em 22/11: *"ao preencher aqui já atualiza no preço de
    //   custo e ele nasce junto com o anúncio preenchido para quando for
    //   gerar relatórios já estar preenchido esse dado"*.
    //
    // ★★★★★ E ISSO FECHA UM BURACO MEDIDO. O cabeçalho do
    //   `util/custo-variacao.js` traz os números de 30/08: *"965 de 1.000
    //   linhas de venda sem custo; nada gravado há 59 dias"*. O custo nunca
    //   era preenchido porque preencher era um trabalho à parte, depois,
    //   numa tela que ninguém abria. Aqui ele é digitado no momento em que a
    //   pessoa já está pensando em preço.
    //
    // ★★★★ PELA ROTA QUE JÁ EXISTE, e não por uma gravação nova. A
    //   `POST /api/lucro/custos-variacao` tem a regra inteira: resolve o
    //   dono, recusa linha sem identidade, colapsa SKU repetido e RECUSA o
    //   lote quando dois SKUs iguais trazem custos diferentes. Gravar por
    //   fora seria reescrever tudo isso pior.
    //
    // ★★★ NÃO TRAVA A CRIAÇÃO. Se o custo não gravar, o produto já está
    //   criado e o anúncio segue; o custo é um dado de relatório, não um
    //   pré-requisito de publicação. O aviso fica no log, nunca na frente
    //   dele, porque operação que deu certo não sai com erro na tela.
    // ═══════════════════════════════════════════════════════════════════════
    try {
      var _custo = numBR(estado.dados.custoProduto);
      if (_custo > 0) {
        var _vars = (j.produto.variacoes || []).filter(function (v) { return v && v.sku; });
        if (_vars.length) {
          var _res = await fetch(base() + '/api/lucro/custos-variacao', {
            method: 'POST', headers: cabecalhos(),
            body: JSON.stringify({
              custos: _vars.map(function (v) {
                return { produto_id: j.produto.id, sku: v.sku, custo: _custo };
              }),
            }),
          });
          var _jc = await _res.json().catch(function () { return null; });
          if (!_jc || !_jc.ok) {
            console.warn('[criação] o custo não foi gravado: ' + ((_jc && _jc.erro) || 'sem resposta'));
          }
        }
      }
    } catch (eC) {
      console.warn('[criação] o custo não foi gravado: ' + eC.message);
    }
    // v33k.2230: guarda a resposta INTEIRA para entrar no cache do painel
    // (ver `entregarParaExportacao`). Fica fora do que vai ao rascunho.
    estado._produtoCriado = j.produto;
    // Grava o vínculo no rascunho na hora: se o envio falhar depois, o produto
    // já criado não vira órfão sem nada apontando para ele.
    await chamar('/' + estado.rascunhoId, {
      metodo: 'PUT', corpo: { dados: estado.dados, produtoId: j.produto.id },
    });
    return j.produto.id;
  }

  // ═════════════════════════════════════════════════════════════════════════
  // ENTREGA PARA A EXPORTAÇÃO QUE JÁ EXISTE (Onda 11)
  // ───────────────────────────────────────────────────────────────────────
  // ★★ ESTA TELA NÃO PUBLICA MAIS NADA, e é decisão de 31/08. O caminho é
  //   sempre o da DUPLICAÇÃO: `abrirDuplicarAnuncio` já tem quantidade por
  //   loja, seleção de várias lojas, título novo por cópia, rotação de fotos,
  //   ativação de Ads, e termina no portão de conferência anúncio por anúncio.
  //
  //   A versão anterior desta tela exportava direto, loja a loja. Funcionava,
  //   mas era um SEGUNDO caminho de publicação: dois lugares para corrigir o
  //   mesmo bug, e um deles sem a página de revisão que já é boa. Saiu inteiro.
  //
  // ★ MESMO COM UM ANÚNCIO SÓ EM UM MARKETPLACE a pessoa passa pela página de
  //   conferência. Foi o pedido, e é o que impede exportação no escuro.
  //
  // ★ O QUE ESTA TELA AINDA FAZ: cria o produto interno pela rota de sempre,
  //   marca as lojas escolhidas e preenche a quantidade. Daí em diante, quem
  //   manda é o fluxo antigo.
  // ════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3515: SALVAR SO NO SISTEMA, SEM EXPORTAR PARA CANAL NENHUM.
  // ────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 19/11 23:01: *"precisamos ajustar para usuario criar o
  // anuncio internamente um so por exemplo e poder salvar ele ai para ficar so
  // algo interno nao necessitadamente exportado para alguma lei pois ele pode
  // usar para o seu PDV ou para site ou alguma outra finalidade"*.
  //
  // ★★★★★ O CAMINHO JA EXISTIA INTEIRO, FALTAVA A PORTA. Esta funcao sempre
  //   fez duas coisas em sequencia: CRIA o produto interno
  //   (`garantirProdutoInterno`) e DEPOIS leva para a exportacao. Quem queria
  //   so a primeira metade nao tinha como parar no meio, e a tela obrigava a
  //   passar pela escolha de loja para guardar um produto que ia ser vendido
  //   no balcao.
  //
  // ★★★ ENTAO A OPCAO E UM PARAMETRO, e nao uma funcao nova: duas funcoes
  //   que criam produto seriam duas regras de criacao a envelhecer juntas, e a
  //   primeira diferenca entre elas apareceria como "pelo botao X o produto
  //   nasce diferente do botao Y".
  //
  // ★★ E O PRODUTO NASCE IGUAL NOS DOIS CAMINHOS: mesmo rascunho, mesma
  //   criacao, mesmo cache. O que muda e so o que acontece DEPOIS.
  // ════════════════════════════════════════════════════════════════
  /** O mínimo para o produto existir. O preço por variação é conferido pela rota, que também sabe o que dá para deduzir. */
  function oQueFaltaParaSalvar() {
    var d = estado.dados, falta = [];
    if (!String(d.nome || '').trim()) falta.push('o nome');
    if (!combinacoes().length && !(numBR(d.preco) > 0)) falta.push('o preço com nota');
    return falta.length ? 'Falta ' + falta.join(' e ') + '. Preencha na etapa Produto e salve de novo.' : '';
  }

  async function entregarParaExportacao(opcoes) {
    var soSalvar = !!(opcoes && opcoes.soSalvar === true);
    var falta = soSalvar ? oQueFaltaParaSalvar() : '';
    if (falta) { estado.envioErro = falta; desenharEtapa(); avisar(falta); return; }
    estado.enviando = true;
    estado.envioErro = null;
    desenharEtapa();
    try {
      await salvar({ forcar: true });
      var produtoIdBanco = await garantirProdutoInterno();

      // ═══════════════════════════════════════════════════════════════════
      // ★★ v33k.2230: O PRODUTO ENTRA NO CACHE INTEIRO, SEM VARRER O CATÁLOGO.
      // ───────────────────────────────────────────────────────────────────
      // O modal da duplicação lê o cache do painel (`produtosErp`), não o
      // banco. Até a v33k.2229 isto chamava `carregarProdutosDoBackend()`,
      // que faz DUAS coisas erradas para este momento:
      //   1. varre o catálogo INTEIRO, página a página, com 120 ms entre
      //      elas: num catálogo de 14 mil produtos são ~280 requisições e
      //      mais de meio minuto de espera antes de a exportação abrir;
      //   2. carrega tudo com `leve=1`, que NÃO traz descrição, atributos
      //      do ML nem guia de tamanhos. O produto que a pessoa acabou de
      //      digitar chegava na conferência SEM a descrição dela.
      // MEDIDO em 02/09, executando este caminho: a descrição sumia
      // exatamente aqui.
      //
      // `garantirProdutoInterno` já tem o produto inteiro na resposta do
      // POST. É ele que entra no cache, na forma que o painel usa (`idBanco`
      // = id do banco, `id` = o mesmo id como texto). Se já havia uma cópia
      // leve dele no cache (rascunho retomado), ela é completada no lugar.
      var lista = window.produtosErp || [];
      var local = lista.filter(function (p) {
        return String(p.idBanco) === String(produtoIdBanco) || String(p.id) === String(produtoIdBanco);
      })[0];
      var cheio = estado._produtoCriado || null;
      if (!cheio) {
        // Produto criado numa tentativa anterior (rascunho retomado): a
        // resposta do POST já não existe. Busca a linha inteira, nunca a leve.
        try {
          var rp = await fetch(base() + '/api/produtos/' + encodeURIComponent(produtoIdBanco), { headers: cabecalhos() });
          var jp = await rp.json();
          cheio = (jp && jp.ok && jp.produto) || null;
        } catch (eP) { cheio = null; }
      }
      if (cheio) {
        if (local) {
          Object.keys(cheio).forEach(function (k) {
            if (k === 'id' || k === 'idBanco') return;
            local[k] = cheio[k];
          });
        } else {
          local = {};
          Object.keys(cheio).forEach(function (k) { local[k] = cheio[k]; });
          local.idBanco = cheio.id;
          local.id = String(cheio.id);
          lista.push(local);
        }
        if (typeof window.renderProdutos === 'function') {
          try { window.renderProdutos(); } catch (eR) { /* a lista redesenha na próxima abertura */ }
        }
      }
      // ★ FALHA ALTO. Sem achar o produto, abrir a duplicação mostraria
      //   "produto não encontrado" e a pessoa não saberia que ele foi criado.
      if (!local) {
        throw new Error('Criei o produto (id ' + produtoIdBanco + ') mas ele ainda não apareceu na lista. '
          + 'Recarregue a tela de Anúncios e duplique a partir dele.');
      }

      // ═══════════════════════════════════════════════════════════════════
      // ★★★★★ v33k.3247: O GANCHO DA FILA DE CRIAÇÃO EM MASSA.
      // ───────────────────────────────────────────────────────────────────
      //   Pedido dele em 02/11: criar em massa abre esta tela produto por
      //   produto, e *"quando realmente chegar no ultimo ai sim fica o botao
      //   continuar para exportacao e vai pra revisao humana normalmente com
      //   todos os anuncios"*.
      //
      // ★★★★★ ESTA TELA NÃO SABE O QUE VEM DEPOIS, e isso é de propósito.
      //   Ela entrega o id do produto que acabou de criar, e QUEM MONTOU A
      //   FILA decide: abrir o próximo rascunho, ou abrir a conferência do
      //   lote com todos. Se a decisão morasse aqui, esta tela precisaria
      //   conhecer o Drop, o abridor do lote e a ordem da fila, e a mesma
      //   decisão passaria a ter dois donos.
      // ★ O nome do abridor não aparece nem em comentário, de propósito: a
      //   `EN22d` varre o arquivo inteiro para provar que esta tela não o
      //   conhece, e ela está certa em não abrir exceção para comentário.
      //
      // ★★★ O PRODUTO JÁ ESTÁ NO CACHE quando o gancho roda: é o bloco acima
      //   que o põe em `produtosErp`, e é de lá que a conferência do lote vai
      //   ler os N produtos no fim. Chamar o gancho antes disso entregaria
      //   uma lista de ids que o modal do lote não acharia.
      // ═══════════════════════════════════════════════════════════════════
      // ★★★★★ A SAIDA DE QUEM SO QUER GUARDAR. O produto ja foi criado e ja
      //   esta no cache do painel (o bloco acima garante isso), entao aqui e
      //   so parar. A fila, quando existe, continua mandando: num lote, cada
      //   produto e guardado e o proximo abre; a decisao de exportar ou nao e
      //   tomada uma vez, no fim do lote, e nao produto a produto.
      if (soSalvar && !(typeof window !== 'undefined' && window.lcAnuncioNovoFila)) {
        fechar();
        if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
          window.showToast('Produto salvo no sistema. Ele está em Anúncios, sem anúncio vinculado.');
        }
        estado.enviando = false;
        return;
      }

      var _fila = (typeof window !== 'undefined') ? window.lcAnuncioNovoFila : null;
      if (_fila && typeof _fila.aoAvancar === 'function') {
        fechar();
        // ★★★★★ v33k.3558: AS LOJAS VÃO JUNTO DO ID, e sem elas o pedido de
        //   22/11 não tinha como ser atendido. O modal do fim precisa mostrar
        //   "as lojas que você já escolheu", e quem as escolheu foi a etapa
        //   Destinos, aqui dentro. O gancho da fila só levava o id do produto,
        //   então o modal chegava sem saber para onde nada ia e perguntava de
        //   novo. Era esta a *"bagunça"* que ele descreveu.
        // ★★ Segundo argumento, e não um objeto no lugar do primeiro: as duas
        //   filas que usam este gancho (a do Drop e a da planilha) continuam
        //   recebendo o id na mesma posição.
        // ★★★★ v33k.3564: o primeiro da fila deixa as lojas escolhidas como
        //   padrao dos proximos. Grava sempre, e nao so no primeiro: se ele
        //   abrir "Trocar lojas" no meio da fila, a escolha nova vale dali
        //   para a frente, que e como a pessoa espera que uma troca funcione.
        try {
          _fila.destinosPadrao = estado.destinos.map(function (dd) {
            return { lojaId: dd.lojaId, canal: dd.canal, nome: dd.nome };
          });
        } catch (e) {}
        await _fila.aoAvancar(produtoIdBanco, estado.destinos.map(function (dd) { return dd.lojaId; }));
        estado.enviando = false;
        return;
      }

      if (typeof window.abrirDuplicarAnuncio !== 'function') {
        throw new Error('A tela de exportação não está disponível nesta versão do painel.');
      }

      fechar();
      // ═══════════════════════════════════════════════════════════════════
      // ★★★★★ v33k.3558: AGORA O MODAL APARECE TAMBÉM PARA UM PRODUTO SÓ.
      // ───────────────────────────────────────────────────────────────────
      //   Até aqui, um produto só ia com `qtd` e opções preenchidas e o modal
      //   NÃO aparecia: disparava direto. Era coerente enquanto esta etapa
      //   perguntava a quantidade. Ela não pergunta mais (pedido de 22/11), e
      //   seguir direto passaria a exportar sempre UMA cópia por loja, sem
      //   ninguém ter escolhido isso e sem lugar nenhum onde escolher.
      //
      // ★★★★ ENTÃO O MODAL É A PERGUNTA, NOS DOIS CAMINHOS. Um produto e o
      //   lote param no mesmo lugar, com as mesmas lojas travadas e o mesmo
      //   campo de cópias. Antes, o lote parava e o individual não: a mesma
      //   decisão tinha dois comportamentos conforme quantos produtos havia.
      //
      // ★★★ `lojas` é o que a etapa Destinos escolheu, e `modoCriacao` diz ao
      //   modal que elas estão fechadas. A escolha de loja é lá, uma vez.
      // ═══════════════════════════════════════════════════════════════════
      window.abrirDuplicarAnuncio(local.id, {
        lojas: estado.destinos.map(function (dd) { return dd.lojaId; }),
        modoCriacao: true,
      });
    } catch (e) {
      estado.envioErro = e.message;
      estado.enviando = false;
      desenharEtapa();
      return;
    }
    estado.enviando = false;
  }

  function desenharEtapa() {
    var alvo = document.getElementById('lcAnCorpo');
    if (!alvo) return;
    if (estado.etapa === 'produto') alvo.innerHTML = (estado.dados.modoDrop ? avisoDrop() : '') + etapaProduto();
    else if (estado.etapa === 'fotos') alvo.innerHTML = etapaFotos();
    else if (estado.etapa === 'embalagem') {
      alvo.innerHTML = etapaEmbalagem();
      estimarEmbalagemSozinho();
    }
    else if (estado.etapa === 'destinos') {
      alvo.innerHTML = etapaDestinos();
      if (!cacheLojas) {
        carregarLojas().then(function () { if (estado.etapa === 'destinos') desenharEtapa(); })
          .catch(function (e) {
            alvo.innerHTML = '<div class="lc-an-etapa"><p style="color:var(--lc-danger)">' + esc(e.message) + '</p></div>';
          });
      }
    } else if (estado.etapa === 'drop') {
      alvo.innerHTML = etapaDrop();
      if (!empresasDrop) carregarEmpresasDrop().then(function () { if (estado.etapa === 'drop') desenharEtapa(); });
    } else if (estado.etapa === 'ficha') alvo.innerHTML = etapaFicha();
    else if (estado.etapa === 'precos') {
      alvo.innerHTML = etapaPrecos();
      // ★ a tabela de taxas vem do backend, uma vez por sessão da tela. Sem
      //   ela o painel não tem número nenhum para calcular, e é de propósito:
      //   tabela escrita na tela seria a quarta cópia da da Shopee.
      if (typeof window.lcPrecoTabelaCarregada === 'function' && !window.lcPrecoTabelaCarregada()) {
        carregarTabelaDePreco().then(function () {
          if (estado.etapa === 'precos') desenharEtapa();
        });
      }
    }
    else alvo.innerHTML = etapaConferencia();
    ligarCampos();
    ligarCamposDrop();
    ligarPrecoDroper();   // v33k.2652
    pintarPassos();
    pintarAcaoFinal();
    icones(alvo);
  }

  function pintarAcaoFinal() {
    var el = document.getElementById('lcAnAcaoFinal');
    if (!el) return;
    // v33k.2637: no Drop a etapa final tem o proprio botao; aqui fica so o aviso
    if (estado.dados.modoDrop) {
      el.innerHTML = '<span style="font-size:12px;color:var(--lc-muted-2)">Salvo sozinho a cada etapa</span>';
      return;
    }
    if (estado.etapa !== 'conferencia') {
      el.innerHTML = '<span style="font-size:12px;color:var(--lc-muted-2)">Salvo sozinho a cada etapa</span>';
      return;
    }
    el.innerHTML = '<button id="lcAnSalvar" style="border:1px solid var(--lc-border-2);background:#fff;'
      + 'color:var(--lc-ink-2);border-radius:8px;padding:9px 18px;cursor:pointer;font-size:13px;'
      + 'font-weight:700">Salvar e fechar</button>';
    var b = document.getElementById('lcAnSalvar');
    if (b) {
      b.addEventListener('click', async function () {
        // ★★★★ 28/12: o rascunho sozinho não aparece em lugar nenhum do painel e some em 72 horas. Quem tocava aqui sem ter criado o
        //   produto lia "Rascunho salvo" e não achava nada depois. Agora ele vira produto, em Anúncios, e o rascunho segue ligado a ele.
        if (!estado.dados.produtoIdCriado && !window.lcAnuncioNovoFila) { entregarParaExportacao({ soSalvar: true }); return; }
        estado.sujo = true;
        await salvar({ forcar: true });
        if (!estado.erro) { toast('Rascunho salvo.'); fechar(); }
      });
    }
  }

  function pintarPassos() {
    etapas().forEach(function (e) {
      var b = document.getElementById('lcAnPasso_' + e.id);
      if (!b) return;
      var ativo = e.id === estado.etapa;
      b.style.background = ativo ? 'var(--lc-primary)' : '#fff';
      b.style.color = ativo ? '#fff' : 'var(--lc-ink-2)';
      b.style.borderColor = ativo ? 'var(--lc-primary)' : 'var(--lc-border-2)';
    });
  }

  function ligarCampos() {
    var mapa = {
      lcAnNome: 'nome', lcAnSku: 'sku', lcAnMarca: 'marca', lcAnEan: 'ean',
      lcAnDescricao: 'descricao', lcAnPalavras: 'palavrasChave', lcAnPreco: 'preco',
      lcAnPrecoSemNf: 'precoSemNf',   // v33k.3660
      lcAnEstoque: 'estoque',
      lcAnPeso: 'peso', lcAnComprimento: 'comprimento', lcAnLargura: 'largura', lcAnAltura: 'altura',
    };
    Object.keys(mapa).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        estado.dados[mapa[id]] = el.value;
        marcarSujo();
      });
    });

    // v33k.2768: a lista do bloco subiu para o módulo (`listaDoAlvo`), porque a
    // escolha de foto existente usa a mesma. Este nome fica como atalho local.
    var guardarFotos = listaDoAlvo;

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-add-foto'), function (el) {
      el.addEventListener('click', function () { abrirEscolhaDeFoto(el.dataset.alvo); });
    });

    // ★ v33k.2768: SÓ OS INPUTS DA ETAPA. A escolha de foto tem um input de
    //   arquivo dela, fora do `lcAnCorpo`, e ela mesma o liga. Com a busca em
    //   `document` os dois ganhariam o mesmo gancho e cada arquivo subiria
    //   duas vezes.
    var corpoEtapa = document.getElementById('lcAnCorpo');
    Array.prototype.forEach.call((corpoEtapa || document).querySelectorAll('.lc-an-arquivo'), function (el) {
      el.addEventListener('change', async function () {
        var arquivos = Array.prototype.slice.call(el.files || []);
        if (!arquivos.length) return;
        el.disabled = true;
        try {
          var res = await adicionarArquivos(el.dataset.alvo, arquivos);
          var msg = textoDoCorte(res);
          if (msg) avisar(msg);   // v33k.2769: fora da escolha nao ha faixa, entao e aviso
        } catch (e) { avisar(e.message); }
        el.disabled = false;
        desenharEtapa();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-mover-foto'), function (el) {
      el.addEventListener('click', function () {
        var lista = guardarFotos(el.dataset.alvo);
        var i = Number(el.dataset.i);
        var j = i + Number(el.dataset.dir);
        // Borda: sem isto, mover a primeira para a esquerda jogaria a foto
        // para o fim da lista pelo índice -1.
        if (j < 0 || j >= lista.length) return;
        var t = lista[i]; lista[i] = lista[j]; lista[j] = t;
        marcarSujo();
        desenharEtapa();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-tirar-foto'), function (el) {
      el.addEventListener('click', function () {
        var lista = guardarFotos(el.dataset.alvo);
        lista.splice(Number(el.dataset.i), 1);
        marcarSujo();
        desenharEtapa();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-temvar'), function (el) {
      el.addEventListener('click', function () {
        var sim = el.dataset.op === 'sim';
        estado.dados.temVariacoes = sim;
        // Escolher "com variações" e não haver nenhuma ainda: começa uma, para
        // a pessoa não ter que caçar o botão.
        if (sim && !variacoes().length) variacoes().push({ nome: '', valores: [] });
        // Escolher "sem variação" NÃO apaga o que já foi montado: se ela
        // trocar sem querer, o trabalho continua ali ao voltar.
        marcarSujo();
        desenharEtapa();
      });
    });

    var add = document.getElementById('lcAnAddVar');
    if (add) {
      add.addEventListener('click', function () {
        variacoes().push({ nome: '', valores: [] });
        marcarSujo();
        desenharEtapa();
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-nome-var'), function (el) {
      el.addEventListener('input', function () {
        variacoes()[Number(el.dataset.var)].nome = el.value;
        marcarSujo();
      });
    });

    // ══════════════════════════════════════════════════════════════════
    // ★★ v33k.2480: VALOR DE VARIAÇÃO. VÍRGULA SEPARA, E O FOCO FICA NA LINHA.
    // ─────────────────────────────────────────────────────────────────═
    // PEDIDO DELE EM 15/09: "uma vírgula deixar ir salvando em vez de precisar
    // ficar dando enter a cada variação, e ao dar o enter deveria continuar na
    // linha e não precisar vim com o mouse e clicar novamente".
    //
    // ★ POR QUE O FOCO SUMIA: o Enter chamava `desenharEtapa()`, que refaz o
    //   HTML do passo inteiro. O input em que ele estava digitando deixa de
    //   existir; o novo é outro elemento, e nada devolvia o foco. Por isso o
    //   mouse a cada valor. Um cadastro de 10 cores custava 10 cliques.
    //
    // ★ POR QUE A VÍRGULA NÃO FUNCIONAVA: o handler olhava só `Enter`, e
    //   vírgula é caractere comum. "Preto, Branco, Azul" virava UM chip com
    //   esse nome inteiro, e só na exportação alguem descobria.
    //
    // ★ COLAR TAMBÉM SEPARA. Lista de tamanhos sai de planilha, e o formato que
    //   sai de planilha é exatamente "34, 35, 36". Aceitar digitação e recusar
    //   colagem seria o mesmo campo com duas regras.
    //
    // ★ O QUE NÃO MUDOU: repetido continua recusado e continua avisando. Antes
    //   o aviso era por valor; agora, num lote, ele diz QUANTOS e QUAIS, senão
    //   colar 20 tamanhos dispararia 20 avisos.
    // ══════════════════════════════════════════════════════════════════
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-novo-valor'), function (el) {
      el.addEventListener('keydown', function (ev) {
        // A vírgula fecha o valor igual ao Enter. `preventDefault` impede que
        // ela ainda seja digitada no campo que acabou de ser esvaziado.
        if (ev.key !== 'Enter' && ev.key !== ',') return;
        ev.preventDefault();
        guardarValores(Number(el.dataset.var), el.value);
      });
      el.addEventListener('paste', function (ev) {
        var colado = (ev.clipboardData || window.clipboardData);
        var texto = colado ? colado.getData('text') : '';
        if (!texto || !SEPARADOR.test(texto)) return;   // colagem de um valor só segue o caminho normal
        ev.preventDefault();
        guardarValores(Number(el.dataset.var), el.value + texto);
      });
      // Sair do campo com algo escrito não pode perder o que foi digitado: ele
      // clica em "Adicionar variação" e o valor sumiria sem aviso.
      el.addEventListener('blur', function () {
        if (!el.value.trim()) return;
        guardarValores(Number(el.dataset.var), el.value, { semFoco: true });
      });
    });

    ligarArrasteDosChips();

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-tirar-valor'), function (el) {
      el.addEventListener('click', function () {
        var v = variacoes()[Number(el.dataset.var)];
        v.valores.splice(Number(el.dataset.valor), 1);
        marcarSujo();
        desenharEtapa();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-tirar-var'), function (el) {
      el.addEventListener('click', function () {
        variacoes().splice(Number(el.dataset.var), 1);
        marcarSujo();
        desenharEtapa();
      });
    });

    // ── destinos ────────────────────────────────────────────────────────
    var buscaLoja = document.getElementById('lcAnBuscaLoja');
    if (buscaLoja) {
      buscaLoja.addEventListener('input', function () {
        // A busca é só da TELA: não entra no rascunho, e não desmarca nada.
        // Loja marcada que sai do filtro continua marcada.
        estado.buscaLoja = buscaLoja.value;
        var pos = buscaLoja.selectionStart;
        desenharEtapa();
        var novo = document.getElementById('lcAnBuscaLoja');
        if (novo) { novo.focus(); try { novo.setSelectionRange(pos, pos); } catch (e) {} }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-destino'), function (el) {
      el.addEventListener('change', function () {
        var loja = (cacheLojas || []).filter(function (l) {
          return String(l.lojaId || l.idBanco || l.id) === String(el.dataset.loja);
        })[0];
        if (!loja) return;
        alternarDestino(loja);
        desenharEtapa();
      });
    });

    // ══════════════════════════════════════════════════════════════════
    // A ETAPA DE PREÇOS (v33k.3560)
    // ──────────────────────────────────────────────────────────────────
    // ★★★★ A BARRA NÃO REDESENHA A ETAPA, e isso não é otimização: redesenhar
    //   o HTML a cada pixel tira o foco do elemento que está sendo arrastado,
    //   e o arrasto MORRE na primeira troca. Era assim que a barra do Drop se
    //   comportava antes de a v33k.3176 consertar a dela. Aqui a barra
    //   repinta só a tabela e o número da margem.
    // ★★★ E o custo redesenha, porque mudar o custo troca a tabela inteira de
    //   estado (de "informe o custo" para a tabela com os canais).
    // ══════════════════════════════════════════════════════════════════
    var _precoRepintar = function () {
      var canais = canaisDosDestinos();
      var corpo = document.getElementById('lcAnPrecoCorpo');
      if (!corpo || !canais.length) return;
      var cfg = precoConfigAtual();
      var custo = custoAtual();
      if (!(custo > 0)) { desenharEtapa(); return; }
      var margem = (cfg.margem == null) ? 20 : Number(cfg.margem);
      var precos = window.lcPrecosPorCanal(canais, { custo: custo, margem: margem, config: cfg });
      corpo.innerHTML = canais.map(function (c) { return _precoLinhaCanal(c, precos[c]); }).join('');
      guardarPrecosCalculados(precos);
      icones(corpo);
    };

    var campoCusto = document.getElementById('lcAnCusto');
    if (campoCusto) {
      campoCusto.addEventListener('input', function () {
        estado.dados.custoProduto = campoCusto.value;
        marcarSujo();
        _precoRepintar();
      });
      campoCusto.addEventListener('change', function () { desenharEtapa(); });
    }

    var campoMargem = document.getElementById('lcAnMargem');
    var barraMargem = document.getElementById('lcAnMargemBarra');
    var _porMargem = function (valor, moverBarra) {
      var m = Math.max(window.LC_PRECO_MARGEM_MIN,
        Math.min(window.LC_PRECO_MARGEM_MAX, numBR(valor)));
      estado.dados.precoMargem = m;
      if (moverBarra && barraMargem) barraMargem.value = String(m);
      if (!moverBarra && campoMargem) campoMargem.value = String(m).replace('.', ',');
      marcarSujo();
      _precoRepintar();
    };
    if (barraMargem) {
      barraMargem.addEventListener('input', function () { _porMargem(barraMargem.value, false); });
    }
    if (campoMargem) {
      campoMargem.addEventListener('input', function () { _porMargem(campoMargem.value, true); });
    }

    // ★ a taxa de cada canal: campo vazio volta a valer a tabela do sistema
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-taxa'), function (el) {
      el.addEventListener('input', function () {
        var cfg = Object.assign({}, estado.dados.precoConfig || {});
        cfg.taxas = Object.assign({}, cfg.taxas || {});
        var canal = el.dataset.canal;
        var atual = Object.assign({}, cfg.taxas[canal] || {});
        var v = String(el.value || '').trim();
        if (v === '') delete atual[el.dataset.qual];
        else atual[el.dataset.qual] = numBR(v);
        if (atual.pct == null && atual.fixo == null) delete cfg.taxas[canal];
        else cfg.taxas[canal] = atual;
        estado.dados.precoConfig = cfg;
        marcarSujo();
        gravarConfigDePreco();
        _precoRepintar();
      });
    });

    // ★ imposto, frete, custo fixo e acréscimo: os números da conta dele
    var _cfgCampos = { lcAnImposto: 'imposto', lcAnFrete: 'frete',
      lcAnCustoFixo: 'custoFixo', lcAnAcrescimo: 'acrescimoCheio' };
    Object.keys(_cfgCampos).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var cfg = Object.assign({}, estado.dados.precoConfig || {});
        cfg[_cfgCampos[id]] = String(el.value || '').trim() === '' ? null : numBR(el.value);
        estado.dados.precoConfig = cfg;
        marcarSujo();
        gravarConfigDePreco();
        _precoRepintar();
      });
    });

    var arred = document.getElementById('lcAnArredondar');
    if (arred) {
      arred.addEventListener('change', function () {
        var cfg = Object.assign({}, estado.dados.precoConfig || {});
        cfg.arredondar = arred.value;
        estado.dados.precoConfig = cfg;
        marcarSujo();
        gravarConfigDePreco();
        _precoRepintar();
      });
    }

    // ── ficha por canal ─────────────────────────────────────────────────
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-aba'), function (el) {
      el.addEventListener('click', function () {
        estado.canalAba = el.dataset.canal;
        desenharEtapa();
      });
    });

    var buscaCat = document.getElementById('lcAnBuscaCat');
    if (buscaCat) {
      buscaCat.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        ev.preventDefault();
        procurarCategoria(buscaCat.value, null);
      });
    }
    var porTitulo = document.getElementById('lcAnUsarTitulo');
    if (porTitulo) {
      porTitulo.addEventListener('click', function () {
        if (!estado.dados.nome) { avisar('Preencha o nome do anúncio primeiro.'); return; }
        procurarCategoria(null, estado.dados.nome);
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-attr'), function (el) {
      el.addEventListener('change', function () {
        if (!estado.dados.atributosPorCanal) estado.dados.atributosPorCanal = {};
        var canal = estado.canalAba;
        if (!estado.dados.atributosPorCanal[canal]) estado.dados.atributosPorCanal[canal] = {};
        estado.dados.atributosPorCanal[canal][el.dataset.id] = el.value;
        marcarSujo();
      });
    });

    var enviar = document.getElementById('lcAnEnviar');
    if (enviar && !enviar.disabled) {
      enviar.addEventListener('click', function () { entregarParaExportacao(); });
    }
    var soSalvar = document.getElementById('lcAnSoSalvar');
    if (soSalvar && !soSalvar.disabled) {
      soSalvar.addEventListener('click', function () { entregarParaExportacao({ soSalvar: true }); });
    }

    // ── IA ──────────────────────────────────────────────────────────────
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-ia'), function (el) {
      el.addEventListener('click', async function () {
        var antes = el.textContent;
        el.textContent = 'Pensando...';
        el.disabled = true;
        try { await sugerir(el.dataset.campo); desenharEtapa(); }
        catch (e) { avisar(e.message); el.textContent = antes; el.disabled = false; }
      });
    });

    // ★ v33k.3561: o botao "Sugerir os campos com IA" saiu da tela, e o
    //   listener dele saiu junto. Listener de elemento que nao existe mais e
    //   codigo que a proxima pessoa le como funcionalidade viva.

    // ★ É AQUI, e só aqui, que sugestão vira dado.
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-usar'), function (el) {
      el.addEventListener('click', function () {
        var campo = el.dataset.campo;
        var valor = el.dataset.valor;
        // ★ Pedido de 31/08: os termos de busca entram NO FIM da descrição,
        //   para ajudar o comprador a achar o anúncio. Só quando existem, e
        //   sem repetir se já estiverem lá.
        if (campo === 'descricao' && estado.dados.palavrasChave) {
          var t = String(estado.dados.palavrasChave).trim();
          if (t && valor.indexOf(t) < 0) valor = valor + '\n\n' + t;
        }
        estado.dados[campo === 'titulo' ? 'nome' : campo] = valor;
        delete estado.sugestoes[campo];
        // v33k.2488: aplicar a sugestao tira o aviso junto — ele fala da mesma
        //   rodada da IA, e a rodada acabou.
        delete estado.recusados[campo];
        marcarSujo();
        desenharEtapa();
      });
    });

    // ★ v33k.3561: "Usar estes valores" e "Preencher com IA automaticamente"
    //   sairam da tela com a caixa de sugestao. O preenchimento entra direto,
    //   e nao ha mais o que ligar nem o que confirmar.

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-descartar-ia'), function (el) {
      el.addEventListener('click', function () {
        delete estado.sugestoes[el.dataset.campo];
        // v33k.2488: descartar a sugestao descarta o aviso da mesma rodada.
        delete estado.recusados[el.dataset.campo];
        desenharEtapa();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-escolher-cat'), function (el) {
      el.addEventListener('click', function () {
        if (!estado.dados.categoriasPorCanal) estado.dados.categoriasPorCanal = {};
        estado.dados.categoriasPorCanal[estado.canalAba] = el.dataset.cat;
        // v33k.2774: o rotulo troca JUNTO com o id. Deixar o anterior mostraria
        // o nome de uma categoria e o codigo de outra, que e pior que o codigo.
        guardarNomeDaCategoria(estado.canalAba, el.dataset.catNome || '');
        // v33k.2489: escolha a mao apaga a marca de "sugerida" e a tentativa,
        // senao o rotulo continuaria dizendo que foi a maquina que escolheu.
        delete catAuto[estado.canalAba];
        // Categoria nova, ficha velha não serve: os campos são os da categoria.
        // O `desenharEtapa` dispara a carga sozinho, porque a ficha some do
        // cache e o ramo de "sem ficha" busca.
        delete cacheFichas[estado.canalAba];
        // ═══════════════════════════════════════════════════════════════
        // ★★★★★ v33k.3562: CATEGORIA NOVA, PREENCHIMENTO NOVO.
        // ───────────────────────────────────────────────────────────────
        // PRINT DELE DE 22/11: *"Coloquei a mão a categoria para corrigir e
        // não foi preenchido automaticamente os campos de atributos"*.
        //
        // ★★★★★ TRES LINHAS FALTAVAM, E AS TRES SAO A MESMA IDEIA. A ficha
        //   era apagada do cache (acima) e recarregada certinho, mas:
        //     · `iaAuto[canal]` continuava marcado, e ele e justamente a
        //       guarda de "ja preenchi este canal, nao gaste token de novo".
        //       Com a categoria trocada, o canal e outro assunto.
        //     · os ATRIBUTOS da categoria antiga continuavam guardados. Os
        //       ids sao da categoria, entao eles nao valem na nova: ficariam
        //       invisiveis na tela (a ficha nova nao tem esses campos) e
        //       viajariam para a exportacao como atributo que a categoria
        //       nao tem, que e recusa do canal sem ninguem entender.
        //     · e a lista do que a IA nao conseguiu falava da ficha antiga.
        //
        // ★★★★ A REVISAO HUMANA JA FAZIA ISSO HA MUITO (`emAbrirCategoria`
        //   zera `linha.atributos[mkt]` ao trocar a categoria). Duas telas
        //   para a mesma regra, e so uma a cumpria.
        // ═══════════════════════════════════════════════════════════════
        delete iaAuto[estado.canalAba];
        if (estado.dados.atributosPorCanal) delete estado.dados.atributosPorCanal[estado.canalAba];
        if (estado.recusados) delete estado.recusados.atributos;
        if (estado.recusadosPorCanal) delete estado.recusadosPorCanal[estado.canalAba];
        marcarSujo();
        desenharEtapa();
      });
    });

    var skuMassa = document.getElementById('lcAnSkuMassa');
    if (skuMassa) {
      skuMassa.addEventListener('click', async function () {
        // O prefixo é escolha dela: o SKU pai do produto ou uma referência
        // digitada. Foi o pedido de 29/08 para a coluna SKU da edição em massa.
        var padrao = estado.dados.sku || '';
        var prefixo = padrao;
        if (typeof window.lcPrompt === 'function') {
          prefixo = await window.lcPrompt('Prefixo dos SKUs (deixe o SKU pai ou digite outra referência):', padrao);
          if (prefixo === null) return;
        }
        var combos = combinacoes().map(rotuloCombinacao);
        var mapa = estado.dados.combinacoes || {};
        var jaTem = Object.keys(mapa).map(function (k) { return mapa[k] && mapa[k].sku; }).filter(Boolean);
        var vazios = combos.filter(function (c) { return !(mapa[c] && mapa[c].sku); });
        var novos = skusEmMassa(prefixo, vazios, jaTem);
        Object.keys(novos).forEach(function (c) {
          if (!mapa[c]) mapa[c] = {};
          mapa[c].sku = novos[c];
        });
        var n = Object.keys(novos).length;
        toast(n ? (n + ' SKU(s) preenchido(s).') : 'Todas as combinações já tinham SKU.');
        marcarSujo();
        desenharEtapa();
      });
    }

    // ★ Preenche em massa SÓ O QUE ESTÁ VAZIO nos campos que a pessoa costuma
    //   variar (EAN), e SOBRESCREVE nos que ela costuma igualar (preço,
    //   promoção, estoque). A diferença não é capricho: EAN é código único por
    //   variação, e sobrescrever destruiria códigos reais já digitados.
    async function _massa(rotulo, padrao, campo, soVazios, filtro) {
      var q = padrao;
      if (typeof window.lcPrompt === 'function') {
        q = await window.lcPrompt(rotulo, padrao);
        if (q === null) return;
      }
      var valor = filtro ? filtro(q) : String(q == null ? '' : q).trim();
      if (valor === null || valor === '') { avisar('Digite um valor.'); return; }
      var mapa = estado.dados.combinacoes || {};
      var n = 0;
      combinacoes().map(rotuloCombinacao).forEach(function (c) {
        if (!mapa[c]) mapa[c] = {};
        if (soVazios && String(mapa[c][campo] || '').trim()) return;
        mapa[c][campo] = valor;
        n++;
      });
      toast(n + ' linha(s) preenchida(s).');
      marcarSujo();
      desenharEtapa();
    }

    var precoMassa = document.getElementById('lcAnPrecoMassa');
    if (precoMassa) {
      precoMassa.addEventListener('click', function () {
        _massa('Preço COM NOTA para TODAS as combinações, o que você recebe por peça:', estado.dados.preco || '', 'preco', false);
      });
    }
    var precoSemNfMassa = document.getElementById('lcAnPrecoSemNfMassa');
    if (precoSemNfMassa) {
      precoSemNfMassa.addEventListener('click', function () {
        _massa('Preço SEM NOTA para TODAS as combinações. Deixe vazio para não vender sem nota:',
          estado.dados.precoSemNf || '', 'precoSemNf', false);
      });
    }

    // ★ v33k.3564: o botao "Promoção para todas" saiu da tela com a coluna
    //   dele. O preco promocional vem da etapa Precos, por canal, desde a
    //   v33k.3560, e o listener de elemento que nao existe mais e codigo que
    //   a proxima pessoa le como funcionalidade viva.

    // ★ EAN é gerado, não digitado: cada variação precisa do SEU. O gerador é
    //   o mesmo determinístico do painel quando ele está disponível.
    var eanMassa = document.getElementById('lcAnEanMassa');
    if (eanMassa) {
      eanMassa.addEventListener('click', function () {
        var mapa = estado.dados.combinacoes || {};
        var combos = combinacoes().map(rotuloCombinacao);
        var n = 0;
        // EAN repetido entre variações é anúncio recusado: guarda os que já
        // existem para não colidir.
        var usados = {};
        combos.forEach(function (c) { if (mapa[c] && mapa[c].ean) usados[mapa[c].ean] = true; });
        combos.forEach(function (c, i) {
          if (!mapa[c]) mapa[c] = {};
          if (String(mapa[c].ean || '').trim()) return;   // não mexe no que já existe
          // ★ `gerarEAN13Brasil(seed)` é o gerador do painel, DETERMINÍSTICO
          //   por semente: o mesmo produto gera sempre o mesmo código, e é o
          //   mesmo que a edição de variações usa. Semente com SKU pai, a
          //   combinação e o índice, igual ao `gerarEansVariacoesSomenteVazios`.
          if (typeof window.gerarEAN13Brasil !== 'function') return;
          var seed = [estado.dados.sku || 'X', c, i].join('|');
          var novo = window.gerarEAN13Brasil(seed);
          var t = 0;
          while (usados[novo] && t < 50) { t++; novo = window.gerarEAN13Brasil(seed + '|retry' + t); }
          usados[novo] = true;
          mapa[c].ean = novo;
          n++;
        });
        if (!n) toast('Nada a gerar: as combinações já têm EAN, ou o gerador do painel não está nesta tela.');
        else { toast(n + ' EAN(s) gerado(s).'); marcarSujo(); desenharEtapa(); }
      });
    }

    var estoqueMassa = document.getElementById('lcAnEstoqueMassa');
    if (estoqueMassa) {
      estoqueMassa.addEventListener('click', async function () {
        // ★★ v33k.2227: SEM VALOR SUGERIDO. Eu tinha posto '10' aqui como
        //   exemplo, na v33k.2205. Num campo assim, o exemplo VIRA o valor:
        //   em 01/09 o Alessandro abriu o "Estoque para todas", encontrou o 10
        //   já preenchido, confirmou, e as seis variações foram para o
        //   marketplace com estoque 10 em vez de 999.
        //
        //   Ele passou horas achando que havia sobrescrita no meio do caminho.
        //   Não havia: o rascunho já tinha o 10, gravado por mim.
        //
        // ★ E VAZIO NÃO PASSA. Sem valor digitado, não escreve nada: estoque é
        //   número que decide venda, e chutar por conveniência é o que causou
        //   o problema.
        var q = '';
        if (typeof window.lcPrompt === 'function') {
          q = await window.lcPrompt('Estoque para TODAS as combinações:', '');
          if (q === null) return;
        }
        var limpo = String(q).replace(/\D/g, '');
        if (!limpo) { avisar('Digite um número.'); return; }
        var mapa = estado.dados.combinacoes || {};
        combinacoes().map(rotuloCombinacao).forEach(function (c) {
          if (!mapa[c]) mapa[c] = {};
          mapa[c].estoque = limpo;
        });
        marcarSujo();
        desenharEtapa();
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-combo'), function (el) {
      el.addEventListener('input', function () {
        if (!estado.dados.combinacoes) estado.dados.combinacoes = {};
        var chave = el.dataset.chave;
        if (!estado.dados.combinacoes[chave]) estado.dados.combinacoes[chave] = {};
        estado.dados.combinacoes[chave][el.dataset.campo] = el.value;
        marcarSujo();
      });
    });
  }

  async function procurarCategoria(termo, titulo) {
    var alvo = document.getElementById('lcAnResultCat');
    if (!alvo) return;
    var lojaId = lojaDoCanal(estado.canalAba);
    if (!lojaId) { alvo.innerHTML = '<span style="font-size:12px;color:var(--lc-danger)">Escolha uma loja deste canal antes.</span>'; return; }
    alvo.innerHTML = '<span style="font-size:12px;color:var(--lc-muted-2)">Procurando...</span>';
    try {
      var q = termo ? ('q=' + encodeURIComponent(termo)) : ('titulo=' + encodeURIComponent(titulo || ''));
      var r = await fetch(base() + '/api/marketplaces/loja/' + lojaId + '/categorias/buscar?' + q,
        { headers: cabecalhos() });
      var j = await r.json();
      var lista = (j && j.categorias) || [];
      if (!lista.length && j && j.passos && j.passos.length) {
        // ★ v33k.3504: o mesmo passo a passo da conferencia. Duas telas
        //   consomem a mesma rota; instruir numa e calar na outra seria a
        //   segunda verdade que este sistema ja pagou caro para nao ter.
        alvo.innerHTML = '<div style="background:#fffbeb;border:1px solid #fde68a;'
          + 'border-radius:10px;padding:11px 13px;font-size:12px;color:#92400e;line-height:1.55">'
          + '<b style="display:block;margin-bottom:6px">O que fazer</b><ol style="margin:0;padding-left:17px">'
          + j.passos.map(function (t) { return '<li style="margin-bottom:5px">' + esc(t) + '</li>'; }).join('')
          + '</ol></div>';
        return;
      }
      if (!lista.length) {
        // ★★ v33k.2479: LISTA VAZIA E FALHA DE CANAL SAO COISAS DIFERENTES.
        //   "Nada encontrado: esta loja nao esta conectada" mandava a pessoa
        //   procurar outra palavra para um problema que nenhuma palavra
        //   resolve. Com motivo, a tela diz o motivo, em cor de aviso; sem
        //   motivo, ai sim foi a busca que nao achou.
        alvo.innerHTML = (j && j.motivo)
          ? '<span style="font-size:12px;color:var(--lc-warn, #b45309)">' + esc(j.motivo) + '</span>'
          : '<span style="font-size:12px;color:var(--lc-muted-2)">Nada encontrado. Tente outra palavra.</span>';
        return;
      }
      // ★★★★ v33k.3503: A MESMA ETIQUETA DA CONFERÊNCIA, PELO MESMO MOTIVO.
      //   Quando NENHUMA das devolvidas tem a palavra digitada no caminho, a
      //   busca avisa em `aproximado` e manda a frase em `motivo`. Sem isto,
      //   a tela desenharia a troca do dicionário com cara de acerto, que foi
      //   a foto de 19/11 na Shein (toalha e câmera respondendo por `tenis`).
      //   Duas telas consomem a mesma rota; calar numa delas seria a segunda
      //   verdade de sempre.
      var aviso = '';
      if (j && j.aproximado && j.motivo) {
        aviso = '<div style="font-size:11.5px;color:#b45309;background:#fffbeb;'
          + 'border:1px solid #fde68a;border-radius:8px;padding:7px 9px;margin-bottom:7px">'
          + esc(j.motivo) + '</div>';
      }
      alvo.innerHTML = aviso + lista.slice(0, 12).map(function (c) {
        var id = c.id || c.category_id || c.categoryId;
        // A TRILHA é o que distingue: cinco categorias podem se chamar
        // "Tênis", e só o caminho até elas diz qual é qual.
        var folha = c.nome || c.name || id;
        var trilha = c.caminho && c.caminho !== folha ? c.caminho : null;
        // v33k.2774: o rotulo vai no proprio botao. Mandar so o id adiante era
        // desenhar a trilha aqui e imprimir o codigo na linha de baixo.
        return '<button class="lc-an-escolher-cat" data-cat="' + esc(id) + '" '
          + 'data-cat-nome="' + esc(rotuloDeCategoria(c)) + '" '
          + 'style="display:block;width:100%;text-align:left;border:1px solid var(--lc-border);background:#fff;'
          + 'border-radius:8px;padding:7px 10px;margin-bottom:5px;cursor:pointer;font-size:13px;color:var(--lc-ink)">'
          + (trilha
            ? '<span style="display:block;font-size:11px;color:var(--lc-muted-2)">' + esc(trilha) + '</span>'
              + '<span style="font-weight:700">' + esc(folha) + '</span>'
            : esc(folha))
          + '</button>';
      }).join('');
      ligarCampos();
    } catch (e) {
      alvo.innerHTML = '<span style="font-size:12px;color:var(--lc-danger)">' + esc(e.message) + '</span>';
    }
  }

  // ═════════════════════════════════════════════════════════════════════════
  // IA POR CAMPO (Onda 6)
  // ★ SUGESTÃO NÃO É PREENCHIMENTO. O que volta da IA fica em
  //   `estado.sugestoes` e NÃO em `estado.dados`. Só o botão "Usar" move de um
  //   para o outro. Enquanto não move, nada é salvo no rascunho: o autosave
  //   grava `dados`, e a sugestão não está lá.
  // ═════════════════════════════════════════════════════════════════════════
  // ★★ TÍTULO E DESCRIÇÃO USAM O GERADOR QUE JÁ EXISTE.
  //   `gerarTituloVariadoIA` e `gerarDescricaoVariadaIA` são os MESMOS que a
  //   duplicação chama. Eles já sabem o limite por marketplace (60 no ML, 100
  //   na Shopee), os sinônimos regionais e a lista de títulos proibidos para
  //   não repetir entre anúncios do mesmo produto.
  //
  //   A primeira versão desta tela escreveu um prompt novo para a mesma
  //   coisa. Era a segunda verdade de sempre: dois prompts para o mesmo campo
  //   divergem na primeira correção, e o da tela nova nasceria pior, porque o
  //   outro já pagou meses de ajuste.
  //
  //   Sobra para a rota `/sugerir` o que NÃO existe em lugar nenhum: termos de
  //   busca e o preenchimento dos atributos da ficha do canal.
  function produtoParaGerador() {
    var d = estado.dados;
    // ★★ AS VARIAÇÕES VÃO JUNTO, e é isto que impede o guia de tamanhos em
    //   centímetros num pneu. O gerador de descrição da duplicação já usa as
    //   variações do produto quando elas existem; sem mandá-las, ele escrevia
    //   no escuro e completava com o que costuma aparecer em calçado.
    var vs = (d.temVariacoes === true) ? variacoes()
      .filter(function (v) { return v.nome && (v.valores || []).length; })
      .map(function (v) { return { nome: v.nome, valores: v.valores.slice() }; }) : [];
    return {
      nome: d.nome || '',
      categoria: d.categoriaInterna || '',
      marca: d.marca || '',
      descricao: d.descricao || '',
      atributosMl: (d.atributosPorCanal || {}).mercadolivre || {},
      temVariacoes: d.temVariacoes === true,
      dimensoesDeVariacao: vs,
      variacoes: combinacoes().map(rotuloCombinacao).map(function (c) { return { nome: c }; }),
    };
  }

  function canalPrincipal() {
    var c = canaisDosDestinos();
    return c.length ? c[0] : null;
  }

  async function sugerir(campo, extra) {
    if (campo === 'titulo') {
      if (typeof window.gerarTituloVariadoIA !== 'function') {
        throw new Error('O gerador de títulos do painel não está disponível nesta tela.');
      }
      var usados = [];
      if (estado.dados.nome) usados.push(estado.dados.nome);
      var opcoes = [];
      for (var i = 0; i < 3; i++) {
        var t = await window.gerarTituloVariadoIA(produtoParaGerador(), canalPrincipal(), usados);
        if (t && usados.indexOf(t) < 0) { opcoes.push(t); usados.push(t); }
      }
      if (!opcoes.length) throw new Error('Não consegui gerar título agora.');
      estado.sugestoes.titulo = { opcoes: opcoes };
      return { sugestao: estado.sugestoes.titulo };
    }
    if (campo === 'descricao') {
      if (typeof window.gerarDescricaoVariadaIA !== 'function') {
        throw new Error('O gerador de descrição do painel não está disponível nesta tela.');
      }
      var texto = await window.gerarDescricaoVariadaIA(produtoParaGerador());
      if (!texto) throw new Error('Não consegui gerar a descrição agora.');
      estado.sugestoes.descricao = { texto: texto };
      return { sugestao: estado.sugestoes.descricao };
    }

    if (!estado.rascunhoId) await salvar({ forcar: true });
    if (!estado.rascunhoId) throw new Error('Salve o rascunho antes de pedir sugestão.');
    var corpo = { campo: campo };
    if (extra && extra.campos) corpo.campos = extra.campos;
    // v33k.3561: o que os outros canais ja responderam, para a ficha deste
    // nao contradizer a do vizinho sobre o mesmo produto.
    if (extra && extra.jaPreenchidos && extra.jaPreenchidos.length) corpo.jaPreenchidos = extra.jaPreenchidos;
    var r = await chamar('/' + estado.rascunhoId + '/sugerir', { metodo: 'POST', corpo: corpo });
    estado.sugestoes[campo] = r.sugestao;
    // ★★ v33k.2488: A RECUSA TAMBEM E RESPOSTA.
    //   A rota manda `recusados` desde sempre, e esta linha era a unica coisa
    //   que faltava: o array chegava e era jogado fora aqui. Ele via 5 campos
    //   preenchidos de 10 e nenhuma palavra sobre os outros 5 — metade da
    //   queixa de 15/09 era essa, e nao o casamento.
    //   Desde a v33k.2485 cada item vem como { id, valor, motivo }.
    estado.recusados[campo] = Array.isArray(r.recusados) ? r.recusados : [];
    // ★ v33k.3562: e a recusa de atributo fica endereçada ao canal que a
    //   gerou. A chave única continua, porque outros pontos a leem.
    if (campo === 'atributos') {
      estado.recusadosPorCanal = estado.recusadosPorCanal || {};
      estado.recusadosPorCanal[estado.canalAba] = estado.recusados[campo];
    }
    return r;
  }

  // ═════════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3561: O PESO E AS MEDIDAS SE ESTIMAM SOZINHOS.
  // ───────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 22/11: *"não quero que exista nenhum botão de gerar
  // atributos, peso, tamanho também, deve ser sempre preenchido com IA esses
  // dados e se o usuário quiser alterar ele que altere"*.
  //
  // ★★★★ SO QUANDO FALTA ALGUMA DELAS, e uma vez por rascunho. Ficha cheia
  //   nao dispara nada: token gasto para confirmar o que ja esta la foi
  //   justamente o que a v33k.3269 tirou do caminho dos atributos.
  //
  // ★★★ E SO NOS VAZIOS. Quem digitou 0,650 kg nao perde o numero dele
  //   porque a IA achou que eram 700 g. A regra e a mesma dos atributos.
  //
  // ★★ FALHA EM SILENCIO. Nao estimar peso nao e erro: a etapa continua
  //   editavel e a pessoa preenche. Alarme vermelho aqui seria assustar com
  //   uma coisa que nao quebrou nada, contra a regra dele de 02/11.
  // ═════════════════════════════════════════════════════════════════════════
  function estimarEmbalagemSozinho() {
    var d = estado.dados;
    var falta = !numBR(d.peso) || !numBR(d.comprimento) || !numBR(d.largura) || !numBR(d.altura);
    if (!falta || estado.estimouEmbalagem || estado.estimandoEmbalagem) return;
    if (!String(d.nome || '').trim()) return;   // sem nome a IA nao tem do que partir
    estado.estimouEmbalagem = true;
    estado.estimandoEmbalagem = true;
    desenharEtapa();
    sugerir('embalagem')
      .then(function () {
        try { aplicarEmbalagem({ soVazios: true }); } catch (e) {}
      })
      .catch(function () { /* a etapa continua editavel a mao */ })
      .then(function () {
        estado.estimandoEmbalagem = false;
        if (estado.etapa === 'embalagem') desenharEtapa();
      });
  }

  function botaoIA(campo, rotulo) {
    return '<button class="lc-an-ia" data-campo="' + campo + '" '
      + 'style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
      + 'border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;margin-left:8px">'
      + esc(rotulo || 'Sugerir com IA') + '</button>';
  }

  // ════════════════════════════════════════════════════════════════════
  // ★★ v33k.2488: O QUE A IA NÃO CONSEGUIU, NA TELA.
  // ─────────────────────────────────────────────────────────────────═
  // "De 10 campos preenche uns 5" eram DUAS coisas: metade era o casador
  // rigido (fechado nas 2485-2487) e metade era ESTA — os campos que
  // sobravam vazios sem uma palavra de explicacao.
  //
  // ★ SEM ALARME. Isto e informacao, nao erro: a IA nao saber o material de
  //   um produto e normal, e o campo continua editavel a mao logo abaixo. Por
  //   isso cor de aviso e texto discreto, e nao vermelho.
  //
  // ★ DIZ O QUE ELA TENTOU. "Vidro" recusado num campo cuja lista tem
  //   "Sintético, Couro" ensina a pessoa a corrigir em dois segundos; "campo
  //   nao preenchido" nao ensina nada.
  // ════════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════════
  // ★★★★★ v33k.3562: A RECUSA E DE UM CANAL, E ESTAVA NUMA GAVETA SO.
  // ───────────────────────────────────────────────────────────────────────
  //   `estado.recusados.atributos` e uma chave unica, e a ficha tem uma aba
  //   por canal. Trocar da Shopee para a Shein mostrava, na Shein, a lista do
  //   que a IA nao conseguiu NA SHOPEE — e com os nomes sem resolver, porque
  //   os ids de atributo sao da categoria daquele canal e nao casam com os
  //   campos deste. A pessoa lia um id cru num aviso sobre o canal errado.
  //
  // ★★★★ ISTO SO FICOU VISIVEL NA v33k.3561, quando a lista saiu da caixa de
  //   sugestao e passou a ficar na tela: antes ela aparecia junto da caixa, e
  //   a caixa so existia no canal que acabara de responder.
  // ═══════════════════════════════════════════════════════════════════════
  function listaRecusadosIA(campos) {
    // ★ UMA GAVETA SO PARA ESTA LISTA, e e a por canal. A primeira escrita
    //   desta leva deixou a gaveta unica como reserva, com um `_recusadosDe`
    //   para saber de quem ela era: duas verdades sobre o mesmo dado, que e
    //   exatamente o que esta frente ja pagou caro. A `qa_recusa_da_ia_aparece`
    //   apontou isso na mesma hora.
    var lista = (estado.recusadosPorCanal || {})[estado.canalAba] || [];
    if (!lista.length) return '';
    var nomeDe = function (id) {
      var c = (campos || []).filter(function (x) { return String(x.id) === String(id); })[0];
      return (c && c.nome) || id;
    };
    // ★ marca propria: a suite mede o texto DESTE bloco. Sem ela, "Material"
    //   casa tambem com o campo do formulario logo abaixo, e um mutante que
    //   trocava o nome pelo id cru escapou por causa disso.
    return '<div data-lc="recusa-ia" style="margin-top:10px;padding-top:9px;border-top:1px solid var(--lc-border)">'
      + '<div style="font-size:11px;font-weight:800;color:var(--lc-warn, #b45309);margin-bottom:5px">'
      + lista.length + ' campo(s) a IA não conseguiu preencher</div>'
      + lista.map(function (r) {
        var id = (r && r.id) || String(r);
        var motivo = (r && r.motivo) ? r.motivo : 'a IA não respondeu este campo';
        return '<div style="font-size:12px;color:var(--lc-muted-2);padding:2px 0">'
          + '<span style="color:var(--lc-ink-2);font-weight:600">' + esc(nomeDe(id)) + '</span>: '
          + esc(motivo) + '</div>';
      }).join('')
      + '<div style="font-size:11px;color:var(--lc-muted-2);margin-top:5px">'
      + 'Pode preencher à mão nos campos abaixo.</div></div>';
  }

  function caixaSugestao(campo, conteudo) {
    return '<div style="border:1px solid var(--lc-primary);background:var(--lc-primary-softer);'
      + 'border-radius:10px;padding:12px;margin:6px 0 14px">'
      + '<div style="font-size:11px;font-weight:800;color:var(--lc-primary);margin-bottom:6px">'
      + 'SUGESTÃO DA IA, ainda não aplicada</div>' + conteudo + '</div>';
  }

  function sugestaoDoCampo(campo) {
    var sg = estado.sugestoes[campo];
    if (!sg) return '';
    if (campo === 'titulo') {
      return caixaSugestao(campo, (sg.opcoes || []).map(function (o, i) {
        return '<button class="lc-an-usar" data-campo="titulo" data-valor="' + esc(o) + '" '
          + 'style="display:block;width:100%;text-align:left;border:1px solid var(--lc-border);background:#fff;'
          + 'border-radius:8px;padding:8px 10px;margin-bottom:6px;cursor:pointer;font-size:13px">'
          + esc(o) + '</button>';
      }).join('') + '<div style="font-size:11px;color:var(--lc-muted-2)">Clique na opção que você quer usar.</div>');
    }
    if (campo === 'descricao') {
      return caixaSugestao(campo,
        '<div style="font-size:13px;color:var(--lc-ink);white-space:pre-wrap;max-height:180px;overflow:auto">'
        + esc(sg.texto || '') + '</div>'
        + '<button class="lc-an-usar" data-campo="descricao" data-valor="' + esc(sg.texto || '') + '" '
        + 'style="margin-top:8px;border:0;background:var(--lc-primary);color:var(--lc-primary-text);'
        + 'border-radius:8px;padding:7px 14px;cursor:pointer;font-size:13px;font-weight:700">Usar esta descrição</button>'
        + '<button class="lc-an-descartar-ia" data-campo="descricao" '
        + 'style="margin-left:8px;border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);'
        + 'border-radius:8px;padding:7px 12px;cursor:pointer;font-size:13px">Descartar</button>');
    }
    // ★ v33k.3561: o ramo da embalagem saiu junto com o botao. A estimativa
    //   entra sozinha nos campos vazios (ver `estimarEmbalagemSozinho`), e
    //   nao ha mais caixa para confirmar. Ramo que ninguem mais chama e
    //   funcionalidade viva aos olhos de quem le depois.
    if (campo === 'palavrasChave') {
      var termos = (sg.termos || []).join(', ');
      return caixaSugestao(campo,
        '<div style="font-size:13px;color:var(--lc-ink)">' + esc(termos) + '</div>'
        + '<button class="lc-an-usar" data-campo="palavrasChave" data-valor="' + esc(termos) + '" '
        + 'style="margin-top:8px;border:0;background:var(--lc-primary);color:var(--lc-primary-text);'
        + 'border-radius:8px;padding:7px 14px;cursor:pointer;font-size:13px;font-weight:700">Usar estes termos</button>');
    }
    return '';
  }

  function irPara(etapa) {
    if (timerSalvar) clearTimeout(timerSalvar);
    estado.etapa = etapa;
    salvar({ forcar: true });
    desenharEtapa();
  }

  // v33k.2768: o mesmo modal tem três trabalhos, e dizer "Criar anúncio" na
  // edição de um produto do Drop é o tipo de rótulo que faz a pessoa fechar a
  // tela com medo de ter criado outra coisa.
  // ★★★ v33k.3247: A CONTAGEM DA FILA ENTRA NO TITULO.
  //   Pedido dele em 02/11: *"com uma contagem que aquele modal e o 1/X"*.
  //   Sai como "(1 de 5)", que e como ele le a contagem no resto do painel.
  // ★ Sem fila, o titulo e exatamente o de antes: a `qa_drop_editar_pelo_modal`
  //   compara por IGUALDADE com 'Editar produto do Dropshipping'.
  function _sufixoDaFila() {
    var fila = (typeof window !== 'undefined') ? window.lcAnuncioNovoFila : null;
    if (!fila || !(fila.total > 1)) return '';
    return ' (' + fila.n + ' de ' + fila.total + ')';
  }
  // ★★★ v33k.3564: a linha que diz de onde vieram as lojas, e o caminho de
  //   volta. Sem ela a etapa sumiria sem explicacao, e quem abrisse o segundo
  //   anuncio nao saberia para onde ele vai.
  function _linhaLojasHerdadas() {
    var alvo = document.getElementById('lcAnLojasHerdadas');
    if (!alvo) return;
    var h = _destinosHerdados();
    if (!h || estado._mostrarDestinos) { alvo.innerHTML = ''; return; }
    var nomes = estado.destinos.map(function (d) { return d.nome; }).filter(Boolean);
    alvo.innerHTML = '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;'
      + 'padding:9px 22px;background:var(--lc-soft,#f8fafc);border-bottom:1px solid #f1f5f9;'
      + 'font-size:12px;color:var(--lc-muted-2)">'
      + '<span>Vai para as mesmas lojas do primeiro anúncio: '
      + '<b style="color:var(--lc-ink-2)">' + esc(nomes.join(', ') || '(nenhuma)') + '</b></span>'
      + '<button id="lcAnTrocarLojas" style="border:1px solid var(--lc-border-2);background:#fff;'
      + 'color:var(--lc-ink-2);border-radius:8px;padding:4px 10px;cursor:pointer;font-size:12px">'
      + 'Trocar lojas</button></div>';
    var b = document.getElementById('lcAnTrocarLojas');
    if (b) {
      b.addEventListener('click', function () {
        // ★ so neste anuncio: a etapa volta, a pessoa escolhe, e o que ela
        //   escolher vira o padrao dos proximos quando este avancar.
        estado._mostrarDestinos = true;
        estado.etapa = 'destinos';
        _repintarBarra();
        desenharEtapa();
      });
    }
  }

  function tituloDoModal() {
    var sufixo = _sufixoDaFila();
    if (!(estado.dados && estado.dados.modoDrop)) return 'Criar anúncio' + sufixo;
    return (editandoDrop() ? 'Editar produto do Dropshipping' : 'Novo produto do Dropshipping') + sufixo;
  }

  // ★★★★ v33k.3247: na fila, o botao final leva para o PROXIMO produto, e so
  //   no ultimo ele volta a dizer "Continuar para a exportacao" - que e onde
  //   todos os anuncios vao juntos para a revisao humana.
  // ★★★★ v33k.3515: QUEM MONTA A FILA DECIDE O QUE O ÚLTIMO BOTÃO PROMETE.
  //   A fila do Drop sempre termina na exportação, então para ela o rótulo
  //   continua exatamente o de antes. A fila da PLANILHA termina numa
  //   pergunta (salvar só aqui ou exportar), e um botão dizendo "Continuar
  //   para a exportação" antes de a pessoa ter escolhido prometeria o que
  //   talvez não aconteça.
  //
  //   ★★★ E A ESCOLHA DO RÓTULO MORA NA FILA, não aqui: é a mesma regra que o
  //     comentário da fila do Drop já escreveu, de que a decisão do que vem
  //     depois não é da tela de criação.
  function _rotuloAcaoFinal() {
    var fila = (typeof window !== 'undefined') ? window.lcAnuncioNovoFila : null;
    if (fila && fila.total > 1 && fila.n < fila.total) return 'Próximo produto';
    if (fila && fila.rotuloFinal) return String(fila.rotuloFinal);
    return 'Continuar para a exportação';
  }

  // ★ v33k.3564: os botoes da barra saem daqui, e nao de dentro do `molde`,
  //   porque a barra passou a MUDAR durante a vida do modal: "Trocar lojas"
  //   faz a etapa Destinos voltar. Duas montagens do mesmo HTML divergiriam
  //   na proxima vez que alguem mexesse numa delas.
  function _htmlDosPassos() {
    return etapas().map(function (e) {
      return '<button id="lcAnPasso_' + e.id + '" data-etapa="' + e.id + '" class="lc-an-passo" '
        + 'style="border:1px solid var(--lc-border-2);background:#fff;color:var(--lc-ink-2);border-radius:8px;padding:8px 14px;cursor:pointer;font-size:13px;font-weight:700">'
        + esc(e.titulo) + '</button>';
    }).join('');
  }

  function _ligarPassos() {
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-passo'), function (b) {
      b.addEventListener('click', function () { irPara(b.dataset.etapa); });
    });
  }

  function _repintarBarra() {
    var barra = document.getElementById('lcAnPassos');
    if (barra) { barra.innerHTML = _htmlDosPassos(); _ligarPassos(); }
    _linhaLojasHerdadas();
    pintarPassos();
  }

  function molde() {
    var passos = _htmlDosPassos();

    return '<div id="lcAnOverlay" style="position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9000;display:flex;align-items:flex-start;justify-content:center;padding:26px;overflow:auto">'
      + '<div style="background:#fff;border-radius:14px;width:min(940px,100%);box-shadow:0 20px 50px rgba(15,23,42,.25)">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid var(--lc-border)">'
      + '<div><div style="font-size:17px;font-weight:800;color:var(--lc-ink)">' + tituloDoModal() + '</div>'
      + '<div id="lcAnStatus" style="font-size:12px;color:var(--lc-muted-2);margin-top:2px">Rascunho ainda não iniciado</div></div>'
      + '<button id="lcAnFechar" style="border:1px solid var(--lc-border-2);background:#fff;border-radius:8px;padding:8px 14px;cursor:pointer;font-size:13px">Fechar</button>'
      + '</div>'
      + '<div id="lcAnPassos" style="display:flex;gap:8px;flex-wrap:wrap;padding:14px 22px;border-bottom:1px solid #f1f5f9">' + passos + '</div>'
      + '<div id="lcAnLojasHerdadas"></div>'
      + '<div id="lcAnCorpo" style="padding:22px;max-height:60vh;overflow:auto"></div>'
      + '<div style="padding:16px 22px;border-top:1px solid var(--lc-border);display:flex;justify-content:space-between;align-items:center;gap:12px">'
      + '<div style="font-size:12px;color:var(--lc-muted-2)">'
      + (ETAPAS_FUTURAS.length ? 'Ainda vem: ' + ETAPAS_FUTURAS.join(', ') + '.' : '') + '</div>'
      + '<div style="display:flex;gap:10px">'
      + '<button id="lcAnDescartar" style="border:1px solid var(--lc-danger-soft);background:#fff;color:var(--lc-danger);border-radius:8px;padding:9px 14px;cursor:pointer;font-size:13px">Descartar</button>'
      // ★★ v33k.2219: O BOTÃO DE FECHAR SÓ NA ÚLTIMA ETAPA.
      //   Relato de 01/09: "cliquei sem querer em salvar rascunho". Ele ficava
      //   no rodapé em TODAS as etapas, colado no "Descartar", competindo com
      //   o fluxo de preencher. Agora só aparece na conferência, que é onde a
      //   decisão de encerrar existe. Nas outras, o rodapé conta o autosave,
      //   que é o que já protege o trabalho.
      + '<span id="lcAnAcaoFinal"></span>'
      + '</div></div></div></div>';
  }

  function fechar() {
    if (timerSalvar) clearTimeout(timerSalvar);
    var o = document.getElementById('lcAnOverlay');
    if (o && o.parentNode) o.parentNode.removeChild(o);
  }

  async function descartar() {
    if (!estado.rascunhoId) { fechar(); return; }
    // v33k.2768: na edição o que se descarta são as ALTERAÇÕES. Perguntar
    // "descartar este rascunho" com o produto no catálogo deixa a dúvida de se
    // o produto vai embora junto.
    var sim = await confirmar(editandoDrop()
      ? 'Descartar as alterações? O produto continua no catálogo como está hoje.'
      : 'Descartar este rascunho? O que você digitou será apagado.');
    if (!sim) return;
    try {
      await chamar('/' + estado.rascunhoId, { metodo: 'DELETE' });
      toast('Rascunho descartado.');
      fechar();
    } catch (e) {
      avisar('Não consegui descartar: ' + e.message);
    }
  }

  async function abrir(rascunhoId, opts) {
    // ★ v33k.2488: `recusados` entra no reset junto com `sugestoes`. Duas
    //   listas que nascem juntas e morrem juntas; esquecer uma faria a recusa
    //   de um rascunho aparecer no proximo.
    estado = { rascunhoId: null, etapa: 'produto', dados: {}, destinos: [], sugestoes: {}, recusados: {},
      // v33k.3561: anuncio novo estima de novo. A flag nao pode atravessar.
      estimouEmbalagem: false, estimandoEmbalagem: false,
      enviando: false, envioErro: null, salvando: false, sujo: false, erro: null };
    cacheFichas = {};
    // ★★ v33k.2490: A TENTATIVA DE CATEGORIA TAMBEM ZERA, E ISSO FALTAVA.
    //   A v33k.2489 dizia ter isso coberto pela assercao CS16, e a assercao
    //   casava com a DECLARACAO `var catAuto = {}`, nao com o reset — que nao
    //   existia. Na pratica: abrir um rascunho depois de outro herdava a
    //   tentativa do anterior, e o segundo produto ficava sem sugestao de
    //   categoria sem dizer por que.
    catAuto = {};
    catNomeBusca = {};   // v33k.2774: rascunho novo, o rotulo se resolve de novo
    iaAuto = {};    // v33k.2491: rascunho novo, a IA automatica roda de novo
    empresasDrop = null;
    if (opts && opts.modo === 'drop') carregarTaxaDrop();   // v33k.2652
    // v33k.2637: rascunho NOVO aberto pelo fornecedor nasce no modo Drop; o
    // reaberto traz o modo dentro dos proprios dados
    if (opts && opts.modo === 'drop') estado.dados.modoDrop = true;

    if (rascunhoId) {
      try {
        var r = await chamar('/' + rascunhoId);
        estado.rascunhoId = r.rascunho.id;
        estado.dados = r.rascunho.dados || {};
        estado.destinos = Array.isArray(r.rascunho.destinos) ? r.rascunho.destinos : [];
        // ★★★★ v33k.3564: do segundo anuncio da fila em diante, as lojas sao
        //   as do primeiro. So quando o rascunho nao traz nenhuma: rascunho
        //   com destino proprio e escolha que alguem ja fez, e sobrescrever
        //   seria decidir por ele.
        if (!estado.destinos.length) {
          var _h = _destinosHerdados();
          if (_h) estado.destinos = _h.map(function (d) { return Object.assign({}, d, { resultado: 'pendente' }); });
        }
        // Veio da extensão e a pessoa tem uma loja só naquele canal: já vem marcada.
        // Uma vez só, para não marcar de novo a loja que ela desmarcou.
        var _ref = estado.dados.referencia;
        if (!estado.destinos.length && _ref && !_ref.lojaVista) {
          try {
            var _doCanal = (await carregarLojas()).filter(function (l) { return String(l.marketplace || '').toLowerCase() === _ref.canal; });
            _ref.lojaVista = true;
            if (_doCanal.length === 1) alternarDestino(_doCanal[0]);
          } catch (e) { /* a etapa Destinos carrega de novo */ }
        }
        // Rascunho salvo antes da v33k.2210 pode apontar para a etapa
        // 'variacoes', que deixou de existir: cai no produto, onde elas moram
        // agora, em vez de abrir numa etapa que não desenha nada.
        estado.etapa = etapas().some(function (e) { return e.id === r.rascunho.etapa; })
          ? r.rascunho.etapa : 'produto';
      } catch (e) {
        avisar('Não consegui abrir o rascunho: ' + e.message);
        return;
      }
    }

    // ★ v33k.2768: rascunho REABERTO no modo Drop também precisa da taxa. A
    //   edição entra SEMPRE por rascunho (sem `opts.modo`), então sem esta
    //   linha a tela mostraria a comissão padrão de 10% mesmo quando a
    //   plataforma cobra outra, e o "o droper paga" sairia errado.
    if (!(opts && opts.modo === 'drop') && estado.dados && estado.dados.modoDrop) carregarTaxaDrop();

    var div = document.createElement('div');
    div.innerHTML = molde();
    document.body.appendChild(div.firstChild);

    document.getElementById('lcAnFechar').addEventListener('click', function () {
      salvar({ forcar: estado.sujo });
      fechar();
    });
    document.getElementById('lcAnDescartar').addEventListener('click', descartar);
    _ligarPassos();
    _linhaLojasHerdadas();

    desenharEtapa();
    pintarStatus();
    // v33k.2491: a preferencia chega depois e a etapa se redesenha com ela.
    // Nao bloqueia a abertura: tela que espera preferencia para abrir fica
    // branca quando o banco tossir.
    carregarPrefs().then(function () { desenharEtapa(); });
  }

  async function listar() {
    var r = await chamar('');
    return r.rascunhos || [];
  }

  // ═══ v33k.2637: o modo Drop ═══════════════════════════════════════════
  var empresasDrop = null;
  async function carregarEmpresasDrop() {
    try {
      empresasDrop = (typeof window._dropCarregarEmpresasNfe === 'function') ? ((await window._dropCarregarEmpresasNfe()) || []) : [];
    } catch (e) { empresasDrop = []; }
    return empresasDrop;
  }

  // ★★★ v33k.2768: O MESMO MODAL EDITA.
  // ───────────────────────────────────────────────────────────────────────
  // PEDIDO DELE EM 09/10: "em Dropshipping ao editar um produto precisa abrir
  // aquele mesmo modal que já abria anteriormente".
  //
  // Criar já abria aqui desde a v33k.2637. Editar caía num formulário à parte,
  // desenhado dentro da página do Dropshipping, com foto por URL colada e sem
  // foto por variação. Duas telas para o mesmo produto, e a de editar era a
  // pior das duas.
  //
  // ★ O QUE DIZ QUE É EDIÇÃO é `dados.drop.editandoProdutoId`, gravado no
  //   rascunho pelo painel. Mora nos DADOS, e não numa opção de abertura, pelo
  //   mesmo motivo do `modoDrop`: rascunho reaberto continua sendo a edição
  //   daquele produto.
  // ★★ E É ELE QUE TROCA POST POR PUT. Sem isso, salvar a edição cadastraria um
  //   SEGUNDO produto na vitrine, com o mesmo título, e o original ficaria lá.
  function editandoDrop() {
    var d = estado.dados || {};
    var cfg = d.drop || {};
    if (!d.modoDrop) return 0;
    var id = Number(cfg.editandoProdutoId);
    return (Number.isFinite(id) && id > 0) ? id : 0;
  }

  function avisoDrop() {
    var ed = editandoDrop();
    return '<div style="background:var(--lc-primary-softer);border:1px solid var(--lc-primary-soft);border-radius:10px;padding:12px 14px;margin-bottom:14px;font-size:13px;color:var(--lc-primary-text);line-height:1.45">'
      + (ed
        ? 'Você está <b>editando</b> um produto que já está no catálogo do Dropshipping. '
        : 'Você está cadastrando um produto para os <b>dropers</b>. ')
      + 'Os preços são o que <b>você recebe</b> por peça; o droper paga esse valor com a comissão de ' + String(taxaDropAtual()).replace('.', ',') + '% embutida.</div>';
  }

  // ═══ v33k.2652: O PRECO NO DROP ═══════════════════════════════════════
  // Pedido dele em 22/09: "mesmo com os precos preenchidos ficou zerado o valor
  // a receber"; "nao tem sentido ter 2 precos ... pode ser apenas normal"; "deve
  // mostrar qual o preco vai ficar para os dropers pagarem com os 10% de
  // comissao embutido".
  // ★ A grade guarda o preco como a pessoa digitou ("49,90"). Number("49,90") e
  //   NaN: era o R$ 0,00. `numBR` le virgula decimal, ponto de milhar e o ponto
  //   decimal de quem digita "49.90".
  function numBR(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v == null ? '' : v).trim().replace(/\s|R\$/g, '');
    if (!s) return 0;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }
  // A taxa vem do backend (a mesma conta da vitrine: preco x (1 + taxa)); ate
  // chegar, vale a padrao da casa, 10%.
  var taxaDrop = null;
  function taxaDropAtual() { return taxaDrop == null ? 10 : taxaDrop; }
  async function carregarTaxaDrop() {
    try {
      if (typeof window._dropApi !== 'function') return;
      var r = await window._dropApi('/preco-drop?base=100');
      if (r && r.ok && r.data && isFinite(Number(r.data.taxaPct))) {
        taxaDrop = Number(r.data.taxaPct);
        if (estado.dados && estado.dados.modoDrop && estado.etapa) desenharEtapa();
      }
    } catch (e) { /* fica a padrao */ }
  }
  function precoDroper(valor) {
    var p = numBR(valor);
    return p > 0 ? Math.round(p * (1 + taxaDropAtual() / 100) * 100) / 100 : 0;
  }
  function _brl(v) { return 'R$ ' + (Number(v) || 0).toFixed(2).replace('.', ','); }
  // ★★★ v33k.3660: as DUAS pontas na mesma celula, cada uma com o rotulo do
  //   modo. Sem o rotulo, dois numeros empilhados nao dizem qual e qual — e e
  //   em cima deles que o Dropper monta o preco da loja dele.
  //   ★ Celula sem preco nenhum mostra o traco, que e a marca de "sem
  //     informacao" e nao pontuacao.
  function _celulaDroper(chave, preco, precoSemNf) {
    var com = precoDroper(preco);
    var sem = precoDroper(precoSemNf);
    var linha = function (rot, v) {
      return v
        ? '<div style="white-space:nowrap"><span style="font-weight:400;color:var(--lc-muted);font-size:11px">' + rot + '</span> ' + _brl(v) + '</div>'
        : '';
    };
    var corpo = linha('com nota', com) + linha('sem nota', sem);
    return '<td style="padding:7px 10px;border-top:1px solid #f1f5f9;font-weight:700;color:var(--lc-primary-text)">'
      + '<span data-droper-chave="' + esc(chave) + '">' + (corpo || '-') + '</span></td>';
  }
  // Digitou o preco: a coluna do droper acompanha, sem redesenhar a grade
  // (redesenhar tira o foco do campo).
  function ligarPrecoDroper() {
    if (!estado.dados || !estado.dados.modoDrop) return;
    // ★ v33k.3660: os DOIS campos de preco movem a mesma celula, e ela e
    //   remontada a partir dos dois valores que estao na tela naquele
    //   instante. Atualizar so o que foi digitado apagaria o outro numero.
    var repintar = function (chave) {
      var pega = function (campo) {
        var i = document.querySelector('.lc-an-combo[data-chave="' + chave.replace(/"/g, '\\"') + '"][data-campo="' + campo + '"]');
        return i ? i.value : '';
      };
      var com = precoDroper(pega('preco'));
      var sem = precoDroper(pega('precoSemNf'));
      var l = function (rot, v) {
        return v ? '<div style="white-space:nowrap"><span style="font-weight:400;color:var(--lc-muted);font-size:11px">' + rot + '</span> ' + _brl(v) + '</div>' : '';
      };
      Array.prototype.forEach.call(document.querySelectorAll('[data-droper-chave]'), function (el) {
        if (el.getAttribute('data-droper-chave') === chave) el.innerHTML = (l('com nota', com) + l('sem nota', sem)) || '-';
      });
    };
    Array.prototype.forEach.call(document.querySelectorAll('.lc-an-combo[data-campo="preco"], .lc-an-combo[data-campo="precoSemNf"]'), function (inp) {
      inp.addEventListener('input', function () { repintar(inp.getAttribute('data-chave')); });
    });
  }

  // O rascunho da tela vira o produto do catalogo do Drop. As dimensoes da
  // tela tem nome livre (Cor, Tamanho, Voltagem, Modelo...); o catalogo guarda
  // cor e tamanho. `atributos` leva o par nome e valor ORIGINAL de cada
  // dimensao, para nao virar \"Cor: 110V\" quando o droper exportar.
  function paraProdutoDrop() {
    var d = estado.dados || {};
    var cfg = d.drop || {};
    var combos = combinacoes();
    var achar = function (c, re) { var x = c.filter(function (a) { return re.test(String(a.nome || '').trim()); })[0]; return x ? x.valor : null; };
    var variacoesDrop = combos.map(function (c) {
      var info = (d.combinacoes || {})[rotuloCombinacao(c)] || {};
      var cor = achar(c, /^cor$/i), tam = achar(c, /^tamanho$/i);
      return {
        cor: cor != null ? cor : c[0].valor,
        tamanho: tam != null ? tam : (c[1] ? c[1].valor : ''),
        nome: c.map(function (a) { return a.valor; }).join(' '),
        sku: info.sku || '', ean: info.ean || '',
        // ★★★★ v33k.3278: CELULA VAZIA VIAJA COMO `null`, nao como zero. O
        //   `numBR(undefined)` e 0, entao ate aqui a tela APAGAVA a diferenca
        //   entre "o fornecedor nao preencheu" e "o fornecedor pos zero" antes
        //   de o backend ter chance de guardar as duas. Com a diferenca de pe,
        //   o vinculo escreve o zero de verdade e pula so a ausencia.
        estoque: (info.estoque == null || String(info.estoque).trim() === '')
          ? null : Math.round(numBR(info.estoque)),
        preco: numBR(info.preco),   // v33k.2652: "49,90" e 49,90, nao zero
        // ★ v33k.3660: o preco sem nota, por variacao. CELULA VAZIA VIAJA
        //   COMO `null`, nao como zero, pela mesma razao da 3278 logo acima:
        //   "nao preenchi" e "pus zero" sao coisas diferentes, e aqui a
        //   primeira quer dizer "esta variacao nao e vendida sem nota".
        precoSemNf: (info.precoSemNf == null || String(info.precoSemNf).trim() === '')
          ? null : numBR(info.precoSemNf),
        fotos: ((d.fotosPorGrupo || {})[c[0].valor] || []).slice(0, 12),
        atributos: c.map(function (a) { return { nome: a.nome, valor: a.valor }; }),
      };
    });
    var precos = variacoesDrop.map(function (v) { return v.preco; }).filter(function (x) { return x > 0; });
    var precosSemNf = variacoesDrop.map(function (v) { return v.precoSemNf; }).filter(function (x) { return x > 0; });
    return {
      titulo: String(d.nome || '').trim(),
      descricao: d.descricao || '',
      // ★★ v33k.2774: A MARCA E OS TERMOS DE BUSCA ATRAVESSAM O DROP.
      // ──────────────────────────────────────────────────────────────────
      // RELATO DELE EM 09/10: *"mesmo estando preenchido a marca, os termos de
      // busca no produto de dropshipping, ao criar um novo anúncio esses dados
      // chegam incompletos no painel do dropper"*.
      //
      // ★ A CAUSA ERA AQUI, e era simples: a tela tem os dois campos (Marca e
      //   Termos de busca, etapa Produto) e este montador não os mandava. O
      //   fornecedor preenchia, o catálogo do Drop nunca recebia, e o painel
      //   do droper abria o rascunho sem eles — sem erro em lugar nenhum,
      //   porque ninguém pediu um dado que ninguém mandou.
      //
      // ★ OS DOIS VÃO ATÉ A PONTA: coluna no catálogo (`marca`,
      //   `termos_busca`), de volta no `dados-para-duplicar`, e daí para o
      //   rascunho do droper. Mandar daqui e parar no banco só trocaria o
      //   lugar onde o dado morre.
      marca: String(d.marca || '').trim(),
      termosBusca: String(d.palavrasChave || '').trim(),
      sku: d.sku || '', ean: d.ean || '',
      fotos: (Array.isArray(d.fotos) ? d.fotos : []).slice(0, 12),
      variacoes: variacoesDrop,
      // ★★★★★ v33k.3660: OS DOIS PRECOS SAEM DA TABELA DE VARIACOES.
      //   Na 3659 o preco sem nota era um campo unico na ultima etapa. Ele viu
      //   a tela e disse onde ele pertence: na linha da variacao, ao lado do
      //   outro. Aqui os dois sao o MENOR de cada coluna, pela mesma regra que
      //   o preco com nota ja usava: o cartao da vitrine diz "a partir de".
      //   ★★ `precoBase` DEIXOU DE SER OBRIGATORIO. Um fornecedor que so vende
      //     sem nota preenche so a segunda coluna, e e isso que faz dele PF.
      //     O obrigatorio agora e ter UM dos dois.
      precoBase: combos.length ? (precos.length ? Math.min.apply(null, precos) : 0) : numBR(d.preco),
      precoBaseSemNf: combos.length
        ? (precosSemNf.length ? Math.min.apply(null, precosSemNf) : '')
        : ((d.precoSemNf == null || String(d.precoSemNf).trim() === '') ? '' : numBR(d.precoSemNf)),
      estoque: combos.length ? 0 : Math.round(numBR(d.estoque)),
      // ★★★★★ v33k.3660: O TIPO DE PESSOA DEIXOU DE SER PERGUNTA.
      //   Pedido dele em 27/11: *"na última página nem precisa de perguntar se
      //   emite ou não, caso o usuário coloque o preço com NF já aparece para
      //   ele preencher automaticamente"*. Ele esta certo e a pergunta era
      //   redundante: quem poe preco COM NOTA emite nota, e quem nao poe, nao.
      //   Perguntar as duas coisas abria a porta de elas se contradizerem — um
      //   produto PF com preco com nota, ou um PJ sem ele.
      //   ★★ UMA REGRA, UM LUGAR: o `precoBase` decide, e o servidor deriva o
      //     mesmo, para a tela e o banco nao poderem discordar.
      tipoPessoa: (Number(combos.length ? (precos.length ? Math.min.apply(null, precos) : 0) : numBR(d.preco)) > 0) ? 'PJ' : 'PF',
      nfeEmpresaId: cfg.nfeEmpresaId ? Number(cfg.nfeEmpresaId) : null,
      ncm: String(cfg.ncm || '').replace(/\D/g, ''),
      cfop: String(cfg.cfop || '').replace(/\D/g, ''),
      origemMercadoria: cfg.origemMercadoria != null ? String(cfg.origemMercadoria) : '',
      cest: String(cfg.cest || '').replace(/\D/g, ''),
      // v33k.2638: veio de um produto que ele ja tem: o catalogo guarda o vinculo
      produtoErpId: cfg.produtoErpId ? Number(cfg.produtoErpId) : null,
      // ★★ v33k.2768: VIAJAM DE IDA E VOLTA SEM PASSAR PELA TELA. O modal não
      //   tem campo para "pausado" nem para o guia de tamanhos, e a validação
      //   do catálogo preenche `ativo: true` e `guia_tamanhos: null` quando o
      //   corpo não fala deles. Editar um produto PAUSADO o republicaria na
      //   vitrine, e editar qualquer produto apagaria o guia que o droper usa
      //   para exportar. O backend também passou a ignorar campo ausente na
      //   edição; os dois lados, porque o lado que esquecer estraga sozinho.
      ...(cfg.ativo != null ? { ativo: !!cfg.ativo } : {}),
      ...(cfg.guiaTamanhos != null ? { guiaTamanhos: cfg.guiaTamanhos } : {}),
    };
  }

  function validarDrop(p) {
    if (!p.titulo) return 'Dê um nome ao produto, na etapa Produto.';
    // ★★ v33k.2768: A LINHA SEM PREÇO É DITA PELO NOME.
    //   A mensagem antiga era "toda variação precisa de preço" e mandava a pessoa
    //   procurar qual numa grade de 20 linhas. E ela passou a aparecer mais
    //   desde que EDITAR entra por aqui: a grade do modal é o cruzamento de
    //   todas as dimensões, e um produto gravado com a grade INCOMPLETA (Azul
    //   só no 37, por exemplo) reabre com a linha que faltava, em branco. Não
    //   preencho por conta própria: isso acrescentaria ao produto uma variação
    //   que o fornecedor nunca cadastrou. Digo QUAL linha e ele decide.
    var semPreco = p.variacoes.filter(function (v) { return !(v.preco > 0); });
    if (p.variacoes.length && semPreco.length) {
      return 'Falta o preço de ' + semPreco.slice(0, 3).map(function (v) { return '"' + (v.nome || v.cor) + '"'; }).join(', ')
        + (semPreco.length > 3 ? ' e mais ' + (semPreco.length - 3) : '')
        + '. O preço é o que você recebe por peça, e fica na etapa Produto.';
    }
    // ★★★★ v33k.3660: UM DOS DOIS PRECOS BASTA, e nenhum dos dois sozinho e
    //   obrigatorio. Quem so vende sem nota preenche so a segunda coluna; quem
    //   so emite preenche so a primeira. Nenhum dos dois e produto sem preco.
    var _semNf = numBR(p.precoBaseSemNf);
    if (!(p.precoBase > 0) && !(_semNf > 0)) {
      return 'Informe o preço, com nota ou sem nota, na etapa Produto. '
        + 'É o que você recebe por peça.';
    }
    // ★★★ v33k.3659: o preco sem nota tem de ser MENOR que o com nota. A razao
    //   do pedido dele e que o imposto encarece o com nota; um sem nota mais
    //   caro inverteria o sentido e faria o Dropper escolher o modo errado
    //   achando que economiza. O servidor recusa igual; aqui a pessoa descobre
    //   antes de salvar.
    if (p.precoBase > 0 && _semNf > 0 && _semNf >= p.precoBase) {
      return 'O preço sem nota precisa ser menor que o preço com nota, que é de '
        + 'R$ ' + Number(p.precoBase).toFixed(2).replace('.', ',')
        + '. Veja a tabela de variações, na etapa Produto.';
    }
    if (p.tipoPessoa === 'PJ') {
      if (!p.nfeEmpresaId) return 'Escolha a empresa emitente da nota.';
      if (p.ncm.length !== 8) return 'Informe o NCM com 8 dígitos.';
      if (p.cfop.length !== 4) return 'Informe o CFOP com 4 dígitos.';
      if (!/^[0-8]$/.test(p.origemMercadoria)) return 'Informe a origem da mercadoria (0 a 8).';
    }
    return '';
  }

  function etapaDrop() {
    var d = estado.dados; var cfg = d.drop || (d.drop = {});
    var p = paraProdutoDrop();
    var nVar = p.variacoes.length;
    var total = nVar ? p.variacoes.reduce(function (s, v) { return s + v.estoque; }, 0) : p.estoque;
    var grupos = {}; p.variacoes.forEach(function (v) { grupos[v.atributos[0].valor] = v.fotos.length; });
    var nFotos = p.fotos.length + Object.keys(grupos).reduce(function (s, k) { return s + grupos[k]; }, 0);
    // ★★★ v33k.3660: quem decide e o PRECO COM NOTA, e nao mais um radio.
    //   Uma regra, um lugar: o mesmo numero que o payload usa para derivar o
    //   `tipoPessoa`. Duas contas para a mesma pergunta divergem no primeiro
    //   conserto, e e a licao das levas 2420 e 3637.
    var pj = Number(p.precoBase) > 0;
    // v33k.2652: o CFOP ja vem no padrao de venda DENTRO do estado (o mesmo que a
    // nota usa quando a classe fiscal nao diz outro): o Drop so liga fornecedor
    // e droper da mesma regiao. Continua editavel.
    if (pj && !cfg.cfop) { cfg.cfop = '5102'; marcarSujo(); }
    var brl = function (v) { return 'R$ ' + (Number(v) || 0).toFixed(2).replace('.', ','); };
    var linha = function (rot, val) { return '<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px"><span style="color:var(--lc-muted)">' + rot + '</span><b style="color:var(--lc-ink)">' + val + '</b></div>'; };
    // ★ v33k.3660: uma linha de preco do resumo. `comissao` acrescenta a taxa
    //   ao final, e so na linha do que o droper paga.
    var _resumoPreco = function (rot, valor, variacoes, campo, nVar, comissao) {
      if (!(Number(valor) > 0)) return linha(rot, '-');
      var varia = nVar && variacoes.some(function (v) {
        var x = Number(v[campo]);
        return x > 0 && x !== Number(campo === 'preco' ? p.precoBase : p.precoBaseSemNf);
      });
      return linha(rot, (varia ? 'a partir de ' : '') + brl(valor) + ' por peça'
        + (comissao ? ' (comissão de ' + String(taxaDropAtual()).replace('.', ',') + '%)' : ''));
    };
    var campo = function (id, rot, dica) {
      return '<label style="display:block;font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-top:10px">' + rot
        + '<input data-drop-campo="' + id + '" value="' + esc(cfg[id] || '') + '" style="display:block;width:100%;margin-top:4px;padding:9px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:14px;box-sizing:border-box">'
        + (dica ? '<span style="font-weight:400;color:var(--lc-muted);font-size:11.5px">' + dica + '</span>' : '') + '</label>';
    };
    var empresas = (empresasDrop || []).map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (String(cfg.nfeEmpresaId) === String(e.id) ? ' selected' : '') + '>' + esc(e.razao_social || e.nome || e.cnpj || ('Empresa ' + e.id)) + '</option>';
    }).join('');
    var ed = editandoDrop();   // v33k.2768
    return '<div class="lc-an-etapa">'
      // ★ v33k.2800: o titulo da etapa acompanha o botao. Titulo dizendo
      //   "Salvar as alterações" com o botao dizendo "Atualizar" seriam dois
      //   nomes para a mesma acao na mesma tela.
      + '<h3 style="margin:0 0 6px;font-size:16px;color:var(--lc-ink)">' + (ed ? 'Atualizar o produto' : 'Disponibilizar para os dropers') + '</h3>'
      + '<p style="margin:0 0 14px;font-size:13px;color:var(--lc-muted);line-height:1.45">'
      + (ed
        ? 'As alterações valem para o produto que já está no catálogo. Os anúncios que os dropers já criaram a partir dele continuam como estão.'
        : 'O produto entra no catálogo do Dropshipping e aparece na vitrine. Cada droper escolhe depois em que canal vender.')
      + '</p>'
      + '<div style="border:1px solid var(--lc-border);border-radius:10px;padding:8px 14px;margin-bottom:16px">'
      +   linha('Produto', esc(p.titulo || 'sem nome'))
      +   linha('Variações', nVar ? String(nVar) : 'sem variação')
      // ★★★★★ v33k.3660: O RESUMO DIZ OS DOIS PRECOS, lado a lado.
      //   Pedido dele em 27/11: *"aqui na última página deve estar mais claro
      //   os 2 preços no resumo, o valor com e sem NF"*. Antes desta leva o
      //   resumo mostrava um numero so, e o fornecedor que acabou de preencher
      //   duas colunas na etapa anterior nao via a segunda em lugar nenhum
      //   antes de salvar.
      //   ★★ "a partir de" so aparece quando as variacoes DAQUELE modo
      //     divergem entre si. Dizer "a partir de" num preco unico seria
      //     prometer uma faixa que nao existe.
      +   _resumoPreco('Você recebe com nota', p.precoBase, p.variacoes, 'preco', nVar)
      +   _resumoPreco('O droper paga com nota', precoDroper(p.precoBase), p.variacoes, 'preco', nVar, true)
      +   (Number(p.precoBaseSemNf) > 0
        ? _resumoPreco('Você recebe sem nota', p.precoBaseSemNf, p.variacoes, 'precoSemNf', nVar)
          + _resumoPreco('O droper paga sem nota', precoDroper(p.precoBaseSemNf), p.variacoes, 'precoSemNf', nVar, true)
        : linha('Sem nota', 'não vende sem nota'))
      +   linha('Estoque', String(total))
      +   linha('Fotos', String(nFotos))
      + '</div>'
      // ★★★★★ v33k.3660: A PERGUNTA "EMITE NOTA?" SAIU DA TELA.
      //   Pedido dele em 27/11: *"na última página nem precisa de perguntar se
      //   emite ou não, caso o usuário coloque o preço com NF já aparece para
      //   ele preencher automaticamente"*. Quem poe preco COM NOTA emite nota.
      //   Perguntar de novo abria a porta de a resposta contradizer o preco.
      //   ★★ OS CAMPOS FISCAIS APARECEM SOZINHOS quando ha preco com nota, e
      //     somem quando nao ha. A etapa se redesenha ao voltar da tabela, e e
      //     isso que faz o "automaticamente" do pedido dele.
      + '<div style="font-size:13px;font-weight:700;color:var(--lc-ink-2);margin-bottom:6px">Nota fiscal</div>'
      + (pj
        ? '<p style="font-size:12.5px;color:var(--lc-muted);margin:0 0 4px">Você preencheu o preço com nota, então os pedidos deste produto saem com a sua nota fiscal. Confirme os dados abaixo.</p>'
        : '<p style="font-size:12.5px;color:var(--lc-muted);margin:0 0 4px">Você preencheu só o preço sem nota, então o pedido segue com a sua declaração de conteúdo. Para emitir nota, volte na etapa Produto e preencha a coluna "Você recebe com nota".</p>')
      + (pj ? '<label style="display:block;font-size:12px;font-weight:700;color:var(--lc-ink-2);margin-top:10px">Empresa emitente'
          + '<select data-drop-campo="nfeEmpresaId" style="display:block;width:100%;margin-top:4px;padding:9px;border:1px solid var(--lc-border-2);border-radius:8px;font-size:14px">'
          + '<option value="">' + (empresasDrop === null ? 'Carregando as empresas' : (empresas ? 'Escolha a empresa' : 'Nenhuma empresa emitente cadastrada')) + '</option>' + empresas + '</select></label>'
          + campo('ncm', 'NCM', '8 dígitos') + campo('cfop', 'CFOP', '5102 é o padrão de venda dentro do estado: o Drop só liga fornecedor e droper da mesma região') + campo('origemMercadoria', 'Origem da mercadoria', 'de 0 a 8; 0 é nacional') + campo('cest', 'CEST', 'opcional')

        : '<p style="font-size:12px;color:var(--lc-muted);margin-top:8px">Sem nota: o pedido segue com a sua declaração de conteúdo.</p>')
      + '<div id="lcAnDropErro" style="display:none;margin-top:14px;background:var(--lc-danger-soft);color:var(--lc-danger);border-radius:8px;padding:10px 12px;font-size:13px"></div>'
      + '<button id="lcAnDisponibilizar"' + (estado.enviando ? ' disabled' : '')
      + ' style="margin-top:16px;width:100%;padding:12px;background:var(--lc-primary);color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:700;'
      + (estado.enviando ? 'opacity:.65;cursor:default' : 'cursor:pointer') + '">' + rotuloDisponibilizar(ed) + '</button>'
      + '</div>';
  }

  function ligarCamposDrop() {
    if (!estado.dados.modoDrop || estado.etapa !== 'drop') return;
    var cfg = estado.dados.drop || (estado.dados.drop = {});
    Array.prototype.forEach.call(document.querySelectorAll('[data-drop-campo]'), function (el) {
      var ev = (el.tagName === 'SELECT' || el.type === 'radio') ? 'change' : 'input';
      el.addEventListener(ev, function () {
        var campo = el.getAttribute('data-drop-campo');
        if (el.type === 'radio') { if (!el.checked) return; cfg[campo] = el.value; marcarSujo(); desenharEtapa(); return; }
        cfg[campo] = el.value; marcarSujo();
      });
    });
    var b = document.getElementById('lcAnDisponibilizar');
    if (b) b.addEventListener('click', function () { disponibilizarNoDrop(); });
  }

  // ★ v33k.2784: um rotulo so, usado no desenho E na trava, para os dois nunca
  //   discordarem. O desenho le `estado.enviando` porque um redesenho no meio
  //   da gravacao refaria o botao solto e desfaria a trava.
  // ★ v33k.2800: EDITANDO, O BOTÃO DIZ "ATUALIZAR". Pedido dele em 11/10:
  //   "deveria ser outro nome no botão, mais simples de atualizar". Vale só
  //   para a edição; criar continua "Disponibilizar para os dropers", porque
  //   é o que a ação faz e o nome comprido ali é informação, não enfeite.
  function rotuloDisponibilizar(ed) {
    if (estado.enviando) return ed ? 'Atualizando...' : 'Disponibilizando...';
    return ed ? 'Atualizar' : 'Disponibilizar para os dropers';
  }

  // ★ v33k.2784: a trava TEM de aparecer. Botao que nao responde e identico a
  //   botao que nao pegou, e e exatamente isso que faz a pessoa clicar de novo.
  function travarBotaoDrop(ed) {
    var b = document.getElementById('lcAnDisponibilizar');
    if (!b) return;
    b.disabled = !!estado.enviando;
    b.style.opacity = estado.enviando ? '.65' : '';
    b.style.cursor = estado.enviando ? 'default' : 'pointer';
    b.textContent = rotuloDisponibilizar(ed);
  }

  // ★★★★★ v33k.2784: A TRAVA SO CAI JUNTO COM O MODAL.
  //   `estado.enviando` voltava a false num `finally`, isto e, no instante em
  //   que o POST respondeu. So que o modal ainda NAO fechou: falta apagar o
  //   rascunho, que e outra ida a rede. Nessa janela a tela ficava IDENTICA
  //   (mesmo botao, mesmo texto, habilitado) e o segundo clique de quem achou
  //   que o primeiro nao pegou mandava OUTRO POST /produtos, que vira outro
  //   produto no catalogo: `drop_produtos` nao tem indice que recuse.
  //   ★★ MEDIDO em jsdom, POST de 300 ms e rascunho de 900 ms:
  //        2o clique em t+120 ms  (durante o POST)      -> 1 produto
  //        2o clique em t+500 ms  (apagando o rascunho) -> 2 PRODUTOS
  //        2o clique em t+1400 ms (modal ja fechado)    -> 1 produto
  //   ★ O caminho de sempre (`entregarParaExportacao`) ja fazia certo: marca a
  //     bandeira, redesenha, e o botao vira "Preparando...". O modo Drop copiou
  //     a bandeira e nao copiou o retorno visual.
  async function disponibilizarNoDrop() {
    if (estado.enviando) return;
    var p = paraProdutoDrop();
    var erro = validarDrop(p);
    var box = document.getElementById('lcAnDropErro');
    var mostrar = function (m) { if (box) { box.textContent = m; box.style.display = 'block'; } else avisar(m); };
    if (erro) { mostrar(erro); return; }
    if (typeof window._dropApi !== 'function') { mostrar('O módulo do Dropshipping não carregou. Recarregue a página.'); return; }
    // ★ v33k.2768: o mesmo botão cadastra ou salva. O id vem do rascunho.
    var ed = editandoDrop();
    estado.enviando = true;
    travarBotaoDrop(ed);
    var r = null;
    try {
      r = ed
        ? await window._dropApi('/produtos/' + ed, { method: 'PUT', body: p })
        : await window._dropApi('/produtos', { method: 'POST', body: p });
    } catch (e) { r = null; }
    if (!r || !r.ok) {
      // ★ SO o erro devolve o botao. Quando da certo o caminho acaba em
      //   `fechar()`, e e ate la que a trava precisa durar.
      estado.enviando = false;
      travarBotaoDrop(ed);
      mostrar((r && r.data && r.data.erro) || (ed ? 'Não consegui salvar as alterações.' : 'Não consegui disponibilizar o produto.'));
      return;
    }
    // o rascunho cumpriu o papel (virou produto, ou salvou a edição): sai da lista
    if (estado.rascunhoId) { try { await chamar('/' + estado.rascunhoId, { metodo: 'DELETE' }); } catch (e) { /* fica o rascunho; o produto ja esta gravado */ } }
    fechar();
    estado.enviando = false;
    toast(ed ? 'Produto atualizado.' : 'Produto disponível para os dropers.');
    if (typeof window.renderDropProdutos === 'function') window.renderDropProdutos();
    // ★ v33k.2786: subir o preço NÃO vale hoje. O backend devolve o que ficou
    //   agendado e a tela DIZ, no mesmo instante, que o preço de agora continua
    //   valendo e quando o novo entra. Salvar em silêncio faria o fornecedor
    //   achar que o preço mudou e vender duas semanas na conta errada.
    var ag = r && r.data && r.data.mudancaAgendada;
    if (ag && typeof window._dropAvisoDoAgendamento === 'function') window._dropAvisoDoAgendamento(ag);
    // ★★★★ v33k.2800: E QUANDO O AUMENTO **NÃO** AGENDOU, A TELA TAMBÉM DIZ.
    //   Era o buraco de 11/10: ele subiu o preço, a mudança não foi agendada
    //   (a tabela da v33k.2786 ainda não existia no banco dele) e o preço
    //   entrou valendo na hora. A tela disse "Produto atualizado." e mais
    //   nada. Silêncio na falha é pior do que erro na tela: ele passou a
    //   achar que a regra dos 15 dias estava quebrada no código, quando o
    //   código tinha desistido de agendar por falta de tabela.
    //   Os dois ramos são exclusivos no backend, por isso um `else` seria
    //   mentira de intenção: se um dia os dois vierem, as duas coisas
    //   aconteceram e as duas precisam ser ditas.
    var sem = r && r.data && r.data.aumentoSemAgendamento;
    if (sem && typeof window._dropAvisoSemAgendamento === 'function') window._dropAvisoSemAgendamento(sem);
  }

  window.lcAnuncioNovo = {
    abrir: abrir,
    listar: listar,
    // exposto para a suíte medir a regra sem navegador
    _combinacoes: combinacoes,
    _skusEmMassa: skusEmMassa,
    _estado: function () { return estado; },
    // v33k.2230: a suíte que atravessa o caminho inteiro (tela -> produto ->
    // duplicação -> conferência) dispara a entrega por aqui, sem clicar.
    _entregar: entregarParaExportacao,
    // v33k.2480: a suíte das variações dirige a tela de verdade em jsdom
    // (digita, cola, sai do campo) e mede os chips e o foco. Asserção por
    // regex nesta parte já deixou escapar mutante nesta mesma sessão.
    _desenhar: desenharEtapa,
    _guardarValores: guardarValores,
    // v33k.2488: a suite que mede o aviso da IA precisa da ficha do canal sem
    // ir a rede. Mesma porta do `_estado`.
    _fichas: function () { return cacheFichas; },
    _prefs: function () { return prefs; },
    ETAPAS: ETAPAS,
    // v33k.2637: o modo Drop, para a suite medir sem navegador
    ETAPAS_DROP: ETAPAS_DROP,
    _paraDrop: paraProdutoDrop,
    _numBR: numBR, _precoDroper: precoDroper,   // v33k.2652
    _validarDrop: validarDrop,
    _disponibilizar: disponibilizarNoDrop,
    // v33k.2768: a suite mede a edicao e a escolha de foto sem navegador
    _editandoDrop: editandoDrop,
    _tituloDoModal: tituloDoModal,
    _fotosJaNoModal: fotosJaNoModal,
    _listaDoAlvo: listaDoAlvo,
    _abrirEscolhaDeFoto: abrirEscolhaDeFoto,
    _gruposDoAcervo: gruposDoAcervo,        // v33k.2775
    _subirArquivos: subirArquivos,          // v33k.2769
    _textoDoCorte: textoDoCorte,
    // v33k.2774: a suite mede o rotulo da categoria sem navegador
    // v33k.3558: `_adsLigado` e `OPCOES_AUTO` sairam junto com os blocos que
    //   esta etapa deixou de desenhar. Export de peca que nao existe mais e
    //   ReferenceError no carregamento do arquivo, nao aviso.
    _textoDaCategoria: textoDaCategoria,
    _rotuloDeCategoria: rotuloDeCategoria,
  };
})();
