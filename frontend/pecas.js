// Peças repetidas dos slides. Cada função devolve um texto HTML. Todo número passa por fmt() ou N():
// um "21,6%" digitado à mão não muda na versão em inglês.
(function () {
  const idioma = () => document.documentElement.lang || 'pt-BR';
  const fmt = (n, c = 0) => new Intl.NumberFormat(idioma(), { minimumFractionDigits: c, maximumFractionDigits: c }).format(n);
  // Número que conta de 0 ao valor quando o slide liga (o motor lê data-n, data-c, data-pre, data-suf)
  const N = (n, c = 0, pre = '', suf = '') => `<b data-n="${n}" data-c="${c}" data-pre="${pre}" data-suf="${suf}">${pre}${fmt(n, c)}${suf}</b>`;
  // Rótulo em maiúsculo e título: o título é a CONCLUSÃO do slide, não o assunto
  const titulo = (rotulo, conclusao) => `<p class="sl-rot ent">${rotulo}</p><h2 class="sl-tit ent" style="--d:.1">${conclusao}</h2>`;
  // Card de número: valor, rótulo em maiúsculo e uma linha de contexto (a base do número)
  const kpi = (valor, rotulo, contexto = '', atraso = 0) =>
    `<div class="card kpi ent" style="--d:${atraso}">${valor}<span>${rotulo}</span>${contexto ? `<small>${contexto}</small>` : ''}</div>`;
  // Barra de 0 a escala; cinza para o que não é destaque; atraso em s
  const barra = (valor, escala = 100, cinza = false, atraso = 0) =>
    `<span class="ap-barra${cinza ? ' cinza' : ''}"><i style="width:${(valor / escala) * 100}%;--d:${atraso}"></i></span>`;
  // Nota de rodapé do número forte: onde e quando vale, e a base
  const nota = (texto, atraso = 0) => `<p class="sl-nota ent" style="--d:${atraso}">${texto}</p>`;

  window.PecasSlide = { fmt, N, titulo, kpi, barra, nota };
})();
