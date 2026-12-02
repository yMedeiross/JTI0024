// Deck JTI0024 · 1.2.1 Rio Grande do Sul (público: diretoria; termos da diretoria: Embaixador, share da base, atingimento).
// Visual e componentes (jm-*) do deck da diretoria do JTI0019: manchete H1/H2, big numbers, share da base por fabricante,
// pictograma de sell out sem x com o projeto, colunas empilhadas. Todos os números vêm de window.DADOS
// (backend/calculo/numeros.py); nenhum é digitado aqui.
(function () {
  const D = window.DADOS;
  const { fmt, N } = PecasSlide;
  const VERSAO = 'V1.0.0';
  const en = () => (document.documentElement.lang || '').startsWith('en');
  const L = (pt, ingles) => (en() ? ingles : pt);
  const mil = (n) => fmt(n / 1000, 1) + L(' mil', ' thousand');
  const pc = (v, c = 1) => fmt(v, c) + '%';
  const dia = (iso) => (en() ? `${+iso.slice(5, 7)}/${+iso.slice(8, 10)}` : `${iso.slice(8, 10)}/${iso.slice(5, 7)}`);
  const mesDia = (iso) => new Date(`${iso}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const dataCheia = (iso) => (en() ? `${mesDia(iso)}, ${iso.slice(0, 4)}` : `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`);
  const tc = (s) => s.toLowerCase().replace(/(^|[\s&.(/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const foto = (sku) => { const i = document.querySelector(`#logos [data-sku="${slug(sku)}"]`); return i ? i.src : ''; };
  const PERIODO = () => L('05/10 a 28/11/2026', 'Oct 5 to Nov 28, 2026');
  const MESES_EN = { dez: 'Dec', jan: 'Jan', fev: 'Feb', mar: 'Mar', abr: 'Apr', mai: 'May' };
  const { funil: F, share: S, volume: V, onde: O, legend: G, projecao: P } = D;
  const C = P.cenarios;
  const M = () => L('milheiros', 'thousand sticks');

  // Logos: vêm da página (o empacotador só embute imagem citada no HTML, não dentro de script)
  const src = (id) => document.querySelector(`#logos [data-fab="${id}"]`).src;
  const FABS = () => [['JTI', 'JTI'], ['PMI', 'PMI'], ['BAT', 'BAT'], ['ILEGAL', L('Ilegal', 'Illicit')]];
  const logo = (k, rot) => `<span class="sl-logo"><img src="${src(k)}" alt="${rot}"></span>`;

  // Pessoa do pictograma: desenho de _uteis/person-filled-svgrepo-com.svg (SVG Repo); a cor vem do CSS
  const PESSOA = '<circle cx="10" cy="6" r="3"/><path d="M16 15.5C16 12.309 13.314 10 10 10C6.686 10 4 12.309 4 15.5L4.002 17C4.002 17.2652 4.10736 17.5196 4.29489 17.7071C4.48243 17.8946 4.73678 18 5.002 18H15C15.2652 18 15.5196 17.8946 15.7071 17.7071C15.8946 17.5196 16 17.2652 16 17V15.5Z"/>';

  // Peças do deck da diretoria do JTI0019
  const slide = (id, rot, h1, h2, corpo, corte, h3 = '') => `<section class="sl jm" data-id="${id}" aria-label="${rot}">
    <div class="jm-cab st ent"><p class="jm-rot">${rot}</p><h2 class="jm-tit">${h1}</h2><p class="jm-sub">${h2}</p>${h3 ? `<span class="jm-h3">${h3}</span>` : ''}</div>
    ${corpo}<p class="sl-rod"><b>${L('Dados considerados', 'Data considered')}:</b> ${corte}</p></section>`;
  const bn = (rot, valor, leg, d, cls = '') => `<div class="jm-bn ent${cls.includes('sec') ? ' sec' : ''}" style="--d:${d}"><span class="r">${rot}</span><b class="${cls.replace('sec', '')}">${valor}</b><small>${leg}</small></div>`;
  const faixa = (txt) => `<h3 class="jm-faixa">${txt}</h3>`;
  const nota = (txt) => `<p class="jm-nota ent" style="--d:1.4">${txt}</p>`;
  const CONCL = () => L('Abordagem concluída = permitida e para consumo próprio.', 'Completed approach = allowed and for own consumption.');

  // Linha do share (fabricante | inicial | final | delta): a mesma do "Share da base geral" do JTI0019
  const shr = (rotulo, ini, fin, i, jti, cls = '') => {
    const dl = fin - ini;
    return `<div class="jm-shr${jti ? ' jti' : ''} ent" style="--d:${.7 + .1 * i}"><span class="f ${cls}">${rotulo}</span>
      <span class="c">${pc(ini)}<span class="b"><i style="--w:${ini}%;--d:${1 + .1 * i}"></i></span></span>
      <span class="c">${pc(fin)}<span class="b fin"><i style="--w:${fin}%;--d:${1.2 + .1 * i}"></i></span></span>
      <span class="c dl ${dl > 0 ? 'pos' : 'neg'}">${dl > 0 ? '▲' : '▼'} ${fmt(Math.abs(dl), 1)} p.p.</span></div>`;
  };
  const shrCab = (a, b, c, d) => `<div class="jm-shr cab"><span class="f">${a}</span><span class="c">${b}</span><span class="c">${c}</span><span class="c">${d}</span></div>`;

  // Coluna empilhada: segmentos [valor, cor], do pé para o topo
  const coluna = (rotulo, segs, max, i, texto) => {
    const tot = segs.reduce((s, x) => s + x[0], 0);
    return `<div class="jm-col"><div class="h"><span style="flex:${max - tot}"></span><span class="n">${texto || fmt(tot)}</span>
      <div class="st" style="flex:${tot};--d:${.7 + .06 * i}">${segs.map(([v, cor]) => `<i style="flex:${v};background:var(${cor})"></i>`).join('')}</div></div>
      <span class="m">${rotulo}</span></div>`;
  };
  const rk = (rotulo, valor, escala, texto, dest, i) =>
    `<div class="jm-rk${dest ? ' dest' : ''} ent" style="--d:${.4 + .05 * i}"><span>${rotulo}</span><span class="b"><i style="--w:${(100 * valor) / escala}%;--d:${.6 + .05 * i}"></i></span><b>${texto}</b></div>`;

  // Funil em SVG: rótulos à esquerda, funil no centro (valor dentro) e, à direita, quem saiu em cada etapa.
  // etapas: { rot, sub, v, cor, sai: [rótulo, valor, %] }; a largura de cada boca é proporcional ao valor
  function funilSvg(etapas, { W = 900, H = 56, vao = 6, fw = 380, ex = 250 } = {}) {
    const boca = (v) => (fw * v) / etapas[0].v, cx = ex + 20 + fw / 2, xr = ex + fw + 50;
    const s = etapas.map((e, i) => {
      const t = boca(e.v), b = i < etapas.length - 1 ? boca(etapas[i + 1].v) : t * .82, y = i * (H + vao), ym = y + H / 2;
      const sai = e.sai ? `<line class="con" x1="${cx + (t + b) / 4}" x2="${xr - 8}" y1="${ym}" y2="${ym}"/>
        <text class="sai-r" x="${xr}" y="${ym - 3}">${e.sai[0]}</text><text class="sai-v" x="${xr}" y="${ym + 20}">${fmt(e.sai[1])}<tspan class="sai-p" dx="8">${pc(e.sai[2])}</tspan></text>` : '';
      return `<g class="etapa" style="--i:${i}"><polygon style="fill:${e.cor}" points="${cx - t / 2},${y} ${cx + t / 2},${y} ${cx + b / 2},${y + H} ${cx - b / 2},${y + H}"/>
        <text class="v" x="${cx}" y="${ym + 10}">${fmt(e.v)}</text>
        <text class="lr" x="${ex}" y="${ym - 2}">${e.rot}</text>${e.sub ? `<text class="ls" x="${ex}" y="${ym + 18}">${e.sub}</text>` : ''}${sai}</g>`;
    }).join('');
    const alt = etapas.length * (H + vao) - vao;
    return `<svg class="funil" data-ppt="imagem" viewBox="0 0 ${W} ${alt}" role="img" aria-label="${etapas.map((e) => `${e.rot}: ${fmt(e.v)}`).join('; ')}">${s}</svg>`;
  }

  // Sankey SKU de concorrente pedido → SKU JTI levado (modelo do F1, JTI0018): a altura do nó e do fluxo é proporcional às
  // conversões; cada linha reserva um mínimo para caber o nome. Fluxos para o Camel Legend em verde.
  function sankeySvg(K, rotOutrosEsq, rotOutrosDir, rotEsq, rotDir) {
    const W = 1632, H = 520, xe = 450, xd = 1150, lg = 14, MINE = 44, MIND = 44, gE = 6, gD = 6, iw = 29, ih = 40;
    const total = (lista, min, gap, k) => lista.reduce((s, [, n]) => s + Math.max(n * k, min) + gap, -gap);
    let k = .3;
    while (k > .02 && (total(K.esq, MINE, gE, k) > H || total(K.dir, MIND, gD, k) > H)) k -= .002;
    const pos = (lista, min, gap) => { let y = (H - total(lista, min, gap, k)) / 2; return lista.map(([, n]) => { const h = n * k, y0 = y; y += Math.max(h, min) + gap; return { n, h, y0, min }; }); };
    const E = pos(K.esq, MINE, gE), Dn = pos(K.dir, MIND, gD);
    const pe = E.map((e) => e.y0 + (Math.max(e.h, e.min) - e.h) / 2), pd = Dn.map((d) => d.y0 + (Math.max(d.h, d.min) - d.h) / 2);
    const ne = [...pe], nd = [...pd], a = new Map(), b = new Map();
    [...K.fluxos].sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach((f) => { a.set(f, pe[f[0]]); pe[f[0]] += f[2] * k; });
    [...K.fluxos].sort((p, q) => p[1] - q[1] || p[0] - q[0]).forEach((f) => { b.set(f, pd[f[1]]); pd[f[1]] += f[2] * k; });
    const x1 = xe + lg, x2 = xd, mx = (x1 + x2) / 2, legend = (j) => /^CAMEL LEGEND /.test(K.dir[j][0]);
    const fluxos = K.fluxos.map((f) => { const y1 = a.get(f), y2 = b.get(f), h = Math.max(f[2] * k, .6);
      return `<path class="${legend(f[1]) ? 'fl lg' : 'fl'}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2} L${x2},${y2 + h} C${mx},${y2 + h} ${mx},${y1 + h} ${x1},${y1 + h} Z"/>`;
    }).join('');
    const pack = (sku, x, cy) => { const f = sku === '__OUTROS__' ? '' : foto(sku);
      return f ? `<image href="${f}" x="${x}" y="${cy - ih / 2}" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid meet"/>` : `<rect class="vazio" x="${x}" y="${cy - ih / 2}" width="${iw}" height="${ih}" rx="3"/>`; };
    const nome = (sku, outros) => (sku === '__OUTROS__' ? outros : tc(sku));
    const nos = K.esq.map(([sku, n], i) => { const cy = E[i].y0 + Math.max(E[i].h, MINE) / 2;
      return `<rect class="no" x="${xe}" y="${ne[i]}" width="${lg}" height="${Math.max(E[i].h, 2)}" rx="3"/>${pack(sku, xe - iw - 10, cy)}<text x="${xe - iw - 22}" y="${cy + 5}" text-anchor="end">${nome(sku, rotOutrosEsq)}<tspan class="n" dx="8">${fmt(n)}</tspan></text>`;
    }).join('') + K.dir.map(([sku, n], j) => { const cy = Dn[j].y0 + Math.max(Dn[j].h, MIND) / 2;
      return `<rect class="no jti${legend(j) ? ' lg' : ''}" x="${xd}" y="${nd[j]}" width="${lg}" height="${Math.max(Dn[j].h, 2)}" rx="3"/>${pack(sku, xd + lg + 10, cy)}<text class="${legend(j) ? 'lg' : ''}" x="${xd + lg + iw + 22}" y="${cy + 5}">${nome(sku, rotOutrosDir)}<tspan class="n" dx="8">${fmt(n)}</tspan></text>`;
    }).join('');
    return `<svg class="sk-svg" data-ppt="imagem" viewBox="0 -34 ${W} ${H + 34}" role="img" aria-label="${rotEsq} → ${rotDir}">
      <text class="cabs" x="${xe - 12}" y="-12" text-anchor="end">${rotEsq}</text><text class="cabs" x="${xd + lg + 12}" y="-12">${rotDir}</text><g>${fluxos}</g>${nos}</svg>`;
  }

  // Gráfico de linha em SVG. series: [{ pts, cor (token), grosso, rot }]. Vai como imagem no PPT.
  // area: { de, ate, rot } pinta o intervalo entre duas séries, com o rótulo inclinado junto da de baixo
  function grafico(series, rotulosX, yMax, { w = 900, h = 480, fy = fmt, ref = null, refRot = '', area = null, passo = 5, esq = 80, dir = 230 } = {}) {
    const l = esq, t = 20, b = 56, n = rotulosX.length;
    const x = (i) => l + (i * (w - l - dir)) / (n - 1);
    const y = (v) => t + (h - t - b) * (1 - v / yMax);
    let s = '';
    for (let v = 0; v <= yMax; v += passo) {
      s += `<line class="eixo" x1="${l}" x2="${w - dir}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 14}" y="${y(v) + 7}" text-anchor="end">${fy(v)}</text>`;
    }
    rotulosX.forEach((r, i) => { s += `<text x="${x(i)}" y="${h - 16}" text-anchor="middle">${r}</text>`; });
    if (area) {
      const borda = (pts) => pts.map((v, i) => `${x(i)},${y(v)}`);
      s += `<polygon class="area" points="${[...borda(area.ate), ...borda(area.de).reverse()].join(' ')}"/>`;
    }
    if (ref !== null) s += `<line class="ref" x1="${l}" x2="${w - dir}" y1="${y(ref)}" y2="${y(ref)}"/><text class="ref-rot" x="${l + 14}" y="${y(ref) - 10}">${refRot}</text>`;
    const alturas = new Map(); // rótulos no fim das linhas, de cima para baixo, sem encostar
    [...series].sort((p, q) => q.pts.at(-1) - p.pts.at(-1)).reduce((acima, serie) => {
      const alt = Math.max(y(serie.pts.at(-1)), acima + 28);
      alturas.set(serie, alt);
      return alt;
    }, -Infinity);
    for (const serie of series) {
      const { pts, cor, grosso, rot } = serie, fim = pts.length - 1;
      s += `<polyline pathLength="1" fill="none" style="stroke:var(${cor});stroke-width:${grosso ? 7 : 4};stroke-linejoin:round;stroke-linecap:round" points="${pts.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>`;
      s += `<circle cx="${x(fim)}" cy="${y(pts[fim])}" r="${grosso ? 11 : 8}" style="fill:var(${cor})"/>`;
      s += `<text class="rot" x="${x(fim) + 22}" y="${alturas.get(serie) + 8}">${rot}</text>`;
    }
    if (area) { // por cima das linhas, no meio do vão entre a série de baixo e a do meio
      const meio = (i) => (area.de[i] + area.meio[i]) / 2, x1 = x(n - 3), y1 = y(meio(n - 3)), x2 = x(n - 1), y2 = y(meio(n - 1));
      s += `<text class="area-rot" text-anchor="middle" dy=".35em" transform="translate(${(x1 + x2) / 2} ${y(meio(n - 2))}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})">${area.rot}</text>`;
    }
    return `<svg class="graf" data-ppt="imagem" viewBox="0 0 ${w} ${h}" role="img">${s}</svg>`;
  }

  const SLIDES = {
    capa: () => `<section class="sl jm sl-capa verde" data-id="capa" aria-label="${L('Capa', 'Cover')}">
      <div class="jm-cab st ent"><h2 class="jm-tit">1.2.1 - Rio Grande do Sul</h2>
      <p class="jm-sub">${dataCheia(D.periodo.ini)} ${L('a', 'to')} ${dataCheia(D.periodo.fim)}</p>
      <p class="jm-fino">${L('Resultados e Potencial - Comercial & Trade', 'Results and Potential - Sales & Trade')}</p></div></section>`,

    // Divisória de seção: o separador do deck de gerência do JTI0019 (slides_lcr._separador)
    potencial: () => `<section class="sl jm jm-sep" data-id="potencial" aria-label="${L('Potencial', 'Potential')}"><i class="f1"></i><i class="f2"></i><i class="f3"></i>
      <img class="jm-jti ent" src="${src('JTI-BRANCA')}" alt="JTI">
      <p class="jm-sep-rot ent" style="--d:.15">${L('Seção', 'Section')}</p>
      <h2 class="jm-sep-tit ent" style="--d:.3">${L('O potencial do projeto no Rio Grande do Sul', 'The project’s potential in Rio Grande do Sul')}</h2><span class="jm-sep-lin"></span></section>`,

    // Mesmo desenho do slide "Share" do deck de gerência (NL) do JTI0019 (slide2): tabela por fabricante,
    // caixa de share inicial, final e delta, e a linha de oportunidade. Cores do tema JTI Geral.
    resultado: () => {
      const fb = S.fabricantes, tot = F.concluidas, ini = Math.round(S.ini / 10), fin = Math.round(S.fin / 10);
      const linhas = FABS().map(([k, rot], i) => {
        const f = fb[k], dl = (100 * (f.fin - f.ini)) / tot, jti = k === 'JTI';
        return `<div class="sl-row ent${jti ? ' jti' : ''}" role="row" style="--d:${.35 + .12 * i}">
          <span class="c logo" role="rowheader">${logo(k, rot)}</span>
          <span class="sl-share">
            <span class="c" role="cell">${pc(f.pct_ini)}<span class="b"><i style="--w:${f.pct_ini}%;--d:${.9 + .1 * i}"></i></span></span>
            <span class="c" role="cell"><strong class="fv">${pc(f.pct_fin)}</strong> <small>(${fmt(f.fin)})</small><span class="b fin"><i style="--w:${f.pct_fin}%;--d:${1.2 + .1 * i}"></i></span></span>
            <span class="c dl ${dl > 0 ? 'pos' : 'neg'}" role="cell"><span class="tri" style="--d:${1.5 + .1 * i}">${dl > 0 ? '▲' : '▼'}</span> ${fmt(Math.abs(dl), 2)} p.p.</span>
          </span></div>`;
      }).join('');
      const cab = `<div class="sl-row cab ent" role="row" style="--d:.25"><span class="c" role="columnheader">${L('Fabricante', 'Manufacturer')}</span>
        <span class="sl-share"><span class="c" role="columnheader">${L('Share inicial', 'Initial share')}</span>
        <span class="c" role="columnheader">${L('Share final', 'Final share')}</span><span class="c" role="columnheader">Delta</span></span></div>`;
      const hoje = Math.round(O.hc_dia);
      const b5 = bn(L('Abordagens concluídas', 'Completed approaches'), N(F.concluidas), L(`${pc((100 * F.concluidas) / F.realizadas)} das ${fmt(F.realizadas)} realizadas<span class="ln">${pc((100 * F.terceiro) / F.realizadas)} para consumo de terceiro</span><span class="ln">${pc((100 * F.nao_abordadas) / F.realizadas)} não permitiu a abordagem</span>`,
          `${pc((100 * F.concluidas) / F.realizadas)} of ${fmt(F.realizadas)} made<span class="ln">${pc((100 * F.terceiro) / F.realizadas)} for third-party consumption</span><span class="ln">${pc((100 * F.nao_abordadas) / F.realizadas)} did not allow the approach</span>`), .15)
        + bn(L('Conversões', 'Conversions'), N(F.conv), L(`${pc((100 * F.conv) / F.concluidas)} das abordagens concluídas`, `${pc((100 * F.conv) / F.concluidas)} of completed approaches`), .2)
        + bn(L('Atingimento', 'Achievement'), N(F.tx_conv, 1, '', '%'), L(`${fmt(F.conv)} de ${fmt(F.pediu_conc)} consumidores de concorrentes`, `${fmt(F.conv)} of ${fmt(F.pediu_conc)} competitor consumers`), .25, 'jm-grad')
        + bn(L('PDVs atendidos', 'POS covered'), N(O.lojas), L(`em ${O.cidades.length} cidades do RS`, `in ${O.cidades.length} cities in RS`), .3)
        + bn(L('Embaixadores por dia', 'Ambassadors per day'), N(hoje), L(`média no período; previsão de ${O.hc_plano}`, `period average; ${O.hc_plano} planned`), .35);
      const opp = `<div class="sl-opp ent" style="--d:1.0"><span class="sl-i">i</span><b>${L('Oportunidade', 'Opportunity')}</b> <span>${L('Inicial', 'Initial')} = <strong>${pc(S.opp_ini)}</strong> | ${L('Restante', 'Remaining')} = <strong>${pc(S.opp_fin)}</strong></span>
        <small>${L('participação somada dos concorrentes, no início e ao final', "combined competitor share, at the start and at the end")}</small></div>`;
      return slide('resultado', 'Share',
        L('Mais da metade dos consumidores de concorrentes optou por experimentar JTI', 'More than half of competitor consumers agreed to try JTI'),
        L(`A cada 10 consumidores, a escolha por JTI passou de ${ini} para ${fin} durante a ação`, `Out of every 10 consumers, those choosing JTI went from ${ini} to ${fin} during the activation`),
        `<div class="jm-bns q5">${b5}</div><div class="sl-tab3" role="table" aria-label="${L('Share por fabricante', 'Share by manufacturer')}">${cab}${linhas}</div>${opp}
        ${nota(L(`Share inicial = produto solicitado; share final = produto adquirido, com o número de abordagens entre parênteses; delta em pontos percentuais. Base: ${fmt(tot)} abordagens concluídas do RS (abordagem permitida e consumo próprio).`, `Initial share = product requested; final share = product purchased, with the number of approaches in parentheses; delta in percentage points. Base: ${fmt(tot)} completed approaches in RS (approach allowed and own consumption).`))}`,
        `RS - ${PERIODO()}`);
    },

    onde: () => {
      const max = O.cidades[0].lojas, fora = O.fora_rs[0], hoje = Math.round(O.hc_dia);
      const bigs = bn(L('PDVs atendidos*', 'POS covered*'), N(O.lojas), L(`em ${O.cidades.length} cidades do RS`, `in ${O.cidades.length} cities in RS`), .2)
        + bn(L('Embaixadores por dia', 'Ambassadors per day'), N(hoje), L(`média; previsão de ${O.hc_plano}`, `average; ${O.hc_plano} planned`), .3)
        + bn(L('Dias de operação', 'Days of operation'), N(D.periodo.dias), L(`em ${D.periodo.semanas} semanas`, `over ${D.periodo.semanas} weeks`), .4);
      // Nome do tipo de PDV (cadastro do Roteiro BR) nas duas línguas
      const TIPO = { 'LOJA DE CONVENIENCIA': ['Loja de conveniência', 'Convenience store'], 'TABACARIA': ['Tabacaria', 'Tobacconist'], 'MINI MERCADO': ['Mini mercado', 'Minimarket'],
        'SUPERMERCADO': ['Supermercado', 'Supermarket'], 'BANCA DE JORNAL/ REVISTARIA': ['Banca de jornal', 'Newsstand'], 'PADARIA': ['Padaria', 'Bakery'],
        'POSTO DE GASOLINA': ['Posto de gasolina', 'Gas station'], 'BOMBONIERE': ['Bomboniere', 'Candy shop'], 'BAR/ LANCHONETE/ CAFETERIA': ['Bar e lanchonete', 'Bar and snack bar'],
        'BAR NOTURNO': ['Bar noturno', 'Night bar'], 'SEM TIPO': ['sem tipo no cadastro', 'no type in the register'] };
      const nomeTipo = (t) => L(...(TIPO[t.nome] || [t.nome, t.nome]));
      // Ícone de PDV em HTML sobre cada polo atendido (posição em % do mapa, de backend/saida/mapa.py): no hover cresce 10% e abre o popup
      const SEG = [['ATACAR', L('Atacar', 'Attack')], ['IMPULSIONAR', L('Impulsionar', 'Boost')], ['DEFENDER', L('Defender', 'Defend')], ['NAO FOCO', L('Não foco', 'No focus')]];
      const par = (n, rot) => `<div class="l"><b>${n}</b><span>${rot}</span></div>`;
      const pinos = D.mapa.polos.map((p, i) => {
        const nome = p.metropolitana ? L('Região metropolitana de Porto Alegre', 'Porto Alegre metropolitan area') : p.cidades.join(', ');
        return `<div class="pdv-pin${p.y > 55 ? ' baixo' : p.y > 20 ? ' meio' : ''}${pinoFixo === i ? ' fixo' : ''}" data-pino="${i}" style="left:${p.x}%;top:${p.y}%;width:${p.w}%" tabindex="0" role="button" aria-pressed="${pinoFixo === i}" aria-label="${nome}"><img src="${src('PDV-ICONE')}" alt="">
          <div class="pdv-pop" role="tooltip"><h5>${nome}</h5><div class="cols"><div>
            <div class="it"><b class="n">${fmt(p.cidades.length)}</b><div class="t"><span class="r">${L('Cidades', 'Cities')}</span><small>${p.cidades.join(', ')}</small></div></div>
            <div class="it"><b class="n">${fmt(p.pdvs)}</b><div class="t"><span class="r">${L('PDVs', 'POS')}</span></div></div>
            <div class="it"><span class="cab">${L('Top 3 tipo de PDV', 'Top 3 POS types')}</span>${p.tipo.map((t) => par(fmt(t.n), nomeTipo(t))).join('')}</div>
            <div class="it"><span class="cab">${L('Segmentação', 'Segmentation')}</span><div class="g2">${SEG.filter(([k]) => p.segmentacao[k]).map(([k, rot]) => par(fmt(p.segmentacao[k]), rot)).join('')}</div></div>
            <div class="it"><b class="n">${fmt(p.visitas_media, 1)}</b><div class="t"><span class="r">${L('Frequência média', 'Average frequency')}</span><small>${L('visitas por PDV', 'visits per POS')}</small></div></div>
            </div><div>
            <div class="it"><b class="n">${fmt(p.ab_total)}</b><div class="t"><span class="r">${L('Abordagens concluídas', 'Completed approaches')}</span></div></div>
            <div class="it"><span class="cab">${L('Abordagens por segmentação', 'Approaches by segmentation')}</span>${SEG.filter(([k]) => p.ab_segmentacao[k]).map(([k, rot]) => par(fmt(p.ab_segmentacao[k]), rot)).join('')}</div>
            <div class="it"><span class="cab">${L('Abordagens por tipo (top 3)', 'Approaches by type (top 3)')}</span>${p.ab_tipo.map((t) => par(fmt(t.n), nomeTipo(t))).join('')}</div></div></div></div></div>`;
      }).join('');
      const mapa = `<div class="jm-card jm-gcol ent" style="--d:.5">${faixa(L('Nossas Praças no RS', 'Our markets in RS'))}
        <div class="jm-mapa"><div class="jm-mapa-in" style="aspect-ratio:${D.mapa.proporcao}"><img class="mapa-base" src="${src('MAPA')}" alt="${L('Mapa do Rio Grande do Sul com os municípios atendidos em verde', 'Map of Rio Grande do Sul with the municipalities covered in green')}">${pinos}</div></div>
        <p class="jm-gleg"><span><i style="background:var(--c-accent)"></i><b>${L('Municípios atendidos', 'Municipalities covered')}</b> <small>${O.cidades.length}</small></span><span class="so-tela">${L('Passe o mouse sobre o ícone da loja para ver a região', 'Hover over the store icon to see the region')}</span></p></div>`;
      const cidades = `<div class="jm-card jm-gcol ent" style="--d:.6">${faixa(L('PDVs atendidos por cidade', 'POS covered by city'))}
        <div class="jm-rks c2">${O.cidades.map((c, i) => rk(c.nome, c.lojas, max, fmt(c.lojas), i === 0, i)).join('')}</div></div>`;
      const pf = O.perfil, pcp = (n) => pc((100 * n) / O.lojas, 0);
      const linhasPf = (itens) => itens.map(([rot, n], i) => rk(rot, n, O.lojas, `${fmt(n)} <small>${pcp(n)}</small>`, false, i)).join('');
      const maiores = pf.tipo.slice(0, 3), outros = pf.tipo.slice(3);
      const nOutros = outros.reduce((s, t) => s + t.n, 0);
      const perfil = `<div class="jm-card jm-gcol jm-pfc ent" style="--d:.55">${faixa(L('Perfil dos PDVs', 'POS profile'))}
        <div class="jm-pfs">
          <div class="jm-pf"><h4>${L('Frequência', 'Frequency')}<small>${fmt(pf.visitas.media, 1)} ${L('visitas/PDV', 'visits/POS')}</small></h4>${linhasPf([
            [L('1 visita', '1 visit'), pf.visitas.faixas['1']], [L('2 a 4 visitas', '2 to 4 visits'), pf.visitas.faixas['2a4']], [L('5 ou mais', '5 or more'), pf.visitas.faixas['5+']]])}</div>
          <div class="jm-pf"><h4>${L('Segmentação', 'Segmentation')}<small>Roteiro BR</small></h4>${linhasPf([
            [L('Atacar', 'Attack'), pf.segmentacao.ATACAR], [L('Impulsionar', 'Boost'), pf.segmentacao.IMPULSIONAR], [L('Defender', 'Defend'), pf.segmentacao.DEFENDER], [L('Não foco', 'No focus'), pf.segmentacao['NAO FOCO']]])}</div>
          <div class="jm-pf"><h4>${L('Tipo', 'Type')}<small>${L('de PDV', 'of POS')}</small></h4>${linhasPf([...maiores.map((t) => [nomeTipo(t), t.n]), [L('Outros', 'Others'), nOutros]])}</div>
        </div></div>`;
      // Abordagens concluídas pela segmentação e pelo tipo do PDV (base: abordagens concluídas)
      // barra 100% empilhada com legenda (verde mais forte = maior fatia)
      const ab = pf.abordagens, TONS = ['var(--c-focus)', 'var(--c-accent)', '#8ee2a8', '#c9c9c9'];
      const pilha = (tit, itens) => `<div class="jm-ab"><h4>${tit}</h4><div class="bar">${itens.map(([, n], i) => `<i style="flex:${n};background:${TONS[i]}"></i>`).join('')}</div>
        <div class="leg">${itens.map(([rot, n], i) => `<span><i style="background:${TONS[i]}"></i>${rot} <b>${fmt(n)}</b> <small>${pc((100 * n) / F.concluidas, 0)}</small></span>`).join('')}</div></div>`;
      const abSeg = SEG.filter(([k]) => ab.segmentacao[k]).map(([k, rot]) => [rot, ab.segmentacao[k]]).sort((a, b) => b[1] - a[1]);
      const abTipo = [...ab.tipo.slice(0, 3).map((t) => [nomeTipo(t), t.n]), [L('Outros', 'Others'), ab.tipo.slice(3).reduce((s, t) => s + t.n, 0)]];
      const abord = `<div class="jm-card jm-gcol jm-abc ent" style="--d:.58">${faixa(L(`Abordagens concluídas por PDV · ${fmt(F.concluidas)}`, `Completed approaches by POS · ${fmt(F.concluidas)}`))}
        <div class="jm-abs">${pilha(L('Segmentação', 'Segmentation'), abSeg)}${pilha(L('Tipo de PDV', 'POS type'), abTipo)}</div></div>`;
      return slide('onde', L('Cobertura', 'Coverage'),
        L(`Presença em ${O.cidades.length} cidades do RS, com previsão de ${O.hc_plano} Embaixadores`, `Presence in ${O.cidades.length} RS cities, with ${O.hc_plano} Ambassadors planned`),
        L(`Atualmente, a operação conta com média de ${hoje} Embaixadores por dia e já atendeu ${fmt(O.lojas)} PDVs`, `The operation currently averages ${hoje} Ambassadors per day and has covered ${fmt(O.lojas)} POS`),
        `<div class="jm-geral"><div class="jm-gg cob"><div class="jm-cob esq">${mapa}${abord}</div><div class="jm-cob"><div class="jm-bns">${bigs}</div>${perfil}${cidades}</div></div></div>
        ${nota(L(`* Inclui ${fora.lojas} PDVs em ${fora.nome} (${fora.uf}), atendidos em 16 e 17/10. Embaixadores por dia = profissionais com abordagem registrada na data. Visitas = dias com abordagem aceita no PDV. Segmentação e tipo: cadastro do Roteiro BR. Outros = ${outros.map((t) => `${nomeTipo(t).toLowerCase()} (${t.n})`).join(', ')}.`, `* Includes ${fora.lojas} POS in ${fora.nome} (${fora.uf}), covered on Oct 16 and 17. Ambassadors per day = people with an approach recorded on the day. Visits = days with an accepted approach at the POS. Segmentation and type: Roteiro BR register. Others = ${outros.map((t) => `${nomeTipo(t).toLowerCase()} (${t.n})`).join(', ')}.`))}`,
        `RS - ${PERIODO()}`);
    },

    conversao: () => {
      const ini = Math.round(S.ini / 10), fin = Math.round(S.fin / 10);
      // cor de cada uma das 10 pessoas: era (cinza), claro (já pedia JTI) e on (converteu)
      const pessoas = (cor) => `<div class="pessoas"><svg data-ppt="imagem" viewBox="0 0 146 15" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<g transform="translate(${(i * 14.9 - 4).toFixed(1)} -3)"><g class="p${cor(i) ? ' ' + cor(i) : ''}" style="--i:${i}">${PESSOA}</g></g>`).join('')}</svg></div>`;
      const bigs = bn(L('Abordagens concluídas', 'Completed approaches'), N(F.concluidas), L(`${pc((100 * F.concluidas) / F.realizadas)} das ${fmt(F.realizadas)} realizadas: permitidas e de consumo próprio`, `${pc((100 * F.concluidas) / F.realizadas)} of ${fmt(F.realizadas)} made: allowed and for own consumption`), .2)
        + bn(L('Conversões', 'Conversions'), N(F.conv), L(`${pc((100 * F.conv) / F.concluidas)} das abordagens concluídas`, `${pc((100 * F.conv) / F.concluidas)} of completed approaches`), .3)
        + bn(L('Atingimento', 'Achievement'), N(F.tx_conv, 1, '', '%'), L(`sobre ${fmt(F.pediu_conc)} consumidores de concorrentes`, `over ${fmt(F.pediu_conc)} competitor consumers`), .4, 'jm-grad');
      const caminho = `<div class="jm-card jm-gcol ent" style="--d:.3">${faixa(L('Funil de abordagem', 'Approach funnel'))}
        <div class="jm-graf">${funilSvg([
          { rot: L('Abordagens realizadas', 'Approaches made'), v: F.realizadas, cor: '#8a8a8a' },
          { rot: L('Aceitaram a abordagem', 'Accepted the approach'), sub: `${pc(F.tx_abord)} ${L('de aceitação', 'acceptance')}`, v: F.abordadas, cor: '#757575',
            sai: [L('Não aceitaram', 'Did not accept'), F.nao_abordadas, (100 * F.nao_abordadas) / F.realizadas] },
          { rot: L('Consumo próprio', 'Own consumption'), sub: `${pc((100 * F.concluidas) / F.abordadas)} ${L('dos que aceitaram', 'of those who accepted')}`, v: F.concluidas, cor: '#606060',
            sai: [L('Consumo de terceiro', 'Third-party consumption'), F.terceiro, (100 * F.terceiro) / F.abordadas] },
          { rot: L('Pediam concorrente', 'Asked for a competitor'), sub: `${pc((100 * F.pediu_conc) / F.concluidas)} ${L('do consumo próprio', 'of own consumption')}`, v: F.pediu_conc, cor: '#464646',
            sai: [L('Já pediam JTI', 'Already asked for JTI'), F.pediu_jti, (100 * F.pediu_jti) / F.concluidas] },
          { rot: L('Convertidos para JTI', 'Converted to JTI'), sub: `${pc(F.tx_conv)} ${L('dos concorrentes', 'of competitors')}`, v: F.conv, cor: 'var(--c-focus)',
            sai: [L('Não converteram', 'Did not convert'), F.pediu_conc - F.conv, 100 - F.tx_conv] },
        ])}</div></div>`;
      const dez = `<div class="jm-card jm-gcol ent" style="--d:.4">${faixa(L('A cada 10 consumidores abordados', 'For every 10 consumers approached'))}
        <div class="jm-dez">
          <div><h4>${L('Antes da abordagem', 'Before the approach')}</h4>${pessoas((i) => (i < ini ? 'claro' : ''))}<p><b>${ini}</b> ${L('escolhiam JTI', 'were choosing JTI')} · ${pc(S.ini)} ${L('de share da base', 'base share')}</p></div>
          <div><h4>${L('Após a abordagem', 'After the approach')}</h4>${pessoas((i) => (i < ini ? 'claro' : i < fin ? 'on' : ''))}<p><b>${fin}</b> ${L('escolheram JTI', 'chose JTI')} · ${pc(S.fin)} ${L('de share da base', 'base share')}</p>
            <p class="jm-chaves"><span><i class="claro"></i>${ini} ${L('já pediam JTI', 'already asked for JTI')}</span><span><i class="on"></i>${fin - ini} ${L('converteram', 'converted')}</span></p></div>
        </div></div>`;
      return slide('conversao', L('Abordagem e conversão', 'Approach and conversion'),
        L(`${mil(F.concluidas)} abordagens concluídas e conversão de 1 a cada 2 consumidores de concorrentes`, `${mil(F.concluidas)} completed approaches, converting 1 in every 2 competitor consumers`),
        L(`${fmt(F.conv)} conversões, ou ${pc(F.tx_conv)} dos ${fmt(F.pediu_conc)} consumidores que solicitaram um produto concorrente`, `${fmt(F.conv)} conversions, or ${pc(F.tx_conv)} of the ${fmt(F.pediu_conc)} consumers who asked for a competitor product`),
        `<div class="jm-geral"><div class="jm-bns">${bigs}</div><div class="jm-gg meio">${caminho}${dez}</div></div>
        ${nota(`${CONCL()} ${L('Share da base calculado sobre as abordagens concluídas; no funil, percentual sobre a etapa anterior.', 'Base share over completed approaches; funnel percentages over the previous stage.')}`)}`,
        `RS - ${PERIODO()} · ${fmt(F.concluidas)} ${L('abordagens concluídas', 'completed approaches')}`);
    },

    // Mesmo desenho do "Sell out impactado" do JTI0019: 3 big numbers, pictograma sem x com o projeto e colunas
    vendas: () => {
      const un = V.milh_registrado / 100, com = V.milh_total, K = D.custo;
      const unid = `<span class="un">${L('milheiros JTI', 'thousand JTI sticks')}</span>`;
      const bigs = bn(L('Sem o projeto', 'Without the project'), N(V.milh_org, 1) + ' ' + unid, L(`${fmt(V.cart_org)} carteiras de consumidores que já solicitavam JTI`, `${fmt(V.cart_org)} packs from consumers already asking for JTI`), .2)
        + bn(L('Com o projeto', 'With the project'), N(com, 1) + ' ' + unid, L(`${fmt(V.cart_org + V.cart_conv)} carteiras`, `${fmt(V.cart_org + V.cart_conv)} packs`), .3)
        + bn(L('Volume adicional', 'Additional volume'), `+${pc(V.adic_pct, 0)}`, L(`+${fmt(V.milh_adic, 1)} milheiros JTI gerados pelas conversões`, `+${fmt(V.milh_adic, 1)} thousand JTI sticks from conversions`), .4, 'jm-grad')
        + bn(L('Custo por abordagem', 'Cost per approach'), N(K.por_abordagem_usd, 2, 'US$ '), '', .5)
        + bn(L('Custo por conversão', 'Cost per conversion'), N(K.por_conv_usd, 2, 'US$ '), '', .6);
      const lado = (rot, n, pe, d) => {
        const cheios = Math.round(n / un);
        return `<div class="jm-pk ent" style="--d:${d}"><h4>${rot}</h4><p class="t"><b>${fmt(n, 1)}</b> ${L('milheiros JTI', 'thousand JTI sticks')} · <b>${pc((100 * n) / V.milh_registrado)}</b> ${L('do total', 'of total')}</p>
          <div class="jm-pkg">${Array.from({ length: 100 }, (_, i) => `<i${i < cheios ? ' class="on"' : ''}></i>`).join('')}</div><p class="p">${pe}</p></div>`;
      };
      const pict = `<div class="jm-card jm-gcol ent" style="--d:.5">${faixa(L('Sell out impactado: sem × com o projeto', 'Sell-out impacted: without × with the project'))}
        <div class="jm-pks">
          ${lado(L('Sem o projeto', 'Without the project'), V.milh_org, L('Apenas consumidores que já solicitavam JTI.', 'Only consumers already asking for JTI.'), .6)}
          ${lado(L('Com o projeto', 'With the project'), com, L(`Consumidores fiéis + convertidos: +${fmt(V.milh_adic, 1)} milheiros incrementais.`, `Loyal + converted consumers: +${fmt(V.milh_adic, 1)} thousand incremental sticks.`), .75)}
        </div><p class="jm-gleg"><small>${L(`${fmt(V.milh_registrado, 1)} milheiros registrados nas abordagens concluídas · 1 ícone ≈ ${fmt(un, 1)} milheiros`, `${fmt(V.milh_registrado, 1)} thousand sticks recorded in completed approaches · 1 icon ≈ ${fmt(un, 1)} thousand sticks`)}</small></p></div>`;
      // Vendas por fabricante em milheiros: sem Embaixador (cinza) × com Embaixador (verde na JTI; cor do fabricante nos demais)
      const pfab = V.por_fabricante, chaves = ['JTI', 'PMI', 'BAT', 'ILEGAL'], maxV = Math.max(...chaves.map((k) => Math.max(pfab[k].sem_milh, pfab[k].com_milh)));
      const graf = `<div class="jm-card jm-gcol ent" style="--d:.6">${faixa(L('Vendas realizadas sem e com o 1.2.1', 'Sales made without and with 1.2.1'))}
        <div class="jm-grupos g4">${chaves.map((k, i) => {
          const f = pfab[k];
          return `<div class="jm-grupo"><span class="dl ${f.delta_pct > 0 ? 'pos' : 'neg'}">${f.delta_pct > 0 ? '▲' : '▼'} ${fmt(Math.abs(f.delta_pct))}%</span><div class="jm-par">
          ${coluna(L('Sem', 'Without'), [[f.sem_milh, '--fab-sem']], maxV, 2 * i, `<b>${fmt(f.sem_milh, 1)}</b>`)}
          ${coluna(L('Com', 'With'), [[f.com_milh, k === 'JTI' ? '--c-accent' : `--fab-${k.toLowerCase()}`]], maxV, 2 * i + 1, `<b>${fmt(f.com_milh, 1)}</b>`)}
          </div>${logo(k, k === 'ILEGAL' ? L('Ilegal', 'Illicit') : k)}</div>`;
        }).join('')}</div>
        <p class="jm-gleg"><small>${L('Em milheiros, por fabricante. Sem = vendas sem o 1.2.1 (cinza); Com = vendas com o 1.2.1. Variação: com em relação a sem.', 'In thousand sticks, by manufacturer. Without = sales without 1.2.1 (grey); With = sales with 1.2.1. Change: with versus without.')}</small></p></div>`;
      return slide('vendas', L('Sell out impactado pelo projeto', 'Sell-out impacted by the project'),
        L(`+${pc(V.adic_pct, 0)} de volume adicional em milheiros`, `+${pc(V.adic_pct, 0)} additional volume in thousand sticks`),
        L(`Com o projeto, a JTI alcançou ${pc(V.pct_total)} das vendas registradas nas abordagens durante a ação`, `With the project, JTI reached ${pc(V.pct_total)} of the sales recorded in the approaches during the activation`),
        `<div class="jm-geral"><div class="jm-bns q5">${bigs}</div><div class="jm-gg jm-so">${pict}${graf}</div></div>
        ${nota(`${L('Volume em milheiros (1 milheiro = 50 carteiras), a partir das carteiras registradas na abordagem; sem o projeto = consumidores que solicitaram JTI; volume adicional = consumidores de concorrentes convertidos.', 'Volume in thousand sticks (1 thousand sticks = 50 packs), from the packs recorded in the approach; without the project = those who asked for JTI; additional volume = those who asked for a competitor and converted.')} ${L('Custo = notas fiscais do RS de outubro e novembro (R$ ' + fmt(K.brl) + '), em dólar a R$ ' + fmt(K.cotacao, 2) + '; as notas cobrem os dois meses inteiros e as abordagens são de 05/10 a 28/11. Por fabricante: com Embaixador = o que foi comprado; sem Embaixador = o mesmo, devolvendo ao fabricante pedido as carteiras de JTI que cada convertido levou. O total é igual nos dois casos.', 'Cost = RS invoices for October and November (R$ ' + fmt(K.brl) + '), in dollars at R$ ' + fmt(K.cotacao, 2) + '; the invoices cover both full months and the approaches run from Oct 5 to Nov 28. By manufacturer: with Ambassador = what was bought; without = the same, returning to the manufacturer requested the JTI packs each converted consumer took. The total is the same in both cases.')} ${CONCL()}`)}`,
        `RS - ${PERIODO()}`);
    },

    // Share por SKU em ranking com embalagem (design system JTI Geral): o 1º maior, os demais em linhas zebradas.
    // JTI ordenado pelo share final e concorrentes pelo inicial; cada item mostra inicial → final e o delta. Cada SKU como vem da fonte.
    skus: () => {
      const K = D.skus, tot = F.concluidas, N7 = 7;
      const pe = (x, k) => (100 * x[k]) / tot;
      const ranque = (lista, dest, d) => `<ol class="rk7">${lista.slice(0, N7).map((x, i) => {
        const ini = pe(x, 'ini'), fin = pe(x, 'fin'), dl = fin - ini, f = foto(x.sku);
        return `<li class="ent${i === 0 ? ' topo' : ''}" style="--d:${d + .05 * i}"><span class="rk-pos">${i + 1}º</span>${f ? `<img src="${f}" alt="">` : '<span class="vazio"></span>'}
          <div class="rk-nome"><span>${tc(x.sku)}</span><small>${L('inicial', 'initial')} ${pc(ini)} → ${L('final', 'final')} ${pc(fin)}</small></div>
          <div class="rk-num"><b>${pc(dest ? fin : ini)}</b><small class="dl ${dl >= 0 ? 'pos' : 'neg'}">${dl >= 0 ? '▲' : '▼'} ${fmt(Math.abs(dl), 1)} p.p.</small></div></li>`;
      }).join('')}</ol>`;
      const demais = (lista) => { const r = lista.slice(N7); return L(`Demais ${r.length} SKUs: ${pc(r.reduce((s, x) => s + pe(x, 'ini'), 0))} → ${pc(r.reduce((s, x) => s + pe(x, 'fin'), 0))}`, `Other ${r.length} SKUs: ${pc(r.reduce((s, x) => s + pe(x, 'ini'), 0))} → ${pc(r.reduce((s, x) => s + pe(x, 'fin'), 0))}`); };
      const cartao = (titulo, sub, lista, dest, d) => `<div class="jm-card jm-gcol ent" style="--d:${d}">${faixa(titulo)}<p class="jm-rksub">${sub}</p>${ranque(lista, dest, d + .1)}<p class="jm-gleg"><small>${demais(lista)}</small></p></div>`;
      const ganho = K.jti.reduce((m, x) => (x.fin - x.ini > m.fin - m.ini ? x : m)), perda = K.conc.reduce((m, x) => (x.fin - x.ini < m.fin - m.ini ? x : m));
      const p = (x, k) => pc(pe(x, k));
      return slide('skus', L('Share por SKU', 'Share by SKU'),
        L(`${tc(ganho.sku)} é o SKU que mais ganha share: de ${p(ganho, 'ini')} para ${p(ganho, 'fin')}`, `${tc(ganho.sku)} is the SKU that gains the most share: from ${p(ganho, 'ini')} to ${p(ganho, 'fin')}`),
        L(`${tc(perda.sku)} é o que mais perde entre os concorrentes: de ${p(perda, 'ini')} para ${p(perda, 'fin')}`, `${tc(perda.sku)} is the biggest loser among competitors: from ${p(perda, 'ini')} to ${p(perda, 'fin')}`),
        `<div class="jm-geral"><div class="jm-gg meio">${cartao(L('SKUs JTI', 'JTI SKUs'), L('os 7 maiores em share final', 'the 7 largest by final share'), K.jti, true, .3)}${cartao(L('SKUs de concorrentes', 'Competitor SKUs'), L('os 7 maiores em share inicial', 'the 7 largest by initial share'), K.conc, false, .4)}</div></div>
        ${nota(L(`Share inicial = SKU solicitado; share final = SKU adquirido; delta em pontos percentuais. Base: ${fmt(tot)} abordagens concluídas do RS. Cada SKU como vem da fonte, sem juntar variações; os demais SKUs de cada lado somam a linha "Demais". SKU sem foto aparece com o maço vazio.`, `Initial share = SKU requested; final share = SKU purchased; delta in percentage points. Base: ${fmt(tot)} completed approaches in RS. Each SKU as it comes from the source, variations not merged; the remaining SKUs on each side are summed in the "Other" line. A SKU without a photo shows an empty pack.`))}`,
        `RS - ${PERIODO()}`);
    },

    // Sankey de todos os SKUs (no lugar do slide de Legend): conversões do SKU pedido ao SKU JTI levado; o atingimento do Legend em destaque
    sankey: () => {
      const K = D.sankey, maior = K.fluxos.reduce((m, f) => (f[2] > m[2] ? f : m)), outros = K.esq[K.esq.length - 1][1], outrosJti = K.dir[K.dir.length - 1][1];
      const grafico = `<div class="jm-card jm-gcol ent" style="--d:.3">${faixa(L('Do SKU pedido ao SKU JTI levado (conversões)', 'From the SKU requested to the JTI SKU taken (conversions)'))}
        <div class="jm-graf">${sankeySvg(K, L(`Outros (${K.n_outros} SKUs)`, `Others (${K.n_outros} SKUs)`), L(`Outros (${K.n_outros_dir} SKUs)`, `Others (${K.n_outros_dir} SKUs)`), L('SKU de concorrente pedido', 'Competitor SKU requested'), L('SKU JTI que levou', 'JTI SKU taken'))}</div></div>`;
      return slide('sankey', L('Conversões por SKU', 'Conversions by SKU'),
        L('Mais de 1 em cada 3 conversões vai para o Camel Legend', 'More than 1 in every 3 conversions goes to Camel Legend'),
        L(`${fmt(F.conv)} conversões, de ${K.n_esq} SKUs de concorrentes para ${K.n_dir} SKUs JTI; o maior fluxo é ${tc(K.esq[maior[0]][0])} → ${tc(K.dir[maior[1]][0])} (${fmt(maior[2])})`,
          `${fmt(F.conv)} conversions, from ${K.n_esq} competitor SKUs to ${K.n_dir} JTI SKUs; the largest flow is ${tc(K.esq[maior[0]][0])} → ${tc(K.dir[maior[1]][0])} (${fmt(maior[2])})`),
        `<div class="jm-geral">${grafico}</div>
        ${nota(L(`Fluxo = conversões do SKU de concorrente pedido para o SKU JTI levado (${fmt(F.conv)}). Aparecem pelo nome os 9 SKUs de concorrentes e os 8 SKUs JTI com mais conversões; os demais somam ${fmt(outros)} (${K.n_outros} SKUs de concorrentes) e ${fmt(outrosJti)} (${K.n_outros_dir} SKUs JTI), em "Outros". SKU sem foto aparece com o maço vazio. O Camel Legend reúne ${fmt(K.legend)} conversões (${pc((100 * K.legend) / F.conv)}).`,
          `Flow = conversions from the competitor SKU requested to the JTI SKU taken (${fmt(F.conv)}). The 9 competitor SKUs and the 8 JTI SKUs with the most conversions are named; the rest add up to ${fmt(outros)} (${K.n_outros} competitor SKUs) and ${fmt(outrosJti)} (${K.n_outros_dir} JTI SKUs), under "Others". A SKU without a photo shows an empty pack. Camel Legend gathers ${fmt(K.legend)} conversions (${pc((100 * K.legend) / F.conv)}).`))}`,
        `RS - ${PERIODO()}`);
    },

    projecao: () => {
      const nomes = { otimista: L('Otimista', 'Optimistic'), meta: L('Meta', 'Target'), abaixo: L('Abaixo da meta', 'Below target') };
      const k1 = (v) => `${fmt(v / 1000, 1)}${L(' mil', 'k')}`;
      const passo = 20000, yMax = Math.ceil((C.otimista.pessoas * 1.1) / passo) * passo;
      const cen = (k, d, cls) => bn(`${nomes[k]} · ${C[k].abord_dia} ${L('abordagens por dia', 'approaches per day')} · ${C[k].conversao}%`,
        `${k1(C[k].pessoas)} <span class="un">${L('abordagens concluídas', 'completed approaches')}</span>`,
        `<strong>${pc(C[k].pct, 0)} ${L('dos fumantes adultos', 'of adult smokers')}</strong> · ${mil(C[k].conv)} ${L('conversões', 'conversions')} · ${fmt(C[k].milheiros)} ${M()}`, d, cls);
      const graf = `<div class="jm-card jm-gcol ent" style="--d:.3">${faixa(L('Abordagens concluídas acumuladas nas cidades atendidas', 'Cumulative completed approaches in the cities covered'))}
        <div class="jm-graf">${grafico(['abaixo', 'meta', 'otimista'].map((k) => ({
          pts: C[k].pontos, cor: { abaixo: '--c-ui50', meta: '--c-ui75', otimista: '--c-accent' }[k], grosso: k === 'otimista', rot: `${k1(C[k].pessoas)} ${nomes[k]}`,
        })), P.meses.map((m) => L(m, MESES_EN[m])), yMax, {
          w: 1632, h: 325, passo, esq: 110, dir: 300, fy: (v) => (v ? `${fmt(v / 1000)}${L(' mil', 'k')}` : '0'),
          ref: P.ref20, refRot: `${L('20% dos fumantes adultos', '20% of adult smokers')} (${k1(P.ref20)})`,
          area: { de: C.abaixo.pontos, meio: C.meta.pontos, ate: C.otimista.pontos, rot: L('Área que podemos alcançar', 'Range we can reach') },
        })}</div></div>`;
      return slide('projecao', L('Projeção', 'Projection'),
        L('O projeto pode alcançar mais de 20% dos fumantes adultos das regiões em apenas 6 meses', 'The project can reach more than 20% of adult smokers in these regions in just 6 months'),
        L(`Com ${P.hc} Embaixadores fixos, o cenário otimista alcança até ${mil(C.otimista.pessoas)} abordagens concluídas entre dezembro e maio`, `With ${P.hc} fixed Ambassadors, the optimistic scenario reaches up to ${mil(C.otimista.pessoas)} completed approaches from December to May`),
        `<div class="jm-geral">${graf}<div class="jm-bns jm-cens">${cen('otimista', .4, 'jm-grad')}${cen('meta', .5, 'sec')}${cen('abaixo', .6, 'sec')}</div></div>
        ${nota(L(`${fmt(P.fumantes)} fumantes adultos estimados nas ${P.cidades} cidades do RS: população do Censo 2022 × taxa de fumantes do RS na PNS 2019 (IBGE). O percentual compara as abordagens concluídas projetadas com esse total; a mesma pessoa pode ser abordada mais de uma vez. Cenários com ${P.dias_mes} dias por mês: o ritmo parte do patamar de novembro e atinge o do cenário em ${P.meses_subida} meses. A conversão está travada na meta de ${C.meta.conversao}% nos três cenários; eles diferem só pelas abordagens por dia.`, `${fmt(P.fumantes)} estimated adult smokers in the ${P.cidades} RS cities: 2022 Census population × RS smoking rate in the 2019 National Health Survey (IBGE). The percentage compares projected completed approaches with that total; the same person may be approached more than once. Scenarios with ${P.dias_mes} days per month: the pace starts from November's and reaches the scenario's in ${P.meses_subida} months. Conversion is locked at the ${C.meta.conversao}% target in all three scenarios; they differ only in approaches per day.`))}`,
        L('projeção de dezembro de 2026 a maio de 2027, a partir do RS de 05/10 a 28/11/2026', 'projection from December 2026 to May 2027, based on RS from Oct 5 to Nov 28, 2026'),
        L('Projeção, não resultado', 'Projection, not a result'));
    },

    fechamento: () => {
      const o = C.otimista, ate = L('até', 'up to');
      const par = (de, deTxt, para, paraTxt, d) => `<div class="de ent" style="--d:${d}"><b>${de}</b>${deTxt}</div><span class="seta ent" style="--d:${d}">→</span><div class="para ent" style="--d:${d + .1}"><span>${ate}</span><b>${para}</b>${paraTxt}</div>`;
      return slide('fechamento', L('Fechamento', 'Closing'),
        L('Resultado consistente, potencial de expansão e apoio do Comercial', 'Solid results, room to expand and support from Sales'),
        L(`Potencial de evoluir de ${fmt(F.concluidas)} abordagens concluídas em 8 semanas para até ${mil(o.pessoas)} em 6 meses`, `Potential to grow from ${fmt(F.concluidas)} completed approaches in 8 weeks to up to ${mil(o.pessoas)} in 6 months`),
        `<div class="jm-geral"><div class="jm-card jm-gcol ent" style="--d:.3">${faixa(L('Do piloto ao projeto regular', 'From pilot to regular project'))}
          <div class="jm-fecha"><h4>${L('Em 8 semanas', 'In 8 weeks')}</h4><span></span><h4>${L('Em 6 meses · projeção, cenário otimista', 'In 6 months · projection, optimistic scenario')}</h4>
          ${par(fmt(F.concluidas), L('abordagens concluídas', 'completed approaches'), mil(o.pessoas), L('abordagens concluídas', 'completed approaches'), .4)}
          ${par(fmt(F.conv), L('conversões', 'conversions'), mil(o.conv), L('conversões', 'conversions'), .55)}
          ${par(fmt(V.milh_adic, 0), L('milheiros adicionais', 'additional thousand sticks'), fmt(o.milheiros), L('milheiros adicionais', 'additional thousand sticks'), .7)}
          </div></div></div>`,
        `RS - ${PERIODO()} · ${L('projeção de dezembro a maio no cenário otimista (premissas no slide anterior)', 'projection from December to May in the optimistic scenario (assumptions on the previous slide)')}`);
    },

    // Custo por abordagem e por conversão (regra do JTI0019: notas fiscais ÷ resultado, dólar a taxa fixa)
    custo: () => {
      const K = D.custo, us = (v, c = 2) => `US$ ${fmt(v, c)}`, brl = (v) => `R$ ${fmt(v / 1000, 1)}${L(' mil', 'k')}`;
      const MES = { '2026-10': L('Outubro', 'October'), '2026-11': L('Novembro', 'November') };
      const bigs = bn(L('Custo do projeto', 'Project cost'), N(K.usd / 1000, 1, 'US$ ', L(' mil', 'k')), L(`${brl(K.brl)} · dólar a R$ ${fmt(K.cotacao, 2)}`, `${brl(K.brl)} · dollar at R$ ${fmt(K.cotacao, 2)}`), .2)
        + bn(L('Por abordagem concluída', 'Per completed approach'), N(K.por_abordagem_usd, 2, 'US$ '), L(`${us(K.usd, 0)} ÷ ${fmt(F.concluidas)} abordagens concluídas`, `${us(K.usd, 0)} ÷ ${fmt(F.concluidas)} completed approaches`), .3)
        + bn(L('Por conversão', 'Per conversion'), N(K.por_conv_usd, 2, 'US$ '), L(`${us(K.usd, 0)} ÷ ${fmt(F.conv)} conversões`, `${us(K.usd, 0)} ÷ ${fmt(F.conv)} conversions`), .4, 'jm-grad');
      const maxNf = Math.max(...K.meses.map((m) => m.brl));
      const nfs = `<div class="jm-card jm-gcol ent" style="--d:.3">${faixa(L('Notas fiscais do período', 'Invoices in the period'))}
        <div class="jm-rks grande">${K.meses.map((m, i) => rk(MES[m.mes], m.brl, maxNf, brl(m.brl), false, i * 2)).join('')}</div>
        <p class="jm-gleg"><small>${L(`Total ${brl(K.brl)}, ou ${us(K.usd, 0)} com o dólar a R$ ${fmt(K.cotacao, 2)}.`, `Total ${brl(K.brl)}, or ${us(K.usd, 0)} with the dollar at R$ ${fmt(K.cotacao, 2)}.`)}</small></p></div>`;
      const eq = (a, aTxt, b, bTxt, r, rTxt, d) => `<div class="jm-eq ent" style="--d:${d}"><div class="a"><b>${a}</b><span>${aTxt}</span></div><i>÷</i><div class="a"><b>${b}</b><span>${bTxt}</span></div><i>=</i><div class="r"><b>${r}</b><span>${rTxt}</span></div></div>`;
      const contas = `<div class="jm-card jm-gcol ent" style="--d:.4">${faixa(L('Como se chega ao custo', 'How the cost is reached'))}
        <div class="jm-eqs">
          ${eq(us(K.usd / 1000, 1) + L(' mil', 'k'), L('custo do projeto', 'project cost'), fmt(F.concluidas), L('abordagens concluídas', 'completed approaches'), us(K.por_abordagem_usd), L('por abordagem concluída', 'per completed approach'), .5)}
          ${eq(us(K.usd / 1000, 1) + L(' mil', 'k'), L('custo do projeto', 'project cost'), fmt(F.conv), L('conversões', 'conversions'), us(K.por_conv_usd), L('por conversão', 'per conversion'), .65)}
        </div></div>`;
      return slide('custo', L('Custo', 'Cost'),
        L(`Cada abordagem concluída custa ${us(K.por_abordagem_usd)} e cada conversão, ${us(K.por_conv_usd)}`, `Each completed approach costs ${us(K.por_abordagem_usd)} and each conversion, ${us(K.por_conv_usd)}`),
        L(`Custo do projeto de ${us(K.usd / 1000, 1)} mil (${brl(K.brl)}) nas notas fiscais de outubro e novembro`, `Project cost of ${us(K.usd / 1000, 1)}k (${brl(K.brl)}) on the October and November invoices`),
        `<div class="jm-geral"><div class="jm-bns">${bigs}</div><div class="jm-gg meio">${nfs}${contas}</div></div>
        ${nota(L(`Custo = notas fiscais do RS de outubro e novembro de 2026, em dólar à taxa oficial de 2026 (R$ ${fmt(K.cotacao, 2)}). As notas cobrem os dois meses inteiros; as abordagens são de 05/10 a 28/11. Por abordagem = custo ÷ abordagens concluídas; por conversão = custo ÷ conversões. ${CONCL()}`, `Cost = RS invoices for October and November 2026, in dollars at the official 2026 rate (R$ ${fmt(K.cotacao, 2)}). The invoices cover both full months; the approaches run from Oct 5 to Nov 28. Per approach = cost ÷ completed approaches; per conversion = cost ÷ conversions. ${CONCL()}`))}`,
        `RS - ${PERIODO()} · ${L('custo: notas fiscais de outubro e novembro de 2026', 'cost: October and November 2026 invoices')}`);
    },

    // Slide final do JTI0019 (slides_lcr.lcr_obrigado): fundo da capa, logo JTI e "Obrigado - 1.2.1"
    obrigado: () => `<section class="sl jm jm-fim verde" data-id="obrigado" aria-label="${L('Obrigado', 'Thank you')}">
      <img class="jm-jti ent" src="${src('JTI-BRANCA')}" alt="JTI">
      <h2 class="jm-fim-tit ent" style="--d:.15">${L('Obrigado', 'Thank you')} - 1.2.1</h2></section>`,
  };

  // 'custo' (slide próprio) ficou de fora: os dois custos unitários estão no slide 'vendas' (02/12/2026)
  const ORDEM = ['capa', 'resultado', 'skus', 'onde', 'conversao', 'vendas', 'sankey', 'potencial', 'projecao', 'fechamento', 'obrigado'];

  // Botões do rodapé, ao lado da página: baixar o PPT (com sinal de andamento) e trocar o idioma
  const ICONE = {
    baixar: '<path class="seta" d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    pronto: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  };
  let ppt = 'parado'; // parado | rodando | pronto
  let pinoFixo = -1; // pino do mapa com o popup fixado (clique); -1 = nenhum
  const acoes = () => {
    const status = { parado: '', rodando: L('Gerando o PPT…', 'Generating the PPT…'), pronto: L('PPT baixado', 'PPT downloaded') }[ppt];
    const baixar = L('Baixar em PowerPoint', 'Download as PowerPoint'), trocar = L('Switch to English', 'Mudar para português');
    const preso = ppt === 'rodando' ? ' disabled' : '';
    return `<div class="ap-acoes"><span class="ap-status" role="status">${status}</span>
      <button type="button" class="ap-bt ${ppt}" data-acao="ppt" aria-label="${baixar}" title="${baixar}"${preso}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[ppt === 'pronto' ? 'pronto' : 'baixar']}</svg></button>
      <button type="button" class="ap-bt" data-acao="idioma" aria-label="${trocar}" title="${trocar}"${preso}>${L('EN', 'PT')}</button></div>`;
  };
  function estado(novo) {
    ppt = novo;
    const atual = document.querySelector('#apres .ap-acoes');
    if (atual) atual.outerHTML = acoes();
  }
  async function baixarPpt() {
    if (ppt === 'rodando') return;
    estado('rodando');
    await new Promise((ok) => setTimeout(ok, 80)); // a animação aparece antes do trabalho pesado
    try {
      await ExportarPPT.baixar({ arquivo: `JTI0024-RS-Apresentacao-${VERSAO}` });
      estado('pronto');
      setTimeout(() => { if (ppt === 'pronto') estado('parado'); }, 2500);
    } catch (e) {
      console.error(e);
      estado('parado');
      alert(L('Não foi possível gerar o PPT: ', 'The PPT could not be generated: ') + e.message);
    }
  }
  // Popup do mapa: o clique fixa, outro clique no mesmo ícone solta; a troca de slide também solta
  const fixar = (i) => {
    pinoFixo = pinoFixo === i ? -1 : i;
    document.querySelectorAll('.pdv-pin').forEach((p) => { p.classList.toggle('fixo', +p.dataset.pino === pinoFixo); p.setAttribute('aria-pressed', String(+p.dataset.pino === pinoFixo)); });
  };
  document.addEventListener('slide', () => { if (pinoFixo >= 0) fixar(pinoFixo); });
  document.addEventListener('keydown', (e) => { const p = e.target.closest?.('.pdv-pin'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fixar(+p.dataset.pino); } });
  document.addEventListener('click', (e) => {
    const pino = e.target.closest('.pdv-pin');
    if (pino) fixar(+pino.dataset.pino);
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (acao === 'ppt') baixarPpt();
    if (acao === 'idioma') {
      document.documentElement.lang = en() ? 'pt-BR' : 'en';
      document.dispatchEvent(new Event('idioma'));
      document.querySelector('#apres [data-acao="idioma"]').focus();
    }
  });

  Apresentacao.iniciar({
    fixa: true,
    acoes,
    cabecalho: `<img src="${src('JTI')}" alt="JTI">`,
    rodape: '',
    slides: () => ORDEM.map((id) => SLIDES[id]()),
  });
})();
