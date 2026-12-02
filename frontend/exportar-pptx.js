// Baixar PPT: gera, no navegador e sem servidor, um .pptx editável a partir dos slides do motor.
// O dom-to-pptx mede cada elemento já desenhado (posição, fonte, cor) e cria texto e formas nativos.
// Origem: exportar_pptx.js do JTI0019, sem os seletores do projeto.
//
// Uso: carregar, depois de apresentacao.js, os scripts vendor/dom-to-pptx.bundle.js e exportar-pptx.js (como no modelo.html):
//   ExportarPPT.botao('#baixarPpt', { arquivo: 'Projeto-V1.0.0' });   // chamar depois de Apresentacao.iniciar
//
// No slide, data-ppt="imagem" num <svg> (ou no bloco em volta) que sai errado no PPT (rosca, traço tracejado,
// filtro) faz ele ir como PNG 2x. Animações não vão; gradiente e sombra com desfoque saíam errados no JTI0019.
(function () {
  const DO_SVG = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset',
    'font-size', 'font-weight', 'font-family', 'text-anchor'];

  // Nomes de fonte que só o navegador entende: o PPT grava a primeira da lista, então eles saem
  const SO_NAVEGADOR = /^["']?(-apple-system|blinkmacsystemfont|system-ui|ui-[a-z-]+)["']?$/i;

  // decode() pode não resolver com a aba em segundo plano: espera no máximo 2 s
  const pronta = (img) => Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 2000))]);

  // O texto está numa linha só na tela? Mede só os nós de texto (barra ou bloco vazio não conta) pela sobreposição vertical:
  // com entrelinha justa (títulos, notas) os retângulos de duas linhas se encostam, e comparar só topo e base dava "uma linha",
  // o texto ia sem quebra e saía do slide (JTI0024)
  function umaLinha(el) {
    const andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), rs = [];
    for (let n; (n = andar.nextNode()); ) {
      if (!n.textContent.trim()) continue;
      r.selectNodeContents(n);
      rs.push(...[...r.getClientRects()].filter((q) => q.width));
    }
    if (!rs.length) return false;
    const base = rs.reduce((x, y) => (y.height > x.height ? y : x));
    return rs.every((q) => Math.min(q.bottom, base.bottom) - Math.max(q.top, base.top) > Math.min(q.height, base.height) / 2);
  }

  // SVG -> <img> PNG 2x com as cores e traços calculados na tela. Filtros saem; <use> de fora do SVG não é seguido.
  async function svgPng(svg) {
    const r = svg.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
    const c = svg.cloneNode(true);
    const vivos = [svg, ...svg.querySelectorAll('*')], copias = [c, ...c.querySelectorAll('*')];
    vivos.forEach((v, i) => {
      const cs = getComputedStyle(v), t = copias[i];
      ['style', 'class', 'filter'].forEach((a) => t.removeAttribute(a));
      if (i) DO_SVG.forEach((p) => t.setAttribute(p, cs.getPropertyValue(p).replace(/"/g, "'")));
    });
    c.querySelectorAll('filter').forEach((f) => f.remove());
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('width', W * 2); c.setAttribute('height', H * 2);
    const img = new Image();
    await new Promise((ok, no) => {
      img.onload = ok; img.onerror = no;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
    });
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
    cv.getContext('2d').drawImage(img, 0, 0, W * 2, H * 2);
    const out = new Image(); out.src = cv.toDataURL('image/png');
    out.style.cssText = `display:block;width:${W}px;height:${H}px;margin:${getComputedStyle(svg).margin}`;
    out.className = svg.getAttribute('class') || '';
    await pronta(out);
    return out;
  }

  // Troca, só no palco, os efeitos de CSS que o PPT não tem
  function simplificar(palco, lingua) {
    for (const el of palco.querySelectorAll('*')) {
      if (el.closest('svg')) continue;
      const cs = getComputedStyle(el);
      const fontes = cs.fontFamily.split(',').map((f) => f.trim()).filter((f) => !SO_NAVEGADOR.test(f));
      if (fontes.length) el.style.fontFamily = fontes.join(',');
      // anel interno (box-shadow inset) vira borda sólida
      const anel = /^(.*\))\s+0px 0px 0px (\d+(?:\.\d+)?)px inset$/.exec(cs.boxShadow);
      if (anel) { el.style.boxShadow = 'none'; el.style.boxSizing = 'border-box'; el.style.border = `${anel[2]}px solid ${anel[1]}`; }
      // texto em degradê não existe no PPT: sairia transparente, então vai na cor de destaque
      if (cs.backgroundClip === 'text') { el.style.background = 'none'; el.style.color = el.style.webkitTextFillColor = 'var(--c-accent)'; }
      // número grande com unidade menor ao lado: o PPT aplica a entrelinha do trecho menor e o número sobe sobre o que está acima
      if (cs.display === 'inline' && el.parentElement) {
        const doBloco = getComputedStyle(el.parentElement).lineHeight;
        if (parseFloat(cs.lineHeight) < parseFloat(doBloco)) el.style.lineHeight = doBloco;
      }
      // text-transform não passa para o PPT: o texto vai já em maiúsculas
      if (cs.textTransform === 'uppercase') {
        for (const n of el.childNodes) if (n.nodeType === 3) n.textContent = n.textContent.toLocaleUpperCase(lingua);
      }
      // a fonte no PPT é um pouco mais larga: o que cabe numa linha na tela não pode quebrar lá
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && umaLinha(el)) el.style.whiteSpace = 'nowrap';
    }
  }

  // Monta o palco a partir de slides() (estado final, sem a classe "on"), converte e remove.
  // Opções extras vão para o dom-to-pptx (ex.: skipDownload: true devolve o Blob sem baixar).
  async function baixar({ arquivo = 'Apresentacao', ...extra } = {}) {
    if (!window.domToPptx) throw new Error('dom-to-pptx não carregou (vendor/dom-to-pptx.bundle.js)');
    const palco = document.createElement('div');
    palco.className = 'ap-palco';
    palco.innerHTML = Apresentacao.telas();
    document.body.appendChild(palco);
    try {
      // Aberta direto do disco (file://), o navegador não deixa ler imagem solta: ela sumiria do PPT sem aviso
      if (location.protocol === 'file:' && [...palco.querySelectorAll('img')].some((i) => !i.src.startsWith('data:'))) {
        throw new Error('as imagens só entram no PPT com o HTML empacotado (empacotar-html) ou aberto por um servidor local');
      }
      // A espera por fontes e imagens também deixa o tradutor (MutationObserver) passar pelas telas quando a página está em EN
      await document.fonts.ready;
      await Promise.all([...palco.querySelectorAll('img')].map(pronta));
      const lingua = document.documentElement.lang || 'pt-BR';
      simplificar(palco, lingua);
      for (const s of palco.querySelectorAll('svg[data-ppt="imagem"], [data-ppt="imagem"] svg')) s.replaceWith(await svgPng(s));
      return await window.domToPptx.exportToPptx([...palco.querySelectorAll(':scope > .ap-tela')], {
        fileName: `${arquivo}${lingua.startsWith('en') ? '-EN' : ''}.pptx`, svgAsVector: true, autoEmbedFonts: false, ...extra,
      });
    } finally { palco.remove(); }
  }

  function botao(seletor, opcoes) {
    const bt = document.querySelector(seletor);
    bt.addEventListener('click', async () => {
      const antes = bt.textContent;
      bt.disabled = true; bt.textContent = 'Gerando PPT…';
      try { await baixar(opcoes); } catch (e) { console.error(e); alert('Não foi possível gerar o PPT: ' + e.message); }
      bt.disabled = false; bt.textContent = antes;
    });
  }

  window.ExportarPPT = { baixar, botao };
})();
