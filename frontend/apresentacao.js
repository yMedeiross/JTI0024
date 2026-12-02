// Motor do modo Apresentação: camada de slides 16:9 sobre o dashboard (tela 1920x1080 escalada à janela).
// Abre pelo botão (opcoes.botao) ou por #apresentacao. Setas, PgUp/PgDn, espaço, Home/End e clique nas laterais navegam; Esc fecha.
//
// Uso:
//   Apresentacao.iniciar({
//     slides: () => [`<section class="sl">...</section>`, ...],   // função: refaz ao trocar de idioma
//     cabecalho: LOGO_JTI,                                       // HTML do topo (a tag img da logo)
//     rodape: 'Projeto X · período · Dados fictícios',           // texto do rodapé
//     botao: '#abrirApres',                                       // botão que abre (opcional)
//     fixa: true,                                                 // JTI0024: abre direto, sem botão de fechar (a página é a apresentação)
//     acoes: () => `<div class="ap-acoes">...</div>`,            // JTI0024: botões no rodapé, antes do número; não vão para o PPT
//     idioma: () => document.documentElement.lang || 'pt-BR',     // para os números
//   });
//
// Peças (fmt, N, titulo, kpi, barra) estão em pecas.js. Caminhos de imagem nos slides vão escritos por extenso
// (um caminho montado por código não é embutido pelo scripts/empacotar_html).
(function () {
  let op = {}, ap, tela, atual = 0, lista = [], botao;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const idioma = () => (op.idioma ? op.idioma() : document.documentElement.lang || 'pt-BR');
  const fmt = (n, c) => new Intl.NumberFormat(idioma(), { minimumFractionDigits: c, maximumFractionDigits: c }).format(n);

  // A tela 1920x1080 com cabeçalho (logo) e rodapé: a mesma no modo apresentação e na exportação
  const quadro = (slides, num = '') => `<div class="ap-tela"><div class="ap-cab">${op.cabecalho || ''}</div>${slides}` +
    `<div class="ap-rod"><span>${op.rodape || ''}</span><span class="ap-num">${num}</span></div></div>`;
  // Uma tela por slide, em texto HTML, sem precisar abrir a apresentação (usado por exportar-pptx.js)
  const telas = () => op.slides().map((s, i, t) => quadro(s, `${i + 1} / ${t.length}`)).join('');

  function montar() {
    if (!ap) {
      ap = document.createElement('div');
      ap.id = 'apres'; ap.hidden = true;
      ap.setAttribute('role', 'dialog'); ap.setAttribute('aria-modal', 'true'); ap.setAttribute('aria-label', 'Apresentação');
      document.body.appendChild(ap);
      ap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ir]');
        if (b) ir(b.dataset.ir === 'ant' ? atual - 1 : b.dataset.ir === 'prox' ? atual + 1 : +b.dataset.ir);
        else if (e.target.closest('.ap-fechar')) fechar();
      });
    }
    const ss = op.slides();
    ap.innerHTML = '<div class="ap-fundo" aria-hidden="true"><i></i><i></i></div>' +
      quadro(ss.join('')) +
      '<button type="button" class="ap-lado ant" data-ir="ant" aria-label="Slide anterior"></button><button type="button" class="ap-lado prox" data-ir="prox" aria-label="Próximo slide"></button>' +
      `<div class="ap-nav"><span class="ap-pontos">${ss.map((_, i) => `<button type="button" data-ir="${i}" aria-label="Ir para o slide ${i + 1}"></button>`).join('')}</span></div>` +
      (op.fixa ? '' : '<button type="button" class="ap-fechar" aria-label="Fechar apresentação" title="Fechar (Esc)">×</button>');
    tela = ap.querySelector('.ap-tela');
    if (op.acoes) tela.querySelector('.ap-num').insertAdjacentHTML('beforebegin', op.acoes());
    lista = [...ap.querySelectorAll('.sl')];
    escala();
  }

  function escala() {
    if (!tela) return;
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    tela.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }

  // Números <b data-n data-c data-pre data-suf> contam de 0 ao valor em 1,2 s (valor final direto com movimento reduzido)
  function contar(sl) {
    for (const b of sl.querySelectorAll('b[data-n]')) {
      const n = +b.dataset.n, c = +b.dataset.c, pre = b.dataset.pre || '', suf = b.dataset.suf || '';
      const fim = () => { b.textContent = pre + fmt(n, c) + suf; };
      if (reduz.matches) { fim(); continue; }
      const t0 = performance.now(), dur = 1200;
      const passo = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        b.textContent = pre + fmt(n * e, c) + suf;
        if (p < 1 && sl.classList.contains('on')) requestAnimationFrame(passo); else fim();
      };
      requestAnimationFrame(passo);
    }
  }

  function ir(i) {
    if (!lista.length) return;
    atual = Math.max(0, Math.min(lista.length - 1, i));
    lista.forEach((s) => s.classList.remove('on'));
    void tela.offsetWidth; // reinicia as entradas ao voltar a um slide
    const sl = lista[atual];
    sl.classList.add('on');
    contar(sl);
    ap.querySelector('.ap-num').textContent = `${atual + 1} / ${lista.length}`;
    document.dispatchEvent(new CustomEvent('slide', { detail: atual }));
    ap.querySelectorAll('.ap-pontos button').forEach((b, k) => b.setAttribute('aria-current', k === atual ? 'true' : 'false'));
  }

  function abrir() {
    montar();
    ap.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (location.hash !== '#apresentacao') history.replaceState(null, '', '#apresentacao');
    if (!op.fixa && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    ir(0);
    ap.querySelector('.ap-lado.prox').focus();
  }

  function fechar() {
    if (!ap || ap.hidden || op.fixa) return;
    ap.hidden = true;
    lista.forEach((s) => s.classList.remove('on'));
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (botao) botao.focus();
  }

  function iniciar(opcoes) {
    op = opcoes;
    // Teclado em fase de captura: o dashboard por baixo não reage
    document.addEventListener('keydown', (e) => {
      if (!ap || ap.hidden) return;
      const k = e.key;
      if (k === ' ' && e.target.closest?.('.ap-acoes, .pdv-pin')) return; // espaço aciona o botão do rodapé e o pino do mapa
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') ir(atual + 1);
      else if (k === 'ArrowLeft' || k === 'PageUp') ir(atual - 1);
      else if (k === 'Home') ir(0);
      else if (k === 'End') ir(lista.length - 1);
      else if (k === 'Escape') fechar();
      else return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    // Sair da tela cheia pelo navegador também fecha a apresentação
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) fechar(); });
    addEventListener('resize', escala);
    // Troca de idioma: refaz os slides (números no novo formato) e volta ao mesmo slide
    document.addEventListener('idioma', () => { if (ap && !ap.hidden) { const i = atual; montar(); ir(i); } });
    botao = op.botao ? document.querySelector(op.botao) : null;
    if (botao) botao.addEventListener('click', abrir);
    if (op.fixa || location.hash === '#apresentacao') abrir();
    window.apresentacao = { abrir, fechar, ir };
  }

  window.Apresentacao = { iniciar, telas };
})();
